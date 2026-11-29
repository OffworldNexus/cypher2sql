"""Value fitting and folding: how a literal or a `$param` compares with a declared type.

A value compared with a property is decided against the declared Python type before PostgreSQL
sees it: it either fits the type's cast exactly (per the api.md table) or it does not, and an
unfitting *literal* folds to Cypher's three-valued answer while an unfitting `$param` raises
`ParameterError` naming the parameter and the type, never the value. Two values compared with
each other (two literals, two parameters) are decided in Python: one `_category` per value, NaN
false (`<>` true), booleans unordered, and an unstorable string refused in an ordering.

The fold shapes are the ones design.md documents: `N` is the OR of the columns' `IS NULL`, and
`=`/`<>` are `(N AND NULL)` / `(NOT N OR NULL)` so the row's null-ness the answer keeps. Nothing
here emits SQL or quotes an identifier; a fold is an IR expression the planner and emitter treat
like any other predicate.
"""

from __future__ import annotations

import math
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from ._errors import (
    CypherSemanticError,
    ParameterError,
    Span,
    UnsupportedCypherError,
    bounded_text,
)
from ._ir import BCol, BConst, BExpr, BFold, BIsNull, BOr, ConstValue, Op, PgType
from ._schema import PropertyType

_INT64_MIN = -(2**63)
_INT64_MAX = 2**63 - 1
_DECIMAL_PRECISION = 131072
_DECIMAL_SCALE = 16383
_NAN_TYPES = frozenset({PgType.DOUBLE_PRECISION, PgType.NUMERIC})


@dataclass(frozen=True, slots=True)
class _ValueSource:
    """A literal or a value token, before it is cast to whatever it is compared with.

    `label` is how the query wrote it (`$name` or `{expression}`), so a message never shows the
    internal index a template interpolation is addressed by, and never its value.
    """

    value: object
    param: str | None
    span: Span
    label: str | None = None

    @property
    def shown(self) -> str:
        """How a message names this token; set together with `param`, never alone."""
        if self.param is None or self.label is None:
            # Unreachable by construction: only a value token is ever named in a message.
            raise RuntimeError("a literal has no written name to show in a message")
        return self.label


def _mismatch(op: Op, columns: tuple[BCol, ...]) -> BExpr:
    """A comparison Cypher decides alone, keeping its null-ness: false/true on a value row."""
    guard: BExpr = (
        BIsNull(columns[0])
        if len(columns) == 1
        else BOr(tuple(BIsNull(column) for column in columns))
    )
    match op:
        case Op.EQ:
            return BFold(guard)
        case Op.NE:
            return BFold(guard, negated=True)
        case _:
            return BConst(ConstValue.NULL)


def _nan_fold(op: Op, column: BCol) -> BExpr:
    """A NaN value against a column: false (`<>` true) on a value row, NULL on a NULL row."""
    return _mismatch(Op.NE if op is Op.NE else Op.EQ, (column,))


def _property_type_hint(declared: PropertyType) -> str | None:
    """The one static hint an unfit `$param` gets, per declared property type."""
    if declared is str:
        return "pass a str with no NUL or surrogate"
    if declared in (int, float):
        return "pass an int in int64 range or a float"
    if declared is Decimal:
        return "pass an int or Decimal"
    return None


def _nan_cast(column: BCol, other: BCol) -> PgType:
    """The NaN literal's type: the column's own if PostgreSQL has NaN for it, else its peer's."""
    return column.pg_type if column.pg_type in _NAN_TYPES else other.pg_type


def _fold_values(
    op: Op, left: _ValueSource, right: _ValueSource, text: str, span: Span
) -> ConstValue:
    """Compare two values Cypher decides alone (two literals, or two `$parameters`)."""
    if left.value is None or right.value is None:
        return ConstValue.NULL
    for side in (left, right):
        if side.param is not None and _category(side.value) is None:
            raise ParameterError(
                f"parameter {bounded_text(side.shown)} has unsupported type "
                f"{type(side.value).__name__}",
                query=text,
                span=side.span,
            )
    if _is_nan(left.value) or _is_nan(right.value):
        return ConstValue.TRUE if op is Op.NE else ConstValue.FALSE
    left_category = _category(left.value)
    if left_category is None or left_category != _category(right.value):
        match op:
            case Op.EQ:
                return ConstValue.FALSE
            case Op.NE:
                return ConstValue.TRUE
            case _:
                return ConstValue.NULL
    if isinstance(left.value, bool) and op not in (Op.EQ, Op.NE):
        # Booleans are not ordered in Cypher, whatever PostgreSQL says about false < true.
        return ConstValue.NULL
    if left_category == "str" and op not in (Op.EQ, Op.NE):
        unstorable = next(
            (
                side
                for side in (left, right)
                if isinstance(side.value, str) and not _str_fits(side.value)
            ),
            None,
        )
        if unstorable is not None:
            raise UnsupportedCypherError(
                "a string PostgreSQL cannot store cannot be ordered",
                query=text,
                span=unstorable.span,
                hint="compare it with = or <> instead",
            )
    try:
        answer = _compare(op, left.value, right.value)
    except TypeError:
        # Two values of one kind can still be incomparable in Python (naive vs aware datetimes).
        raise CypherSemanticError(
            "values cannot be compared",
            query=text,
            span=span,
            hint=_incomparable_hint(left, right),
        ) from None
    return ConstValue.TRUE if answer else ConstValue.FALSE


def _incomparable_hint(left: _ValueSource, right: _ValueSource) -> str | None:
    """Name the value tokens only; their values never enter a message."""
    names: list[str] = []
    for side in (left, right):
        if side.label is not None:
            names.append(bounded_text(side.label))
    if not names:
        return None
    return f"{' and '.join(names)} must hold values of the same kind"


def _compare(op: Op, left: Any, right: Any) -> bool:  # Any: both sides share one _category
    if op is Op.EQ:
        return bool(left == right)
    if op is Op.NE:
        return bool(left != right)
    if op is Op.LT:
        return bool(left < right)
    if op is Op.LE:
        return bool(left <= right)
    if op is Op.GT:
        return bool(left > right)
    return bool(left >= right)


def _category(value: object) -> str | None:
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, (int, float, Decimal)):
        return "number"
    if isinstance(value, str):
        return "str"
    if isinstance(value, datetime):
        return "datetime"
    if isinstance(value, date):
        return "date"
    if isinstance(value, UUID):
        return "uuid"
    return None


def _is_nan(value: object) -> bool:
    if isinstance(value, float):
        return math.isnan(value)
    if isinstance(value, Decimal):
        return value.is_nan()
    return False


def _fits(value: object, property_type: PropertyType) -> bool:
    """Whether `value` is stored as the declared property type, per the api.md table.

    A numeric value of the other kind is not stored: the binder compares the `float`/`int` pair in
    Cypher's one numeric domain before this check.
    """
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
