"""Plan → SQL text plus parameters: the only place identifiers are quoted and `%s` written.

Every table and column name is double quoted (embedded quotes doubled), every value becomes a
`%s::<cast>` placeholder appended in textual order, and keywords are upper case. Nothing here
decides what to select: that was decided by the planner. Operators are parenthesised by the node
they belong to, so a comparison's operands can themselves be comparisons (`(a = b) <> (c = d)`).
"""

from __future__ import annotations

from collections.abc import Iterable

from ._ir import ConstValue, Orientation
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
    Recursive,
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
            case Recursive():
                return self.recursive(expr, indent)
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

    def any_of(self, items: tuple[SqlExpr | Exists | Recursive, ...], indent: int) -> str:
        body_indent = indent + 2
        lines: list[str] = []
        for index, item in enumerate(items):
            rendered = self.conjunct(item, body_indent).split("\n")
            prefix = " " * body_indent + ("OR " if index else "")
            lines.append(prefix + rendered[0])
            lines.extend(rendered[1:])
        lines.append(" " * indent + ")")
        return "(\n" + "\n".join(lines)

    def recursive(self, recursive: Recursive, indent: int) -> str:
        """One correlated `WITH RECURSIVE` walk: base hop, recursive hop, then the key check.

        A walk that may only traverse its edge one way needs no arrival state: its hops always
        land on the same end, so `at_target` is dropped and the step has one join condition.
        """
        body = indent + 2
        pad = " " * body
        inner = " " * (body + 2)
        cte = recursive.cte
        edge = recursive.edge_alias
        sources = tuple(f"src{i + 1}" for i in range(len(recursive.source_columns)))
        targets = tuple(f"dst{i + 1}" for i in range(len(recursive.target_columns)))
        plain = _single_orientation(recursive)
        state = ["depth", *sources, *targets]
        if plain is None:
            state.append("at_target")
        state.append("trail")
        key_row = _row(self._edge_column(edge, column) for column in recursive.key)
        before = [_row(self.column(column) for column in row) for row in recursive.seed]
        seed = ", ".join([key_row, *before])
        lines = ["EXISTS (", f"{pad}WITH RECURSIVE {cte} ({', '.join(state)}) AS ("]
        lines.extend(
            f"{inner}{line}"
            for line in self._recursive_base(recursive, seed, before, plain is None)
        )
        lines.append(f"{inner}UNION ALL")
        lines.extend(
            f"{inner}{line}"
            for line in self._recursive_step(recursive, sources, targets, key_row, plain)
        )
        lines.append(f"{pad})")
        lines.append(f"{pad}SELECT 1")
        lines.append(f"{pad}FROM {cte}")
        lines.append(
            f"{pad}WHERE {cte}.depth BETWEEN {recursive.depth_min} AND {recursive.depth_max}"
        )
        lines.append(f"{inner}AND {self._recursive_end(recursive, sources, targets, plain)}")
        lines.append(" " * indent + ")")
        return "\n".join(lines)

    def _recursive_base(
        self, recursive: Recursive, seed: str, before: list[str], with_state: bool
    ) -> list[str]:
        """The non-recursive term: the left node's key joins one edge row per orientation."""
        edge = recursive.edge_alias
        conditions: list[str] = []
        forwards: list[str] = []
        for orientation in recursive.base:
            end = (
                recursive.source_columns
                if orientation is Orientation.FORWARD
                else recursive.target_columns
            )
            condition = _all(
                [
                    f"{self._edge_column(edge, column)} = {self.column(recursive.left[index])}"
                    for index, column in enumerate(end)
                ]
            )
            conditions.append(condition)
            if orientation is Orientation.FORWARD:
                forwards.append(condition)
        columns = [f"{edge}.{quote_ident(column)}" for column in recursive.source_columns] + [
            f"{edge}.{quote_ident(column)}" for column in recursive.target_columns
        ]
        values = ["1", *columns]
        if with_state:
            values.append(_arrival(recursive.base, forwards))
        values.append(f"ARRAY[{seed}]")
        key_row = _row(self._edge_column(edge, column) for column in recursive.key)
        lines = [
            f"SELECT {', '.join(values)}",
            f"FROM {quote_ident(recursive.table)} AS {edge}",
            f"WHERE {_any(conditions)}",
        ]
        if before:
            lines.append(f"  AND NOT ({key_row} = ANY (ARRAY[{', '.join(before)}]))")
        return lines

    def _recursive_step(
        self,
        recursive: Recursive,
        sources: tuple[str, ...],
        targets: tuple[str, ...],
        key_row: str,
        plain: Orientation | None,
    ) -> list[str]:
        """The recursive term: leave the arrived node, never re-reading a trail row."""
        cte = recursive.cte
        edge = recursive.edge_alias
        columns = [f"{edge}.{quote_ident(column)}" for column in recursive.source_columns] + [
            f"{edge}.{quote_ident(column)}" for column in recursive.target_columns
        ]
        values = [f"{cte}.depth + 1", *columns]
        if plain is None:
            disjuncts: list[str] = []
            forwards: list[str] = []
            for at_target, orientation in recursive.steps:
                current = targets if at_target else sources
                end = (
                    recursive.source_columns
                    if orientation is Orientation.FORWARD
                    else recursive.target_columns
                )
                parts = [f"{cte}.at_target" if at_target else f"NOT {cte}.at_target"]
                parts.extend(
                    f"{self._edge_column(edge, column)} = {cte}.{current[index]}"
                    for index, column in enumerate(end)
                )
                disjunct = _all(parts)
                disjuncts.append(disjunct)
                if orientation is Orientation.FORWARD:
                    forwards.append(disjunct)
            values.append(
                _arrival(tuple(orientation for _, orientation in recursive.steps), forwards)
            )
            condition = _any(disjuncts)
        else:
            forward = plain is Orientation.FORWARD
            current = targets if forward else sources
            leaving = recursive.source_columns if forward else recursive.target_columns
            condition = _all(
                [
                    f"{self._edge_column(edge, column)} = {cte}.{current[index]}"
                    for index, column in enumerate(leaving)
                ]
            )
        values.append(f"{cte}.trail || {key_row}")
        return [
            f"SELECT {', '.join(values)}",
            f"FROM {cte}",
            f"JOIN {quote_ident(recursive.table)} AS {edge} ON {condition}",
            f"WHERE {cte}.depth < {recursive.depth_max}",
            f"  AND NOT ({key_row} = ANY ({cte}.trail))",
        ]

    def _recursive_end(
        self,
        recursive: Recursive,
        sources: tuple[str, ...],
        targets: tuple[str, ...],
        plain: Orientation | None,
    ) -> str:
        """The walk reached the right pattern node at its last hop, in the right direction."""
        cte = recursive.cte
        if plain is not None:
            arrival = targets if plain is Orientation.FORWARD else sources
            return _all(
                [
                    f"{cte}.{arrival[index]} = {self.column(column)}"
                    for index, column in enumerate(recursive.right)
                ]
            )
        sides: list[str] = []
        if recursive.right_is_target:
            sides.append(
                _all(
                    [f"{cte}.at_target"]
                    + [
                        f"{cte}.{targets[index]} = {self.column(column)}"
                        for index, column in enumerate(recursive.right)
                    ]
                )
            )
        if recursive.right_is_source:
            sides.append(
                _all(
                    [f"NOT {cte}.at_target"]
                    + [
                        f"{cte}.{sources[index]} = {self.column(column)}"
                        for index, column in enumerate(recursive.right)
                    ]
                )
            )
        return _any(sides)

    def _edge_column(self, alias: str, column: str) -> str:
        return f"{alias}.{quote_ident(column)}"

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


def _row(columns: Iterable[str]) -> str:
    """A row constructor whose fields are raw SQL column references."""
    return "ROW(" + ", ".join(columns) + ")"


def _all(parts: list[str]) -> str:
    """A conjunction of SQL texts, parenthesised only when it has more than one part."""
    return parts[0] if len(parts) == 1 else "(" + " AND ".join(parts) + ")"


def _any(parts: list[str]) -> str:
    """A disjunction of SQL texts, parenthesised only when it has more than one part."""
    return parts[0] if len(parts) == 1 else "(" + " OR ".join(parts) + ")"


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
