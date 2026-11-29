"""The relational plan's nodes: one dataclass per SQL construct the emitter renders.

A `Select` is the target's table, its laterals, one `WHERE` and an `ORDER BY`; a `Group` is a
subquery body, a `Lateral` a row scope joined into the same `FROM`. Nothing here decides what to
select or where a predicate goes: the planner builds this tree, and `_emit` is its only reader.
Aliases live on the nodes, so the emitter never computes one. `_and` is the one-place builder for
a conjunction over an already-planned list of conjuncts."""

from __future__ import annotations

from dataclasses import dataclass

from cypher2sql._ir import (
    BStringOp,
    ConstValue,
    Op,
    Orientation,
    PgType,
)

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
    """One string predicate as a PostgreSQL function or position test, never `LIKE`.

    The column arrives as a `Collate`, so `starts_with`, `position` and the suffix `=` all run
    by code point whatever the column's collation.
    """

    op: BStringOp
    column: SqlExpr
    operand: SqlExpr


@dataclass(frozen=True, slots=True)
class Regex:
    """`(column COLLATE "C") ~ ('^(?:' || %s::text || ')$')`, or `!~` when negated."""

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
    """A string operand pinned to code-point order: `n1."name" COLLATE "C"`.

    Every text column of a comparison or `IN`, of `STARTS WITH`/`ENDS WITH`/`CONTAINS`/`=~`, and
    every text key's order operand is one of these, so neither the column's nor the database's
    collation can change which keys come back or the order they come in. A non-text operand is
    never collated, and a bound value stays a bare `%s::text`: the column's pin decides.
    """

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
    """A comparison with the operator Cypher asked for; a text operand arrives collated."""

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
    """`(left keys) <> (right keys)`: two occurrences of one edge must not reuse a row.

    A text key column arrives as a `Collate` operand, like every other text comparison, so a
    nondeterministic column collation cannot make two different keys compare equal.
    """

    left: tuple[SqlExpr, ...]
    right: tuple[SqlExpr, ...]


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
    undirected walk needs it), and `trail` is every row the path already read. `key_text`,
    `source_text` and `target_text` say which of those columns compare as text — a declared edge
    property, or an undeclared foreign key whose referenced node key is text — so the trail, the
    hop joins and the endpoint identity all pin them to code points. `left` and `right` are the
    pattern node keys already pinned where their declared type is text.
    Depth is the only stopping rule, so cyclic data terminates; the trail check is semantics, not
    cycle detection.
    """

    cte: str
    edge_alias: str
    table: str
    key: tuple[str, ...]
    key_text: tuple[bool, ...]
    source_columns: tuple[str, ...]
    target_columns: tuple[str, ...]
    source_text: tuple[bool, ...]
    target_text: tuple[bool, ...]
    left: tuple[SqlExpr, ...]
    right: tuple[SqlExpr, ...]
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
    from_text: tuple[bool, ...]
    to_label: str
    to_columns: tuple[str, ...]
    to_text: tuple[bool, ...]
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
    relationship uniqueness. `right_label` and `right` are the target endpoint's identity, `right`
    already pinned where its declared type is text.
    """

    cte: str
    step: str
    base: tuple[WalkHop, ...]
    steps: tuple[WalkHop, ...]
    left: tuple[SqlExpr, ...]
    right: tuple[SqlExpr, ...]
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


def _and(items: tuple[SqlExpr, ...]) -> SqlExpr:
    """One conjunct, or an `And` over them: the plan's only way to combine predicates."""
    return items[0] if len(items) == 1 else And(items)


def _keyed(reference: SqlExpr, text: bool) -> SqlExpr:
    """A key column as a code-point comparison: collated when its declared type is text."""
    return Collate(reference) if text else reference
