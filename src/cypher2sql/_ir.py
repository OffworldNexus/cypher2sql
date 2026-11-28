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
of intermediate nodes and edges that a plan can compile into an `EXISTS` of its own.
"""

from __future__ import annotations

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


def pg_type(property_type: PropertyType) -> PgType:
    """The cast a value of a property declared with this type travels as."""
    return _PG_TYPES[property_type]


class ConstValue(StrEnum):
    """The constants an expression can fold to; `NAN` is PostgreSQL's `'NaN'` text."""

    TRUE = "TRUE"
    FALSE = "FALSE"
    NULL = "NULL"
    NAN = "NaN"


class Orientation(StrEnum):
    """Which way one declared edge holds between the two pattern nodes it joins."""

    FORWARD = "forward"
    BACKWARD = "backward"


class Carrier(StrEnum):
    """The row that stands for one declared edge: a join table's own row, or an end's row."""

    OWN = "own"
    SOURCE = "source"
    TARGET = "target"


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
    """An untyped/undirected relationship resolved to every shortest declared path."""

    left: int
    right: int
    alternatives: tuple[BPath, ...]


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
class BValue:
    """A caller value, bound at `Bound.values[index]` and cast to `pg_type`."""

    index: int
    pg_type: PgType


@dataclass(frozen=True, slots=True)
class BConst:
    """A folded constant, used by comparisons Cypher decides without PostgreSQL."""

    value: ConstValue


@dataclass(frozen=True, slots=True)
class BCmp:
    """Equality of a column with a value; a property map is the only producer in this slice."""

    left: BExpr
    right: BExpr


@dataclass(frozen=True, slots=True)
class BAnd:
    """Conjunction, n-ary and flattened by the planner."""

    items: tuple[BExpr, ...]


@dataclass(frozen=True, slots=True)
class BIsNull:
    """`operand IS NULL`."""

    operand: BExpr


@dataclass(frozen=True, slots=True)
class BNullFold:
    """A comparison Cypher decides alone: NULL when the operand is NULL, FALSE otherwise."""

    operand: BExpr


@dataclass(frozen=True, slots=True)
class Bound:
    """A fully resolved query: the target node, the whole pattern, predicates and values."""

    target: BNode
    nodes: tuple[BNode, ...]
    rels: tuple[BRel, ...]
    inferred: tuple[BInferred, ...]
    where: BExpr
    values: tuple[object, ...]


type BExpr = BCol | BValue | BConst | BCmp | BAnd | BIsNull | BNullFold
