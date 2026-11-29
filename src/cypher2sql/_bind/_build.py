"""One `MATCH` path becomes bound IR: nodes, relationships, trails and their properties.

The slots the resolver filled are laid out into `BNode`/`BRel`/`BPath` forms with their inline
property predicates, uniqueness trails and inferred expansions; a subquery body is built into its
own body with the enclosing names visible to it. Nothing here writes SQL or names an alias."""

from __future__ import annotations

from typing import cast

from cypher2sql._ast import (
    And,
    ExistsSubquery,
    Expr,
    Length,
    Name,
    NodePat,
    Path,
    PatternPredicate,
    RelPat,
    Where,
)
from cypher2sql._errors import (
    CypherSemanticError,
    LimitExceededError,
    Span,
    UnsupportedCypherError,
    _limit_hint,
    bounded_text,
)
from cypher2sql._ir import (
    BExpr,
    BInferred,
    BNode,
    BNodeRef,
    BPath,
    BRecursive,
    BRel,
    BTrail,
    BUntypedRecursive,
    Orientation,
    carrier,
    edge_identity,
    walk_identities,
)
from cypher2sql._schema import (
    EdgeType,
)

from ._base import (
    _PATTERN_VARIABLE_HINT,
    _Chain,
    _EdgeResolution,
    _ExpansionResolution,
    _NodeSlot,
    _Parts,
    _PathResolution,
    _RecursiveResolution,
    _RelSlot,
    _UntypedResolution,
)
from ._edges import _as_chain, _deepest, _hop, _zero_left_key
from ._patterns import _Patterns


def _constraint_groups(expr: Expr) -> tuple[tuple[Path, ...], ...]:
    """The pattern groups a `WHERE` contributes to its clause's type inference.

    Only a pattern in *positive* conjunctive position constrains anything: `(n)-[:T]->()` says
    `n` can be `:T`'s source, while `NOT (n)-[:T]->()` and `a OR b` say nothing (a node of
    another label simply satisfies the negation). Groups are flattened into the clause's slot
    machine, never built, so they only narrow labels and are charged by their own bodies.
    """
    match expr:
        case And(items=items):
            return tuple(group for item in items for group in _constraint_groups(item))
        case PatternPredicate(path=path):
            return ((path,),)
        case ExistsSubquery(clauses=clauses):
            body: tuple[Path, ...] = tuple(path for clause in clauses for path in clause.paths)
            nested = tuple(
                group
                for clause in clauses
                if clause.where is not None
                for group in _constraint_groups(clause.where.expr)
            )
            return (body, *nested)
        case _:
            return ()


class _Build(_Patterns):
    """Building bound IR out of resolved pattern slots."""

    def _pattern(self, paths: tuple[Path, ...], where: Where | None, span: Span) -> _Parts:
        """Flatten, resolve and build one clause; the parts, names, trails and satisfiability.

        The `WHERE`'s positive pattern predicates and `EXISTS` bodies are flattened *first*, as
        constraint-only slots: an unlabeled node in `MATCH` is narrowed by the pattern that
        filters it, exactly as a JOIN would. They are never built here, so they are charged when
        their own body is bound — once, against the same `max_pattern_size`.
        """
        elements = sum(len(path.elements) for path in paths)
        limit = self._schema.limits.max_pattern_size
        self._used += elements
        if self._used > limit:
            raise LimitExceededError(
                f"pattern has {self._used} elements; max_pattern_size is {limit}",
                query=self._text,
                span=span,
                hint=_limit_hint("max_pattern_size", "write a shorter pattern"),
            )
        constraints = () if where is None else _constraint_groups(where.expr)
        self._flatten(paths, constraints)
        charged = self._check_expansions(self._used, paths, span)
        self._infer()
        return self._build(paths, span, limit, charged)

    def _flatten(
        self, paths: tuple[Path, ...], constraints: tuple[tuple[Path, ...], ...] = ()
    ) -> None:
        """Turn the paths into node and relationship slots, reusing a variable's slot.

        Every label and type position is resolved here, before inference, so a `$param` selector
        is already the declared name the rest of the binder reasons about. A relationship whose
        length is exactly `*0..0` adds no slot: its right node *is* its left node. A variable a
        previous clause declared names the node it already names: the pattern element constrains
        that node (one static label, so a different label is a semantic error), it does not add a
        second one.

        Each constraint group is one predicate's pattern (or one `EXISTS` body) and gets its own
        copy of the names: a variable it declares is local to it, so two subqueries may both use
        `m` without meeting. A name it only *reuses* is the outer one, which is what correlates.
        """
        variables: dict[str, int] = {}
        self._flatten_paths(paths, 0, variables, constraint=False)
        first = len(paths)
        for group in constraints:
            self._flatten_paths(group, first, dict(variables), constraint=True)
            first += len(group)

    def _flatten_paths(
        self,
        paths: tuple[Path, ...],
        first_path: int,
        variables: dict[str, int],
        *,
        constraint: bool,
    ) -> None:
        """Flatten one group of paths, starting at pattern position `first_path`."""
        zero_relationships: set[tuple[int, int]] = set()
        for offset, path in enumerate(paths):
            path_index = first_path + offset
            for index, element in enumerate(path.elements):
                if not isinstance(element, NodePat):
                    continue
                key = (path_index, index)
                left_key = _zero_left_key(path.elements, path_index, index)
                if left_key is not None:
                    zero_relationships.add((path_index, index - 1))
                    self._unify_zero_node(key, left_key, element, variables)
                    continue
                reused = element.var.text if element.var is not None else None
                slot = _NodeSlot(element, self._node_label(element), constraint)
                if reused is not None and reused in variables:
                    first = variables[reused]
                    self._check_reused_label(self._node_slots[first].label, slot)
                elif element.var is not None and reused in self._variables:
                    slot.bound = self._reuse(element.var, slot.label)
                    group = self._optional_of.get(element.var.text)
                    if group is not None and self._optional_group is None:
                        # A mandatory pattern element naming a variable an earlier OPTIONAL
                        # MATCH may leave unbound requires it to be present: a bare `(b)` is a
                        # node pattern, and NULL is not a node. An optional clause naming it
                        # does not: its expansion simply matches nothing for a null variable.
                        self._present_groups.add(group)
                    first = len(self._node_slots)
                    self._node_slots.append(slot)
                    variables[element.var.text] = first
                else:
                    if reused is not None and self._refuse_new and not constraint:
                        raise self._unknown_variable(
                            reused,
                            element.var.span if element.var else element.span,
                            _PATTERN_VARIABLE_HINT,
                        )
                    first = len(self._node_slots)
                    self._node_slots.append(slot)
                    if reused is not None:
                        variables[reused] = first
                self._node_slot_by_key[key] = first
        relation_variables: set[str] = set()
        for offset, path in enumerate(paths):
            path_index = first_path + offset
            for index, element in enumerate(path.elements):
                if not isinstance(element, RelPat):
                    continue
                if element.var is not None:
                    # A name an earlier clause gave a relationship would mean that same row;
                    # binding it afresh would silently drop the equality, so it is refused too.
                    if element.var.text in self._rel_vars:
                        bound_in = "an earlier clause"
                    elif element.var.text in relation_variables:
                        bound_in = "this clause"
                    else:
                        bound_in = None
                    if bound_in is not None and not constraint:
                        raise UnsupportedCypherError(
                            f"relationship variable {bounded_text(element.var.text)} is already "
                            f"bound in {bound_in}",
                            query=self._text,
                            span=element.var.span,
                            hint="give the second occurrence a new variable — cypher2sql does not "
                            "compile the equality a reused relationship variable implies",
                        )
                    if bound_in is None and self._refuse_new and not constraint:
                        raise self._unknown_variable(
                            element.var.text, element.var.span, _PATTERN_VARIABLE_HINT
                        )
                    relation_variables.add(element.var.text)
                if (path_index, index) in zero_relationships:
                    self._zero_relationship(element)
                    continue
                type_name = self._rel_type(element)
                unsat, bound = self._check_length(element)
                self._rel_slot_by_key[(path_index, index)] = len(self._rel_slots)
                self._rel_slots.append(
                    _RelSlot(
                        element,
                        type_name,
                        path_index,
                        self._node_slot_by_key[(path_index, index - 1)],
                        self._node_slot_by_key[(path_index, index + 1)],
                        self._candidate_edges(type_name),
                        unsat,
                        bound,
                        constraint=constraint,
                    )
                )

    def _build(self, paths: tuple[Path, ...], span: Span, limit: int, charged: int) -> _Parts:
        # Constraint-only slots are a predicate's own pattern, bound later by `_exists_body`;
        # their resolution is an empty `_PathResolution` and says nothing about this clause's
        # paths. Counting them would turn one inline inferred path into a row-nested `EXISTS`
        # just because an unrelated pattern predicate is written beside it.
        self._inline = all(
            slot.constraint
            or not isinstance(resolution, _PathResolution)
            or len(resolution.alternatives) == 1
            for slot, resolution in zip(self._rel_slots, self._resolutions, strict=True)
        )
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        recursive: list[BRecursive | BUntypedRecursive] = []
        trails: list[BTrail] = []
        properties: list[BExpr] = []
        built: dict[int, BNode] = {}
        reserved: dict[tuple[int, int], int] = {}
        next_node = self._next_node
        next_rel = self._next_rel
        for path_index, path in enumerate(paths):
            trail_rels: list[BRel] = []
            trail_expansions: list[int] = []
            trail_recursions: list[int] = []
            for index, element in enumerate(path.elements):
                match element:
                    case NodePat():
                        slot = self._node_slot_by_key[(path_index, index)]
                        node = built.get(slot)
                        if node is None:
                            bound = self._node_slots[slot].bound
                            if bound is not None:
                                # Declared by an earlier clause: the element names that node.
                                node = bound
                            else:
                                node_id = reserved.pop((path_index, index), next_node)
                                node = BNode(node_id, self._node_candidates[slot][0])
                                next_node = max(next_node, node_id + 1)
                                nodes.append(node)
                            built[slot] = node
                        properties.extend(self._node_properties(node, element))
                        if element.var is not None:
                            self._declare(element.var, element.var.text in self._rel_vars)
                            self._variables[element.var.text] = node
                    case RelPat():
                        slot_index = self._rel_slot_by_key.get((path_index, index))
                        if slot_index is None:
                            # `*0..0`: the right node is already the left node, no row read.
                            if element.var is not None:
                                self._declare(element.var, element.var.text in self._variables)
                                self._rel_vars[element.var.text] = (None, element)
                            continue
                        rels_before, inferred_before = len(rels), len(inferred)
                        recursive_before = len(recursive)
                        next_node, next_rel = self._relationship(
                            path_index,
                            index,
                            built,
                            reserved,
                            nodes,
                            rels,
                            inferred,
                            recursive,
                            properties,
                            next_node,
                            next_rel,
                        )
                        trail_rels.extend(rels[rels_before:])
                        for created_index in range(inferred_before, len(inferred)):
                            trail_expansions.append(created_index)
                            self._inferred_slot[created_index] = slot_index
                        for created_index in range(recursive_before, len(recursive)):
                            trail_recursions.append(created_index)
                            self._recursive_slot[created_index] = slot_index
                        if element.var is not None:
                            self._declare(element.var, element.var.text in self._variables)
                            resolution = self._resolutions[slot_index]
                            created = rels[-1] if isinstance(resolution, _EdgeResolution) else None
                            self._rel_vars[element.var.text] = (created, element)
            trails.append(
                BTrail(
                    tuple(trail_rels),
                    tuple(trail_expansions),
                    tuple(trail_recursions),
                    self._clause,
                )
            )
        self._next_node = next_node
        self._next_rel = next_rel
        self._reject_shared_inferred_rows(trails, inferred, recursive)
        # Expansions were charged exactly by `_check_expansions`; what can still grow here is an
        # untyped relationship's inferred alternatives, each emitting its own `EXISTS`.
        total = charged + sum(
            len(alternative.nodes) + len(alternative.rels)
            for index, relation in enumerate(inferred)
            if not self._expanding(index)
            for alternative in relation.alternatives
        )
        if total > limit:
            raise LimitExceededError(
                f"pattern has {total} elements; max_pattern_size is {limit}",
                query=self._text,
                span=span,
                hint=_limit_hint("max_pattern_size", "write a shorter pattern"),
            )
        self._used = total
        nodes.sort(key=lambda node: node.id)
        return _Parts(
            tuple(nodes),
            tuple(rels),
            tuple(inferred),
            tuple(recursive),
            tuple(trails),
            tuple(properties),
            any(slot.unsat for slot in self._rel_slots),
        )

    def _reject_shared_inferred_rows(
        self,
        trails: list[BTrail],
        inferred: list[BInferred],
        recursive: list[BRecursive | BUntypedRecursive],
    ) -> None:
        """Refuse two occurrences in one path whose rows one check cannot compare.

        Every inferred occurrence is its own `EXISTS` (a join expansion) or its own
        `WITH RECURSIVE` walk, so their hop rows cannot be compared: two of them could both read
        the same row and return it. An untyped walk reads every edge it can stand on, so it shares
        a row stream with any other occurrence that reads one of those edges. A trail whose
        occurrences all fit one row stream would need one walk over the whole path, which is not
        built; the pattern is refused rather than compiled with a missing uniqueness check.
        """
        for trail in trails:
            occurrences: list[tuple[int, tuple[tuple[str, str, str], ...], str]] = []
            for index in trail.expansions:
                occurrences.append(
                    (
                        self._inferred_slot[index],
                        tuple(
                            dict.fromkeys(
                                edge_identity(rel.edge_type)
                                for path in inferred[index].alternatives
                                for rel in path.rels
                            )
                        ),
                        "expansion" if self._expanding(index) else "inferred",
                    )
                )
            for index in trail.recursions:
                walk = recursive[index]
                occurrences.append(
                    (
                        self._recursive_slot[index],
                        walk_identities(walk),
                        "untyped" if isinstance(walk, BUntypedRecursive) else "recursive",
                    )
                )
            for position, (first, left, first_kind) in enumerate(occurrences):
                for second, right, second_kind in occurrences[position + 1 :]:
                    shared = set(left) & set(right)
                    if not shared:
                        continue
                    # Written order, never set order: the same query names the same type.
                    name = next(identity[0] for identity in left if identity in shared)
                    walkable = ("expansion", "recursive")
                    if "untyped" in (first_kind, second_kind):
                        if first_kind == second_kind:
                            what = "two untyped variable-length relationships"
                        else:
                            what = (
                                "an untyped variable-length relationship and another "
                                f"[:{name}] relationship"
                            )
                        culprit = second
                        hint = (
                            "use one variable-length relationship per path; the two walks "
                            "cannot share one uniqueness check"
                        )
                    elif first_kind in walkable and second_kind in walkable:
                        what = f"two variable-length [:{name}] relationships"
                        culprit = second
                        hint = (
                            "use one variable-length relationship per path; the two walks "
                            "cannot share one uniqueness check"
                        )
                    elif first_kind in walkable or second_kind in walkable:
                        what = (
                            f"a variable-length [:{name}] relationship and another inferred "
                            f"[:{name}] path"
                        )
                        culprit = first if first_kind in walkable else second
                        hint = (
                            "use one variable-length relationship per path; the two walks "
                            "cannot share one uniqueness check"
                        )
                    else:
                        what = f"two inferred [:{name}] relationships"
                        culprit = second
                        hint = (
                            "use one inferred relationship per path; the two paths "
                            "cannot share one uniqueness check"
                        )
                    slot = self._rel_slots[culprit]
                    length = slot.bound
                    raise UnsupportedCypherError(
                        f"a path with {what} is not supported yet",
                        query=self._text,
                        span=length.span if length is not None else slot.pattern.span,
                        hint=hint,
                    )

    def _expanding(self, index: int) -> bool:
        """Whether these inferred alternatives are the lengths of a `[*a..b]`."""
        return self._rel_slots[self._inferred_slot[index]].pattern.length is not None

    def _declare(self, name: Name, clash: bool) -> None:
        """A node may be named twice in one pattern; a node and a relationship may not share."""
        if clash:
            raise CypherSemanticError(
                f"variable {bounded_text(name.text)} is already declared",
                query=self._text,
                span=name.span,
                hint="give each node and relationship its own name",
            )
        # A name a WITH dropped can be declared again by a later clause; from then on it is not
        # a dropped name any more, so a later unknown reference gets the ordinary hint.
        self._dropped.discard(name.text)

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
        recursive: list[BRecursive | BUntypedRecursive],
        properties: list[BExpr],
        next_node: int,
        next_rel: int,
    ) -> tuple[int, int]:
        """Build the nodes and edges one relationship element stands for."""
        slot_index = self._rel_slot_by_key[(path_index, index)]
        slot = self._rel_slots[slot_index]
        right_slot = self._node_slot_by_key[(path_index, index + 1)]
        right_key = (path_index, index + 1)
        previous = built[self._node_slot_by_key[(path_index, index - 1)]]
        known = self._node_slots[right_slot].bound
        # A node declared by an earlier clause is already known: an element naming it must not
        # reserve a fresh position, which would give the relationship an id no node has.
        right_id = (
            built[right_slot].id
            if right_slot in built
            else (known.id if known is not None else None)
        )
        if slot.unsat:
            # An empty interval matches nothing: reserve the right node so later elements keep
            # their pattern positions; `bind` turns the whole query into `WHERE FALSE`.
            if right_id is None:
                reserved[right_key] = next_node
                next_node += 1
            return next_node, next_rel
        resolution = self._resolutions[slot_index]
        pattern = slot.pattern
        match resolution:
            case _EdgeResolution(edge=edge, orientations=orientations):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                rel = BRel(next_rel, edge, previous.id, right_id, orientations, carrier(edge))
                next_rel += 1
                rels.append(rel)
                properties.extend(self._rel_properties(rel, pattern))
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
                        paths.append(
                            self._chain([previous.id, *ids, right_id], _as_chain(steps), next_rel)
                        )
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
                    built_path = self._chain(
                        [previous.id, *ids, right_id], _as_chain(steps), next_rel
                    )
                    next_rel += len(steps)
                    nodes.extend(built_path.nodes)
                    rels.extend(built_path.rels)
            case _ExpansionResolution(alternatives=chains):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                paths = []
                for chain in chains:
                    ids = list(range(next_node, next_node + len(chain) - 1))
                    next_node += max(len(chain) - 1, 0)
                    paths.append(self._chain([previous.id, *ids, right_id], chain, next_rel))
                    next_rel += len(chain)
                inferred.append(BInferred(previous.id, right_id, tuple(paths)))
            case _RecursiveResolution(edge=edge):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                recursive.append(self._recursive(edge, slot, previous.id, right_id))
            case _UntypedResolution(base=base, steps=steps, max_depth=max_depth):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                bound = cast(Length, slot.bound)
                # Zero hops make both ends the same node. Two different labels can never be one
                # node, so a `*0..b` that starts at zero must not OR the key equality in; the
                # exact `*0..0` case already unified both ends (or refused differing labels).
                left_label = self._node_candidates[slot.left][0].label
                right_label = self._node_candidates[slot.right][0].label
                min_depth = 1 if bound.min == 0 and left_label != right_label else bound.min
                recursive.append(
                    BUntypedRecursive(previous.id, right_id, min_depth, max_depth, base, steps)
                )
        return next_node, next_rel

    def _recursive(self, edge: EdgeType, slot: _RelSlot, left: int, right: int) -> BRecursive:
        """Shape one `WITH RECURSIVE` walk: its hop branches and its deepest useful depth.

        The first hop leaves the left node in an orientation its label allows; a later hop leaves
        the node the previous row arrived at, which may be either end of that row. Both come from
        `_hop`, the same one-hop rule the join tier walks, so the two tiers cannot drift. A walk of
        one declared edge alternates the two endpoint labels (or stays on a self-labelled one), so
        `_deepest` finds the deepest hop count that lands on the right endpoint by label parity,
        never by walking every length in the bound.
        """
        bound = cast(Length, slot.bound)
        left_label = self._node_candidates[slot.left][0].label
        right_label = self._node_candidates[slot.right][0].label
        direction = slot.pattern.direction
        first = _hop(edge, direction, left_label)
        base = (
            ()
            if first is None
            else tuple(
                orientation
                for orientation in (Orientation.FORWARD, Orientation.BACKWARD)
                if orientation in first[1]
            )
        )
        steps: list[tuple[bool, Orientation]] = []
        for at_target in (False, True):
            current = edge.target.label if at_target else edge.source.label
            hop = _hop(edge, direction, current)
            if hop is None:
                continue
            steps.extend(
                (at_target, orientation)
                for orientation in (Orientation.FORWARD, Orientation.BACKWARD)
                if orientation in hop[1]
            )
        deepest = _deepest(
            edge, direction, left_label, right_label, bound.min, cast(int, bound.max)
        )
        return BRecursive(
            left,
            right,
            edge,
            bound.min,
            deepest,
            base,
            tuple(steps),
        )

    def _chain(self, chain: list[int], steps: _Chain, first: int) -> BPath:
        """Build the intermediate nodes and edges of one path; `chain` ends at the right node."""
        intermediate: list[BNode] = []
        rels: list[BRel] = []
        for step_index, (edge, orientations) in enumerate(steps):
            node_id = chain[step_index + 1]
            if step_index < len(steps) - 1:
                edge_end = edge.target if Orientation.FORWARD in orientations else edge.source
                intermediate.append(BNode(node_id, edge_end))
            rels.append(
                BRel(
                    first + step_index,
                    edge,
                    chain[step_index],
                    node_id,
                    orientations,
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
                    f"duplicate property {bounded_text(key)}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = node.node_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {bounded_text(key)} on :{node.node_type.label}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._property_hint(node.node_type, key),
                )
            predicates.append(self._mapped_value(BNodeRef(node.id), column, entry.value))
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
                    f"duplicate property {bounded_text(key)}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = rel.edge_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {bounded_text(key)} on :{rel.edge_type.type}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._rel_property_hint(rel.edge_type, key),
                )
            predicates.append(self._mapped_value(owner, column, entry.value))
        return predicates
