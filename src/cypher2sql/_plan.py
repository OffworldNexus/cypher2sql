"""IR → relational plan: aliases, `EXISTS` groups, join order and predicate placement.

The target's table is the only element in the outer `FROM`; every other connected piece is one
`EXISTS` group (a semi-join), so the output is the target's keys and nothing else. Inside a group
the first non-target element is the `FROM`, then every linked element is joined greedily, `ON` the
link to what is already there; links to the outer alias become `WHERE` conjuncts, then inline
property predicates in pattern order, then the `WHERE` conjuncts that touch the group.

A `WHERE` conjunct that names elements of two groups is the link between them: they are merged
into one group so the comparison sees both aliases; a conjunct naming only the target stays in the
outer `WHERE`, before every `EXISTS`.

Aliases come from pattern positions, never query text: `n<i>` is the i-th node, `r<i>` the i-th
edge that needs a row of its own (a join table). An edge stored in an end's own table is that
row, so it reuses the end's alias, except when that row depends on the orientation (an undirected
foreign-key edge between two different nodes) and uniqueness must name it: then the row gets an
`r<i>` alias of its own, pinned to the end by its key, so `(r1 keys) <> (r2 keys)` compares the
rows the occurrences actually use.

Uniqueness compares two rows, so it is evaluated exactly once, where both aliases are in scope:
the two occurrences' elements share one group, and a pair whose rows are both the target's own
row is an outer conjunct. It holds between the occurrences of one `MATCH` clause only (Cypher lets
a later clause bind a relationship an earlier one bound), so each pair is of one clause.

Within a path, no occurrence in one trail (`_ir.BTrail`) may bind a row another occurrence of the
same declared edge binds. The declared occurrences are compared in their
group; an expansion's hop is compared against the path's declared occurrences inside each
alternative's `EXISTS`, because those outer aliases are visible there. A walk's declared rows and
both endpoints share one group, so every alias it names is in scope. A recursive walk seeds its
trail with the row each such occurrence actually binds: the occurrence's own detached alias when
uniqueness gave it one, else its single carrying end's row. Seeding both ends of an undirected edge
would forbid a row the path never read. A walk only ever goes as deep as a hop leaves the node it
arrived at: a directed edge between two labels is walkable once, and a bound that stops at the
first hop reads no second row, so such a walk is planned as that one join and no recursive term
is written for a step that does not exist. Two expansions of one edge type in one path
cannot share one scope in either tier, so the binder refuses them.

A bounded variable-length relationship is a `BInferred` whose alternatives are its lengths: each
non-empty alternative is an `EXISTS` over that many joins, an empty one is the zero-hop equality
of the two endpoints, and the alternatives are ORed.

A query with an `OPTIONAL MATCH` cannot use that semi-join shape: a row the optional pattern
matches nothing for has to survive, with its variables NULL. So every row scope becomes one
`LEFT JOIN LATERAL` in the same `FROM` as the target: first the components of the pattern every
row has, then each `_ir.BScope` in clause order. A clause can only name what earlier clauses
declared, so that order puts every scope after the ones it reads; a scope reads an earlier one's
element through the columns it exposes, and renders all of its own relationships, expansions and
walks itself — nothing of a scope is ever left for another to pick up. A required scope's (and a
component's) `found` column is required in the outer `WHERE`, which keeps its semi-join meaning;
an optional scope adds no requirement, and its columns are NULL when it matched nothing. A later
clause that names an optional variable requires that scope to be present. A scope whose every
element an earlier one declared reads no row of its own: its body has no `FROM`. An optional
scope nothing outside it names is pruned before planning: it cannot change the key set, so it
adds neither a join nor `DISTINCT`. One target row may meet several rows of a surviving unit, so
the keys are selected `DISTINCT` unless no required unit survives and every optional one is
pinned to its null row.
"""

from __future__ import annotations

from collections.abc import Iterable, Iterator
from dataclasses import dataclass

from ._ir import (
    BAnd,
    BArray,
    BCmp,
    BCol,
    BConst,
    BExists,
    BExpr,
    BFold,
    BHop,
    BIn,
    BInferred,
    BIsNull,
    BNaN,
    BNodeRef,
    BNot,
    BNullWhen,
    BOr,
    Bound,
    BOwner,
    BPresent,
    BRecursive,
    BRegex,
    BRel,
    BRelRef,
    BScope,
    BString,
    BStringOp,
    BTrail,
    BUntypedRecursive,
    BValue,
    BWalk,
    BXor,
    Carrier,
    ConstValue,
    Op,
    Orientation,
    PgType,
)
from ._schema import EdgeType

#: PostgreSQL's identifier limit: a projected column name longer than this is shortened.
_MAX_IDENT = 63


@dataclass(frozen=True, slots=True)
class ColRef:
    """A quoted column of one alias: `n1."id"`."""

    alias: str
    column: str


@dataclass(frozen=True, slots=True)
class Placeholder:
    """A bound parameter with its cast: `%s::text`, or `%s::text[]` when `array` is set."""

    value_index: int
    pg_type: PgType
    array: bool = False


@dataclass(frozen=True, slots=True)
class AnyEq:
    """`column = ANY(%s::<type>[])`: membership in a bound list, NULL when no element matches."""

    column: SqlExpr
    values: Placeholder


@dataclass(frozen=True, slots=True)
class StringCall:
    """One string predicate as a PostgreSQL function or position test, never `LIKE`."""

    op: BStringOp
    column: SqlExpr
    operand: SqlExpr


@dataclass(frozen=True, slots=True)
class Regex:
    """`column ~ ('^(?:' || %s::text || ')$')`, or `!~` when negated: whole-string POSIX ARE."""

    column: SqlExpr
    pattern: SqlExpr
    negated: bool = False


@dataclass(frozen=True, slots=True)
class Bool:
    """A constant: `TRUE`, `FALSE` or `NULL`."""

    value: ConstValue


@dataclass(frozen=True, slots=True)
class Nan:
    """PostgreSQL's NaN, cast to the column's type: `'NaN'::double precision`."""

    pg_type: PgType


@dataclass(frozen=True, slots=True)
class Collate:
    """A string ordering operand pinned to code-point order: `n1."name" COLLATE "C"`."""

    operand: SqlExpr


@dataclass(frozen=True, slots=True)
class IsNull:
    """`operand IS [NOT] NULL`."""

    operand: SqlExpr
    negated: bool = False


@dataclass(frozen=True, slots=True)
class Eq:
    """`left = right`, used by the pattern's own links."""

    left: SqlExpr
    right: SqlExpr


@dataclass(frozen=True, slots=True)
class Cmp:
    """A comparison with the operator Cypher asked for."""

    op: Op
    left: SqlExpr
    right: SqlExpr


@dataclass(frozen=True, slots=True)
class Not:
    """`NOT operand`; an operand that is an `EXISTS` reads `NOT EXISTS (...)`."""

    operand: Conjunct


@dataclass(frozen=True, slots=True)
class Parity:
    """An n-ary exclusive disjunction, emitted as one left-associative `<>` chain."""

    items: tuple[Conjunct, ...]


@dataclass(frozen=True, slots=True)
class And:
    """A parenthesised conjunction, used by folded comparisons and composite-key links."""

    items: tuple[Conjunct, ...]


@dataclass(frozen=True, slots=True)
class Or:
    """A parenthesised disjunction of alternative orientations or inferred paths."""

    items: tuple[Conjunct, ...]


@dataclass(frozen=True, slots=True)
class CaseNull:
    """`CASE WHEN guard THEN NULL ELSE value END`: a missing variable makes a predicate NULL."""

    guard: Conjunct
    value: Conjunct


@dataclass(frozen=True, slots=True)
class TupleNe:
    """`(left keys) <> (right keys)`: two occurrences of one edge must not reuse a row."""

    left: tuple[ColRef, ...]
    right: tuple[ColRef, ...]


@dataclass(frozen=True, slots=True)
class Join:
    """`JOIN table AS alias ON condition` inside an `EXISTS`."""

    table: str
    alias: str
    on: SqlExpr


@dataclass(frozen=True, slots=True)
class CrossJoin:
    """`CROSS JOIN table AS alias`, for pieces linked only by predicates."""

    table: str
    alias: str


@dataclass(frozen=True, slots=True)
class Group:
    """One `EXISTS` or lateral body: its `FROM`, its joins and its `WHERE` conjuncts.

    `table` is `None` for a lateral body that reads no row of its own: it has no `FROM` and decides
    its `WHERE` from columns earlier scopes expose.
    """

    table: str | None
    alias: str
    joins: tuple[Join | CrossJoin, ...]
    where: tuple[Conjunct, ...]


@dataclass(frozen=True, slots=True)
class Projection:
    """One select-list expression and the column name it returns.

    A left-joined group exposes `n2."title" AS "n2:title"`; the outer `SELECT` projects a key
    column, bare or as the same `Collate` operand the `ORDER BY` uses under `DISTINCT`.
    """

    name: str
    expr: SqlExpr


@dataclass(frozen=True, slots=True)
class Lateral:
    """`LEFT JOIN LATERAL (…) AS o<i> ON TRUE`: one null-tolerant row scope.

    Its body is one scope's matches; when it matches nothing the join still yields one row whose
    columns are all NULL, which is Cypher's null row, and every predicate outside the scope reads
    it through three-valued logic. `columns` are the columns a later scope or predicate names,
    plus `found`, which is null exactly when the body matched nothing; a required scope's `found`
    is required in the outer `WHERE`. One target row may meet several rows of the body, so a plan
    whose surviving scope is not pinned to its null row selects `DISTINCT` keys.
    """

    alias: str
    columns: tuple[Projection, ...]
    group: Group


@dataclass(frozen=True, slots=True)
class Exists:
    """One correlated subquery: `EXISTS (SELECT 1 FROM ...)`."""

    group: Group


@dataclass(frozen=True, slots=True)
class AnyOf:
    """Alternative `EXISTS` bodies or a zero-hop equality, ORed: one per path length."""

    items: tuple[SqlExpr | Exists | Walk, ...]


@dataclass(frozen=True, slots=True)
class Recursive:
    """One correlated `WITH RECURSIVE` walk of a variable-length relationship.

    The state row is one edge row (`key` identifies it for the trail, `source_columns` and
    `target_columns` carry its two ends), `at_target` says which end the walk arrived at (only an
    undirected walk needs it), and `trail` is every row the path already read. Depth is the only
    stopping rule, so cyclic data terminates; the trail check is semantics, not cycle detection.
    """

    cte: str
    edge_alias: str
    table: str
    key: tuple[str, ...]
    source_columns: tuple[str, ...]
    target_columns: tuple[str, ...]
    left: tuple[ColRef, ...]
    right: tuple[ColRef, ...]
    right_is_source: bool
    right_is_target: bool
    base: tuple[Orientation, ...]
    steps: tuple[tuple[bool, Orientation], ...]
    seed: tuple[tuple[ColRef, ...], ...]
    depth_min: int
    depth_max: int


@dataclass(frozen=True, slots=True)
class WalkHop:
    """One declared edge row read in one direction inside an untyped walk.

    `from_columns`/`to_columns` are the edge's two ends, `key` identifies its row for the trail,
    and `tag` names the declared edge: both orientations of one edge share it. `landing_table` and
    `landing_key` let the emitter drop a non-null check that is provably true: the landing columns
    are that table's own key columns.
    """

    alias: str
    table: str
    from_label: str
    from_columns: tuple[str, ...]
    to_label: str
    to_columns: tuple[str, ...]
    landing_table: str
    landing_key: tuple[str, ...]
    key: tuple[str, ...]
    tag: int


@dataclass(frozen=True, slots=True)
class UntypedWalk:
    """One correlated `WITH RECURSIVE` walk over every declared edge an untyped bound allows.

    The state row is the current node's label and key, encoded as one text value (so keys of
    different node types can never be confused), the hop count, and the edge rows the path already
    read. `base` seeds the first hop, `steps` unions one branch per edge row the walk may read
    next; the depth counter is the stopping rule, so cyclic data terminates, and the trail is
    relationship uniqueness. `right_label` and `right` are the target endpoint's identity.
    """

    cte: str
    step: str
    base: tuple[WalkHop, ...]
    steps: tuple[WalkHop, ...]
    left: tuple[ColRef, ...]
    right: tuple[ColRef, ...]
    right_label: str
    depth_min: int
    depth_max: int
    seed: tuple[tuple[int, tuple[ColRef, ...]], ...]


@dataclass(frozen=True, slots=True)
class OrderColumn:
    """One `ORDER BY` operand and its direction.

    The operand is a key column, wrapped in `Collate` when its declared type is `str`, so a text
    key orders by code point whatever the database's default collation. The direction is per
    column; the query's `DESC` sets it on every key column.
    """

    operand: SqlExpr
    descending: bool = False


@dataclass(frozen=True, slots=True)
class Select:
    """One `SELECT` over the target's table, with its top-level conjuncts in order.

    `columns` is the result's key projection in key order, `order` the same keys as operands
    (empty when the query orders nothing), and `offset`/`limit` are the bound `SKIP`/`LIMIT`
    values emitted as `OFFSET`/`FETCH FIRST` placeholders.
    """

    columns: tuple[Projection, ...]
    table: str
    alias: str
    where: tuple[Conjunct, ...]
    laterals: tuple[Lateral, ...] = ()
    distinct: bool = False
    order: tuple[OrderColumn, ...] = ()
    offset: Placeholder | None = None
    limit: Placeholder | None = None


type SqlExpr = (
    ColRef
    | Placeholder
    | Bool
    | Nan
    | Collate
    | IsNull
    | Eq
    | Cmp
    | Not
    | Parity
    | And
    | Or
    | CaseNull
    | TupleNe
    | AnyEq
    | StringCall
    | Regex
)
type Walk = Recursive | UntypedWalk
type Conjunct = SqlExpr | Exists | AnyOf | Walk

#: Every plan node a value (as opposed to a correlated subquery) can be made of. This mirrors the
#: `SqlExpr` alias member for member: a `type` alias is not a runtime type, so `isinstance` cannot
#: use it, and the two lists must stay in step when a value node is added.
_VALUE_EXPRS = (
    ColRef,
    Placeholder,
    Bool,
    Nan,
    Collate,
    IsNull,
    Eq,
    Cmp,
    Not,
    Parity,
    And,
    Or,
    CaseNull,
    TupleNe,
    AnyEq,
    StringCall,
    Regex,
)

_ORDERING = frozenset({Op.LT, Op.LE, Op.GT, Op.GE})


def plan(bound: Bound) -> Select:
    """Build the relational plan for a bound query."""
    return _Planner(bound).select()


@dataclass(frozen=True, slots=True)
class _Link:
    """One equality of an edge's row column with an end's key column."""

    rel: int
    orientation: Orientation
    index: int
    row: ColRef
    key: ColRef


def _orientations(rel: BRel) -> tuple[Orientation, ...]:
    return tuple(
        orientation
        for orientation in (Orientation.FORWARD, Orientation.BACKWARD)
        if orientation in rel.orientations
    )


type _Element = tuple[str, int]


@dataclass(frozen=True, slots=True)
class _Expansion:
    """One inferred relationship as a scope plans it, with the path its hops must not repeat."""

    relation: BInferred
    trail: BTrail


@dataclass(frozen=True, slots=True)
class _WalkPlan:
    """One recursive walk as a scope plans it: its query-wide number, the walk and its path.

    `number` names the walk's SQL (`reach<n>`, `e<n>`, `step<n>`): the pattern's walks keep their
    own positions and each scope's continue after them, so no two walks of one query share a name.
    """

    number: int
    walk: BWalk
    trail: BTrail


@dataclass(slots=True)
class _Unit:
    """One row scope of a lateral plan: a component of the pattern, or one `BScope`.

    `scope` is the `Bound.scopes` index, or `None` for a component of the pattern every row has.
    `required` units must match (their `found` column is required in the outer `WHERE`); an
    optional scope's unit may yield its null row.
    """

    alias: str
    scope: int | None
    required: bool
    node_ids: list[int]
    rels: list[BRel]
    inferred: list[_Expansion]
    recursive: list[_WalkPlan]
    trails: list[BTrail]
    properties: tuple[BExpr, ...]
    predicates: tuple[BExpr, ...]


class _Planner:
    """One plan of one bound query: alias table, groups and outer predicates."""

    def __init__(self, bound: Bound) -> None:
        self._bound = bound
        self._target = bound.target.id
        self._nodes = {node.id: node for node in bound.nodes}
        self._rels = {rel.id: rel for rel in bound.rels}
        self._register(bound.inferred)
        self._scope_of = {
            element: scope.index for scope in bound.scopes for element in _scope_elements(scope)
        }
        self._scopes = self._live_scopes()
        for scope in self._scopes:
            for node in scope.nodes:
                self._nodes[node.id] = node
            for rel in scope.rels:
                self._rels[rel.id] = rel
            self._register(scope.inferred)
        # Relationship uniqueness holds within one `MATCH` clause, across its paths.
        self._rel_clause = {
            rel.id: trail.clause
            for trails in (bound.trails, *(scope.trails for scope in self._scopes))
            for trail in trails
            for rel in trail.rels
        }
        # Subquery bodies are their own pattern elements: register them before any alias is
        # named, so their nodes and rows get their own `n<i>`/`r<i>` exactly like the pattern's.
        self._bodies = _collect_bodies(
            (
                (*bound.properties, bound.where),
                *((*scope.properties, scope.where) for scope in self._scopes),
            )
        )
        for body in self._bodies:
            for node in body.nodes:
                self._nodes[node.id] = node
            for rel in body.rels:
                self._rels[rel.id] = rel
            self._register(body.inferred)
            self._rel_clause.update(
                {rel.id: trail.clause for trail in body.trails for rel in trail.rels}
            )
        self._detached = _detached_rows(
            [(bound.rels, bound.trails, bound.inferred, bound.recursive)]
            + [
                (scope.rels, scope.trails, scope.inferred, scope.recursive)
                for scope in self._scopes
            ]
            + [(body.rels, body.trails, body.inferred, body.recursive) for body in self._bodies]
        )
        # A body's walks continue the query's numbering, so no `reach<i>` names two walks.
        base = len(bound.recursive) + sum(len(scope.recursive) for scope in self._scopes)
        self._body_base: dict[int, int] = {}
        for body in self._bodies:
            self._body_base[body.number] = base
            base += len(body.recursive)
        # The aliases visible where the expression being rendered sits: the outer `WHERE` sees the
        # target (and, after the laterals are planned, every scope's alias), a group body sees its
        # own rows and whatever encloses it.
        self.visible: frozenset[str] = frozenset({self.target_alias()})
        self._rel_alias: dict[int, str] = {}
        index = 0
        for rel in self._rels.values():
            if self.own_row(rel):
                index += 1
                self._rel_alias[rel.id] = f"r{index}"
        # The lateral plan: every element belongs to one row scope (`_unit_owner`), which is a
        # `LEFT JOIN LATERAL` exposing the columns a later scope or the outer `WHERE` names.
        self._unit_owner: dict[_Element, int] = {}
        self._unit_alias: list[str] = []
        self._projected: list[dict[tuple[_Element, str], str]] = []
        self._scope_alias: dict[int, str] = {}
        self._scope: int | None = None
        self._units: list[_Unit] = []
        if self._scopes:
            self._units = self._unit_list()
            self._scope_alias = {
                unit.scope: unit.alias for unit in self._units if unit.scope is not None
            }

    def _register(self, inferred: tuple[BInferred, ...]) -> None:
        """Make every hop of every alternative path findable by its node or relationship id."""
        for relation in inferred:
            for path in relation.alternatives:
                for node in path.nodes:
                    self._nodes[node.id] = node
                for rel in path.rels:
                    self._rels[rel.id] = rel

    def _live_scopes(self) -> tuple[BScope, ...]:
        """The scopes whose result is observable; the rest are pruned before planning.

        A required scope always is: it filters rows. An optional one is when an outer predicate
        reads one of its elements or its presence, or when a live scope's pattern or predicate
        does. An optional scope nothing reads can neither filter nor project, so planning it would
        only add a lateral join and a `DISTINCT`.
        """
        scope_of = self._scope_of

        def named(expressions: Iterable[BExpr]) -> set[int]:
            scopes: set[int] = set()
            for expr in expressions:
                scopes |= _optional_references(expr)
                scopes |= {
                    scope_of[element]
                    for owner in _referenced(expr)
                    if (element := self._element(owner)) in scope_of
                }
            return scopes

        def pattern(scope: BScope) -> set[int]:
            """The scopes one scope's pattern hangs off, its own excluded."""
            elements: set[_Element] = set()
            for rel in scope.rels:
                elements |= {("node", rel.left), ("node", rel.right)}
            for inferred in scope.inferred:
                elements |= {("node", inferred.left), ("node", inferred.right)}
            for walk in scope.recursive:
                elements |= {("node", walk.left), ("node", walk.right)}
            return {scope_of[element] for element in elements if element in scope_of} - {
                scope.index
            }

        live = named((*self._bound.properties, *_conjuncts(self._bound.where)))
        live |= {scope.index for scope in self._bound.scopes if not scope.optional}
        changed = True
        while changed:
            changed = False
            for scope in self._bound.scopes:
                if scope.index not in live:
                    continue
                found = named((*scope.properties, *_conjuncts(scope.where))) | pattern(scope)
                if not found <= live:
                    live |= found
                    changed = True
        return tuple(scope for scope in self._bound.scopes if scope.index in live)

    # ---------------------------------------------------------------- the outer SELECT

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
            order=order,
            offset=offset,
            limit=limit,
        )

    def _projections(self, order: tuple[OrderColumn, ...]) -> tuple[Projection, ...]:
        """The target's key columns, as the order operands when `DISTINCT` needs them there.

        PostgreSQL requires every `SELECT DISTINCT` order expression to appear in the select
        list, and a collated operand is a different expression from the bare column. Projecting
        the very operand the `ORDER BY` uses makes the two identical; with no `DISTINCT`, the
        select list stays the bare key columns.
        """
        keys = self._bound.target.node_type.key
        if order:
            return tuple(
                Projection(column, item.operand) for item, column in zip(order, keys, strict=True)
            )
        return tuple(
            Projection(column, self._ref(("node", self._target), column)) for column in keys
        )

    def _order(self) -> tuple[OrderColumn, ...]:
        """The target's key columns in key order, all ascending or all descending.

        The order is the key's, not the pattern's or the query's: `ORDER BY o` sorts by every key
        column in key order, which is also what makes a composite key's result deterministic. A
        text key reuses the `Collate` node a string comparison emits.
        """
        order = self._bound.order
        if order is None:
            return ()
        columns: list[OrderColumn] = []
        for key in order.keys:
            operand: SqlExpr = self._ref(("node", self._target), key.column)
            if key.text:
                operand = Collate(operand)
            columns.append(OrderColumn(operand, order.descending))
        return tuple(columns)

    def _page(self, value: BValue | None) -> Placeholder | None:
        """One bound `SKIP`/`LIMIT` value as the `Placeholder` the emitter writes."""
        if value is None:
            return None
        rendered = self.predicate(value)
        if not isinstance(rendered, Placeholder):
            raise AssertionError("internal error: a page value is not a placeholder")
        return rendered

    def _distinct(self) -> bool:
        """Whether a surviving unit can turn one target row into several.

        A required unit is a lateral join that may match many rows per target, so it always can;
        an optional scope can too unless the outer `WHERE` pins it to its null row (`o IS NULL`),
        which contributes at most that one row. Keys are a set, so `DISTINCT` whenever a unit
        might multiply rows is always correct, only slower.
        """
        if any(unit.required for unit in self._units):
            return True
        absent = _absent_groups(self._bound.where)
        return any(scope.index not in absent for scope in self._scopes)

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

    def _outer_links(self) -> list[SqlExpr]:
        """Edges stored in the target's own row: a predicate, not an `EXISTS`."""
        items: list[SqlExpr] = []
        for rel in self._bound.rels:
            if self._parts(rel):
                continue
            for orientation in _orientations(rel):
                items.extend(Eq(link.row, link.key) for link in self.links(rel, orientation))
        return items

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

    def own_row(self, rel: BRel) -> bool:
        """Whether `rel` is planned as a row of its own, under an `r<i>` alias."""
        return rel.carrier is Carrier.OWN or rel.id in self._detached

    def _parts(self, rel: BRel) -> list[_Element]:
        """The group elements `rel` needs: its non-target ends and its own row, if any."""
        parts: list[_Element] = [
            ("node", end) for end in dict.fromkeys((rel.left, rel.right)) if end != self._target
        ]
        if self.own_row(rel):
            parts.append(("rel", rel.id))
        return parts

    # ---------------------------------------------------------------- lateral scopes

    def _unit_list(self) -> list[_Unit]:
        """Every row scope, in the order a later one may name the columns an earlier one exposes.

        The pattern's components come first: they name only the target and themselves. Then each
        live `BScope`, in clause order: a clause can only name what earlier clauses declared, so
        that order already puts every scope after the ones it reads, and `o<i>` follows it.
        """
        units: list[_Unit] = []
        for members, rels in self._components():
            trails = self._component_trails(members, rels)
            units.append(
                _Unit(
                    "",
                    None,
                    True,
                    members,
                    rels,
                    [
                        _Expansion(self._bound.inferred[index], trail)
                        for trail in trails
                        for index in trail.expansions
                    ],
                    [
                        _WalkPlan(index, self._bound.recursive[index], trail)
                        for trail in trails
                        for index in trail.recursions
                    ],
                    trails,
                    (),
                    (),
                )
            )
        number = len(self._bound.recursive)
        for scope in self._scopes:
            units.append(
                _Unit(
                    "",
                    scope.index,
                    not scope.optional,
                    [node.id for node in scope.nodes if node.id != self._target],
                    list(scope.rels),
                    [
                        _Expansion(scope.inferred[index], trail)
                        for trail in scope.trails
                        for index in trail.expansions
                    ],
                    [
                        _WalkPlan(number + index, scope.recursive[index], trail)
                        for trail in scope.trails
                        for index in trail.recursions
                    ],
                    list(scope.trails),
                    scope.properties,
                    tuple(_conjuncts(scope.where)),
                )
            )
            number += len(scope.recursive)
        self._unit_alias = [f"o{position + 1}" for position in range(len(units))]
        self._projected = [{} for _ in units]
        for position, unit in enumerate(units):
            unit.alias = self._unit_alias[position]
            for element in _element_set(unit.node_ids, unit.rels):
                self._unit_owner[element] = position
        return units

    def _element(self, owner: BOwner) -> _Element:
        match owner:
            case BNodeRef(id=node_id):
                return ("node", node_id)
            case BRelRef(id=rel_id):
                return ("rel", rel_id)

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

    def _columns(self, position: int) -> tuple[Projection, ...]:
        """What one lateral group exposes: its presence, then every column named outside it."""
        columns = [Projection("found", Bool(ConstValue.TRUE))]
        columns.extend(
            Projection(name, ColRef(self.element_alias(element), column))
            for (element, column), name in self._projected[position].items()
        )
        return tuple(columns)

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
            ).build()
        finally:
            self._scope = saved
        if group is None:
            raise AssertionError("internal error: a rowless lateral scope built no body")
        return group

    def visible_alias(self, element: _Element) -> str:
        """The alias the current scope reads one element's columns through, projecting nothing."""
        owner = self._unit_owner.get(element)
        if owner is None or owner == self._scope:
            return self.element_alias(element)
        return self._unit_alias[owner]

    def _ref(self, element: _Element, column: str) -> ColRef:
        """A column of one element, as the current scope can read it.

        Inside the element's own scope it is the table's alias; from another scope it is the
        lateral group's projected column, which is NULL when that group matched nothing.
        """
        owner = self._unit_owner.get(element)
        if owner is None or owner == self._scope:
            return ColRef(self.element_alias(element), column)
        return ColRef(self._unit_alias[owner], self._project(owner, element, column))

    def _project(self, owner: int, element: _Element, column: str) -> str:
        """The name one lateral group gives a column, recorded the first time a scope names it.

        `<alias>:<column>` reads well and cannot repeat: aliases are `n<i>`/`r<i>`, so the first
        `:` ends the alias. A name over PostgreSQL's 63-byte limit would be truncated, maybe into
        another one, so it becomes `<alias>#<k>` instead, which has no `:` at all and so can never
        equal a column's name (whatever that column is called); `k` grows with every name the
        group exposes, so two shortened names never meet either.
        """
        known = self._projected[owner]
        name = known.get((element, column))
        if name is None:
            alias = self.element_alias(element)
            name = f"{alias}:{column}"
            if len(name.encode("utf-8")) > _MAX_IDENT:
                name = f"{alias}#{len(known) + 1}"
            known[(element, column)] = name
        return name

    # ---------------------------------------------------------------- groups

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
            group = _GroupBuilder(
                self,
                members,
                rels,
                properties=self._group_expressions(self._bound.properties, elements),
                predicates=self._group_expressions(tuple(_conjuncts(self._bound.where)), elements),
                inferred=inferred,
                recursive=recursive,
                uniqueness=self.trail_uniqueness(trails) + self.uniqueness_in(rels),
            ).build()
            if group is not None:
                items.append(Exists(group))
        return items

    def _component_trails(self, members: list[int], rels: list[BRel]) -> list[BTrail]:
        """The trails that meet in one group: a declared rel or an expansion endpoint is in it."""
        rel_ids = {rel.id for rel in rels}
        member_ids = set(members)
        return [
            trail
            for trail in self._bound.trails
            if any(rel.id in rel_ids for rel in trail.rels)
            or any(
                end in member_ids
                for index in trail.expansions
                for end in (
                    self._bound.inferred[index].left,
                    self._bound.inferred[index].right,
                )
            )
            or any(
                end in member_ids
                for index in trail.recursions
                for end in (
                    self._bound.recursive[index].left,
                    self._bound.recursive[index].right,
                )
            )
        ]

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

    def _trail_is_outer(self, trail: BTrail) -> bool:
        """Whether every occurrence in this trail is the target's own row (so no group holds it)."""
        if any(self._parts(rel) for rel in trail.rels):
            return False
        if not all(
            inferred.left == self._target and inferred.right == self._target
            for inferred in (self._bound.inferred[index] for index in trail.expansions)
        ):
            return False
        return all(
            recursive.left == self._target and recursive.right == self._target
            for recursive in (self._bound.recursive[index] for index in trail.recursions)
        )

    def _group_expressions(
        self, expressions: tuple[BExpr, ...], elements: set[_Element]
    ) -> list[BExpr]:
        """Expressions that only this group's aliases decide, in their written order."""
        return [
            expr
            for expr in expressions
            if (named := self.elements(_referenced(expr))) and named <= elements
        ]

    def _components(self) -> list[tuple[list[int], list[BRel]]]:
        """Elements linked other than through the target: each group's nodes and edges.

        Both occurrences of a uniqueness pair join one group, so the comparison sees both rows,
        and a `WHERE` conjunct naming two elements joins their groups for the same reason; an
        edge with no element of its own (it is the target's row) stays in the outer `WHERE`.
        """
        parent: dict[_Element, _Element] = {
            ("node", node.id): ("node", node.id)
            for node in self._bound.nodes
            if node.id != self._target
        }
        for rel in self._bound.rels:
            if self.own_row(rel):
                parent[("rel", rel.id)] = ("rel", rel.id)

        def find(element: _Element) -> _Element:
            while parent[element] != element:
                parent[element] = parent[parent[element]]
                element = parent[element]
            return element

        def union(elements: list[_Element]) -> None:
            for element in elements[1:]:
                first, second = find(elements[0]), find(element)
                if first != second:
                    parent[max(first, second)] = min(first, second)

        def union_known(elements: set[_Element]) -> None:
            known = sorted(element for element in elements if element in parent)
            if len(known) > 1:
                union(known)

        for rel in self._bound.rels:
            union_known(set(self._parts(rel)))
        for trail in self._bound.trails:
            # One path's declared rows and both endpoints of its expansions/walks share a group:
            # uniqueness compares the declared row with the walk's hops, and a walk seeds itself
            # from those rows, so naming any of them from another group would be out of scope.
            elements = [part for rel in trail.rels for part in self._parts(rel)]
            for index in trail.expansions:
                inferred = self._bound.inferred[index]
                elements.extend(
                    ("node", end) for end in (inferred.left, inferred.right) if end != self._target
                )
            for index in trail.recursions:
                recursive = self._bound.recursive[index]
                elements.extend(
                    ("node", end)
                    for end in (recursive.left, recursive.right)
                    if end != self._target
                )
            union_known(set(elements))
        for first, second in self._uniqueness_pairs():
            union_known({*self._parts(first), *self._parts(second)})
        for expr in _conjuncts(self._bound.where):
            union_known(self.elements(_referenced(expr)))
        groups: dict[_Element, list[_Element]] = {}
        for element in sorted(parent):
            groups.setdefault(find(element), []).append(element)
        components: list[tuple[list[int], list[BRel]]] = []
        for _, elements in sorted(groups.items()):
            members = [identifier for kind, identifier in elements if kind == "node"]
            rels = [
                rel
                for rel in self._bound.rels
                if any(part in elements for part in self._parts(rel))
            ]
            components.append((members, rels))
        return components

    # ---------------------------------------------------------------- uniqueness

    def _uniqueness_pairs(self) -> list[tuple[BRel, BRel]]:
        """Pairs of declared occurrences that stand for the same edge: none may share a row."""
        return self._clause_pairs(self._bound.rels)

    def _clause_pairs(self, rels: Iterable[BRel]) -> list[tuple[BRel, BRel]]:
        """Declared occurrences of one edge in one `MATCH` clause; other clauses may share rows."""
        return [
            (first, second)
            for first, second in _identity_pairs(rel for rel in rels if rel.declared)
            if self._rel_clause.get(first.id) == self._rel_clause.get(second.id)
        ]

    def _uniqueness(self, first: BRel, second: BRel) -> SqlExpr:
        left = self._keys(first)
        right = self._keys(second)
        if left == right:
            # Both occurrences can only bind the same row: Cypher forbids reusing a
            # relationship, so no row can satisfy them both.
            return Bool(ConstValue.FALSE)
        return TupleNe(left, right)

    def _keys(self, rel: BRel) -> tuple[ColRef, ...]:
        """The columns identifying the row one occurrence binds."""
        edge = rel.edge_type
        if rel.carrier is Carrier.OWN:
            element: _Element = ("rel", rel.id)
        else:
            node_type = edge.target if rel.carrier is Carrier.TARGET else edge.source
            if rel.id in self._detached:
                element = ("rel", rel.id)
            else:
                # One orientation, or both ends are one node: the row alias cannot vary.
                element = self._row_element(rel, _orientations(rel)[0])
            return tuple(self._ref(element, column) for column in node_type.key)
        return tuple(self._ref(element, column) for column in edge.key)

    def uniqueness_in(self, rels: list[BRel]) -> list[SqlExpr]:
        """Uniqueness of the occurrences of one declared edge inside one row scope.

        Pairing within the passed scope lets a `BScope` compare its own two occurrences of one
        edge, which the pattern's pair list cannot see. Cypher's rule is per clause, so a pair of
        two clauses is never compared.
        """
        return [self._uniqueness(first, second) for first, second in self._clause_pairs(rels)]

    # ---------------------------------------------------------------- aliases and links

    def alias(self, node_id: int) -> str:
        """The deterministic alias of the node at this pattern position: `n1`, `n2`, ..."""
        return f"n{node_id + 1}"

    def element_alias(self, element: tuple[str, int]) -> str:
        kind, identifier = element
        return self.alias(identifier) if kind == "node" else self._rel_alias[identifier]

    def element_table(self, element: tuple[str, int]) -> tuple[str, str]:
        kind, identifier = element
        if kind == "node":
            return self._nodes[identifier].node_type.table, self.alias(identifier)
        return self._rels[identifier].edge_type.table, self._rel_alias[identifier]

    def links(self, rel: BRel, orientation: Orientation) -> tuple[_Link, ...]:
        """The equalities that make `rel` hold in one orientation, row side first."""
        edge = rel.edge_type
        row = self._row_element(rel, orientation)
        if orientation is Orientation.FORWARD:
            source, target = rel.left, rel.right
        else:
            source, target = rel.right, rel.left
        # A row of its own links both ends; an end's row is that end, so only the other links.
        carrier = Carrier.OWN if self.own_row(rel) else rel.carrier
        links: list[_Link] = []
        if carrier is not Carrier.SOURCE:
            for column, key in zip(edge.source_columns, edge.source.key, strict=True):
                links.append(
                    _Link(
                        rel.id,
                        orientation,
                        len(links),
                        self._ref(row, column),
                        self._ref(("node", source), key),
                    )
                )
        if carrier is not Carrier.TARGET:
            for column, key in zip(edge.target_columns, edge.target.key, strict=True):
                links.append(
                    _Link(
                        rel.id,
                        orientation,
                        len(links),
                        self._ref(row, column),
                        self._ref(("node", target), key),
                    )
                )
        return tuple(links)

    def _row_element(self, rel: BRel, orientation: Orientation) -> _Element:
        """The row that carries one orientation of `rel`: its own row, or one end's."""
        if self.own_row(rel):
            return ("rel", rel.id)
        if rel.carrier is Carrier.SOURCE:
            return ("node", rel.left if orientation is Orientation.FORWARD else rel.right)
        return ("node", rel.right if orientation is Orientation.FORWARD else rel.left)

    def target_alias(self) -> str:
        return self.alias(self._target)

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

    def recursive_expr(self, plan: _WalkPlan) -> Conjunct | None:
        """One `WITH RECURSIVE` walk, ORed with the zero-hop identity when the bound allows it."""
        match plan.walk:
            case BRecursive() as walk:
                return self._typed_expr(plan.number, walk, plan.trail)
            case BUntypedRecursive() as walk:
                return self._untyped_expr(plan.number, walk, plan.trail)

    def _typed_expr(self, index: int, recursive: BRecursive, trail: BTrail) -> Conjunct | None:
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
        items: list[SqlExpr | Exists | Recursive] = []
        if recursive.min_depth == 0 and (
            self._nodes[recursive.left].node_type.label
            == self._nodes[recursive.right].node_type.label
        ):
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
                source_columns=edge.source_columns,
                target_columns=edge.target_columns,
                left=self._node_keys(recursive.left),
                right=self._node_keys(recursive.right),
                right_is_source=right_type.label == edge.source.label,
                right_is_target=right_type.label == edge.target.label,
                base=recursive.base,
                steps=recursive.steps,
                seed=tuple(seed),
                depth_min=depth_min,
                depth_max=recursive.max_depth,
            )
            if recursive.steps and recursive.max_depth > 1:
                items.append(walk)
            elif depth_min == 1:
                items.append(self._hop_expr(walk))
        if not items:
            return Bool(ConstValue.FALSE)
        return items[0] if len(items) == 1 else AnyOf(tuple(items))

    def _hop_expr(self, walk: Recursive) -> Exists:
        """The one hop a walk can make when nothing leaves the end it arrives at.

        A directed edge between two labels is walkable once, and a bound that stops at the first
        hop reads no second row: the walk is one join over one edge row, so it is a plain
        `EXISTS` with no `WITH RECURSIVE` and no step whose join could compare keys of different
        ends. Each orientation links the end it leaves to the left node and the end it lands on to
        the right one, and the row is still excluded when the path already read it.
        """
        alias = walk.edge_alias
        alternatives: list[tuple[SqlExpr, ...]] = []
        for orientation in walk.base:
            forward = orientation is Orientation.FORWARD
            leaving = walk.source_columns if forward else walk.target_columns
            landing = walk.target_columns if forward else walk.source_columns
            links = [
                Eq(ColRef(alias, column), key)
                for column, key in zip(leaving, walk.left, strict=True)
            ]
            links.extend(
                Eq(ColRef(alias, column), key)
                for column, key in zip(landing, walk.right, strict=True)
            )
            alternatives.append(tuple(links))
        row = tuple(ColRef(alias, column) for column in walk.key)
        where: tuple[Conjunct, ...] = (
            *(
                alternatives[0]
                if len(alternatives) == 1
                else (Or(tuple(And(links) for links in alternatives)),)
            ),
            *(TupleNe(row, earlier) for earlier in walk.seed),
        )
        return Exists(Group(walk.table, alias, (), where))

    def _untyped_expr(self, index: int, walk: BUntypedRecursive, trail: BTrail) -> Conjunct | None:
        """One untyped walk, ORed with the zero-hop identity when the bound allows it.

        The seed is every declared relationship of this path whose edge the walk can read, in the
        trail format the walk appends: a row the path already read is never read again. A walk
        that lands on no hop count at all matches nothing (unless zero hops holds).
        """
        items: list[SqlExpr | UntypedWalk] = []
        if walk.min_depth == 0:
            same = self.same_row(walk.left, walk.right)
            if same is None:
                return None
            items.append(same)
        depth_min = max(walk.min_depth, 1)
        if walk.max_depth >= depth_min:
            items.append(self._untyped_walk(index, walk, depth_min, trail))
        if not items:
            return Bool(ConstValue.FALSE)
        return items[0] if len(items) == 1 else AnyOf(tuple(items))

    def _untyped_walk(
        self, index: int, walk: BUntypedRecursive, depth_min: int, trail: BTrail
    ) -> UntypedWalk:
        """The plan of one untyped walk: its hop branches, endpoint identities and trail seed."""
        tags = {_edge_identity(hop.edge_type): hop.tag for hop in (*walk.base, *walk.steps)}
        # One counter for base and step hops, so no alias repeats within one statement.
        numbered = tuple(enumerate((*walk.base, *walk.steps), start=1))
        base = tuple(
            self._walk_hop(f"e{index + 1}{position}", hop)
            for position, hop in numbered[: len(walk.base)]
        )
        steps = tuple(
            self._walk_hop(f"e{index + 1}{position}", hop)
            for position, hop in numbered[len(walk.base) :]
        )
        seed: list[tuple[int, tuple[ColRef, ...]]] = []
        seeded: set[tuple[int, tuple[tuple[str, str], ...]]] = set()
        for rel in trail.rels:
            tag = tags.get(_edge_identity(rel.edge_type))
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
            right_label=self._nodes[walk.right].node_type.label,
            depth_min=depth_min,
            depth_max=walk.max_depth,
            seed=tuple(seed),
        )

    def _walk_hop(self, alias: str, hop: BHop) -> WalkHop:
        """One declared edge as the plan reads it: both ends, its row key and its trail tag."""
        edge = hop.edge_type
        forward = hop.orientation is Orientation.FORWARD
        leaving = edge.source if forward else edge.target
        landing = edge.target if forward else edge.source
        return WalkHop(
            alias=alias,
            table=edge.table,
            from_label=leaving.label,
            from_columns=edge.source_columns if forward else edge.target_columns,
            to_label=landing.label,
            to_columns=edge.target_columns if forward else edge.source_columns,
            landing_table=landing.table,
            landing_key=landing.key,
            key=edge.key,
            tag=hop.tag,
        )

    def _node_keys(self, node_id: int) -> tuple[ColRef, ...]:
        """The key columns of the pattern node at this position, as this scope reads them."""
        return tuple(
            self._ref(("node", node_id), column) for column in self._nodes[node_id].node_type.key
        )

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

    def _chain_branch(self, rel: BRel, orientation: Orientation) -> SqlExpr:
        links = self.links(rel, orientation)
        return _and(tuple(Eq(link.row, link.key) for link in links))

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

    def same_row(self, left: int, right: int) -> SqlExpr | None:
        """`left` and `right` are the same node row; `None` when that is already true."""
        if left == right:
            return None
        pairs = tuple(
            Eq(
                self._ref(("node", left), column),
                self._ref(("node", right), column),
            )
            for column in self._nodes[left].node_type.key
        )
        return pairs[0] if len(pairs) == 1 else And(pairs)

    # ---------------------------------------------------------------- IR → plan

    def elements(self, owners: set[BOwner]) -> set[_Element]:
        """The elements of a mandatory group a set of column owners names.

        The target is the outer `FROM` and a lateral scope's element is read through its exposed
        columns, so neither is an element a group can decide on its own: a predicate naming one
        stays in the outer `WHERE`.
        """
        elements: set[_Element] = set()
        for owner in owners:
            match owner:
                case BNodeRef(id=node_id):
                    if node_id != self._target and ("node", node_id) not in self._unit_owner:
                        elements.add(("node", node_id))
                case BRelRef(id=rel_id):
                    if ("rel", rel_id) not in self._unit_owner:
                        elements.add(("rel", rel_id))
        return elements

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
                return Cmp(op, self.ordering_operand(op, left), self.operand(right))
            case BIn(column=column, values=values):
                return AnyEq(
                    self.operand(column),
                    Placeholder(values.index, values.pg_type, array=True),
                )
            case BString(op=op, column=column, operand=operand):
                return StringCall(op, self.operand(column), self.operand(operand))
            case BRegex(column=column, pattern=pattern):
                return Regex(self.operand(column), self.operand(pattern))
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
            return Regex(self.operand(operand.column), self.operand(operand.pattern), negated=True)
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

    def ordering_operand(self, op: Op, left: BExpr) -> SqlExpr:
        """A string ordering is pinned to code-point order, whatever the column's collation."""
        rendered = self.operand(left)
        if op in _ORDERING and isinstance(left, BCol) and left.pg_type is PgType.TEXT:
            return Collate(rendered)
        return rendered


class _GroupBuilder:
    """One `EXISTS` body under construction: what is joined, and what is left to `WHERE`."""

    def __init__(
        self,
        planner: _Planner,
        node_ids: list[int],
        rels: list[BRel],
        outer: Iterable[str] | None = None,
        properties: list[BExpr] | None = None,
        predicates: list[BExpr] | None = None,
        inferred: list[_Expansion] | None = None,
        recursive: list[_WalkPlan] | None = None,
        uniqueness: list[SqlExpr] | None = None,
        rowless: bool = False,
    ) -> None:
        self._planner = planner
        self._node_ids = sorted(node_ids)
        self._rels = sorted(rels, key=lambda rel: rel.id)
        self._properties = properties or []
        self._predicates = predicates or []
        self._inferred = inferred or []
        self._recursive = recursive or []
        self._uniqueness = uniqueness or []
        self._rowless = rowless
        self._outer = frozenset(outer) if outer is not None else frozenset({planner.target_alias()})
        self._present: set[tuple[str, int]] = set()
        self._aliases: set[str] = set()
        self._table: str | None = None
        self._alias = ""
        self._joins: list[Join | CrossJoin] = []
        self._where: list[Conjunct] = []
        self._emitted: set[tuple[int, Orientation, int]] = set()
        self._whole: set[int] = set()

    def build(self) -> Group | None:
        """The body; `None` when it has no row to read, unless built `rowless`.

        A rowless body (a lateral scope whose every element an earlier scope declared, or whose
        relationships are all stored in those rows) has no `FROM`: `SELECT … WHERE …` decides it
        from the columns already in scope.
        """
        if self._node_ids:
            self._start(("node", self._node_ids[0]))
        else:
            first = next((rel for rel in self._rels if self._planner.own_row(rel)), None)
            if first is not None:
                self._start(("rel", first.id))
            elif not self._rowless:
                return None
        for rel in self._rels:
            self._consider(rel)
        for node_id in self._node_ids:
            if ("node", node_id) not in self._present:
                self._cross(("node", node_id))
        self._leftovers()
        # The body's own rows are joined now, so its predicates — and the subqueries they hold —
        # see them as well as everything that encloses the body.
        saved = self._planner.visible
        self._planner.visible = frozenset(self._aliases | self._outer)
        try:
            self._where.extend(self._planner.predicate(expr) for expr in self._properties)
            self._where.extend(self._planner.predicate(expr) for expr in self._predicates)
        finally:
            self._planner.visible = saved
        for expansion in self._inferred:
            self._check_visible(expansion.relation.left, expansion.relation.right)
            rendered = self._planner.inferred_expr(expansion)
            if rendered is not None:
                self._where.append(rendered)
        for plan in self._recursive:
            self._check_visible(plan.walk.left, plan.walk.right)
            rendered = self._planner.recursive_expr(plan)
            if rendered is not None:
                self._where.append(rendered)
        self._where.extend(self._uniqueness)
        return Group(self._table, self._alias, tuple(self._joins), tuple(self._where))

    def _check_visible(self, left: int, right: int) -> None:
        """Both endpoints of an expansion or walk this group renders must be readable here.

        The group's own rows, the target and every earlier lateral scope are; the planner hands a
        walk only to the group that owns it, so anything else is a planning bug. It is raised,
        never skipped: a skipped walk would silently drop a required pattern and leak rows.
        """
        scope = self._aliases | self._outer
        for node_id in (left, right):
            if self._planner.visible_alias(("node", node_id)) not in scope:
                raise AssertionError(
                    f"internal error: a variable-length path reads n{node_id + 1} "
                    "outside the group that renders it"
                )

    # ---------------------------------------------------------------- joining

    def _start(self, element: _Element) -> None:
        self._table, self._alias = self._planner.element_table(element)
        self._present.add(element)
        self._aliases.add(self._alias)

    def _cross(self, element: tuple[str, int]) -> None:
        table, alias = self._planner.element_table(element)
        self._joins.append(CrossJoin(table, alias))
        self._present.add(element)
        self._aliases.add(alias)

    def _consider(self, rel: BRel) -> None:
        orientations = _orientations(rel)
        own = self._planner.own_row(rel)
        if own and len(orientations) > 1:
            for node_id in self._endpoints(rel):
                self._join_node(node_id, rel)
            self._join_rel(rel)
            return
        if own:
            self._join_rel(rel)
        for node_id in self._endpoints(rel):
            self._join_node(node_id, rel)

    def _join_rel(self, rel: BRel) -> None:
        element = ("rel", rel.id)
        if element in self._present:
            return
        condition = self._condition(rel, self._planner.element_alias(element))
        if condition is None:
            self._cross(element)
            return
        table, alias = self._planner.element_table(element)
        self._joins.append(Join(table, alias, condition))
        self._present.add(element)
        self._aliases.add(alias)

    def _join_node(self, node_id: int, rel: BRel) -> None:
        element = ("node", node_id)
        if node_id not in self._node_ids or element in self._present:
            return
        condition = self._condition(rel, self._planner.alias(node_id))
        if condition is None:
            self._cross(element)
            return
        table, alias = self._planner.element_table(element)
        self._joins.append(Join(table, alias, condition))
        self._present.add(element)
        self._aliases.add(alias)

    def _endpoints(self, rel: BRel) -> list[int]:
        ordered: list[int] = []
        for orientation in _orientations(rel):
            source, target = (
                (rel.left, rel.right)
                if orientation is Orientation.FORWARD
                else (rel.right, rel.left)
            )
            for node_id in (source, target):
                if node_id not in ordered:
                    ordered.append(node_id)
        return ordered

    def _condition(self, rel: BRel, alias: str) -> SqlExpr | None:
        orientations = _orientations(rel)
        if len(orientations) > 1:
            links = tuple(
                link
                for orientation in orientations
                for link in self._planner.links(rel, orientation)
            )
            scope = self._aliases | self._outer
            if any(self._other(link, alias) not in scope for link in links):
                # An endpoint alias is not joined yet: leave the OR to the group's WHERE.
                return None
            branches = tuple(self._all(rel, orientation) for orientation in orientations)
            self._whole.add(rel.id)
            return Or(branches)
        links = self._planner.links(rel, orientations[0])
        candidates = [
            link
            for link in links
            if alias in (link.row.alias, link.key.alias)
            and (link.rel, link.orientation, link.index) not in self._emitted
        ]
        inside = [link for link in candidates if self._other(link, alias) in self._aliases]
        chosen = inside or [link for link in candidates if self._other(link, alias) in self._outer]
        if not chosen:
            return None
        for link in chosen:
            self._emitted.add((link.rel, link.orientation, link.index))
        return _and(tuple(self._join_eq(link, alias) for link in chosen))

    def _join_eq(self, link: _Link, alias: str) -> SqlExpr:
        """New alias on the left of `ON`, as in the tutorial."""
        if link.key.alias == alias:
            return Eq(link.key, link.row)
        return Eq(link.row, link.key)

    def _all(self, rel: BRel, orientation: Orientation) -> SqlExpr:
        links = self._planner.links(rel, orientation)
        for link in links:
            self._emitted.add((link.rel, link.orientation, link.index))
        return _and(tuple(Eq(link.row, link.key) for link in links))

    def _other(self, link: _Link, alias: str) -> str:
        return link.key.alias if link.row.alias == alias else link.row.alias

    # ---------------------------------------------------------------- leftovers

    def _leftovers(self) -> None:
        for rel in self._rels:
            if rel.id in self._whole:
                continue
            orientations = _orientations(rel)
            if len(orientations) > 1:
                # One undirected edge between two ends is (forward) OR (backward).
                self._where.append(Or(tuple(self._all(rel, item) for item in orientations)))
                continue
            for link in self._planner.links(rel, orientations[0]):
                if (link.rel, link.orientation, link.index) not in self._emitted:
                    self._where.append(Eq(link.row, link.key))


def _and(items: tuple[SqlExpr, ...]) -> SqlExpr:
    return items[0] if len(items) == 1 else And(items)


def _row_varies(rel: BRel) -> bool:
    """An end-row edge that holds both ways between two nodes is one of two rows."""
    return rel.carrier is not Carrier.OWN and len(rel.orientations) > 1 and rel.left != rel.right


def _detached_rows(
    groups: list[
        tuple[tuple[BRel, ...], tuple[BTrail, ...], tuple[BInferred, ...], tuple[BWalk, ...]]
    ],
) -> frozenset[int]:
    """End-row edges whose row depends on the orientation, so uniqueness must name it.

    An edge stored in an end's own table can be either end's row when it is undirected and joins
    two different nodes. Comparing it with another occurrence of the same declared edge, or seeding
    a walk from it, needs an alias pinned to the row the chosen orientation binds. A recursive
    walk is one such occurrence even though it carries no `BRel` of its own: its edge identity
    detaches the declared rel, and an untyped walk detaches every declared edge it can read.
    Each group (the mandatory part, then one per `OPTIONAL MATCH`) is its own set of trails.
    """
    scopes: list[tuple[list[BRel], frozenset[tuple[str, str, str]]]] = []
    for rels, trails, inferred, recursive in groups:
        scopes.append((list(rels), frozenset()))
        for trail in trails:
            for index in trail.expansions:
                for path in inferred[index].alternatives:
                    scopes.append(([*trail.rels, *path.rels], frozenset()))
            if trail.recursions:
                walks = frozenset(
                    identity
                    for index in trail.recursions
                    for identity in _walk_identities(recursive[index])
                )
                scopes.append((list(trail.rels), walks))
    detached: set[int] = set()
    for row_rels, walks in scopes:
        identities = [_identity(rel) for rel in row_rels]
        for rel in row_rels:
            if not _row_varies(rel):
                continue
            identity = _identity(rel)
            if identity in walks or identities.count(identity) > 1:
                detached.add(rel.id)
    return frozenset(detached)


def _edge_identity(edge: EdgeType) -> tuple[str, str, str]:
    return (edge.type, edge.source.label, edge.target.label)


def _walk_identities(
    walk: BRecursive | BUntypedRecursive,
) -> tuple[tuple[str, str, str], ...]:
    """The declared edges one walk can read, in written order: its trail identities."""
    match walk:
        case BRecursive(edge_type=edge):
            return (_edge_identity(edge),)
        case BUntypedRecursive(base=base, steps=steps):
            return tuple(dict.fromkeys(_edge_identity(hop.edge_type) for hop in (*base, *steps)))


def _identity(rel: BRel) -> tuple[str, str, str]:
    return _edge_identity(rel.edge_type)


def _identity_pairs(rels: Iterable[BRel]) -> list[tuple[BRel, BRel]]:
    """Every pair of occurrences that stand for the same declared edge, in written order."""
    items = list(rels)
    return [
        (first, second)
        for index, first in enumerate(items)
        for second in items[index + 1 :]
        if _identity(first) == _identity(second)
    ]


def _element_set(members: list[int], rels: list[BRel]) -> set[_Element]:
    return {("node", node_id) for node_id in members} | {("rel", rel.id) for rel in rels}


def _scope_elements(scope: BScope) -> frozenset[_Element]:
    """Every element one scope declared: nodes, edges, and its alternative paths' hops.

    A walk's endpoints are pattern nodes, declared by this scope (and then in `nodes`) or by an
    earlier one, so they never make an element this scope's.
    """
    elements = _element_set([node.id for node in scope.nodes], list(scope.rels))
    for inferred in scope.inferred:
        for path in inferred.alternatives:
            elements |= _element_set([node.id for node in path.nodes], list(path.rels))
    return frozenset(elements)


def _absent_groups(where: BExpr) -> frozenset[int]:
    """The optional scopes the outer `WHERE` pins to their null row, so they cannot multiply."""
    groups: set[int] = set()
    for conjunct in _conjuncts(where):
        if (
            isinstance(conjunct, BIsNull)
            and not conjunct.negated
            and isinstance(conjunct.operand, BPresent)
        ):
            groups.add(conjunct.operand.index)
    return frozenset(groups)


def _referenced(expr: BExpr) -> set[BOwner]:
    """Every *outer* column owner an expression names; empty for a constant or a NaN literal.

    A correlated subquery names only what it reads from outside itself: its own rows are not
    elements the enclosing pattern may be grouped by.
    """
    match expr:
        case BCol(owner=owner):
            return {owner}
        case BCmp(left=left, right=right):
            return _referenced(left) | _referenced(right)
        case BIn(column=column):
            return _referenced(column)
        case BString(column=column, operand=operand):
            return _referenced(column) | _referenced(operand)
        case BRegex(column=column):
            return _referenced(column)
        case BAnd(items=items) | BOr(items=items) | BXor(items=items):
            owners: set[BOwner] = set()
            for item in items:
                owners |= _referenced(item)
            return owners
        case BNot(operand=operand) | BIsNull(operand=operand):
            return _referenced(operand)
        case BFold(guard=guard):
            return _referenced(guard)
        case BNullWhen(guard=guard, operand=operand):
            return _referenced(guard) | _referenced(operand)
        case BExists(refs=refs):
            return set(refs)
        case BValue() | BArray() | BConst() | BPresent() | BNaN():
            return set()


def _optional_references(expr: BExpr) -> set[int]:
    """Every `OPTIONAL MATCH` group whose presence an expression reads."""
    match expr:
        case BPresent(index=index):
            return {index}
        case BCmp(left=left, right=right):
            return _optional_references(left) | _optional_references(right)
        case BIn(column=column):
            return _optional_references(column)
        case BString(column=column, operand=operand):
            return _optional_references(column) | _optional_references(operand)
        case BRegex(column=column):
            return _optional_references(column)
        case BAnd(items=items) | BOr(items=items) | BXor(items=items):
            found: set[int] = set()
            for item in items:
                found |= _optional_references(item)
            return found
        case BNot(operand=operand) | BIsNull(operand=operand):
            return _optional_references(operand)
        case BFold(guard=guard):
            return _optional_references(guard)
        case BNullWhen(guard=guard, operand=operand):
            return _optional_references(guard) | _optional_references(operand)
        case BExists(groups=groups):
            return set(groups)
        case BCol() | BValue() | BArray() | BConst() | BNaN():
            return set()


def _collect_bodies(expressions: Iterable[tuple[BExpr, ...]]) -> tuple[BExists, ...]:
    """Every `EXISTS` body an expression tree holds, outer before nested, in written order."""
    bodies: list[BExists] = []

    def walk(expr: BExpr) -> None:
        match expr:
            case BExists() as body:
                bodies.append(body)
                walk_all((*body.properties, body.where))
            case BCmp(left=left, right=right):
                walk(left)
                walk(right)
            case BIn(column=column):
                walk(column)
            case BString(column=column, operand=operand):
                walk(column)
                walk(operand)
            case BRegex(column=column):
                walk(column)
            case BAnd(items=items) | BOr(items=items) | BXor(items=items):
                walk_all(items)
            case BNot(operand=operand) | BIsNull(operand=operand):
                walk(operand)
            case BFold(guard=guard):
                walk(guard)
            case BNullWhen(guard=guard, operand=operand):
                walk(guard)
                walk(operand)
            case BCol() | BValue() | BArray() | BConst() | BPresent() | BNaN():
                pass

    def walk_all(items: Iterable[BExpr]) -> None:
        for item in items:
            walk(item)

    for group in expressions:
        walk_all(group)
    return tuple(bodies)


def _conjuncts(expr: BExpr) -> Iterator[BExpr]:
    """Flatten `AND`, dropping the empty predicate's `TRUE`."""
    match expr:
        case BAnd(items=items):
            for item in items:
                yield from _conjuncts(item)
        case BConst(value=ConstValue.TRUE):
            return
        case _:
            yield expr
