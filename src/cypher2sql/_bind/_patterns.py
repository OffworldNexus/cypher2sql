"""Which declared edges, and which node types, a pattern may use.

A typed relationship must name one declared edge; an untyped or undirected one may instead follow
the shortest declared path between its endpoints, and a node without a label is narrowed by the
edges around it to a fixpoint. Labels a clause's `WHERE` constrains narrow the candidates of that
clause. A walk no declared edge chain can satisfy is refused here, before any plan is built."""

from __future__ import annotations

from typing import cast

from cypher2sql._ast import (
    Direction,
    LabelRef,
    Length,
    Name,
    NodePat,
    Param,
    Path,
    RelPat,
    Selector,
)
from cypher2sql._errors import (
    CypherSemanticError,
    CypherSyntaxError,
    LimitExceededError,
    ParameterError,
    Span,
    UnsupportedCypherError,
    _quoted_value,
    bounded_names,
    bounded_text,
)
from cypher2sql._infer import _columns
from cypher2sql._ir import (
    BHop,
    BNode,
    Orientation,
)
from cypher2sql._schema import (
    EdgeType,
    NodeType,
)

from ._base import (
    _Chain,
    _EdgeResolution,
    _ExpansionResolution,
    _NodeSlot,
    _PathResolution,
    _RecursiveResolution,
    _RelSlot,
    _Resolution,
    _UntypedResolution,
)
from ._edges import (
    _connects,
    _endpoint_types,
    _expansion_connects,
    _expansion_ends,
    _expansion_range,
    _expansion_size,
    _labels,
    _landing_label,
    _leaving_label,
    _only,
    _unique_types,
    _untyped_ends,
    _untyped_hops,
    _untyped_levels,
    _untyped_reaches,
    _walk,
)
from ._names import _declared_hint, _name_hint
from ._values import _Values


class _Patterns(_Values):
    """Pattern resolution: candidates, shortest paths, narrowing and walk resolution."""

    def _reuse(self, name: Name, label: Name | None) -> BNode:
        """The node an earlier clause declared under this name, with its label re-checked."""
        bound = self._variables[name.text]
        if label is not None and label.text != bound.node_type.label:
            raise CypherSemanticError(
                f"variable {bounded_text(name.text)} is already :{bound.node_type.label}",
                query=self._text,
                span=label.span,
                hint=f"use another variable for the :{bounded_text(label.text)} node",
            )
        return bound

    def _check_length(self, element: RelPat) -> tuple[bool, Length | None]:
        """Resolve a variable-length bound; return whether its interval is empty.

        An open-ended `*`/`*a..` is resolved by `Limits.open_path_length` first (raising
        `LimitExceededError` when it is unset, because a path that never stops is not a query);
        truncation at that bound is silent. A lower end past that resolved depth is an empty
        interval, not a match-nothing query: it is refused naming the limit, like any other bound
        past the configured one. Every bound is checked against `max_path_length` before the join
        budget, so the recursive tier is always a bounded walk. Whether the bound names a type is
        not decided here: a typed one is charged against the join budget later, a non-zero untyped
        one is one walk over the declared edge set.
        """
        length = element.length
        if length is None:
            return False, None
        self._reject_length_properties(element)
        reach = length.max
        if reach is None:
            reach = self._schema.limits.open_path_length
            if reach is None:
                raise LimitExceededError(
                    "an open-ended variable-length path needs Limits.open_path_length",
                    query=self._text,
                    span=length.span,
                    hint="set Limits(open_path_length=N) to bound it; N is at most "
                    f"max_path_length, {self._schema.limits.max_path_length}",
                )
            if length.min > reach:
                raise LimitExceededError(
                    f"variable-length path starts at {length.min} relationships; "
                    f"open_path_length is {reach}",
                    query=self._text,
                    span=length.span,
                    hint=f"raise Limits(open_path_length={length.min}) or write a shorter "
                    "lower bound",
                )
        path_limit = self._schema.limits.max_path_length
        if reach > path_limit:
            raise LimitExceededError(
                f"variable-length path reaches {reach} relationships; "
                f"max_path_length is {path_limit}",
                query=self._text,
                span=length.span,
                hint=f"raise Limits(max_path_length={reach}) or write a shorter bound",
            )
        bound = Length(length.min, reach, length.span)
        return bound.min > reach, bound

    def _check_expansions(self, elements: int, paths: tuple[Path, ...], span: Span) -> int:
        """Bound every join-tier expansion's emitted hops before any alternative is built.

        The join plan writes one `EXISTS` per length in `min..max`, and a `k`-hop chain is `2k-1`
        elements (k edges and k-1 intermediate nodes; zero hops emit nothing). An expansion
        therefore stands for `sum(2k-1)` over the lengths it allows — every alternative, not just
        the longest — and the join budget is the declared pattern plus that sum. An expansion
        whose own sum is over `max_pattern_size`, and every open-ended one, is compiled by the
        `WITH RECURSIVE` tier instead and is not charged; it is charged only by the depth bound.
        A non-zero untyped bound is one walk and is never charged either: its SQL size is the
        declared edge set, bounded by `max_edge_branches`. Returns the charged total, so the late
        re-check adds only what the untyped relationships' inferred alternatives can still
        contribute. Its span is the bound that pushes the running total over, not the whole `MATCH`.
        """
        limit = self._schema.limits.max_pattern_size
        contributions: list[tuple[_RelSlot, int]] = []
        for path_index in range(len(paths)):
            for slot in self._rel_slots:
                length = slot.bound
                if slot.constraint or slot.path != path_index or length is None or slot.unsat:
                    continue
                if not length.max or slot.type_name is None:
                    continue
                size = _expansion_size(length)
                slot.recursive = self._rel_recursive(slot, size)
                if not slot.recursive:
                    contributions.append((slot, size))
        total = elements + sum(size for _, size in contributions)
        running = elements
        crossing: tuple[_RelSlot, int] | None = None
        for slot, size in contributions:
            running += size
            if crossing is None and running > limit:
                crossing = (slot, size)
        if crossing is not None:
            slot, size = crossing
            length = cast(Length, slot.bound)
            raise LimitExceededError(
                f"pattern has {total} elements; max_pattern_size is {limit}",
                query=self._text,
                span=length.span,
                hint=f"this bound stands for {size} elements; write a shorter bound, "
                "or raise Limits(max_pattern_size=...)",
            )
        return total

    def _rel_recursive(self, slot: _RelSlot, size: int) -> bool:
        """Whether this expansion is above the join tier: open-ended, or its hops exceed K."""
        length = slot.pattern.length
        if length is not None and length.max is None:
            return True
        return size > self._schema.limits.max_pattern_size

    def _check_reused_label(self, first: Name | None, second: _NodeSlot) -> None:
        label = second.label
        if first is None or label is None:
            return
        if first.text != label.text:
            subject = (
                bounded_text(second.pattern.var.text)
                if second.pattern.var is not None
                else "a node"
            )
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=label.span,
                hint="give each node one label",
            )

    def _candidate_edges(self, type_name: Name | None) -> tuple[EdgeType, ...]:
        if type_name is None:
            return self._schema.edges
        return tuple(edge for edge in self._schema.edges if edge.type == type_name.text)

    def _node_label(self, pattern: NodePat) -> Name | None:
        """Resolve a node's label position to a declared label, once."""
        if not pattern.labels:
            return None
        if len(pattern.labels) > 1:
            first, second = pattern.labels[0], pattern.labels[1]
            subject = bounded_text(pattern.var.text) if pattern.var is not None else "a node"
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=(first.span[0], second.span[1]),
                hint="give each node one label",
            )
        return self._selector(
            pattern.labels[0], "label", tuple(node.label for node in self._schema.nodes)
        )

    def _rel_type(self, pattern: RelPat) -> Name | None:
        """Resolve a relationship's type position to a declared type, once."""
        if len(pattern.types) > 1:
            raise UnsupportedCypherError(
                "a relationship with several types is not supported yet",
                query=self._text,
                span=pattern.types[1].span,
            )
        if not pattern.types:
            return None
        return self._selector(
            pattern.types[0],
            "relationship type",
            tuple(edge.type for edge in _unique_types(self._schema.edges)),
        )

    def _selector(self, ref: LabelRef, kind: str, declared: tuple[str, ...]) -> Name:
        """A literal name, or one `$param` naming exactly one declared label or type.

        A selector is compile-time: the value only chooses among names the schema declares, so it
        is never an identifier and never an emitted parameter, and the SQL is the literal's SQL.
        """
        match ref:
            case Name():
                return ref
            case Selector(param=Param(name=name, span=span)):
                if self._template:
                    # A template's interpolations are values; a name position has no channel for
                    # one, so a `$name` left in its text cannot select anything.
                    raise CypherSyntaxError(
                        "a t-string cannot select a label or relationship type",
                        query=self._text,
                        span=span,
                        hint="write the name as text in the template; interpolations are "
                        "values, never names",
                    )
                source = self._param_value(name, span)
                value = source.value
                plural = f"{kind}s"
                if isinstance(value, (list, tuple)):
                    raise UnsupportedCypherError(
                        f"parameter {bounded_text(ref.text)} names several {plural}",
                        query=self._text,
                        span=span,
                        hint=f"use one {kind} per pattern element; matching several {plural} "
                        "at once is not supported",
                    )
                if not isinstance(value, str):
                    raise ParameterError(
                        f"parameter {bounded_text(ref.text)} must be a declared {kind}, not "
                        f"{type(value).__name__}",
                        query=self._text,
                        span=span,
                        hint=_declared_hint(kind, declared),
                    )
                if value not in declared:
                    raise ParameterError(
                        f"parameter {bounded_text(ref.text)} names no declared {kind}: "
                        f"{_quoted_value(value)}",
                        query=self._text,
                        span=span,
                        hint=_name_hint(value, kind, declared),
                    )
                return Name(value, span)

    def _infer(self) -> None:
        """Narrow node types with the declared edges to a fixpoint, then resolve relationships."""
        self._node_candidates = [self._initial_candidates(slot) for slot in self._node_slots]
        self._rel_allowed = [slot.candidates for slot in self._rel_slots]
        for _ in range(self._schema.limits.max_pattern_size):
            if not self._narrow():
                break
        for index, slot in enumerate(self._rel_slots):
            # A constraint slot is only read for narrowing: its own body reports the error, with
            # the span of the predicate that wrote it, once that body is bound.
            if slot.constraint:
                continue
            if slot.type_name is not None and not self._rel_allowed[index]:
                raise self._no_edge(slot, slot.type_name)
        for index, node_slot in enumerate(self._node_slots):
            if node_slot.label is not None or node_slot.bound is not None or node_slot.constraint:
                continue
            candidates = self._node_candidates[index]
            if len(candidates) == 1:
                continue
            subject = (
                bounded_text(node_slot.pattern.var.text)
                if node_slot.pattern.var is not None
                else "the pattern"
            )
            listed = (
                bounded_names((node.label for node in candidates), prefix=":", separator=" or ")
                or "none declared"
            )
            raise CypherSemanticError(
                f"cannot tell which node type {subject} is: {listed}",
                query=self._text,
                span=node_slot.pattern.span,
                hint="add a label",
            )
        self._resolutions = [
            _PathResolution(()) if slot.constraint else self._resolve(slot, index)
            for index, slot in enumerate(self._rel_slots)
        ]

    def _narrow(self) -> bool:
        changed = False
        for index, slot in enumerate(self._rel_slots):
            if slot.unsat or (slot.bound is not None and slot.type_name is None):
                # An untyped bound walks every edge the label graph reaches: no single declared
                # edge must span it, so the edge set stays whole and only node types narrow.
                continue
            length_variants = _expansion_range(slot.bound)
            if length_variants is None:
                narrowed = tuple(
                    edge
                    for edge in slot.candidates
                    if _connects(
                        edge,
                        self._node_candidates[slot.left],
                        self._node_candidates[slot.right],
                        slot.pattern.direction,
                    )
                )
            else:
                narrowed = tuple(
                    edge
                    for edge in slot.candidates
                    if _expansion_connects(
                        edge,
                        slot.pattern.direction,
                        length_variants,
                        self._node_candidates[slot.left],
                        self._node_candidates[slot.right],
                    )
                )
            if narrowed != self._rel_allowed[index]:
                self._rel_allowed[index] = narrowed
                changed = True
        for index, node_slot in enumerate(self._node_slots):
            if node_slot.label is not None:
                continue
            allowed: list[NodeType] = []
            constrained = False
            for slot_index, relation in enumerate(self._rel_slots):
                if index not in (relation.left, relation.right) or relation.unsat:
                    continue
                if relation.bound is not None and relation.type_name is None:
                    span = _expansion_range(relation.bound)
                    if span is None:
                        continue
                    starts, ends = _untyped_ends(
                        self._schema.edges,
                        relation.pattern.direction,
                        span,
                        self._node_candidates[relation.left],
                        self._node_candidates[relation.right],
                    )
                    if not starts or not ends:
                        # No walk fits the bound: the pattern matches nothing, and narrowing a
                        # label away here would report a type conflict instead.
                        continue
                    constrained = True
                    if index == relation.left and index == relation.right:
                        end_labels = {node.label for node in ends}
                        allowed.extend(node for node in starts if node.label in end_labels)
                    elif index == relation.left:
                        allowed.extend(starts)
                    else:
                        allowed.extend(ends)
                    continue
                if not self._rel_allowed[slot_index]:
                    continue
                constrained = True
                length_variants = _expansion_range(relation.bound)
                for edge in self._rel_allowed[slot_index]:
                    if length_variants is None:
                        allowed.extend(
                            _endpoint_types(
                                edge, index == relation.left, relation.pattern.direction
                            )
                        )
                        continue
                    starts, ends = _expansion_ends(
                        edge,
                        relation.pattern.direction,
                        length_variants,
                        self._node_candidates[relation.left],
                        self._node_candidates[relation.right],
                    )
                    if index == relation.left and index == relation.right:
                        end_labels = {node.label for node in ends}
                        allowed.extend(node for node in starts if node.label in end_labels)
                    elif index == relation.left:
                        allowed.extend(starts)
                    else:
                        allowed.extend(ends)
            if not constrained:
                continue
            narrowed_nodes = _only(self._node_candidates[index], allowed)
            if narrowed_nodes != self._node_candidates[index]:
                self._node_candidates[index] = narrowed_nodes
                changed = True
        return changed

    def _initial_candidates(self, slot: _NodeSlot) -> tuple[NodeType, ...]:
        if slot.bound is not None:
            return (slot.bound.node_type,)
        if slot.label is not None:
            return (self._find_node_type(slot.label),)
        return self._schema.nodes

    def _resolve(self, slot: _RelSlot, index: int) -> _Resolution:
        if slot.unsat:
            return _PathResolution(())
        allowed = self._rel_allowed[index]
        if slot.bound is not None and slot.type_name is None:
            return self._untyped(slot)
        if len(allowed) > 1:
            subject = (
                bounded_text(slot.pattern.var.text)
                if slot.pattern.var is not None
                else "the relationship"
            )
            listed = bounded_names(
                (edge.type for edge in _unique_types(allowed)), prefix=":", separator=" or "
            )
            raise CypherSemanticError(
                f"cannot tell which relationship type {subject} is: {listed}",
                query=self._text,
                span=slot.pattern.span,
                hint="add a type",
            )
        if len(allowed) == 1:
            edge = allowed[0]
            bound = slot.bound
            if bound is not None:
                if slot.recursive:
                    return _RecursiveResolution(edge)
                return _ExpansionResolution(self._expansion_alternatives(edge, bound, slot))
            return _EdgeResolution(edge, self._orientations(edge, slot))
        left = self._node_candidates[slot.left][0]
        right = self._node_candidates[slot.right][0]
        return _PathResolution(self._paths.paths(left, right, slot.pattern))

    def _expansion_alternatives(
        self, edge: EdgeType, length: Length, slot: _RelSlot
    ) -> tuple[_Chain, ...]:
        """One chain per length whose label walk lands on the resolved right endpoint."""
        left = self._node_candidates[slot.left][0].label
        right = self._node_candidates[slot.right][0].label
        chains: list[_Chain] = []
        for depth in range(length.min, cast(int, length.max) + 1):
            walked = _walk(edge, slot.pattern.direction, left, depth)
            if walked is not None and walked[1] == right:
                chains.append(walked[0])
        return tuple(chains)

    def _untyped(self, slot: _RelSlot) -> _UntypedResolution:
        """Every declared edge an untyped walk can read, pruned to the labels it can stand on.

        The edge set is the schema and the pattern's direction, never the query text. A hop is
        kept only when the label it lands on can still reach the right endpoint before the
        deepest useful depth, and a step only from a label the walk can stand on before its last
        hop, so the emitted union is as small as the label graph allows. `max_edge_branches`
        counts the SELECTs that union would hold, because that is what the SQL size follows.
        """
        bound = cast(Length, slot.bound)
        left = self._node_candidates[slot.left][0].label
        right = self._node_candidates[slot.right][0].label
        direction = slot.pattern.direction
        high = cast(int, bound.max)
        levels = _untyped_levels(self._schema.edges, direction, left, high)
        deepest = max(
            (depth for depth in range(max(bound.min, 1), high + 1) if right in levels[depth]),
            default=0,
        )
        if deepest == 0:
            return _UntypedResolution((), (), 0)
        expandable: set[str] = set()
        for depth in range(1, deepest):
            expandable |= levels[depth]
        base: list[BHop] = []
        steps: list[BHop] = []
        for tag, edge, orientation in _untyped_hops(self._schema.edges, direction):
            landing = _landing_label(edge, orientation)
            if not _untyped_reaches(self._schema.edges, direction, landing, right, deepest - 1):
                continue
            hop = BHop(tag, edge, orientation)
            leaving = _leaving_label(edge, orientation)
            if leaving == left:
                base.append(hop)
            if deepest > 1 and leaving in expandable:
                steps.append(hop)
        branches = len(base) + len(steps)
        cap = self._schema.limits.max_edge_branches
        if branches > cap:
            raise LimitExceededError(
                f"an untyped variable-length path unions {branches} edge branches; "
                f"max_edge_branches is {cap}",
                query=self._text,
                span=bound.span,
                hint=f"raise Limits(max_edge_branches={branches}), or name a relationship type",
            )
        return _UntypedResolution(tuple(base), tuple(steps), deepest)

    def _orientations(self, edge: EdgeType, slot: _RelSlot) -> frozenset[Orientation]:
        left = self._node_candidates[slot.left][0].label
        right = self._node_candidates[slot.right][0].label
        forward = edge.source.label == left and edge.target.label == right
        backward = edge.source.label == right and edge.target.label == left
        match slot.pattern.direction:
            case Direction.OUT:
                return frozenset({Orientation.FORWARD})
            case Direction.IN:
                return frozenset({Orientation.BACKWARD})
            case _:
                found: set[Orientation] = set()
                if forward:
                    found.add(Orientation.FORWARD)
                if backward:
                    found.add(Orientation.BACKWARD)
                return frozenset(found)

    def _no_edge(self, slot: _RelSlot, wanted: Name) -> CypherSemanticError:
        patterns = self._node_slots
        left_label = _labels(self._node_candidates[slot.left], patterns[slot.left])
        right_label = _labels(self._node_candidates[slot.right], patterns[slot.right])
        declared = tuple(edge for edge in self._schema.edges if edge.type == wanted.text)
        if not declared:
            types = _unique_types(self._schema.edges)
            return CypherSemanticError(
                f"unknown relationship :{bounded_text(wanted.text)}",
                query=self._text,
                span=wanted.span,
                hint=_name_hint(
                    wanted.text,
                    "relationship type",
                    tuple(edge.type for edge in types),
                ),
            )
        hint = "; ".join(
            f":{edge.source.label} joins :{edge.target.label} on {_columns(edge, edge.source)}"
            for edge in declared
        )
        return CypherSemanticError(
            f"relationship :{bounded_text(wanted.text)} does not connect "
            f"{left_label} and {right_label}",
            query=self._text,
            span=slot.pattern.span,
            hint=hint,
        )

    def _unify_zero_node(
        self,
        key: tuple[int, int],
        left_key: tuple[int, int],
        element: NodePat,
        variables: dict[str, int],
    ) -> None:
        """`*0..0` between two node patterns: the right one is the left node's occurrence."""
        first = self._node_slot_by_key[left_key]
        slot = self._node_slots[first]
        label = self._node_label(element)
        if label is not None:
            if slot.label is not None and slot.label.text != label.text:
                raise CypherSemanticError(
                    "a zero-length path makes both ends one node, but "
                    f":{bounded_text(slot.label.text)} and :{bounded_text(label.text)} are "
                    "different node types",
                    query=self._text,
                    span=label.span,
                    hint="give both ends the same label, or use a bound of at least one hop",
                )
            if slot.label is None:
                slot.label = label
        self._node_slot_by_key[key] = first
        if element.var is not None:
            bound = variables.get(element.var.text)
            if bound is not None and bound != first:
                raise UnsupportedCypherError(
                    "a zero-length relationship cannot join a variable already bound elsewhere",
                    query=self._text,
                    span=element.var.span,
                    hint="write the same node position on both sides",
                )
            variables[element.var.text] = first

    def _zero_relationship(self, element: RelPat) -> None:
        """A `*0..0` relationship reads no row; a written type must still be declared."""
        self._reject_length_properties(element)
        self._rel_type(element)

    def _reject_length_properties(self, element: RelPat) -> None:
        if element.props:
            raise UnsupportedCypherError(
                "a property map on a variable-length relationship is not supported yet",
                query=self._text,
                span=element.span,
                hint="write one relationship per hop, or filter the nodes at either end",
            )
