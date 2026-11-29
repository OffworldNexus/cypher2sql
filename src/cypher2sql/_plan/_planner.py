"""The outer `SELECT`: its projections, its laterals, and every expression it renders.

A query with an `OPTIONAL MATCH` cannot use the semi-join shape: a row the optional pattern matches
nothing for has to survive with its variables NULL, so every row scope becomes one
`LEFT JOIN LATERAL` in the same `FROM` as the target. A scope whose every element an earlier one
declared reads no row of its own, and an optional scope nothing outside it names is pruned: it
cannot change the key set. One target row may meet several rows of a surviving unit, so the keys
are selected `DISTINCT` unless no required unit survives."""

from __future__ import annotations

from dataclasses import replace

from cypher2sql._ir import (
    BAnd,
    BArray,
    BCmp,
    BCol,
    BConst,
    BExists,
    BExpr,
    BFold,
    BIn,
    BIsNull,
    BNaN,
    BNot,
    BNullWhen,
    BOr,
    Bound,
    BPresent,
    BRecursive,
    BRegex,
    BRel,
    BString,
    BTrail,
    BUntypedRecursive,
    BValue,
    BXor,
    ConstValue,
    Orientation,
    PgType,
    edge_identity,
    edge_key_text,
    edge_side_text,
)

from ._groups import _GroupBuilder
from ._nodes import (
    _VALUE_EXPRS,
    And,
    AnyEq,
    AnyOf,
    Bool,
    CaseNull,
    Cmp,
    Collate,
    ColRef,
    Conjunct,
    Exists,
    Group,
    IsNull,
    Lateral,
    Nan,
    Not,
    Or,
    Parity,
    Placeholder,
    Projection,
    Recursive,
    Regex,
    Select,
    SqlExpr,
    StringCall,
    TupleNe,
    UntypedWalk,
    Walk,
    WalkIn,
    WalkSource,
    _and,
    _declared_aliases,
    _referenced_aliases,
)
from ._rows import _PlanRows
from ._scopes import (
    _conjuncts,
    _element_set,
    _referenced,
)
from ._uniqueness import (
    _identity_pairs,
    _orientations,
)
from ._working import (
    _Expansion,
    _Unit,
    _WalkPlan,
)


def plan(bound: Bound) -> Select:
    """Build the relational plan for a bound query."""
    return _Planner(bound).select()


class _Planner(_PlanRows):
    """One plan of one bound query: alias table, groups and outer predicates."""

    def _typed_expr(
        self, index: int, recursive: BRecursive, trail: BTrail, *, hoist: bool = False
    ) -> Conjunct | None:
        """One typed walk: its state is one edge row and its trail is the rows already read.

        The trail seed is the row each earlier occurrence of the same declared edge actually
        binds, whose aliases are visible here: the walk may not read a row the path already read.
        A detached occurrence names its row with its own alias; any other has one orientation (or
        both ends are one pattern node), so the carrying end's row is the seed. Seeding both ends
        of an undirected occurrence would forbid a row the path never read. A walk that lands on
        no hop count at all matches nothing (unless zero hops is allowed).

        Zero hops are only the identity when both ends are of one node type: two different labels
        are never one row, so that alternative is a comparison of unrelated keys and contributes
        nothing. A walk with no hop left to make after the first is one join, not a recursion:
        it is planned as a plain `EXISTS`, so no recursive term is written for a step that does
        not exist.

        `hoist` asks for the walk alone, for a `WalkSource`: the zero-hop alternative is then the
        CTE's depth-0 state row (`include_zero`) instead of a key comparison outside the walk.
        """
        edge = recursive.edge_type
        right_type = self._nodes[recursive.right].node_type
        identity = (edge.type, edge.source.label, edge.target.label)
        seed: list[tuple[ColRef, ...]] = []
        seeded: set[tuple[tuple[str, str], ...]] = set()
        for rel in trail.rels:
            if (rel.edge_type.type, rel.edge_type.source.label, rel.edge_type.target.label) != (
                identity
            ):
                continue
            row_element = (
                ("rel", rel.id)
                if self.own_row(rel)
                else self._row_element(rel, _orientations(rel)[0])
            )
            row = tuple(self._ref(row_element, column) for column in edge.key)
            columns = tuple((column.alias, column.column) for column in row)
            if columns not in seeded:
                seeded.add(columns)
                seed.append(row)
        zero = recursive.min_depth == 0 and (
            self._nodes[recursive.left].node_type.label == right_type.label
        )
        items: list[SqlExpr | Exists | Recursive] = []
        if zero and not hoist:
            same = self.same_row(recursive.left, recursive.right)
            if same is None:
                # Zero hops always hold: the zero-length alternative satisfies the expansion.
                return None
            items.append(same)
        depth_min = max(recursive.min_depth, 1)
        if recursive.max_depth >= depth_min and recursive.base:
            walk = Recursive(
                cte=f"reach{index + 1}",
                edge_alias=f"e{index + 1}",
                table=edge.table,
                key=edge.key,
                key_text=edge_key_text(edge),
                source_columns=edge.source_columns,
                target_columns=edge.target_columns,
                source_text=tuple(
                    edge_side_text(edge, column, edge.source, key)
                    for column, key in zip(edge.source_columns, edge.source.key, strict=True)
                ),
                target_text=tuple(
                    edge_side_text(edge, column, edge.target, key)
                    for column, key in zip(edge.target_columns, edge.target.key, strict=True)
                ),
                left=self._node_keys(recursive.left),
                right=self._node_keys(recursive.right),
                right_is_source=right_type.label == edge.source.label,
                right_is_target=right_type.label == edge.target.label,
                base=recursive.base,
                steps=recursive.steps,
                seed=tuple(seed),
                depth_min=0 if hoist and zero else depth_min,
                depth_max=recursive.max_depth,
                include_zero=hoist and zero,
            )
            if recursive.steps and recursive.max_depth > 1:
                items.append(walk)
            elif depth_min == 1:
                items.append(self._hop_expr(walk))
        if not items:
            return Bool(ConstValue.FALSE)
        return items[0] if len(items) == 1 else AnyOf(tuple(items))

    def _untyped_walk(
        self,
        index: int,
        walk: BUntypedRecursive,
        depth_min: int,
        trail: BTrail,
        *,
        include_zero: bool = False,
    ) -> UntypedWalk:
        """The plan of one untyped walk: its hop branches, endpoint identities and trail seed."""
        tags = {edge_identity(hop.edge_type): hop.tag for hop in (*walk.base, *walk.steps)}
        # One counter for base and step hops, so no alias repeats within one statement.
        numbered = tuple(enumerate((*walk.base, *walk.steps), start=1))
        # What produced each frontier component is known only once every branch is counted, so
        # the producer map is built first and every hop's cast decided from it.
        producers = self._frontier_producers(walk)
        base = tuple(
            self._walk_hop(f"e{index + 1}{position}", hop, producers)
            for position, hop in numbered[: len(walk.base)]
        )
        steps = tuple(
            self._walk_hop(f"e{index + 1}{position}", hop, producers)
            for position, hop in numbered[len(walk.base) :]
        )
        seed: list[tuple[int, tuple[ColRef, ...]]] = []
        seeded: set[tuple[int, tuple[tuple[str, str], ...]]] = set()
        for rel in trail.rels:
            tag = tags.get(edge_identity(rel.edge_type))
            if tag is None:
                continue
            row_element = (
                ("rel", rel.id)
                if self.own_row(rel)
                else self._row_element(rel, _orientations(rel)[0])
            )
            row = tuple(self._ref(row_element, column) for column in rel.edge_type.key)
            key = (tag, tuple((column.alias, column.column) for column in row))
            if key not in seeded:
                seeded.add(key)
                seed.append((tag, row))
        return UntypedWalk(
            cte=f"reach{index + 1}",
            step=f"step{index + 1}",
            base=base,
            steps=steps,
            left=self._node_keys(walk.left),
            right=self._node_keys(walk.right),
            left_label=self._nodes[walk.left].node_type.label,
            right_label=self._nodes[walk.right].node_type.label,
            depth_min=0 if include_zero else depth_min,
            depth_max=walk.max_depth,
            seed=tuple(seed),
            include_zero=include_zero,
        )

    def _chain_branch(self, rel: BRel, orientation: Orientation) -> SqlExpr:
        links = self.links(rel, orientation)
        return _and(tuple(link.equality() for link in links))

    def _outer_links(self) -> list[SqlExpr]:
        """Edges stored in the target's own row: a predicate, not an `EXISTS`."""
        items: list[SqlExpr] = []
        for rel in self._bound.rels:
            if self._parts(rel):
                continue
            for orientation in _orientations(rel):
                items.extend(link.equality() for link in self.links(rel, orientation))
        return items

    def _uniqueness(self, first: BRel, second: BRel) -> SqlExpr:
        left = self._keys(first)
        right = self._keys(second)
        if left == right:
            # Both occurrences can only bind the same row: Cypher forbids reusing a
            # relationship, so no row can satisfy them both.
            return Bool(ConstValue.FALSE)
        return TupleNe(left, right)

    def _untyped_expr(
        self, index: int, walk: BUntypedRecursive, trail: BTrail, *, hoist: bool = False
    ) -> Conjunct | None:
        """One untyped walk, ORed with the zero-hop identity when the bound allows it.

        The seed is every declared relationship of this path whose edge the walk can read, in the
        trail format the walk appends: a row the path already read is never read again. A walk
        that lands on no hop count at all matches nothing (unless zero hops holds).

        `hoist` asks for the walk alone, for a `WalkSource`: the zero-hop identity is then the
        CTE's depth-0 state row (`include_zero`), and the endpoint comparison stays outside.
        """
        items: list[SqlExpr | UntypedWalk] = []
        zero = walk.min_depth == 0
        if zero and not hoist:
            same = self.same_row(walk.left, walk.right)
            if same is None:
                return None
            items.append(same)
        depth_min = max(walk.min_depth, 1)
        if walk.max_depth >= depth_min:
            items.append(
                self._untyped_walk(index, walk, depth_min, trail, include_zero=hoist and zero)
            )
        if not items:
            return Bool(ConstValue.FALSE)
        return items[0] if len(items) == 1 else AnyOf(tuple(items))

    def chain_predicate(self, rels: tuple[BRel, ...]) -> SqlExpr:
        """A path with no element to join: just its equalities, one disjunction per hop."""
        return _and(
            tuple(
                Or(tuple(self._chain_branch(rel, item) for item in _orientations(rel)))
                if len(rel.orientations) > 1
                else self._chain_branch(rel, _orientations(rel)[0])
                for rel in rels
            )
        )

    def path_uniqueness(self, rels: list[BRel], trail_rels: tuple[BRel, ...]) -> list[SqlExpr]:
        """One path never reads the same edge row twice: an alternative's hops and its trail.

        Every pair of occurrences that stands for the same declared edge must bind two rows: a
        join table's row compares through its own alias, an edge stored in an end's row through
        that end's alias, and a hop that may traverse either way through a detached row alias of
        its own. A hop is compared with the path's declared and inlined occurrences too, whose
        aliases are visible here; pairs among those are emitted once, by their own group.
        """
        hop_ids = {rel.id for rel in rels}
        pairs: list[tuple[BRel, BRel]] = []
        seen: set[tuple[int, int]] = set()
        for first, second in _identity_pairs([*trail_rels, *rels]):
            if first.id not in hop_ids and second.id not in hop_ids:
                continue
            key = (first.id, second.id)
            if key in seen:
                continue
            seen.add(key)
            pairs.append((first, second))
        return [self._uniqueness(first, second) for first, second in pairs]

    def trail_uniqueness(self, trails: list[BTrail]) -> list[SqlExpr]:
        """Pairs of non-hop occurrences in one path; both of their rows are visible here.

        Pairs of two declared occurrences are emitted once, by `uniqueness_in`; an inlined
        inferred chain has no group of its own, so its pairs with a declared occurrence live here.
        """
        return [
            self._uniqueness(first, second)
            for trail in trails
            for first, second in _identity_pairs(trail.rels)
            if not (first.declared and second.declared)
        ]

    def uniqueness_in(self, rels: list[BRel]) -> list[SqlExpr]:
        """Uniqueness of the occurrences of one declared edge inside one row scope.

        Pairing within the passed scope lets a `BScope` compare its own two occurrences of one
        edge, which the pattern's pair list cannot see. Cypher's rule is per clause, so a pair of
        two clauses is never compared.
        """
        return [self._uniqueness(first, second) for first, second in self._clause_pairs(rels)]

    def _outer_uniqueness(self) -> list[SqlExpr]:
        """Pairs of occurrences that are both the target's own row: no group holds them."""
        pairs = [
            (first, second)
            for first, second in self._uniqueness_pairs()
            if not self._parts(first) and not self._parts(second)
        ]
        pairs.extend(
            (first, second)
            for trail in self._bound.trails
            for first, second in _identity_pairs(trail.rels)
            if not (first.declared and second.declared)
            if not self._parts(first) and not self._parts(second)
        )
        return [self._uniqueness(first, second) for first, second in pairs]

    def inferred_expr(self, expansion: _Expansion) -> Conjunct | None:
        """One `EXISTS` per alternative path, ORed; each references the two endpoints.

        An empty alternative is the zero-hop case: the two endpoints are the same row, so it
        becomes their key equality, or nothing at all when they are already one pattern node.
        Every non-empty alternative also compares its hops with the trail's other occurrences,
        whose aliases the enclosing scope makes visible here.
        """
        inferred = expansion.relation
        trail_rels = expansion.trail.rels
        branches: list[SqlExpr | Exists] = []
        for path in inferred.alternatives:
            if not path.rels:
                same = self.same_row(inferred.left, inferred.right)
                if same is None:
                    # Zero hops always hold: the zero-length alternative satisfies the whole
                    # expansion, so longer alternatives add nothing.
                    return None
                branches.append(same)
                continue
            uniqueness = self.path_uniqueness(list(path.rels), trail_rels)
            group = _GroupBuilder(
                self,
                [node.id for node in path.nodes],
                list(path.rels),
                outer=(
                    self.visible_alias(("node", inferred.left)),
                    self.visible_alias(("node", inferred.right)),
                ),
                uniqueness=uniqueness,
            ).build()
            if group is not None:
                branches.append(Exists(group))
            else:
                branches.append(_and((self.chain_predicate(path.rels), *uniqueness)))
        if not branches:
            return Bool(ConstValue.FALSE)
        return branches[0] if len(branches) == 1 else AnyOf(tuple(branches))

    def recursive_expr(self, plan: _WalkPlan, *, hoist: bool = False) -> Conjunct | None:
        """One `WITH RECURSIVE` walk, ORed with the zero-hop identity when the bound allows it."""
        match plan.walk:
            case BRecursive() as walk:
                return self._typed_expr(plan.number, walk, plan.trail, hoist=hoist)
            case BUntypedRecursive() as walk:
                return self._untyped_expr(plan.number, walk, plan.trail, hoist=hoist)

    def hoist(self, plan: _WalkPlan, anchor: Group | None) -> WalkIn | None:
        """Lift one walk out of its row scope into a statement-level `WITH RECURSIVE`.

        The walk qualifies only when its right end is the target and its left end is some other
        pattern node: then the endpoint comparison is the walk's only link to the target, so the
        walk can be computed once and the target matched against its endpoint set. `anchor` is the
        row scope the walk hangs off, without the walk itself; it must read nothing from outside
        its own `FROM` — a derived table cannot correlate — so the aliases it reads, and the ones
        the walk's own start and trail seed read, are all checked against the aliases the anchor
        declares. `None` declines and keeps the correlated plan, which is always correct, only
        slower.
        """
        if anchor is None or anchor.table is None:
            return None
        if plan.walk.right != self._target or plan.walk.left == self._target:
            return None
        declared = _declared_aliases(anchor)
        if not _referenced_aliases(anchor) <= declared:
            return None
        rendered = self.recursive_expr(plan, hoist=True)
        if not isinstance(rendered, (Recursive, UntypedWalk)):
            return None
        if not _referenced_aliases((rendered.left, rendered.seed)) <= declared:
            return None
        source = self._walk_source(plan.number, rendered, anchor)
        if source is None:
            return None
        self.walk_sources.append(source)
        return WalkIn(source)

    def _walk_source(self, number: int, walk: Walk, anchor: Group) -> WalkSource | None:
        """One walk's CTE: the anchor entry, the walk rebound to it and the columns it exposes.

        A walk's left end and trail seed are columns of the row scope it hangs off. The anchor
        selects those columns under `k1`, `k2`, … names and the walk reads them through the
        anchor's alias, so the CTE body is the inline walk with its two references renamed.
        `None` declines when a start column is not a column of that scope, which keeps the
        correlated plan instead of writing a reference the anchor entry cannot resolve.
        """
        alias = f"a{number + 1}"
        names: dict[tuple[str, str], str] = {}
        columns: list[Projection] = []

        def bind(reference: ColRef) -> ColRef:
            known = names.get((reference.alias, reference.column))
            if known is None:
                known = f"k{len(names) + 1}"
                names[(reference.alias, reference.column)] = known
                columns.append(Projection(known, reference))
            return ColRef(alias, known)

        def left(reference: SqlExpr) -> SqlExpr | None:
            entry = reference.operand if isinstance(reference, Collate) else reference
            if not isinstance(entry, ColRef):
                return None
            bound = bind(entry)
            return Collate(bound) if isinstance(reference, Collate) else bound

        def lefts(items: tuple[SqlExpr, ...]) -> tuple[SqlExpr, ...] | None:
            bound: list[SqlExpr] = []
            for item in items:
                rendered = left(item)
                if rendered is None:
                    return None
                bound.append(rendered)
            return tuple(bound)

        start = lefts(walk.left)
        if start is None:
            return None
        rebound: Walk
        match walk:
            case Recursive():
                rebound = replace(
                    walk,
                    left=start,
                    seed=tuple(tuple(bind(item) for item in row) for row in walk.seed),
                )
            case UntypedWalk():
                rebound = replace(
                    walk,
                    left=start,
                    seed=tuple((tag, tuple(bind(item) for item in row)) for tag, row in walk.seed),
                )
        return WalkSource(
            cte=walk.cte,
            anchor_cte=f"anchor{number + 1}",
            alias=alias,
            anchor=anchor,
            columns=tuple(columns),
            walk=rebound,
        )

    def exists(self, body: BExists) -> Exists:
        """One correlated `EXISTS` group for a body bound inside a predicate.

        The body's own elements are the group's rows; the aliases visible where the predicate is
        written are its correlation. A body with no row of its own (`(n)-[:T]->(m)` between two
        bound nodes) is still a group: `SELECT 1 WHERE …` is an `EXISTS` that reads no table.
        """
        outer = self.visible
        inferred = [
            _Expansion(body.inferred[index], trail)
            for trail in body.trails
            for index in trail.expansions
        ]
        base = self._body_base[body.number]
        recursive = [
            _WalkPlan(base + index, body.recursive[index], trail)
            for trail in body.trails
            for index in trail.recursions
        ]
        group = _GroupBuilder(
            self,
            [node.id for node in body.nodes],
            list(body.rels),
            outer=outer,
            properties=list(body.properties),
            predicates=list(_conjuncts(body.where)),
            inferred=inferred,
            recursive=recursive,
            uniqueness=self.trail_uniqueness(list(body.trails))
            + self.uniqueness_in(list(body.rels)),
            rowless=True,
        ).build()
        if group is None:
            raise AssertionError("internal error: an EXISTS body built no group")
        return Exists(group)

    def _unit_group(self, unit: _Unit, position: int) -> Group:
        """Render one scope's body with its own elements unprojected and earlier ones projected."""
        saved = self._scope
        self._scope = position
        try:
            outer = frozenset(
                {self.target_alias()} | {self._unit_alias[earlier] for earlier in range(position)}
            )
            group = _GroupBuilder(
                self,
                unit.node_ids,
                unit.rels,
                outer=outer,
                properties=list(unit.properties),
                predicates=list(unit.predicates),
                inferred=unit.inferred,
                recursive=unit.recursive,
                uniqueness=self.trail_uniqueness(unit.trails) + self.uniqueness_in(unit.rels),
                rowless=True,
                hoist=True,
            ).build()
        finally:
            self._scope = saved
        if group is None:
            raise AssertionError("internal error: a rowless lateral scope built no body")
        return group

    def _group_predicates(self) -> list[Conjunct]:
        items: list[Conjunct] = []
        for members, rels in self._components():
            trails = self._component_trails(members, rels)
            elements = _element_set(members, rels)
            inferred = [
                _Expansion(self._bound.inferred[index], trail)
                for trail in trails
                for index in trail.expansions
            ]
            recursive = [
                _WalkPlan(index, self._bound.recursive[index], trail)
                for trail in trails
                for index in trail.recursions
            ]
            builder = _GroupBuilder(
                self,
                members,
                rels,
                properties=self._group_expressions(self._bound.properties, elements),
                predicates=self._group_expressions(tuple(_conjuncts(self._bound.where)), elements),
                inferred=inferred,
                recursive=recursive,
                uniqueness=self.trail_uniqueness(trails) + self.uniqueness_in(rels),
                hoist=True,
            )
            group = builder.build()
            # A body whose every walk was hoisted is only those walks' anchor: its rows and
            # predicates are what the anchor entries already read, so the membership tests
            # replace it in the outer WHERE and nothing is evaluated twice.
            items.extend(builder.lifted)
            if group is not None and not builder.fully_lifted:
                items.append(Exists(group))
        return items

    def predicate(self, expr: BExpr) -> Conjunct:
        match expr:
            case BCol(owner=owner, column=column):
                return self._ref(self._element(owner), column)
            case BPresent(index=index):
                return ColRef(self._scope_alias[index], "found")
            case BValue(index=index, pg_type=pg_type):
                return Placeholder(index, pg_type)
            case BArray():
                # The binder only ever puts a list inside `BIn`, whose planner case reads it.
                raise AssertionError("internal error: a bound list reached a predicate position")
            case BConst(value=value):
                return Bool(value)
            case BNaN(pg_type=pg_type):
                return Nan(pg_type)
            case BCmp(op=op, left=left, right=right):
                return Cmp(op, self.collated_operand(left), self.collated_operand(right))
            case BIn(column=column, values=values):
                return AnyEq(
                    self.collated_operand(column),
                    Placeholder(values.index, values.pg_type, array=True),
                )
            case BString(op=op, column=column, operand=operand):
                return StringCall(op, self.collated_operand(column), self.collated_operand(operand))
            case BRegex(column=column, pattern=pattern):
                return Regex(self.collated_operand(column), self.operand(pattern))
            case BAnd(items=items):
                return And(tuple(self.predicate(item) for item in items))
            case BOr(items=items):
                return Or(tuple(self.predicate(item) for item in items))
            case BXor(items=items):
                return Parity(tuple(self.predicate(item) for item in items))
            case BNot(operand=operand):
                return self.negation(operand)
            case BIsNull(operand=operand, negated=negated):
                return IsNull(self.operand(operand), negated)
            case BFold(guard=guard, negated=negated):
                rendered = self.predicate(guard)
                if negated:
                    return Or((Not(rendered), Bool(ConstValue.NULL)))
                return And((rendered, Bool(ConstValue.NULL)))
            case BNullWhen(guard=guard, operand=operand):
                return CaseNull(self.predicate(guard), self.predicate(operand))
            case BExists() as body:
                return self.exists(body)

    def negation(self, operand: BExpr) -> Conjunct:
        """`NOT operand`, emitting PostgreSQL's `!~` for a negated regex instead of a wrap.

        Both keep SQL's three-valued negation, so a NULL operand stays NULL.
        """
        if isinstance(operand, BRegex):
            return Regex(
                self.collated_operand(operand.column), self.operand(operand.pattern), negated=True
            )
        return Not(self.predicate(operand))

    def operand(self, expr: BExpr) -> SqlExpr:
        """One comparison operand; a condition is never a value.

        The binder refuses `EXISTS` and a pattern predicate in a value position with a
        `CypherSemanticError` (`_condition_not_a_value`), so this narrowing only fails if a
        stage above broke that contract — no query text can reach it.
        """
        rendered = self.predicate(expr)
        if not isinstance(rendered, _VALUE_EXPRS):
            raise AssertionError("internal error: a condition reached a value position")
        return rendered

    def collated_operand(self, expr: BExpr) -> SqlExpr:
        """A text operand is pinned to code-point order, whatever its collation.

        Cypher compares, searches and orders strings by code point. PostgreSQL follows the
        operand's collation unless one is written, so a case-insensitive or ICU-nondeterministic
        column could otherwise add, drop or reorder a key. Every text column of `=`, `<>`, `<`,
        `<=`, `>`, `>=`, `IN`, `STARTS WITH`, `ENDS WITH`, `CONTAINS`, `=~` and a text key's order
        operand becomes a `Collate`, so the pin exists in one place. A bound value keeps its bare
        `%s::text` cast: the column's pin decides the comparison. A non-text operand — a number,
        a date, a uuid — has no collation to pin.
        """
        rendered = self.operand(expr)
        if isinstance(expr, BCol) and expr.pg_type is PgType.TEXT:
            return Collate(rendered)
        return rendered

    def _outer_paths(self) -> list[Conjunct]:
        """Expansions whose whole trail is the target's own row: no group can hold them."""
        items: list[Conjunct] = []
        for trail in self._bound.trails:
            if not self._trail_is_outer(trail):
                continue
            for index in trail.expansions:
                rendered = self.inferred_expr(_Expansion(self._bound.inferred[index], trail))
                if rendered is not None:
                    items.append(rendered)
            for index in trail.recursions:
                walk = _WalkPlan(index, self._bound.recursive[index], trail)
                rendered = self.recursive_expr(walk)
                if rendered is not None:
                    items.append(rendered)
        return items

    def _outer_properties(self) -> list[Conjunct]:
        """Pattern property predicates that only the target's own row can decide."""
        return [
            self.predicate(expr)
            for expr in self._bound.properties
            if not self.elements(_referenced(expr))
        ]

    def _outer_where(self) -> list[Conjunct]:
        """`WHERE` conjuncts that name nothing outside the target's own row."""
        return [
            self.predicate(expr)
            for expr in _conjuncts(self._bound.where)
            if not self.elements(_referenced(expr))
        ]

    def _lateral_mode(self) -> tuple[tuple[Conjunct, ...], tuple[Lateral, ...]]:
        """Plan every scope as a lateral left join; the outer `WHERE` comes back with them."""
        built = [self._unit_group(unit, position) for position, unit in enumerate(self._units)]
        where: list[Conjunct] = [
            ColRef(unit.alias, "found") for unit in self._units if unit.required
        ]
        self.visible = frozenset({self.target_alias()} | set(self._unit_alias))
        where.extend(self.predicate(expr) for expr in self._bound.properties)
        where.extend(self.predicate(expr) for expr in _conjuncts(self._bound.where))
        where.extend(self._outer_links())
        where.extend(self._outer_paths())
        where.extend(self._outer_uniqueness())
        laterals = tuple(
            Lateral(unit.alias, self._columns(position), group)
            for position, (unit, group) in enumerate(zip(self._units, built, strict=True))
        )
        return tuple(where), laterals

    def _page(self, value: BValue | None) -> Placeholder | None:
        """One bound `SKIP`/`LIMIT` value as the `Placeholder` the emitter writes."""
        if value is None:
            return None
        rendered = self.predicate(value)
        if not isinstance(rendered, Placeholder):
            raise AssertionError("internal error: a page value is not a placeholder")
        return rendered

    def select(self) -> Select:
        alias = self.alias(self._target)
        table = self._bound.target.node_type.table
        order = self._order()
        distinct = self._distinct()
        columns = self._projections(order if distinct else ())
        offset = self._page(self._bound.skip)
        limit = self._page(self._bound.limit)
        if self._units:
            where, laterals = self._lateral_mode()
            return Select(
                columns,
                table,
                alias,
                where,
                laterals,
                walks=tuple(self.walk_sources),
                distinct=distinct,
                order=order,
                offset=offset,
                limit=limit,
            )
        where_items: list[Conjunct] = []
        where_items.extend(self._outer_properties())
        where_items.extend(self._outer_where())
        where_items.extend(self._outer_links())
        where_items.extend(self._group_predicates())
        where_items.extend(self._outer_paths())
        where_items.extend(self._outer_uniqueness())
        return Select(
            columns,
            table,
            alias,
            tuple(where_items),
            walks=tuple(self.walk_sources),
            order=order,
            offset=offset,
            limit=limit,
        )
