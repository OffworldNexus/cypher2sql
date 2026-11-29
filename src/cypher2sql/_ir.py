"""The bound IR: an AST with every name resolved against the schema, plus its parameter values.

Literals and `$param` values never stay in the tree: they are appended to `Bound.values` and a
`BValue` keeps only the index and the PostgreSQL type the value travels as. Property predicates
are comparisons of a column with a value; anything PostgreSQL would not compare the Cypher way is
folded into a three-valued null expression instead, so a value can never reach PostgreSQL as a
mismatched cast.

A relationship resolves to a declared edge plus the orientations that make it hold between its
two nodes. A named type must resolve to exactly one declared edge between the endpoints (either
direction when undirected), else binding fails. An untyped relationship whose endpoints no single
edge joins becomes one or more *inferred* paths, kept as `BInferred`: each alternative is a chain
of intermediate nodes and edges that a plan can compile into an `EXISTS` of its own. A
variable-length relationship with no type is a `BUntypedRecursive`: one walk over every declared
edge the pattern's direction allows, since the rows it may read are not known until it runs.

The predicate tree mirrors the query's boolean structure: `BAnd`/`BOr`/`BXor` are n-ary, `BNot`
and `BIsNull` wrap one operand, and comparisons carry their operator. A comparison Cypher decides
alone stays a `BFold` over its `IS NULL` guard, so it keeps Cypher's three-valued answer; `BNaN`
is the `'NaN'::<type>` literal a NaN guard compares a column with.

Several `MATCH` clauses bind into one `Bound`. The mandatory clauses before the first
`OPTIONAL MATCH` merge into its pattern; from that clause on, every clause that declares a pattern
element of its own keeps its elements and its own predicates in a `BScope`, in clause order. An
optional scope may match nothing and the row survives with its variables missing; a required one
must match. A clause can only name what earlier clauses declared, so a scope only ever reads the
pattern and the scopes before it.
"""

from __future__ import annotations

from collections.abc import Iterator
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from ._schema import EdgeType, NodeType, PropertyType


class PgType(StrEnum):
    """The PostgreSQL cast type of a declared property, as documented in api.md."""

    TEXT = "text"
    BIGINT = "bigint"
    DOUBLE_PRECISION = "double precision"
    BOOLEAN = "boolean"
    NUMERIC = "numeric"
    DATE = "date"
    TIMESTAMPTZ = "timestamptz"
    UUID = "uuid"


_PG_TYPES: dict[PropertyType, PgType] = {
    str: PgType.TEXT,
    int: PgType.BIGINT,
    float: PgType.DOUBLE_PRECISION,
    bool: PgType.BOOLEAN,
    Decimal: PgType.NUMERIC,
    date: PgType.DATE,
    datetime: PgType.TIMESTAMPTZ,
    UUID: PgType.UUID,
}

_PROPERTY_TYPES: dict[PgType, PropertyType] = {pg: name for name, pg in _PG_TYPES.items()}


def pg_type(property_type: PropertyType) -> PgType:
    """The cast a value of a property declared with this type travels as."""
    return _PG_TYPES[property_type]


def property_type(pg: PgType) -> PropertyType:
    """The declared Python type a column's PostgreSQL type stands for."""
    return _PROPERTY_TYPES[pg]


def declared_pg_type(owner: NodeType | EdgeType, column: str) -> PgType | None:
    """The PostgreSQL type a declared column travels as, or `None` when it is not declared.

    A column the declaration does not list as a property has no declared type; only `Column`
    entries carry one, and their Python type is the whole declaration. `Column` aliases let two
    property names name one column: when those entries disagree the column has no single declared
    type, so this returns `None` rather than whichever entry came first. Only a type that can be
    trusted to describe the column may drive a cast; `text_key` keeps the pin regardless.
    """
    declared = {pg_type(entry.type) for entry in owner.properties.values() if entry.name == column}
    return declared.pop() if len(declared) == 1 else None


def text_key(owner: NodeType | EdgeType, column: str) -> bool:
    """Whether a key column is declared as a text property, so it compares by code point.

    A key column the declaration does not list as a property has no declared type; its own
    column collation then decides, so no `COLLATE "C"` is pinned for it. `edge_side_text` adds
    the one thing a declaration does say about undeclared foreign keys: the key they point at.
    Every entry naming the column is consulted: two property names may alias one column, and a
    single non-text entry must not drop the pin the text entry asks for.
    """
    return any(
        entry.name == column and pg_type(entry.type) is PgType.TEXT
        for entry in owner.properties.values()
    )


def edge_side_text(edge: EdgeType, column: str, node: NodeType, key: str) -> bool:
    """Whether one edge row's column compares as text against the node key it points at.

    A column the edge declares as a property decides its own type. An undeclared foreign-key
    column holds the referenced node's key value, so it is text exactly when that node declares
    its key column as text: an FK-carried text key is pinned like a declared one, and a collation
    cannot make two different edge rows look like one.
    """
    return text_key(edge, column) or text_key(node, key)


def edge_key_text(edge: EdgeType) -> tuple[bool, ...]:
    """Whether each column naming one edge row compares as text, so a trail pins code points.

    A column that names both ends is decided by the first end that names it, in source-then-target
    order, and each side's answer comes from `edge_side_text`.
    """
    carried: dict[str, tuple[NodeType, str]] = {}
    for columns, node in ((edge.source_columns, edge.source), (edge.target_columns, edge.target)):
        for column, key in zip(columns, node.key, strict=True):
            carried.setdefault(column, (node, key))
    texts: list[bool] = []
    for column in edge.key:
        side = carried.get(column)
        texts.append(
            text_key(edge, column) if side is None else edge_side_text(edge, column, *side)
        )
    return tuple(texts)


class Op(StrEnum):
    """The comparison operators, mirroring the query's `Comparison`."""

    EQ = "="
    NE = "<>"
    LT = "<"
    LE = "<="
    GT = ">"
    GE = ">="


class ConstValue(StrEnum):
    """The constants an expression can fold to, written as SQL keywords."""

    TRUE = "TRUE"
    FALSE = "FALSE"
    NULL = "NULL"


class BStringOp(StrEnum):
    """The infix string predicates, as the bound IR carries them."""

    STARTS_WITH = "starts with"
    ENDS_WITH = "ends with"
    CONTAINS = "contains"


class Orientation(StrEnum):
    """Which way one declared edge holds between the two pattern nodes it joins."""

    FORWARD = "forward"
    BACKWARD = "backward"


class Carrier(StrEnum):
    """The row that stands for one declared edge: a join table's own row, or an end's row."""

    OWN = "own"
    SOURCE = "source"
    TARGET = "target"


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


@dataclass(frozen=True, slots=True)
class BNode:
    """One pattern element resolved to a declared node type; `id` is its pattern position."""

    id: int
    node_type: NodeType


@dataclass(frozen=True, slots=True)
class BRel:
    """One relationship occurrence resolved to a declared edge and its orientations."""

    id: int
    edge_type: EdgeType
    left: int
    right: int
    orientations: frozenset[Orientation]
    carrier: Carrier
    declared: bool = True


@dataclass(frozen=True, slots=True)
class BPath:
    """One inferred path: its intermediate nodes and the edges linking them, left to right."""

    nodes: tuple[BNode, ...]
    rels: tuple[BRel, ...]


@dataclass(frozen=True, slots=True)
class BInferred:
    """A relationship with no single edge of its own: one alternative per way it can hold.

    An untyped/undirected `--` resolved to every shortest declared path, or a typed bounded
    expansion `[*a..b]` resolved to one chain per length whose label walk lands on the right
    endpoint (an empty chain is the zero-hop alternative: both ends are one node).
    """

    left: int
    right: int
    alternatives: tuple[BPath, ...]


@dataclass(frozen=True, slots=True)
class BRecursive:
    """A variable-length relationship compiled as one `WITH RECURSIVE` walk of one edge.

    `base` is every orientation the first hop may take from the left node; `steps` lists one
    (arrived at the row's target end, orientation) pair per later hop the walk may take. A
    one-way walk still lists both arrival ends, one of which no hop can reach; the emitter
    drops that unreachable entry when it omits `at_target`.
    `max_depth` is the deepest hop count that lands on the right endpoint and fits the bound
    (`0` when no hop count does). Cycle safety is the depth counter: a walk stops at that depth,
    while the trail array keeps it from reading an edge row the path already read.
    """

    left: int
    right: int
    edge_type: EdgeType
    min_depth: int
    max_depth: int
    base: tuple[Orientation, ...]
    steps: tuple[tuple[bool, Orientation], ...]


@dataclass(frozen=True, slots=True)
class BHop:
    """One declared edge traversed one way inside an untyped walk.

    `tag` identifies the declared edge, so every orientation of one edge shares it: reading the
    same row forwards or backwards is still reading the same relationship. `edge_type` is the
    whole declaration, so the hop carries its table, key and endpoint columns.
    """

    tag: int
    edge_type: EdgeType
    orientation: Orientation


@dataclass(frozen=True, slots=True)
class BUntypedRecursive:
    """A variable-length relationship with no type: one walk over every declared edge.

    `base` is every hop that leaves the left node at the first depth; `steps` is every hop that
    leaves a node type the walk can stand on before its last hop, both in schema order (forward
    before backward for each edge). A hop's `tag` names the declared edge in the trail, so a walk
    never reads one edge row twice. `max_depth` is the deepest hop count that lands on the right
    endpoint within the bound (`0` when no hop count does). The two endpoint labels and the
    orientation decide which key columns are compared, and every key travels encoded as text with
    its label, so a key of one node type can never be mistaken for another's.
    """

    left: int
    right: int
    min_depth: int
    max_depth: int
    base: tuple[BHop, ...]
    steps: tuple[BHop, ...]


type BWalk = BRecursive | BUntypedRecursive


def edge_identity(edge: EdgeType) -> tuple[str, str, str]:
    """What makes two occurrences of a relationship stand for the same declared rows."""
    return (edge.type, edge.source.label, edge.target.label)


def walk_identities(walk: BWalk) -> tuple[tuple[str, str, str], ...]:
    """The declared edges one walk can read, in written order: its trail identities."""
    match walk:
        case BRecursive(edge_type=edge):
            return (edge_identity(edge),)
        case BUntypedRecursive(base=base, steps=steps):
            return tuple(dict.fromkeys(edge_identity(hop.edge_type) for hop in (*base, *steps)))


@dataclass(frozen=True, slots=True)
class BTrail:
    """One path's relationship occurrences: declared rels, inlined chains, recursive walks.

    No two occurrences in one trail may bind the same row, and Cypher's relationship uniqueness
    holds between the paths of one `MATCH` clause too: `clause` numbers that clause across the
    query, and two occurrences of different clauses may bind the same row. `rels` are the
    occurrences planned in the path's own scope (declared relationships and the hops of a single
    inferred path, inlined); `expansions` index the `inferred` of the pattern or `BScope` the
    trail belongs to, and an expansion's hops live in its alternatives, each its own `EXISTS`;
    `recursions` index that owner's `recursive`, whose right end is the state of one
    `WITH RECURSIVE` walk (typed or untyped).
    """

    rels: tuple[BRel, ...]
    expansions: tuple[int, ...]
    recursions: tuple[int, ...] = ()
    clause: int = 0


@dataclass(frozen=True, slots=True)
class BScope:
    """One clause from the first `OPTIONAL MATCH` on that declares pattern elements of its own.

    An optional scope may match nothing: the row then survives with every variable the clause
    declared missing together, which is what a null-tolerant left join expresses, and its
    `properties` and `where` filter that expansion alone — they never reject the outer row. A
    required scope (a later `MATCH`) must match at least once. `nodes` and `rels` are the elements
    the clause declared; the ones it names again belong to an earlier clause, so a scope only reads
    the pattern and the scopes before it. `index` is this scope's position in `Bound.scopes`.
    """

    index: int
    optional: bool
    nodes: tuple[BNode, ...]
    rels: tuple[BRel, ...]
    inferred: tuple[BInferred, ...]
    recursive: tuple[BWalk, ...]
    trails: tuple[BTrail, ...]
    properties: tuple[BExpr, ...]
    where: BExpr


@dataclass(frozen=True, slots=True)
class BNodeRef:
    """A column owner: the node at this pattern position."""

    id: int


@dataclass(frozen=True, slots=True)
class BRelRef:
    """A column owner: the relationship occurrence, i.e. its join table's row."""

    id: int


type BOwner = BNodeRef | BRelRef


@dataclass(frozen=True, slots=True)
class BCol:
    """A column of a bound node or relationship; `owner` names the alias that carries it."""

    owner: BOwner
    column: str
    pg_type: PgType


@dataclass(frozen=True, slots=True)
class BPresent:
    """Whether one optional scope matched: null exactly when it matched nothing.

    `index` is the position of the `OPTIONAL MATCH` in `Bound.scopes`. It is the only null-ness
    test that cannot be read off a column: a relationship carried by the outer row's table has no
    column of its own that could go missing, yet the optional side as a whole still can.
    """

    index: int


@dataclass(frozen=True, slots=True)
class BValue:
    """A caller value, bound at `Bound.values[index]` and cast to `pg_type`."""

    index: int
    pg_type: PgType


@dataclass(frozen=True, slots=True)
class BArray:
    """A caller list, bound at `Bound.values[index]` and cast to an array: `%s::text[]`.

    `pg_type` is the element type: one declared property type, because every element was checked
    to fit it before the list reached here.
    """

    index: int
    pg_type: PgType


@dataclass(frozen=True, slots=True)
class BIn:
    """`column IN values`: membership of one column's value in a bound list.

    Emitted as `column = ANY(%s::<type>[])`; the list may hold NULL, which makes the answer NULL
    when no element matches, exactly as `= ANY` does.
    """

    column: BCol
    values: BArray


@dataclass(frozen=True, slots=True)
class BString:
    """`column STARTS WITH`, `ENDS WITH` or `CONTAINS` a value or another column.

    Both operands are strings; the planner picks the PostgreSQL function, never `LIKE`, so `%`,
    `_` and a backslash in a value are data, and pins the column with `COLLATE "C"` so the
    search is by code point. Either side may be NULL, and then so is the answer.
    """

    op: BStringOp
    column: BCol
    operand: BExpr


@dataclass(frozen=True, slots=True)
class BRegex:
    """`column =~ pattern`: a whole-string POSIX match; the planner pins the column to `"C"`."""

    column: BCol
    pattern: BValue


@dataclass(frozen=True, slots=True)
class BConst:
    """A constant Cypher decides alone: TRUE, FALSE or NULL."""

    value: ConstValue


@dataclass(frozen=True, slots=True)
class BNaN:
    """PostgreSQL's `'NaN'` text, cast to a column's type by a NaN guard."""

    pg_type: PgType


@dataclass(frozen=True, slots=True)
class BCmp:
    """A comparison of two operands; every text *column* operand is planned as a `Collate`."""

    op: Op
    left: BExpr
    right: BExpr


@dataclass(frozen=True, slots=True)
class BAnd:
    """Conjunction, n-ary and flattened by the planner."""

    items: tuple[BExpr, ...]


@dataclass(frozen=True, slots=True)
class BOr:
    """Disjunction, n-ary like `BAnd`."""

    items: tuple[BExpr, ...]


@dataclass(frozen=True, slots=True)
class BXor:
    """Exclusive disjunction, n-ary: a flat chain is one level, emitted as one `<>` chain."""

    items: tuple[BExpr, ...]


@dataclass(frozen=True, slots=True)
class BNot:
    """`NOT operand`; SQL's three-valued negation is Cypher's."""

    operand: BExpr


@dataclass(frozen=True, slots=True)
class BIsNull:
    """`operand IS [NOT] NULL`."""

    operand: BExpr
    negated: bool = False


@dataclass(frozen=True, slots=True)
class BFold:
    """A comparison Cypher decides alone, keeping its null-ness.

    `guard` is `N`, the OR of `IS NULL` over the comparison's column operands: the fold is
    `(N AND NULL)` (false on a value row) or, negated, `(NOT N OR NULL)` (true on a value row).
    """

    guard: BExpr
    negated: bool = False


@dataclass(frozen=True, slots=True)
class BNullWhen:
    """`operand`, NULL whenever `guard` holds: a pattern predicate over a missing variable.

    A pattern expression over a variable an `OPTIONAL MATCH` may leave unbound is NULL, not
    FALSE, when that side matched nothing, and `BNot` around it keeps NULL as NULL.
    """

    guard: BExpr
    operand: BExpr


@dataclass(frozen=True, slots=True)
class BExists:
    """One correlated `EXISTS` body: a pattern bound inside a predicate, never fetched.

    `nodes`, `rels`, `inferred`, `recursive`, `trails` and `properties` are the body's own
    elements — the pattern a `PatternPredicate` or an `EXISTS { ... }` subquery resolved to;
    `where` filters it, and every `MATCH` of the body is a clause of its own for uniqueness.
    `refs` and `groups` are what the body reads from outside it — the outer columns it
    correlates through and the optional scopes whose presence it names — so nothing downstream
    has to walk into the body to place it. `number` is the body's position in bind order, which
    names the `WITH RECURSIVE` walks it contains (`reach<i>`) without colliding with another
    body's.
    """

    nodes: tuple[BNode, ...]
    rels: tuple[BRel, ...]
    inferred: tuple[BInferred, ...]
    recursive: tuple[BWalk, ...]
    trails: tuple[BTrail, ...]
    properties: tuple[BExpr, ...]
    where: BExpr
    refs: frozenset[BOwner]
    groups: frozenset[int]
    number: int


@dataclass(frozen=True, slots=True)
class BOrderKey:
    """One key column of the result's order; `text` says its declared type is `str`.

    A text key is pinned to code-point order (`COLLATE "C"`), exactly like a string comparison.
    A key column the schema does not declare as a property has no declared type, so it orders
    under the column's own collation and `text` is false.
    """

    column: str
    text: bool


@dataclass(frozen=True, slots=True)
class BOrder:
    """`ORDER BY v [ASC|DESC]`: the target's key columns, in key order, one direction."""

    keys: tuple[BOrderKey, ...]
    descending: bool


@dataclass(frozen=True, slots=True)
class Bound:
    """A fully resolved query: the target node, the whole pattern, predicates and values.

    `nodes`, `rels`, `inferred`, `recursive`, `trails`, `properties` and `where` are the pattern
    every row has: the mandatory clauses before the first `OPTIONAL MATCH`, plus the predicates of
    a later `MATCH` that declares nothing of its own. Every other clause keeps its own `BScope` in
    `scopes`, in clause order, so nothing downstream has to re-derive which rows may be missing or
    which clause a relationship's uniqueness belongs to.

    `order`, `skip` and `limit` are the query's page: `order` names the key columns to sort by,
    and the two values are bound at `values[skip.index]`/`values[limit.index]` as `bigint`.
    """

    target: BNode
    nodes: tuple[BNode, ...]
    rels: tuple[BRel, ...]
    inferred: tuple[BInferred, ...]
    recursive: tuple[BWalk, ...]
    trails: tuple[BTrail, ...]
    properties: tuple[BExpr, ...]
    where: BExpr
    values: tuple[object, ...]
    scopes: tuple[BScope, ...] = ()
    order: BOrder | None = None
    skip: BValue | None = None
    limit: BValue | None = None


type BExpr = (
    BCol
    | BValue
    | BArray
    | BConst
    | BPresent
    | BNaN
    | BCmp
    | BIn
    | BString
    | BRegex
    | BAnd
    | BOr
    | BXor
    | BNot
    | BIsNull
    | BFold
    | BNullWhen
    | BExists
)


def expr_children(expr: BExpr) -> tuple[BExpr, ...]:
    """The sub-expressions of one predicate node, in written order; empty for a leaf.

    An `EXISTS` body's children are its `properties` and its `where`: its nodes, relationships and
    trails are pattern elements, not expressions, so a walk over expressions never visits them.
    """
    match expr:
        case BCol() | BPresent() | BValue() | BArray() | BConst() | BNaN():
            return ()
        case BCmp(left=left, right=right):
            return (left, right)
        case BIn(column=column):
            return (column,)
        case BString(column=column, operand=operand):
            return (column, operand)
        case BRegex(column=column):
            return (column,)
        case BAnd(items=items) | BOr(items=items) | BXor(items=items):
            return items
        case BNot(operand=operand):
            return (operand,)
        case BIsNull(operand=operand):
            return (operand,)
        case BFold(guard=guard):
            return (guard,)
        case BNullWhen(guard=guard, operand=operand):
            return (guard, operand)
        case BExists(properties=properties, where=where):
            return (*properties, where)


def walk_expr(expr: BExpr) -> Iterator[BExpr]:
    """Every node of one predicate tree, pre-order, in written order: a node before its children."""
    yield expr
    for child in expr_children(expr):
        yield from walk_expr(child)
