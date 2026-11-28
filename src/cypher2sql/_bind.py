"""AST + Schema → bound IR: name resolution, edge inference, parameter typing.

Every lookup key is a name from the query; every answer comes from the declared schema. Unknown
names are compile errors that suggest declared names only, and a `$param` value must fit the
property's type before PostgreSQL ever sees it. Values are appended to `Bound.values`; no value is
ever part of a message or of the plan.

Relationships are resolved here, not in the planner: a typed relationship must name one declared
edge, an untyped or undirected one may instead follow the shortest declared path between its
endpoints, and a node without a label is narrowed by the edges around it to a fixpoint. A single
inferred path is inlined into the pattern; several stay `BInferred` so the planner can OR them.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from uuid import UUID

from ._ast import Create, Direction, Expr, Lit, Match, Name, NodePat, Param, Query, RelPat, Return
from ._errors import (
    CypherSemanticError,
    LimitExceededError,
    ParameterError,
    UnsupportedCypherError,
    did_you_mean,
)
from ._ir import (
    BAnd,
    BCmp,
    BCol,
    BConst,
    BExpr,
    BInferred,
    BNode,
    BNodeRef,
    BNullFold,
    Bound,
    BOwner,
    BPath,
    BRel,
    BRelRef,
    BValue,
    Carrier,
    ConstValue,
    Orientation,
    PgType,
    pg_type,
)
from ._schema import (
    Column,
    EdgeType,
    NodeType,
    PropertyType,
    Schema,
    _property_type_label,
    quote_ident,
)

_INT64_MIN = -(2**63)
_INT64_MAX = 2**63 - 1
_DECIMAL_PRECISION = 131072
_DECIMAL_SCALE = 16383
_DECLARE_IN_MATCH = "declare it in MATCH"
_NO_EDGE = "declare an Edge between :{} and :{}"


def bind(query: Query, text: str, schema: Schema, params: Mapping[str, object]) -> Bound:
    """Resolve one parsed query against `schema`, with `params` supplying `$name` values."""
    return _Binder(text, schema, params).bind(query)


def carrier(edge: EdgeType) -> Carrier:
    """Which row stands for one declared edge: a join table's row, or one end's own row."""
    if edge.table == edge.target.table and edge.table != edge.source.table:
        return Carrier.TARGET
    if edge.table == edge.source.table and edge.table != edge.target.table:
        return Carrier.SOURCE
    if edge.source.table == edge.target.table:
        source_is_key = edge.source_columns == edge.source.key
        target_is_key = edge.target_columns == edge.target.key
        if target_is_key and not source_is_key:
            return Carrier.TARGET
        if source_is_key and not target_is_key:
            return Carrier.SOURCE
    return Carrier.OWN


@dataclass(slots=True)
class _RelSlot:
    """One relationship occurrence while the pattern is being resolved."""

    pattern: RelPat
    left: int
    right: int
    candidates: tuple[EdgeType, ...]


@dataclass(frozen=True, slots=True)
class _EdgeResolution:
    """One declared edge, in the orientations that make it hold between the two nodes."""

    edge: EdgeType
    orientations: frozenset[Orientation]


@dataclass(frozen=True, slots=True)
class _PathResolution:
    """Every shortest declared path between two endpoints, left to right."""

    alternatives: tuple[tuple[tuple[EdgeType, Orientation], ...], ...]


type _Resolution = _EdgeResolution | _PathResolution


class _Binder:
    """One bind of one query; accumulates the parameter values in textual order."""

    def __init__(self, text: str, schema: Schema, params: Mapping[str, object]) -> None:
        self._text = text
        self._schema = schema
        self._params = params
        self._values: list[object] = []
        self._node_slots: list[NodePat] = []
        self._rel_slots: list[_RelSlot] = []
        self._node_slot_by_key: dict[tuple[int, int], int] = {}
        self._rel_slot_by_key: dict[tuple[int, int], int] = {}
        self._node_candidates: list[tuple[NodeType, ...]] = []
        self._rel_allowed: list[tuple[EdgeType, ...]] = []
        self._resolutions: list[_Resolution] = []
        self._inline = True

    # ---------------------------------------------------------------- the query

    def bind(self, query: Query) -> Bound:
        matches: list[Match] = []
        target_return: Return | None = None
        for clause in query.clauses:
            match clause:
                case Create():
                    raise UnsupportedCypherError(
                        "CREATE is not supported yet", query=self._text, span=clause.span
                    )
                case Match():
                    matches.append(clause)
                case Return():
                    target_return = clause
        for match_clause in matches:
            if match_clause.optional:
                raise UnsupportedCypherError(
                    "OPTIONAL MATCH is not supported yet",
                    query=self._text,
                    span=match_clause.span,
                )
        if len(matches) > 1:
            raise UnsupportedCypherError(
                "multiple MATCH clauses are not supported yet",
                query=self._text,
                span=matches[1].span,
            )
        if target_return is None:
            raise CypherSemanticError(
                "a query must end with RETURN", query=self._text, span=query.span
            )
        pattern = matches[0] if matches else None
        nodes, rels, inferred, predicates, variables = self._pattern(pattern)
        target = variables.get(target_return.var.text)
        if target is None:
            raise CypherSemanticError(
                f"unknown variable {target_return.var.text}",
                query=self._text,
                span=target_return.var.span,
                hint=_DECLARE_IN_MATCH,
            )
        return Bound(target, nodes, rels, inferred, _conjunction(predicates), tuple(self._values))

    def _pattern(
        self, clause: Match | None
    ) -> tuple[
        tuple[BNode, ...], tuple[BRel, ...], tuple[BInferred, ...], list[BExpr], dict[str, BNode]
    ]:
        """Flatten, resolve and build the pattern; returns the bound parts and named nodes."""
        if clause is None:
            return (), (), (), [], {}
        if clause.where is not None:
            raise UnsupportedCypherError(
                "WHERE is not supported yet", query=self._text, span=clause.where.span
            )
        elements = sum(len(path.elements) for path in clause.paths)
        limit = self._schema.limits.max_pattern_size
        if elements > limit:
            raise LimitExceededError(
                f"pattern has {elements} elements; max_pattern_size is {limit}",
                query=self._text,
                span=clause.span,
            )
        self._flatten(clause)
        self._infer()
        return self._build(clause, limit)

    # ---------------------------------------------------------------- flattening

    def _flatten(self, clause: Match) -> None:
        """Turn the paths into node and relationship slots, reusing a variable's slot."""
        variables: dict[str, int] = {}
        for path_index, path in enumerate(clause.paths):
            for index, element in enumerate(path.elements):
                if not isinstance(element, NodePat):
                    continue
                key = (path_index, index)
                reused = element.var.text if element.var is not None else None
                if reused is not None and reused in variables:
                    slot = variables[reused]
                    self._check_reused_label(self._node_slots[slot], element)
                else:
                    slot = len(self._node_slots)
                    self._node_slots.append(element)
                    if reused is not None:
                        variables[reused] = slot
                self._node_slot_by_key[key] = slot
        relation_variables: set[str] = set()
        for path_index, path in enumerate(clause.paths):
            for index, element in enumerate(path.elements):
                if not isinstance(element, RelPat):
                    continue
                if element.var is not None:
                    if element.var.text in relation_variables:
                        raise UnsupportedCypherError(
                            "reusing a relationship variable is not supported yet",
                            query=self._text,
                            span=element.var.span,
                        )
                    relation_variables.add(element.var.text)
                self._rel_slot_by_key[(path_index, index)] = len(self._rel_slots)
                self._rel_slots.append(
                    _RelSlot(
                        element,
                        self._node_slot_by_key[(path_index, index - 1)],
                        self._node_slot_by_key[(path_index, index + 1)],
                        self._candidate_edges(element),
                    )
                )

    def _check_reused_label(self, first: NodePat, second: NodePat) -> None:
        if not first.labels or not second.labels:
            return
        if first.labels[0].text != second.labels[0].text:
            subject = second.var.text if second.var is not None else "a node"
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=second.labels[0].span,
                hint="give each node one label",
            )

    def _candidate_edges(self, pattern: RelPat) -> tuple[EdgeType, ...]:
        if len(pattern.types) > 1:
            raise UnsupportedCypherError(
                "a relationship with several types is not supported yet",
                query=self._text,
                span=pattern.types[1].span,
            )
        if pattern.types:
            wanted = pattern.types[0].text
            return tuple(edge for edge in self._schema.edges if edge.type == wanted)
        return self._schema.edges

    # ---------------------------------------------------------------- inference

    def _infer(self) -> None:
        """Narrow node types with the declared edges to a fixpoint, then resolve relationships."""
        self._node_candidates = [self._initial_candidates(pattern) for pattern in self._node_slots]
        self._rel_allowed = [slot.candidates for slot in self._rel_slots]
        for _ in range(self._schema.limits.max_pattern_size):
            if not self._narrow():
                break
        for index, slot in enumerate(self._rel_slots):
            if slot.pattern.types and not self._rel_allowed[index]:
                raise self._no_edge(slot)
        for index, pattern in enumerate(self._node_slots):
            if pattern.labels:
                continue
            candidates = self._node_candidates[index]
            if len(candidates) == 1:
                continue
            subject = pattern.var.text if pattern.var is not None else "the pattern"
            listed = " or ".join(f":{node.label}" for node in candidates) or "none declared"
            raise CypherSemanticError(
                f"cannot tell which node type {subject} is: {listed}",
                query=self._text,
                span=pattern.span,
                hint="add a label",
            )
        self._resolutions = [
            self._resolve(slot, index) for index, slot in enumerate(self._rel_slots)
        ]

    def _narrow(self) -> bool:
        changed = False
        for index, slot in enumerate(self._rel_slots):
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
            if narrowed != self._rel_allowed[index]:
                self._rel_allowed[index] = narrowed
                changed = True
        for index, pattern in enumerate(self._node_slots):
            if pattern.labels:
                continue
            allowed: list[NodeType] = []
            constrained = False
            for slot_index, slot in enumerate(self._rel_slots):
                if index not in (slot.left, slot.right) or not self._rel_allowed[slot_index]:
                    continue
                constrained = True
                for edge in self._rel_allowed[slot_index]:
                    allowed.extend(
                        _endpoint_types(edge, index == slot.left, slot.pattern.direction)
                    )
            if not constrained:
                continue
            narrowed_nodes = _only(self._node_candidates[index], allowed)
            if narrowed_nodes != self._node_candidates[index]:
                self._node_candidates[index] = narrowed_nodes
                changed = True
        return changed

    def _initial_candidates(self, pattern: NodePat) -> tuple[NodeType, ...]:
        if len(pattern.labels) > 1:
            first, second = pattern.labels[0], pattern.labels[1]
            subject = pattern.var.text if pattern.var is not None else "a node"
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=(first.span[0], second.span[1]),
                hint="give each node one label",
            )
        if pattern.labels:
            return (self._find_node_type(pattern.labels[0]),)
        return self._schema.nodes

    def _resolve(self, slot: _RelSlot, index: int) -> _Resolution:
        allowed = self._rel_allowed[index]
        if len(allowed) > 1:
            subject = slot.pattern.var.text if slot.pattern.var is not None else "the relationship"
            listed = " or ".join(f":{edge.type}" for edge in _unique_types(allowed))
            raise CypherSemanticError(
                f"cannot tell which relationship type {subject} is: {listed}",
                query=self._text,
                span=slot.pattern.span,
                hint="add a type",
            )
        if len(allowed) == 1:
            edge = allowed[0]
            return _EdgeResolution(edge, self._orientations(edge, slot))
        left = self._node_candidates[slot.left][0]
        right = self._node_candidates[slot.right][0]
        return _PathResolution(self._paths(left, right, slot.pattern))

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

    def _no_edge(self, slot: _RelSlot) -> CypherSemanticError:
        patterns = self._node_slots
        left_label = _labels(self._node_candidates[slot.left], patterns[slot.left])
        right_label = _labels(self._node_candidates[slot.right], patterns[slot.right])
        wanted = slot.pattern.types[0]
        declared = tuple(edge for edge in self._schema.edges if edge.type == wanted.text)
        if not declared:
            types = _unique_types(self._schema.edges)
            return CypherSemanticError(
                f"unknown relationship :{wanted.text}",
                query=self._text,
                span=wanted.span,
                hint=did_you_mean(wanted.text, (edge.type for edge in types), prefix=":"),
            )
        hint = "; ".join(
            f":{edge.source.label} joins :{edge.target.label} on {_columns(edge, edge.source)}"
            for edge in declared
        )
        return CypherSemanticError(
            f"relationship :{wanted.text} does not connect {left_label} and {right_label}",
            query=self._text,
            span=slot.pattern.span,
            hint=hint,
        )

    # ---------------------------------------------------------------- inferred paths

    def _paths(
        self, start: NodeType, goal: NodeType, pattern: RelPat
    ) -> tuple[tuple[tuple[EdgeType, Orientation], ...], ...]:
        """Every shortest declared path from `start` to `goal`, or the documented error."""
        limit = self._schema.limits.max_path_length
        found = self._search(start, goal, pattern.direction, limit)
        if found:
            return found
        distance = self._search(start, goal, pattern.direction, len(self._schema.nodes))
        shortest = len(distance[0]) if distance else None
        if shortest is not None and shortest > limit:
            raise LimitExceededError(
                f"shortest path from :{start.label} to :{goal.label} is {shortest} "
                f"relationships; max_path_length is {limit}",
                query=self._text,
                span=pattern.span,
                hint=f"raise Limits(max_path_length={shortest}) or declare an Edge between "
                f":{start.label} and :{goal.label}",
            )
        raise CypherSemanticError(
            f"no relationship connects :{start.label} and :{goal.label}",
            query=self._text,
            span=pattern.span,
            hint=self._fk_hint(start, goal),
        )

    def _search(
        self, start: NodeType, goal: NodeType, direction: Direction, limit: int
    ) -> tuple[tuple[tuple[EdgeType, Orientation], ...], ...]:
        """Breadth-first over declared edges; all shortest simple paths, symmetries deduped."""
        frontier: list[
            tuple[NodeType, tuple[tuple[EdgeType, Orientation], ...], frozenset[str]]
        ] = [(start, (), frozenset({start.label}))]
        indexes = {id(edge): index for index, edge in enumerate(self._schema.edges)}
        seen: set[tuple[tuple[int, str], ...]] = set()
        for _ in range(limit):
            found: list[tuple[tuple[EdgeType, Orientation], ...]] = []
            expanded: list[
                tuple[NodeType, tuple[tuple[EdgeType, Orientation], ...], frozenset[str]]
            ] = []
            for node, steps, visited in frontier:
                for edge, orientation, other in self._steps(node, direction):
                    if other.label in visited:
                        continue
                    step = (*steps, (edge, orientation))
                    if other.label == goal.label:
                        key = _canonical(step, indexes, direction)
                        if key not in seen:
                            seen.add(key)
                            found.append(step)
                    else:
                        expanded.append((other, step, visited | {other.label}))
            if found:
                return tuple(found)
            frontier = expanded
        return ()

    def _steps(
        self, node: NodeType, direction: Direction
    ) -> tuple[tuple[EdgeType, Orientation, NodeType], ...]:
        steps: list[tuple[EdgeType, Orientation, NodeType]] = []
        for edge in self._schema.edges:
            if direction is not Direction.IN and edge.source.label == node.label:
                steps.append((edge, Orientation.FORWARD, edge.target))
            if direction is not Direction.OUT and edge.target.label == node.label:
                steps.append((edge, Orientation.BACKWARD, edge.source))
        return tuple(steps)

    def _fk_hint(self, start: NodeType, goal: NodeType) -> str:
        joins = self._joins(start)
        if goal.label != start.label:
            joins = "; ".join(part for part in (joins, self._joins(goal)) if part)
        return joins or _NO_EDGE.format(start.label, goal.label)

    def _joins(self, node: NodeType) -> str:
        parts: list[str] = []
        for edge in self._schema.edges:
            if edge.source.label == node.label:
                parts.append(
                    f":{edge.source.label} joins :{edge.target.label} on "
                    f"{_columns(edge, edge.source)}"
                )
            elif edge.target.label == node.label:
                parts.append(
                    f":{edge.target.label} joins :{edge.source.label} on "
                    f"{_columns(edge, edge.target)}"
                )
        return "; ".join(parts)

    # ---------------------------------------------------------------- building

    def _build(
        self, clause: Match, limit: int
    ) -> tuple[
        tuple[BNode, ...], tuple[BRel, ...], tuple[BInferred, ...], list[BExpr], dict[str, BNode]
    ]:
        self._inline = all(
            not isinstance(resolution, _PathResolution) or len(resolution.alternatives) == 1
            for resolution in self._resolutions
        )
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        predicates: list[BExpr] = []
        variables: dict[str, BNode] = {}
        built: dict[int, BNode] = {}
        reserved: dict[tuple[int, int], int] = {}
        next_node = 0
        next_rel = 0
        for path_index, path in enumerate(clause.paths):
            for index, element in enumerate(path.elements):
                match element:
                    case NodePat():
                        slot = self._node_slot_by_key[(path_index, index)]
                        node = built.get(slot)
                        if node is None:
                            node_id = reserved.pop((path_index, index), next_node)
                            node = BNode(node_id, self._node_candidates[slot][0])
                            next_node = max(next_node, node_id + 1)
                            built[slot] = node
                            nodes.append(node)
                        predicates.extend(self._node_properties(node, element))
                        if element.var is not None:
                            variables[element.var.text] = node
                    case RelPat():
                        next_node, next_rel = self._relationship(
                            path_index,
                            index,
                            built,
                            reserved,
                            nodes,
                            rels,
                            inferred,
                            predicates,
                            next_node,
                            next_rel,
                        )
        if len(nodes) + len(rels) > limit:
            raise LimitExceededError(
                f"pattern has {len(nodes) + len(rels)} elements; max_pattern_size is {limit}",
                query=self._text,
                span=clause.span,
            )
        for relation in inferred:
            for alternative in relation.alternatives:
                total = len(nodes) + len(rels) + len(alternative.nodes) + len(alternative.rels)
                if total > limit:
                    raise LimitExceededError(
                        f"pattern has {total} elements; max_pattern_size is {limit}",
                        query=self._text,
                        span=clause.span,
                    )
        nodes.sort(key=lambda node: node.id)
        return tuple(nodes), tuple(rels), tuple(inferred), predicates, variables

    # Long parameter list: one relationship step threads the whole build state.
    def _relationship(
        self,
        path_index: int,
        index: int,
        built: dict[int, BNode],
        reserved: dict[tuple[int, int], int],
        nodes: list[BNode],
        rels: list[BRel],
        inferred: list[BInferred],
        predicates: list[BExpr],
        next_node: int,
        next_rel: int,
    ) -> tuple[int, int]:
        """Build the nodes and edges one relationship element stands for."""
        slot_index = self._rel_slot_by_key[(path_index, index)]
        resolution = self._resolutions[slot_index]
        pattern = self._rel_slots[slot_index].pattern
        right_slot = self._node_slot_by_key[(path_index, index + 1)]
        right_key = (path_index, index + 1)
        previous = built[self._node_slot_by_key[(path_index, index - 1)]]
        right_id = built[right_slot].id if right_slot in built else None
        match resolution:
            case _EdgeResolution(edge=edge, orientations=orientations):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                rel = BRel(next_rel, edge, previous.id, right_id, orientations, carrier(edge))
                next_rel += 1
                rels.append(rel)
                predicates.extend(self._rel_properties(rel, pattern))
            case _PathResolution(alternatives=alternatives):
                if pattern.props:
                    raise UnsupportedCypherError(
                        "a property map on an inferred path is not supported yet",
                        query=self._text,
                        span=pattern.span,
                    )
                if not self._inline:
                    if right_id is None:
                        right_id = next_node
                        reserved[right_key] = right_id
                        next_node += 1
                    paths: list[BPath] = []
                    for steps in alternatives:
                        ids = list(range(next_node, next_node + len(steps) - 1))
                        next_node += len(steps) - 1
                        paths.append(self._chain([previous.id, *ids, right_id], steps, next_rel))
                        next_rel += len(steps)
                    inferred.append(BInferred(previous.id, right_id, tuple(paths)))
                else:
                    steps = alternatives[0]
                    ids = list(range(next_node, next_node + len(steps) - 1))
                    next_node += len(steps) - 1
                    if right_id is None:
                        right_id = next_node
                        reserved[right_key] = right_id
                        next_node += 1
                    built_path = self._chain([previous.id, *ids, right_id], steps, next_rel)
                    next_rel += len(steps)
                    nodes.extend(built_path.nodes)
                    rels.extend(built_path.rels)
        return next_node, next_rel

    def _chain(
        self, chain: list[int], steps: tuple[tuple[EdgeType, Orientation], ...], first: int
    ) -> BPath:
        """Build the intermediate nodes and edges of one path; `chain` ends at the right node."""
        intermediate: list[BNode] = []
        rels: list[BRel] = []
        for step_index, (edge, orientation) in enumerate(steps):
            node_id = chain[step_index + 1]
            if step_index < len(steps) - 1:
                intermediate.append(
                    BNode(
                        node_id,
                        edge.target if orientation is Orientation.FORWARD else edge.source,
                    )
                )
            rels.append(
                BRel(
                    first + step_index,
                    edge,
                    chain[step_index],
                    node_id,
                    frozenset({orientation}),
                    carrier(edge),
                    declared=False,
                )
            )
        return BPath(tuple(intermediate), tuple(rels))

    def _node_properties(self, node: BNode, pattern: NodePat) -> list[BExpr]:
        predicates: list[BExpr] = []
        seen: set[str] = set()
        for entry in pattern.props:
            key = entry.key.text
            if key in seen:
                raise CypherSemanticError(
                    f"duplicate property {key}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = node.node_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {key} on :{node.node_type.label}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._property_hint(node.node_type, key),
                )
            predicates.append(self._equality(BNodeRef(node.id), column, entry.value))
        return predicates

    def _rel_properties(self, rel: BRel, pattern: RelPat) -> list[BExpr]:
        if not pattern.props:
            return []
        owner = self._rel_owner(rel, pattern)
        predicates: list[BExpr] = []
        seen: set[str] = set()
        for entry in pattern.props:
            key = entry.key.text
            if key in seen:
                raise CypherSemanticError(
                    f"duplicate property {key}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = rel.edge_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {key} on :{rel.edge_type.type}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._rel_property_hint(rel.edge_type, key),
                )
            predicates.append(self._equality(owner, column, entry.value))
        return predicates

    def _rel_owner(self, rel: BRel, pattern: RelPat) -> BOwner:
        if rel.carrier is Carrier.OWN:
            return BRelRef(rel.id)
        if len(rel.orientations) > 1:
            raise CypherSemanticError(
                "a property map on this relationship needs one direction",
                query=self._text,
                span=pattern.span,
                hint="give it -> or <-",
            )
        orientation = next(iter(rel.orientations))
        if rel.carrier is Carrier.SOURCE:
            return BNodeRef(rel.left if orientation is Orientation.FORWARD else rel.right)
        return BNodeRef(rel.right if orientation is Orientation.FORWARD else rel.left)

    def _find_node_type(self, name: Name) -> NodeType:
        for node in self._schema.nodes:
            if node.label == name.text:
                return node
        labels = [node.label for node in self._schema.nodes]
        raise CypherSemanticError(
            f"unknown label :{name.text}",
            query=self._text,
            span=name.span,
            hint=did_you_mean(name.text, labels, prefix=":"),
        )

    def _property_hint(self, node_type: NodeType, key: str) -> str | None:
        if key in node_type.key:
            return f"`{key}` is the primary key of {node_type.label}; add it to properties"
        return did_you_mean(key, node_type.properties.keys())

    def _rel_property_hint(self, edge_type: EdgeType, key: str) -> str | None:
        if key in edge_type.key:
            return f"`{key}` identifies one :{edge_type.type} relationship; add it to properties"
        return did_you_mean(key, edge_type.properties.keys())

    def _equality(self, owner: BOwner, column: Column, expr: Expr) -> BExpr:
        expected = pg_type(column.type)
        column_ref = BCol(owner, column.name, expected)
        match expr:
            case Lit(value=value):
                if _fits(value, column.type) and not _is_nan(value):
                    return BCmp(column_ref, self._value(value, expected))
                return _null_fold(column_ref)
            case Param(name=name, span=span):
                if name not in self._params:
                    raise ParameterError(
                        f"missing parameter ${name}",
                        query=self._text,
                        span=span,
                        hint=f'pass it in params: to_sql(cypher, {{"{name}": ...}})',
                    )
                argument = self._params[name]
                if not _fits(argument, column.type):
                    raise ParameterError(
                        f"parameter ${name} is not a valid {_property_type_label(column.type)}",
                        query=self._text,
                        span=span,
                    )
                if _is_nan(argument):
                    return _null_fold(column_ref)
                return BCmp(column_ref, self._value(argument, expected))
            case _:
                raise UnsupportedCypherError(
                    "a property map value must be a literal or a $parameter",
                    query=self._text,
                    span=expr.span,
                )

    def _value(self, value: object, property_type: PgType) -> BValue:
        self._values.append(value)
        return BValue(len(self._values) - 1, property_type)


def _conjunction(predicates: list[BExpr]) -> BExpr:
    if not predicates:
        return BConst(ConstValue.TRUE)
    if len(predicates) == 1:
        return predicates[0]
    return BAnd(tuple(predicates))


def _null_fold(column: BCol) -> BExpr:
    """False on a non-null row, null on a null one, matching Cypher's comparison to null."""
    return BNullFold(column)


def _labels(candidates: tuple[NodeType, ...], pattern: NodePat) -> str:
    if len(candidates) == 1:
        return f":{candidates[0].label}"
    return pattern.var.text if pattern.var is not None else "the node"


def _columns(edge: EdgeType, side: NodeType) -> str:
    """The foreign-key columns that relate the two labels, for the error hint.

    A join table has a column pointing at each end, so the answer depends on the side asked
    about; a foreign key lives in one end's row, so that column set is the answer either way.
    """
    match carrier(edge):
        case Carrier.TARGET:
            columns = edge.source_columns
        case Carrier.SOURCE:
            columns = edge.target_columns
        case _:
            columns = (
                edge.source_columns if side.label == edge.source.label else edge.target_columns
            )
    return ", ".join(f"{quote_ident(edge.table)}.{quote_ident(column)}" for column in columns)


def _only(candidates: tuple[NodeType, ...], allowed: list[NodeType]) -> tuple[NodeType, ...]:
    labels = {node.label for node in allowed}
    return tuple(node for node in candidates if node.label in labels)


def _unique_types(edges: tuple[EdgeType, ...]) -> tuple[EdgeType, ...]:
    seen: set[str] = set()
    unique: list[EdgeType] = []
    for edge in edges:
        if edge.type not in seen:
            seen.add(edge.type)
            unique.append(edge)
    return tuple(unique)


def _endpoint_types(edge: EdgeType, is_left: bool, direction: Direction) -> tuple[NodeType, ...]:
    """The types this edge allows on one side of a relationship pattern."""
    if direction is Direction.OUT:
        return (edge.source,) if is_left else (edge.target,)
    if direction is Direction.IN:
        return (edge.target,) if is_left else (edge.source,)
    return (edge.source, edge.target)


def _connects(
    edge: EdgeType,
    left: tuple[NodeType, ...],
    right: tuple[NodeType, ...],
    direction: Direction,
) -> bool:
    left_labels = {node.label for node in left}
    right_labels = {node.label for node in right}
    forward = edge.source.label in left_labels and edge.target.label in right_labels
    backward = edge.source.label in right_labels and edge.target.label in left_labels
    match direction:
        case Direction.OUT:
            return forward
        case Direction.IN:
            return backward
        case _:
            return forward or backward


def _canonical(
    steps: tuple[tuple[EdgeType, Orientation], ...],
    indexes: dict[int, int],
    direction: Direction,
) -> tuple[tuple[int, str], ...]:
    """A path key that is stable under reversal for undirected patterns."""
    forward = tuple((indexes[id(edge)], str(orientation)) for edge, orientation in steps)
    if direction is Direction.BOTH:
        backwards = tuple(
            (indexes[id(edge)], _flip(orientation).value) for edge, orientation in reversed(steps)
        )
        return min(forward, backwards)
    return forward


def _flip(orientation: Orientation) -> Orientation:
    return Orientation.BACKWARD if orientation is Orientation.FORWARD else Orientation.FORWARD


def _is_nan(value: object) -> bool:
    if isinstance(value, float):
        return math.isnan(value)
    if isinstance(value, Decimal):
        return value.is_nan()
    return False


def _fits(value: object, property_type: PropertyType) -> bool:
    """Whether `value` fits the declared property type, per the api.md table."""
    if value is None:
        return True
    if property_type is str:
        return isinstance(value, str) and _str_fits(value)
    if property_type is bool:
        return isinstance(value, bool)
    if property_type is int:
        return _int_fits(value)
    if property_type is float:
        return isinstance(value, float) or _int_fits(value)
    if property_type is Decimal:
        return _decimal_fits(value)
    if property_type is date:
        return isinstance(value, date) and not isinstance(value, datetime)
    if property_type is datetime:
        return isinstance(value, datetime)
    if property_type is UUID:
        return isinstance(value, UUID)
    return False


def _str_fits(value: str) -> bool:
    if "\x00" in value:
        return False
    try:
        value.encode("utf-8")
    except UnicodeEncodeError:
        return False
    return True


def _int_fits(value: object) -> bool:
    return (
        isinstance(value, int) and not isinstance(value, bool) and _INT64_MIN <= value <= _INT64_MAX
    )


def _decimal_fits(value: object) -> bool:
    if _int_fits(value):
        return True
    if not isinstance(value, Decimal):
        return False
    if value.is_nan():
        return True
    if value.is_infinite():
        return False
    digits = value.as_tuple().digits
    exponent = value.as_tuple().exponent
    if not isinstance(exponent, int):
        return False
    whole = max(len(digits) + exponent, 0)
    fraction = max(-exponent, 0)
    return whole <= _DECIMAL_PRECISION and fraction <= _DECIMAL_SCALE
