"""Plan → SQL text plus parameters: the only place identifiers are quoted and `%s` written.

Every table and column name is double quoted (embedded quotes doubled), every value becomes a
`%s::<cast>` placeholder appended in textual order, and keywords are upper case. Nothing here
decides what to select: that was decided by the planner.
"""

from __future__ import annotations

from ._ir import ConstValue
from ._plan import And, Bool, ColRef, Eq, IsNull, Placeholder, Select, SqlExpr
from ._schema import SQLQuery

_CONST_TEXT: dict[ConstValue, str] = {
    ConstValue.TRUE: "TRUE",
    ConstValue.FALSE: "FALSE",
    ConstValue.NULL: "NULL",
    ConstValue.NAN: "'NaN'",
}


def emit(select: Select, values: tuple[object, ...]) -> SQLQuery:
    """Render one `SELECT`, collecting each value as its placeholder is written."""
    emitter = _Emitter(values)
    lines = [f"SELECT {', '.join(emitter.column(column) for column in select.columns)}"]
    lines.append(f"FROM {quote_ident(select.table)} AS {select.alias}")
    if select.where:
        lines.append(f"WHERE {emitter.expression(select.where[0])}")
        lines.extend(f"  AND {emitter.expression(item)}" for item in select.where[1:])
    return SQLQuery(
        sql="\n".join(lines),
        params=tuple(emitter.params),
        columns=tuple(column.column for column in select.columns),
    )


def quote_ident(name: str) -> str:
    """Quote a schema identifier: always double quoted, embedded `"` doubled."""
    return '"' + name.replace('"', '""') + '"'


class _Emitter:
    """One render of one plan; holds the parameter list while the text is written."""

    def __init__(self, values: tuple[object, ...]) -> None:
        self._values = values
        self.params: list[object] = []

    def column(self, column: ColRef) -> str:
        return f"{column.alias}.{quote_ident(column.column)}"

    def expression(self, expr: SqlExpr) -> str:
        match expr:
            case ColRef():
                return self.column(expr)
            case Placeholder(value_index=index, pg_type=pg_type):
                self.params.append(self._values[index])
                return f"%s::{pg_type}"
            case Bool(value=value):
                return _CONST_TEXT[value]
            case IsNull(operand=operand):
                return f"{self.expression(operand)} IS NULL"
            case Eq(left=left, right=right):
                return f"{self.expression(left)} = {self.expression(right)}"
            case And(items=items):
                joined = " AND ".join(self.expression(item) for item in items)
                return f"({joined})"
