"""IR → relational plan: aliases, the outer FROM and the placement of predicates.

The target's table is the only element in the outer `FROM`; each selected column is one of its key
columns, in key order. Property predicates stay in the outer `WHERE`, in pattern order, so the
emitted SQL reads like the question that produced it.
"""

from __future__ import annotations

from collections.abc import Iterator
from dataclasses import dataclass

from ._ir import (
    BAnd,
    BCmp,
    BCol,
    BConst,
    BExpr,
    BIsNull,
    BNullFold,
    Bound,
    BValue,
    ConstValue,
    PgType,
)


@dataclass(frozen=True, slots=True)
class ColRef:
    """A quoted column of one alias: `n1."id"`."""

    alias: str
    column: str


@dataclass(frozen=True, slots=True)
class Placeholder:
    """A bound parameter with its cast: `%s::text`."""

    value_index: int
    pg_type: PgType


@dataclass(frozen=True, slots=True)
class Bool:
    """A constant: `TRUE`, `FALSE`, `NULL` or `'NaN'`."""

    value: ConstValue


@dataclass(frozen=True, slots=True)
class IsNull:
    """`operand IS NULL`."""

    operand: SqlExpr


@dataclass(frozen=True, slots=True)
class Eq:
    """`left = right`."""

    left: SqlExpr
    right: SqlExpr


@dataclass(frozen=True, slots=True)
class And:
    """A parenthesised conjunction, used by folded comparisons."""

    items: tuple[SqlExpr, ...]


@dataclass(frozen=True, slots=True)
class Select:
    """One `SELECT` over the target's table, with its top-level conjuncts in order."""

    columns: tuple[ColRef, ...]
    table: str
    alias: str
    where: tuple[SqlExpr, ...]


type SqlExpr = ColRef | Placeholder | Bool | IsNull | Eq | And


def plan(bound: Bound) -> Select:
    """Build the relational plan for a bound query."""
    alias = _alias(bound.target.id)
    columns = tuple(ColRef(alias, column) for column in bound.target.node_type.key)
    where = tuple(_predicate(expr) for expr in _conjuncts(bound.where))
    return Select(columns, bound.target.node_type.table, alias, where)


def _alias(node_id: int) -> str:
    """The deterministic alias of the node at this pattern position: `n1`, `n2`, ..."""
    return f"n{node_id + 1}"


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


def _predicate(expr: BExpr) -> SqlExpr:
    match expr:
        case BCol(owner=owner, column=column):
            return ColRef(_alias(owner), column)
        case BValue(index=index, pg_type=pg_type):
            return Placeholder(index, pg_type)
        case BConst(value=value):
            return Bool(value)
        case BCmp(left=left, right=right):
            return Eq(_predicate(left), _predicate(right))
        case BAnd(items=items):
            return And(tuple(_predicate(item) for item in items))
        case BIsNull(operand=operand):
            return IsNull(_predicate(operand))
        case BNullFold(operand=operand):
            return And((IsNull(_predicate(operand)), Bool(ConstValue.NULL)))
