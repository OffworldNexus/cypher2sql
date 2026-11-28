"""Plan → SQL text plus parameters: the only place identifiers are quoted and `%s` written.

Every table and column name is double quoted (embedded quotes doubled), every value becomes a
`%s::<cast>` placeholder appended in textual order, and keywords are upper case. Nothing here
decides what to select: that was decided by the planner. Operators are parenthesised by the node
they belong to, so a comparison's operands can themselves be comparisons (`(a = b) <> (c = d)`).
"""

from __future__ import annotations

from ._ir import ConstValue
from ._plan import (
    And,
    AnyOf,
    Bool,
    Cmp,
    Collate,
    ColRef,
    Conjunct,
    CrossJoin,
    Eq,
    Exists,
    Group,
    IsNull,
    Join,
    Nan,
    Not,
    Or,
    Parity,
    Placeholder,
    Select,
    SqlExpr,
    TupleNe,
)
from ._schema import SQLQuery, quote_ident

_CONST_TEXT: dict[ConstValue, str] = {
    ConstValue.TRUE: "TRUE",
    ConstValue.FALSE: "FALSE",
    ConstValue.NULL: "NULL",
}
_ATOMS = (ColRef, Placeholder, Bool, Nan, Collate)


def emit(select: Select, values: tuple[object, ...]) -> SQLQuery:
    """Render one `SELECT`, collecting each value as its placeholder is written."""
    emitter = _Emitter(values)
    lines = [f"SELECT {', '.join(emitter.column(column) for column in select.columns)}"]
    lines.append(f"FROM {quote_ident(select.table)} AS {select.alias}")
    lines.extend(emitter.where(select.where, 0))
    return SQLQuery(
        sql="\n".join(lines),
        params=tuple(emitter.params),
        columns=tuple(column.column for column in select.columns),
    )


class _Emitter:
    """One render of one plan; holds the parameter list while the text is written."""

    def __init__(self, values: tuple[object, ...]) -> None:
        self._values = values
        self.params: list[object] = []

    def column(self, column: ColRef) -> str:
        return f"{column.alias}.{quote_ident(column.column)}"

    # ---------------------------------------------------------------- clauses

    def where(self, conjuncts: tuple[Conjunct, ...], indent: int) -> list[str]:
        """The `WHERE` clause as lines already indented for the place they go."""
        if not conjuncts:
            return []
        pad = " " * indent
        lines = [f"{pad}WHERE {self.conjunct(conjuncts[0], indent)}"]
        lines.extend(f"{pad}  AND {self.conjunct(item, indent + 2)}" for item in conjuncts[1:])
        return lines

    def conjunct(self, expr: Conjunct, indent: int) -> str:
        """One top-level conjunct; continuation lines carry their own absolute indentation."""
        match expr:
            case Exists(group=group):
                return self.exists(group, indent)
            case AnyOf(items=items):
                return self.any_of(items, indent)
            case _:
                return self.expression(expr, indent)

    def exists(self, group: Group, indent: int) -> str:
        body_indent = indent + 2
        pad = " " * body_indent
        body = [f"{pad}SELECT 1", f"{pad}FROM {quote_ident(group.table)} AS {group.alias}"]
        for join in group.joins:
            match join:
                case Join(table=table, alias=alias, on=on):
                    body.append(
                        f"{pad}JOIN {quote_ident(table)} AS {alias} "
                        f"ON {self.expression(on, body_indent)}"
                    )
                case CrossJoin(table=table, alias=alias):
                    body.append(f"{pad}CROSS JOIN {quote_ident(table)} AS {alias}")
        body.extend(self.where(group.where, body_indent))
        return "EXISTS (\n" + "\n".join(body) + "\n" + " " * indent + ")"

    def any_of(self, items: tuple[SqlExpr | Exists, ...], indent: int) -> str:
        body_indent = indent + 2
        lines: list[str] = []
        for index, item in enumerate(items):
            rendered = self.conjunct(item, body_indent).split("\n")
            prefix = " " * body_indent + ("OR " if index else "")
            lines.append(prefix + rendered[0])
            lines.extend(rendered[1:])
        lines.append(" " * indent + ")")
        return "(\n" + "\n".join(lines)

    # ---------------------------------------------------------------- expressions

    def group(self, expr: SqlExpr, indent: int) -> str:
        """An operand of an operator: a bare atom, or a parenthesised compound expression."""
        if isinstance(expr, _ATOMS):
            return self.expression(expr, indent)
        text = self.expression(expr, indent)
        # `AND`/`OR` and a real parity chain render their own parentheses.
        parenthesised = isinstance(expr, (And, Or)) or (
            isinstance(expr, Parity) and len(expr.items) > 1
        )
        return text if parenthesised else f"({text})"

    def expression(self, expr: SqlExpr, indent: int) -> str:
        match expr:
            case ColRef():
                return self.column(expr)
            case Placeholder(value_index=index, pg_type=pg_type):
                self.params.append(self._values[index])
                return f"%s::{pg_type}"
            case Bool(value=value):
                return _CONST_TEXT[value]
            case Nan(pg_type=pg_type):
                return f"'NaN'::{pg_type}"
            case Collate(operand=operand):
                return f'{self.group(operand, indent)} COLLATE "C"'
            case IsNull(operand=operand, negated=negated):
                suffix = "IS NOT NULL" if negated else "IS NULL"
                return f"{self.group(operand, indent)} {suffix}"
            case Eq(left=left, right=right):
                return f"{self.group(left, indent)} = {self.group(right, indent)}"
            case Cmp(op=op, left=left, right=right):
                return f"{self.group(left, indent)} {op.value} {self.group(right, indent)}"
            case Not(operand=operand):
                return f"NOT {self.group(operand, indent)}"
            case Parity(items=items):
                # SQL's `<>` is non-associative, so the parity is an explicit left fold. Built
                # with a loop, never recursion: a flat chain may be thousands of terms long.
                text = self.group(items[0], indent)
                for item in items[1:]:
                    text = f"({text} <> {self.group(item, indent)})"
                return text
            case TupleNe(left=left, right=right):
                return (
                    f"({', '.join(self.column(column) for column in left)}) <> "
                    f"({', '.join(self.column(column) for column in right)})"
                )
            case And(items=items):
                joined = " AND ".join(self.expression(item, indent) for item in items)
                return f"({joined})"
            case Or(items=items):
                joined = " OR ".join(self.expression(item, indent) for item in items)
                return f"({joined})"
