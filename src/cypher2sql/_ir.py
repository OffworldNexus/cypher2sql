"""The bound IR: an AST with every name resolved against the schema, plus its parameter values.

Literals and `$param` values never stay in the tree: they are appended to `Bound.values` and a
`BValue` keeps only the index and the PostgreSQL type the value travels as. Property predicates
are comparisons of a column with a value; anything PostgreSQL would not compare the Cypher way is
folded into a three-valued null expression instead, so a value can never reach PostgreSQL as a
mismatched cast.
"""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID

from ._schema import NodeType, PropertyType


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


@dataclass(frozen=True, slots=True)
class BNode:
    """One pattern element resolved to a declared node type; `id` is its pattern position."""

    id: int
    node_type: NodeType


@dataclass(frozen=True, slots=True)
class BCol:
    """A column of a bound node; `owner` is the node's id."""

    owner: int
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
    """A fully resolved query: the target node, all nodes, the predicate and the values."""

    target: BNode
    nodes: tuple[BNode, ...]
    where: BExpr
    values: tuple[object, ...]


type BExpr = BCol | BValue | BConst | BCmp | BAnd | BIsNull | BNullFold
