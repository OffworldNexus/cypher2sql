"""The emitter core shared by every plan node: clauses, expressions and their delimiters.

Values are bound in textual order as `%s::<cast>` placeholders, identifiers only ever come from
`_schema.quote_ident`, and the layout decisions belong to the plan nodes. A walk's own CTE and
endpoint check are written by `_walks`, which extends this core.
"""

from __future__ import annotations

from collections.abc import Iterable

from cypher2sql._ir import BStringOp, ConstValue, Orientation
from cypher2sql._plan import (
    And,
    AnyEq,
    AnyOf,
    Bool,
    CaseNull,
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
    Lateral,
    Nan,
    Not,
    Or,
    OrderColumn,
    Parity,
    Placeholder,
    Projection,
    Recursive,
    Regex,
    SqlExpr,
    StringCall,
    TupleNe,
    UntypedWalk,
    WalkIn,
)
from cypher2sql._schema import quote_ident

_CONST_TEXT: dict[ConstValue, str] = {
    ConstValue.TRUE: "TRUE",
    ConstValue.FALSE: "FALSE",
    ConstValue.NULL: "NULL",
}
#: The code-point collation every text comparison, key and identity is pinned to. It is spelled
#: here once; the `Collate` plan node is the way a planned comparison asks for it.
_PIN = ' COLLATE "C"'
#: Nodes whose rendering is already one delimited operand: no extra brackets around them, so a
#: negated subquery reads `NOT EXISTS (…)` and a CASE expression is not wrapped twice. A walk or
#: an OR-of-`EXISTS` is deliberately absent: `group()` brackets it, because its block rendering
#: (and the CTE inside it) is not an atom a surrounding operator can order itself against.
_SELF_DELIMITED = (
    ColRef,
    Placeholder,
    Bool,
    Nan,
    Collate,
    And,
    Or,
    CaseNull,
    Exists,
    WalkIn,
)


class _Emitter:
    """One render of one plan; holds the parameter list while the text is written."""

    def __init__(self, values: tuple[object, ...]) -> None:
        self._values = values
        self.params: list[object] = []

    def column(self, column: ColRef) -> str:
        return f"{column.alias}.{quote_ident(column.column)}"

    def projection(self, item: Projection) -> str:
        """One select-list expression; the name it returns is decided by the planner."""
        return self.expression(item.expr, 0)

    # ---------------------------------------------------------------- clauses

    def where(self, conjuncts: tuple[Conjunct, ...], indent: int) -> list[str]:
        """The `WHERE` clause as lines already indented for the place they go."""
        if not conjuncts:
            return []
        pad = " " * indent
        lines = [f"{pad}WHERE {self.conjunct(conjuncts[0], indent)}"]
        lines.extend(f"{pad}  AND {self.conjunct(item, indent + 2)}" for item in conjuncts[1:])
        return lines

    def order(self, order: tuple[OrderColumn, ...]) -> list[str]:
        """`ORDER BY` every key operand, each `DESC` when the query reversed the key.

        An operand is the same expression the select list projects, so a `SELECT DISTINCT` and
        its `ORDER BY` always agree. A text key is a `Collate` node ordered by code point, the
        same rule a string comparison follows; a key with no declared type keeps its collation.
        """
        if not order:
            return []
        operands: list[str] = []
        for item in order:
            operand = self.expression(item.operand, 0)
            if item.descending:
                operand += " DESC"
            operands.append(operand)
        return ["ORDER BY " + ", ".join(operands)]

    def page(self, offset: Placeholder | None, limit: Placeholder | None) -> list[str]:
        """`OFFSET`/`FETCH FIRST`, each a bound `bigint`; never a number from the query text.

        `OFFSET` is written first, so the parameter order follows the query's own `SKIP` then
        `LIMIT`. PostgreSQL's `FETCH FIRST` takes only a `c_expr`, which a cast is not, so the
        placeholder is parenthesised there (`FETCH FIRST (%s::bigint) ROWS ONLY`); `OFFSET` takes a
        full expression and needs none. Both clauses are valid without an `ORDER BY`; the row
        choice is then PostgreSQL's.
        """
        lines: list[str] = []
        if offset is not None:
            lines.append(f"OFFSET {self.expression(offset, 0)}")
        if limit is not None:
            lines.append(f"FETCH FIRST ({self.expression(limit, 0)}) ROWS ONLY")
        return lines

    def conjunct(self, expr: Conjunct, indent: int) -> str:
        """One top-level conjunct; continuation lines carry their own absolute indentation."""
        match expr:
            case Exists(group=group):
                return self.exists(group, indent)
            case WalkIn() | Recursive() | UntypedWalk():
                return self.walk_conjunct(expr, indent)
            case AnyOf(items=items):
                return self.any_of(items, indent)
            case _:
                return self.expression(expr, indent)

    def walk_conjunct(self, expr: WalkIn | Recursive | UntypedWalk, indent: int) -> str:
        """One walk conjunct: `_WalkEmitter` supplies the block rendering the core does not."""
        raise AssertionError("internal error: a walk reached the emitter core")

    def lateral(self, lateral: Lateral, indent: int) -> list[str]:
        """`LEFT JOIN LATERAL (…) AS o<i> ON TRUE`, one null-tolerant row scope."""
        body_indent = indent + 2
        rendered = [
            f"{self.expression(column.expr, body_indent)} AS {quote_ident(column.name)}"
            for column in lateral.columns
        ]
        lines = [f"{' ' * indent}LEFT JOIN LATERAL ("]
        lines.extend(self.group_body(lateral.group, body_indent, ", ".join(rendered)))
        lines.append(f"{' ' * indent}) AS {lateral.alias} ON TRUE")
        return lines

    def exists(self, group: Group, indent: int) -> str:
        body_indent = indent + 2
        body = self.group_body(group, body_indent, "1")
        return "EXISTS (\n" + "\n".join(body) + "\n" + " " * indent + ")"

    def group_body(self, group: Group, body_indent: int, projection: str) -> list[str]:
        """One group's `SELECT` list, `FROM`, joins and `WHERE`, indented for its place."""
        pad = " " * body_indent
        body = [f"{pad}SELECT {projection}"]
        if group.table is not None:
            # A lateral scope with no row of its own has no `FROM`: its `WHERE` reads the columns
            # earlier scopes expose.
            body.append(f"{pad}FROM {quote_ident(group.table)} AS {group.alias}")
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
        return body

    def any_of(self, items: tuple[Conjunct, ...], indent: int) -> str:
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

    def group(self, expr: Conjunct, indent: int, *, comparison: bool = False) -> str:
        """An operand of an operator: a bare atom, or a parenthesised compound expression.

        `comparison` says the operand is a comparison side. `CASE … END` is an atom everywhere
        else (`NOT CASE … END` is scoped by `END`), but a comparison must bracket it so the
        NULL-preserving guard stays the whole operand rather than being read as part of the
        comparison.
        """
        text = self.conjunct(expr, indent)
        if isinstance(expr, CaseNull) and comparison:
            return f"({text})"
        # `AND`/`OR`, a real parity chain, `CASE … END` and every correlated subquery delimit
        # themselves; anything else — a walk or an OR-of-`EXISTS` included — needs brackets.
        if isinstance(expr, _SELF_DELIMITED) or (isinstance(expr, Parity) and len(expr.items) > 1):
            return text
        return f"({text})"

    def string_call(self, op: BStringOp, column: SqlExpr, operand: SqlExpr, indent: int) -> str:
        """One string predicate as a PostgreSQL function or a substring test.

        `starts_with` exists since PostgreSQL 15. PostgreSQL has no `ends_with` (checked on the
        test server, 18), so the suffix test is `right(string, length(needle)) = needle`. The
        substring test is `position` (never `LIKE`, so `%`, `_` and a backslash are data).

        The column is already a `Collate`, so `starts_with` and `position` search by code point,
        and `right` inherits that collation so its `=` compares by code point too. A needle that
        is itself a column is a `Collate` as well, so no text operand keeps its column's
        collation; a bound value stays a bare `%s::text`, because the column's pin decides the
        comparison.
        """
        left = f"({self.group(column, indent)})"
        match op:
            case BStringOp.CONTAINS:
                # `position(substring in string)` takes a `b_expr` before `in`, and a bare
                # `COLLATE` is only an `a_expr`, so a pinned column needle needs its own brackets.
                needle = self.group(operand, indent)
                if isinstance(operand, Collate):
                    needle = f"({needle})"
                return f"position({needle} in {left}) > 0"
            case BStringOp.STARTS_WITH:
                return f"starts_with({left}, {self.group(operand, indent)})"
            case BStringOp.ENDS_WITH:
                # The suffix test is `right(string, length(needle)) = needle`; the needle is
                # written twice, so its value is bound twice (textual order keeps them equal).
                pattern = self.group(operand, indent)
                return f"right({left}, length({pattern})) = {self.group(operand, indent)}"

    def expression(self, expr: SqlExpr, indent: int) -> str:
        match expr:
            case ColRef():
                return self.column(expr)
            case Placeholder(value_index=index, pg_type=pg_type, array=array):
                self.params.append(self._values[index])
                cast = f"{pg_type}[]" if array else pg_type
                return f"%s::{cast}"
            case Bool(value=value):
                return _CONST_TEXT[value]
            case Nan(pg_type=pg_type):
                return f"'NaN'::{pg_type}"
            case AnyEq(column=column, values=values):
                return (
                    f"{self.group(column, indent, comparison=True)} = "
                    f"ANY({self.expression(values, indent)})"
                )
            case StringCall(op=op, column=column, operand=operand):
                return self.string_call(op, column, operand, indent)
            case Regex(column=column, pattern=pattern, negated=negated):
                operator = "!~" if negated else "~"
                return (
                    f"({self.group(column, indent)}) {operator} "
                    f"('^(?:' || {self.group(pattern, indent)} || ')$')"
                )
            case Collate(operand=operand):
                return f"{self.group(operand, indent)}{_PIN}"
            case IsNull(operand=operand, negated=negated):
                suffix = "IS NOT NULL" if negated else "IS NULL"
                return f"{self.group(operand, indent)} {suffix}"
            case Eq(left=left, right=right):
                return f"{self.group(left, indent)} = {self.group(right, indent)}"
            case Cmp(op=op, left=left, right=right):
                return (
                    f"{self.group(left, indent, comparison=True)} {op.value} "
                    f"{self.group(right, indent, comparison=True)}"
                )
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
                    f"({', '.join(self.expression(column, indent) for column in left)}) <> "
                    f"({', '.join(self.expression(column, indent) for column in right)})"
                )
            case And(items=items):
                joined = " AND ".join(self.conjunct(item, indent) for item in items)
                return f"({joined})"
            case Or(items=items):
                joined = " OR ".join(self.conjunct(item, indent) for item in items)
                return f"({joined})"
            case CaseNull(guard=guard, value=value):
                return (
                    f"CASE WHEN {self.group(guard, indent)} THEN NULL "
                    f"ELSE {self.group(value, indent)} END"
                )


def _row(columns: Iterable[str]) -> str:
    """A row constructor whose fields are raw SQL column references."""
    return "ROW(" + ", ".join(columns) + ")"


def _array_text(fields: Iterable[str]) -> str:
    """One text value holding the fields in order, so tuples of any width compare as one key."""
    return "ARRAY[" + ", ".join(fields) + "]::text"


def _pinned(text: str, pinned: bool) -> str:
    """A text expression pinned to code-point order, or left bare when it is not text."""
    return f"({text}{_PIN})" if pinned else text


def _code_point(text: str) -> str:
    """One text identity pinned to code-point order; it is always text, so it is always pinned."""
    return f"{text}{_PIN}"


def _text_literal(text: str) -> str:
    """A schema-derived constant as a SQL string literal (`'` doubled)."""
    return "'" + text.replace("'", "''") + "'"


def _all(parts: list[str]) -> str:
    """A conjunction of SQL texts, parenthesised only when it has more than one part."""
    return parts[0] if len(parts) == 1 else "(" + " AND ".join(parts) + ")"


def _any(parts: list[str]) -> str:
    """A disjunction of SQL texts, parenthesised only when it has more than one part."""
    return parts[0] if len(parts) == 1 else "(" + " OR ".join(parts) + ")"


def _ends(columns: tuple[str, ...], prefix: str) -> tuple[str, ...]:
    """One edge end's state column names: `src1`, `src2`, … or `dst1`, `dst2`, …."""
    return tuple(f"{prefix}{index + 1}" for index in range(len(columns)))


def _single_orientation(recursive: Recursive) -> Orientation | None:
    """The one orientation every hop may take; `None` when the walk may go either way."""
    orientations = {*recursive.base, *(orientation for _, orientation in recursive.steps)}
    return next(iter(orientations)) if len(orientations) == 1 else None


def _arrival(orientations: tuple[Orientation, ...], forwards: list[str]) -> str:
    """`TRUE` when every hop lands on an edge row's target end, `FALSE` when none does."""
    forward = Orientation.FORWARD in orientations
    backward = Orientation.BACKWARD in orientations
    if forward and not backward:
        return "TRUE"
    if backward and not forward:
        return "FALSE"
    return f"CASE WHEN {_any(forwards)} THEN TRUE ELSE FALSE END"
