"""Plan → SQL text plus parameters: the only place identifiers are quoted and `%s` written.

Every table and column name is double quoted (embedded quotes doubled), every value becomes a
`%s::<cast>` placeholder appended in textual order, and keywords are upper case. Nothing here
decides what to select: that was decided by the planner. Operators are parenthesised by the node
they belong to, so a comparison's operands can themselves be comparisons (`(a = b) <> (c = d)`).
"""

from __future__ import annotations

from collections.abc import Iterable

from ._ir import BStringOp, ConstValue, Orientation
from ._plan import (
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
    Select,
    SqlExpr,
    StringCall,
    TupleNe,
    UntypedWalk,
    WalkHop,
)
from ._schema import SQLQuery, quote_ident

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
)


def emit(select: Select, values: tuple[object, ...]) -> SQLQuery:
    """Render one `SELECT`, collecting each value as its placeholder is written."""
    emitter = _Emitter(values)
    keyword = "SELECT DISTINCT" if select.distinct else "SELECT"
    lines = [f"{keyword} {', '.join(emitter.projection(item) for item in select.columns)}"]
    lines.append(f"FROM {quote_ident(select.table)} AS {select.alias}")
    for lateral in select.laterals:
        lines.extend(emitter.lateral(lateral, 0))
    lines.extend(emitter.where(select.where, 0))
    lines.extend(emitter.order(select.order))
    lines.extend(emitter.page(select.offset, select.limit))
    return SQLQuery(
        sql="\n".join(lines),
        params=tuple(emitter.params),
        columns=tuple(item.name for item in select.columns),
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
            case AnyOf(items=items):
                return self.any_of(items, indent)
            case Recursive():
                return self.recursive(expr, indent)
            case UntypedWalk():
                return self.untyped(expr, indent)
            case _:
                return self.expression(expr, indent)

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
        key_row = self._trail_row(
            [self._edge_column(edge, column) for column in recursive.key], recursive.key_text
        )
        before = [
            self._trail_row([self.column(column) for column in row], recursive.key_text)
            for row in recursive.seed
        ]
        lines = ["EXISTS (", f"{pad}WITH RECURSIVE {cte} ({', '.join(state)}) AS ("]
        lines.extend(
            f"{inner}{line}"
            for line in self._recursive_base(recursive, key_row, before, plain is None)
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
        self, recursive: Recursive, key_row: str, before: list[str], with_state: bool
    ) -> list[str]:
        """The non-recursive term: the left node's key joins one edge row per orientation."""
        edge = recursive.edge_alias
        conditions: list[str] = []
        forwards: list[str] = []
        for orientation in recursive.base:
            forward = orientation is Orientation.FORWARD
            end = recursive.source_columns if forward else recursive.target_columns
            text = recursive.source_text if forward else recursive.target_text
            condition = _all(
                [
                    f"{_pinned(self._edge_column(edge, column), pinned)} = "
                    f"{self.expression(recursive.left[index], 0)}"
                    for index, (column, pinned) in enumerate(zip(end, text, strict=True))
                ]
            )
            conditions.append(condition)
            if forward:
                forwards.append(condition)
        columns = [f"{edge}.{quote_ident(column)}" for column in recursive.source_columns] + [
            f"{edge}.{quote_ident(column)}" for column in recursive.target_columns
        ]
        values = ["1", *columns]
        if with_state:
            values.append(_arrival(recursive.base, forwards))
        values.append(f"ARRAY[{', '.join([key_row, *before])}]")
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
                forward = orientation is Orientation.FORWARD
                end = recursive.source_columns if forward else recursive.target_columns
                parts = [f"{cte}.at_target" if at_target else f"NOT {cte}.at_target"]
                parts.extend(
                    self._state_join(recursive, cte, edge, end, current, forward, at_target)
                )
                disjunct = _all(parts)
                disjuncts.append(disjunct)
                if forward:
                    forwards.append(disjunct)
            values.append(
                _arrival(tuple(orientation for _, orientation in recursive.steps), forwards)
            )
            condition = _any(disjuncts)
        else:
            forward = plain is Orientation.FORWARD
            current = targets if forward else sources
            end = recursive.source_columns if forward else recursive.target_columns
            condition = _all(self._state_join(recursive, cte, edge, end, current, forward, forward))
        values.append(f"{cte}.trail || {key_row}")
        return [
            f"SELECT {', '.join(values)}",
            f"FROM {cte}",
            f"JOIN {quote_ident(recursive.table)} AS {edge} ON {condition}",
            f"WHERE {cte}.depth < {recursive.depth_max}",
            f"  AND NOT ({key_row} = ANY ({cte}.trail))",
        ]

    def _trail_row(self, columns: Iterable[str], text: tuple[bool, ...]) -> str:
        """One trail identity as `ROW(…)`, every declared-text key column pinned to code points.

        The trail decides which edge rows a walk may still read, so two different rows must never
        compare equal: a case-insensitive or nondeterministic collation could otherwise hide a
        legitimate row from a multi-hop walk. Each key column whose declared type is text is
        emitted `(<col> COLLATE "C")` — in the base seed, in the recursive step and in the
        `NOT (… = ANY (trail))` comparison alike. A column with no declared text type keeps its
        own collation and is written bare.
        """
        return _row(
            f"({column}{_PIN})" if pinned else column
            for column, pinned in zip(columns, text, strict=True)
        )

    def _state_join(
        self,
        recursive: Recursive,
        cte: str,
        edge: str,
        end: tuple[str, ...],
        state: tuple[str, ...],
        forward: bool,
        at_target: bool,
    ) -> list[str]:
        """One hop's join: the new edge row's end is the state row's arrival identity.

        Both sides of every text column are pinned to code points, so a nondeterministic column
        collation cannot let a walk step between two different keys that compare equal.
        """
        end_text = recursive.source_text if forward else recursive.target_text
        state_text = recursive.target_text if at_target else recursive.source_text
        return [
            f"{_pinned(self._edge_column(edge, column), text)} = "
            f"{_pinned(f'{cte}.{state[index]}', state_pinned)}"
            for index, (column, text, state_pinned) in enumerate(
                zip(end, end_text, state_text, strict=True)
            )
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
        right = [self.expression(column, 0) for column in recursive.right]

        def arrival(state: tuple[str, ...], text: tuple[bool, ...]) -> list[str]:
            return [
                f"{_pinned(f'{cte}.{state[index]}', pinned)} = {right[index]}"
                for index, pinned in enumerate(text)
            ]

        if plain is not None:
            forward = plain is Orientation.FORWARD
            return _all(
                arrival(
                    targets if forward else sources,
                    recursive.target_text if forward else recursive.source_text,
                )
            )
        sides: list[str] = []
        if recursive.right_is_target:
            sides.append(_all([f"{cte}.at_target", *arrival(targets, recursive.target_text)]))
        if recursive.right_is_source:
            sides.append(_all([f"NOT {cte}.at_target", *arrival(sources, recursive.source_text)]))
        return _any(sides)

    def _edge_column(self, alias: str, column: str) -> str:
        return f"{alias}.{quote_ident(column)}"

    # ---------------------------------------------------------------- untyped walks

    def untyped(self, walk: UntypedWalk, indent: int) -> str:
        """One untyped `WITH RECURSIVE` walk: its first hops, then one branch per step.

        Every key is compared as `ARRAY[label, key columns...]::text`, so a key of one node type
        can never be mistaken for another's, and each identity value is pinned to code points: a
        state, a cursor and a trail entry all carry `COLLATE "C"`, so both sides of every identity
        comparison run by code point whatever the columns' collations. PostgreSQL allows the
        recursive term to reference the CTE exactly once, so the step branches union in one derived
        table instead of at the top level.
        """
        body = indent + 2
        pad = " " * body
        inner = " " * (body + 2)
        cte = walk.cte
        chunks: list[list[str]] = [self._walk_base(walk, hop) for hop in walk.base]
        if walk.steps:
            chunks.append(self._walk_step(walk))
        block: list[str] = []
        for chunk in chunks:
            if block:
                block.append("UNION ALL")
            block.extend(chunk)
        lines = ["EXISTS (", f"{pad}WITH RECURSIVE {cte} (current, depth, trail) AS ("]
        lines.extend(f"{inner}{line}" for line in block)
        lines.append(f"{pad})")
        lines.append(f"{pad}SELECT 1")
        lines.append(f"{pad}FROM {cte}")
        lines.append(f"{pad}WHERE {cte}.depth BETWEEN {walk.depth_min} AND {walk.depth_max}")
        lines.append(f"{inner}AND {cte}.current = {self._node_key(walk.right_label, walk.right)}")
        lines.append(" " * indent + ")")
        return "\n".join(lines)

    def _walk_base(self, walk: UntypedWalk, hop: WalkHop) -> list[str]:
        """The non-recursive term: one declared edge row leaving the left node, at depth one."""
        alias = hop.alias
        equality = " AND ".join(
            f"{_pinned(self._edge_column(alias, column), pinned)} = {self.expression(left, 0)}"
            for column, left, pinned in zip(hop.from_columns, walk.left, hop.from_text, strict=True)
        )
        values = [
            self._hop_key(hop, hop.to_label, hop.to_columns),
            "1",
            self._trail_seed(walk, hop),
        ]
        lines = [
            "SELECT " + ", ".join(values),
            f"FROM {quote_ident(hop.table)} AS {alias}",
            f"WHERE {self._arrived(hop, equality)}",
        ]
        seed = self._seed_array(walk)
        if seed is not None:
            lines.append(f"  AND NOT ({self._trail(hop)} = ANY ({seed}))")
        return lines

    def _arrived(self, hop: WalkHop, equality: str | None = None) -> str:
        """The hop arrives at a real node; a row with a NULL key column names no node.

        A NULL foreign key is the absence of a relationship, and the key columns of a real node
        are never NULL, so no walk may stand on one. The leaving side needs no check: every state
        was produced by this same rule, so its key columns are non-NULL. When the edge row lives
        in the landing node's own table and the landing columns are that table's key columns, the
        check is provably true, so it is not emitted. An empty string means no condition at all.
        """
        conditions = [] if equality is None else [equality]
        conditions.extend(
            f"{self._edge_column(hop.alias, column)} IS NOT NULL"
            for column in hop.to_columns
            if not (hop.table == hop.landing_table and column in hop.landing_key)
        )
        return _all(conditions) if conditions else ""

    def _walk_step(self, walk: UntypedWalk) -> list[str]:
        """The recursive term: leave the current node, never reading a row the trail holds."""
        cte = walk.cte
        step = walk.step
        branches: list[str] = []
        for hop in walk.steps:
            if branches:
                branches.append("  UNION ALL")
            branches.append(
                f"  SELECT {self._hop_key(hop, hop.from_label, hop.from_columns)} AS cursor_key, "
                f"{self._hop_key(hop, hop.to_label, hop.to_columns)} AS next_key, "
                f"{self._trail(hop)} AS identity"
            )
            branches.append(f"  FROM {quote_ident(hop.table)} AS {hop.alias}")
            arrived = self._arrived(hop)
            if arrived:
                branches.append(f"  WHERE {arrived}")
        return [
            f"SELECT {step}.next_key, {cte}.depth + 1, {cte}.trail || {step}.identity",
            f"FROM {cte}",
            "JOIN (",
            *branches,
            f") AS {step} ON {step}.cursor_key = {cte}.current",
            f"WHERE {cte}.depth < {walk.depth_max}",
            f"  AND NOT ({step}.identity = ANY ({cte}.trail))",
        ]

    def _hop_key(self, hop: WalkHop, label: str, columns: tuple[str, ...]) -> str:
        """One end of a hop as a comparable code-point text value: its label and key columns."""
        fields = [_text_literal(label)]
        fields.extend(f"{self._edge_column(hop.alias, column)}::text" for column in columns)
        return _code_point(_array_text(fields))

    def _node_key(self, label: str, columns: tuple[SqlExpr, ...]) -> str:
        """A pattern node's identity as the same pinned text value a walk's state carries."""
        return _code_point(
            _array_text(
                [_text_literal(label), *(f"({self.expression(c, 0)})::text" for c in columns)]
            )
        )

    def _trail(self, hop: WalkHop) -> str:
        """One edge row's identity in the trail: the declared edge's tag and the row's key."""
        fields = [f"{self._edge_column(hop.alias, column)}::text" for column in hop.key]
        return _code_point(f"{_text_literal(f'{hop.tag}:')} || {_array_text(fields)}")

    def _trail_seed(self, walk: UntypedWalk, hop: WalkHop) -> str:
        """The trail column's initial value: this row's identity plus every seeded row's.

        Mirroring the typed walk, the first hop starts with the rows the path's declared
        relationships already read, so a later hop can never read one of them again.
        """
        entries = [self._trail(hop), *self._seed_entries(walk)]
        return "ARRAY[" + ", ".join(entries) + "]"

    def _seed_array(self, walk: UntypedWalk) -> str | None:
        """The rows the path's declared relationships already read, as a trail array."""
        entries = self._seed_entries(walk)
        return "ARRAY[" + ", ".join(entries) + "]" if entries else None

    def _seed_entries(self, walk: UntypedWalk) -> list[str]:
        """One pinned trail entry per row a declared relationship of this path actually binds."""
        return [
            _code_point(
                f"{_text_literal(f'{tag}:')} || "
                f"{_array_text([f'{self.column(c)}::text' for c in row])}"
            )
            for tag, row in walk.seed
        ]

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
