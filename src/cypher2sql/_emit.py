"""Plan → SQL text plus parameters: the only place identifiers are quoted and `%s` written.

Every table and column name is double quoted (embedded quotes doubled), every value becomes a
`%s::<cast>` placeholder appended in textual order, and keywords are upper case. Nothing here
decides what to select: that was decided by the planner. Operators are parenthesised by the node
they belong to, so a comparison's operands can themselves be comparisons (`(a = b) <> (c = d)`).

A query with a hoisted walk opens with one `WITH RECURSIVE` clause: its anchor entries, then the
materialized recursive walks, before the `SELECT` that matches the target against them.
"""

from __future__ import annotations

from collections.abc import Iterable

from ._ir import BStringOp, ConstValue, Orientation, PgType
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
    Walk,
    WalkHop,
    WalkIn,
    WalkSource,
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
    WalkIn,
)


def emit(select: Select, values: tuple[object, ...]) -> SQLQuery:
    """Render one `SELECT`, collecting each value as its placeholder is written.

    A query with a hoisted walk opens with `WITH RECURSIVE`: one entry per walk, written before
    the `SELECT` so the endpoint set is computed once for the whole statement.
    """
    emitter = _Emitter(values)
    keyword = "SELECT DISTINCT" if select.distinct else "SELECT"
    lines: list[str] = []
    if select.walks:
        lines.append("WITH RECURSIVE\n" + ",\n".join(emitter.walk_sources(select.walks)))
    lines.append(f"{keyword} {', '.join(emitter.projection(item) for item in select.columns)}")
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
            case WalkIn():
                return self.walk_in(expr, indent)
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

    def walk_sources(self, sources: tuple[WalkSource, ...]) -> list[str]:
        """Every hoisted walk's `WITH RECURSIVE` entries: its anchor, then the walk itself."""
        entries: list[str] = []
        for source in sources:
            entries.append(self.anchor_definition(source, 0))
            entries.append(self.walk_definition(source.walk, 0, materialized=True, anchor=source))
        return entries

    def anchor_definition(self, source: WalkSource, indent: int) -> str:
        """`anchor1 AS NOT MATERIALIZED (…)`: the columns one hoisted walk reads, once.

        The entry is a derived table of the walk's own row scope, so it may not correlate; the
        walk's left end and trail seed arrive as the `k1`, `k2`, … columns it projects. It is
        referenced from the CTE's base terms only, so PostgreSQL inlines it there.
        """
        projection = ", ".join(
            f"{self.expression(item.expr, indent + 2)} AS {quote_ident(item.name)}"
            for item in source.columns
        )
        pad = " " * indent
        lines = [f"{source.anchor_cte} AS NOT MATERIALIZED ("]
        lines.extend(self.group_body(source.anchor, indent + 2, projection))
        lines.append(f"{pad})")
        return "\n".join(lines)

    def walk_definition(
        self, walk: Walk, indent: int, *, materialized: bool, anchor: WalkSource | None
    ) -> str:
        """`reach1 (…) AS MATERIALIZED (…)`: one walk's CTE, over its anchor entry if hoisted."""
        match walk:
            case Recursive():
                return self._recursive_definition(walk, indent, materialized, anchor)
            case UntypedWalk():
                return self._untyped_definition(walk, indent, materialized, anchor)

    def walk_in(self, node: WalkIn, indent: int) -> str:
        """The target's membership in a hoisted walk's endpoint set: one semi-join, no walk.

        The CTE is a statement-level entry, so this subquery only reads the endpoint set it
        already holds; it never re-runs the walk for another candidate row.
        """
        lines = ["EXISTS ("]
        lines.extend(self._consumer(node.source.walk, indent + 2))
        lines.append(" " * indent + ")")
        return "\n".join(lines)

    def _consumer(self, walk: Walk, indent: int) -> list[str]:
        """`SELECT 1 FROM <cte> WHERE depth BETWEEN … AND <arrival>`, indented for its place."""
        pad = " " * indent
        inner = " " * (indent + 2)
        cte = walk.cte
        match walk:
            case Recursive():
                sources = _ends(walk.source_columns, "src")
                targets = _ends(walk.target_columns, "dst")
                arrival = self._recursive_end(walk, sources, targets, _single_orientation(walk))
            case UntypedWalk():
                arrival = f"{cte}.current = {self._node_key(walk.right_label, walk.right)}"
        return [
            f"{pad}SELECT 1",
            f"{pad}FROM {cte}",
            f"{pad}WHERE {cte}.depth BETWEEN {walk.depth_min} AND {walk.depth_max}",
            f"{inner}AND {arrival}",
        ]

    def recursive(self, recursive: Recursive, indent: int) -> str:
        """One correlated `WITH RECURSIVE` walk: base hop, recursive hop, then the key check.

        A walk that may only traverse its edge one way needs no arrival state: its hops always
        land on the same end, so `at_target` is dropped and the step has one join condition.
        """
        body = indent + 2
        pad = " " * body
        definition = self.walk_definition(recursive, body, materialized=False, anchor=None)
        first, *rest = definition.split("\n")
        lines = ["EXISTS (", f"{pad}WITH RECURSIVE {first}", *rest]
        lines.extend(self._consumer(recursive, body))
        lines.append(" " * indent + ")")
        return "\n".join(lines)

    def _recursive_definition(
        self,
        recursive: Recursive,
        indent: int,
        materialized: bool,
        anchor: WalkSource | None,
    ) -> str:
        """The CTE of one typed walk: its state, its base hop, its step and its trail."""
        pad = " " * indent
        inner = " " * (indent + 2)
        edge = recursive.edge_alias
        sources = _ends(recursive.source_columns, "src")
        targets = _ends(recursive.target_columns, "dst")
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
        lines = [
            f"{recursive.cte} ({', '.join(state)}) AS {'MATERIALIZED ' if materialized else ''}("
        ]
        if recursive.include_zero:
            lines.extend(
                f"{inner}{line}" for line in self._recursive_zero(recursive, anchor, plain is None)
            )
            lines.append(f"{inner}UNION ALL")
        lines.extend(
            f"{inner}{line}"
            for line in self._recursive_base(recursive, key_row, before, plain is None, anchor)
        )
        lines.append(f"{inner}UNION ALL")
        lines.extend(
            f"{inner}{line}"
            for line in self._recursive_step(recursive, sources, targets, key_row, plain)
        )
        lines.append(f"{pad})")
        return "\n".join(lines)

    def _recursive_zero(
        self, recursive: Recursive, anchor: WalkSource | None, with_state: bool
    ) -> list[str]:
        """The depth-0 state row: the left node itself, no edge read, an empty trail.

        The zero-hop alternative is then one more row of the endpoint set instead of a key
        comparison outside the walk. `right_is_target` says which end the walk arrived at, so the
        row's arrival end is the one the target's label names. Both ends hold the left node's key,
        each pinned with the same flag its end's edge column carries, so no branch of the
        `UNION ALL` leaves PostgreSQL to resolve a collation mismatch.
        """
        if anchor is None:
            raise AssertionError("internal error: a zero hop outside a hoisted walk")
        values = ["0", *self._zero_columns(recursive)]
        if with_state:
            values.append("TRUE" if recursive.right_is_target else "FALSE")
        values.append("ARRAY[]::record[]")
        return [
            f"SELECT {', '.join(values)}",
            f"FROM {anchor.anchor_cte} AS {anchor.alias}",
        ]

    def _zero_columns(self, recursive: Recursive) -> list[str]:
        """The depth-0 state's two ends: the left node's keys, pinned exactly as the base is.

        The left node stands in both the source and the target end at depth zero, so each end's
        copy takes that end's text flag from `_state_pins` — the same flags, in the same order,
        the base and step branches pin their edge columns with. A key column the schema does not
        declare as text would otherwise reach the union bare while the edge column beside it is
        pinned, and only PostgreSQL's collation-resolution rule would keep the two comparable.
        """
        pins = self._state_pins(recursive)
        split = len(recursive.source_text)
        return [
            _pinned(self._unpinned(recursive.left[index]), pin)
            for texts in (pins[:split], pins[split:])
            for index, pin in enumerate(texts)
        ]

    def _state_pins(self, recursive: Recursive) -> tuple[bool, ...]:
        """The state's text flags in column order: the source end, then the target end."""
        return (*recursive.source_text, *recursive.target_text)

    def _state_columns(self, recursive: Recursive, edge: str) -> list[str]:
        """The state's key columns: the edge row's two ends, text keys pinned to code points.

        The depth-0 row projects the anchor's key columns through the same pins (`_state_pins`,
        used by `_zero_columns`), so every branch of the `UNION ALL` carries one collation.
        Without it a nondeterministic column collation on the table rejects the mix; with it the
        state compares code points like every join that reads it.
        """
        columns = (*recursive.source_columns, *recursive.target_columns)
        return [
            _pinned(self._edge_column(edge, column), pin)
            for column, pin in zip(columns, self._state_pins(recursive), strict=True)
        ]

    def _unpinned(self, expr: SqlExpr) -> str:
        """One expression without the `Collate` it already carries: the state pin comes after."""
        return self.expression(expr.operand if isinstance(expr, Collate) else expr, 0)

    def _recursive_base(
        self,
        recursive: Recursive,
        key_row: str,
        before: list[str],
        with_state: bool,
        anchor: WalkSource | None,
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
        values = ["1", *self._state_columns(recursive, edge)]
        if with_state:
            values.append(_arrival(recursive.base, forwards))
        values.append(f"ARRAY[{', '.join([key_row, *before])}]")
        lines = [f"SELECT {', '.join(values)}", f"FROM {quote_ident(recursive.table)} AS {edge}"]
        if anchor is not None:
            lines.append(f"CROSS JOIN {anchor.anchor_cte} AS {anchor.alias}")
        lines.append(f"WHERE {_any(conditions)}")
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
        values = [f"{cte}.depth + 1", *self._state_columns(recursive, edge)]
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
        """One correlated untyped `WITH RECURSIVE` walk: its first hops, then one per step."""
        body = indent + 2
        pad = " " * body
        definition = self._untyped_definition(walk, body, materialized=False, anchor=None)
        first, *rest = definition.split("\n")
        lines = ["EXISTS (", f"{pad}WITH RECURSIVE {first}", *rest]
        lines.extend(self._consumer(walk, body))
        lines.append(" " * indent + ")")
        return "\n".join(lines)

    def _untyped_definition(
        self,
        walk: UntypedWalk,
        indent: int,
        materialized: bool,
        anchor: WalkSource | None,
    ) -> str:
        """The CTE of one untyped walk: every first hop, one branch per later hop.

        The walk's state, its endpoint keys and a trail entry are all text values pinned to code
        points — a state and an endpoint carry `ARRAY[label, key columns...]`, a trail entry its
        `tag:key` identity, and each is `COLLATE "C"` — so every identity comparison runs by code
        point whatever the columns' collations. PostgreSQL allows the recursive term to reference
        the CTE from a lateral subquery in its `FROM`, so the step branches union inside one
        lateral entry (see `_walk_step`) instead of at the top level of the recursive term.
        """
        pad = " " * indent
        inner = " " * (indent + 2)
        chunks: list[list[str]] = []
        if walk.include_zero:
            chunks.append(self._untyped_zero(walk, anchor))
        chunks.extend(self._walk_base(walk, hop, anchor) for hop in walk.base)
        if walk.steps:
            chunks.append(self._walk_step(walk))
        block: list[str] = []
        for chunk in chunks:
            if block:
                block.append("UNION ALL")
            block.extend(chunk)
        lines = [
            f"{walk.cte} (current, depth, trail) AS {'MATERIALIZED ' if materialized else ''}("
        ]
        lines.extend(f"{inner}{line}" for line in block)
        lines.append(f"{pad})")
        return "\n".join(lines)

    def _untyped_zero(self, walk: UntypedWalk, anchor: WalkSource | None) -> list[str]:
        """The depth-0 state row: the left node's identity, no hop, an empty trail."""
        if anchor is None:
            raise AssertionError("internal error: a zero hop outside a hoisted walk")
        return [
            f"SELECT {self._node_key(walk.left_label, walk.left)}, 0, ARRAY[]::text[]",
            f"FROM {anchor.anchor_cte} AS {anchor.alias}",
        ]

    def _walk_base(self, walk: UntypedWalk, hop: WalkHop, anchor: WalkSource | None) -> list[str]:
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
        lines = ["SELECT " + ", ".join(values), f"FROM {quote_ident(hop.table)} AS {alias}"]
        if anchor is not None:
            lines.append(f"CROSS JOIN {anchor.anchor_cte} AS {anchor.alias}")
        lines.append(f"WHERE {self._arrived(hop, equality)}")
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
        """The recursive term: leave the current node, never reading a row the trail holds.

        One lateral entry holds a branch per hop, and the frontier row drives each branch: the
        branch compares its edge table's own key columns with the frontier's key components (see
        `_frontier_join`) instead of matching a rendered cursor, so the recursion reads an index
        from the small frontier rather than scanning and sorting every edge row. The label guard
        comes first in each branch and is pinned to code points by construction, so a branch whose
        leaving label is not the current node's is skipped before its table is touched whatever
        the database's collation is. Every branch reads the one frontier row the lateral is
        correlated with, so the recursive term still holds a single reference to the walk's own
        states and stays one `WITH RECURSIVE` entry.
        """
        cte = walk.cte
        step = walk.step
        frontier = f"{cte}.current"
        branches: list[str] = []
        for hop in walk.steps:
            if branches:
                branches.append("  UNION ALL")
            branches.append(
                f"  SELECT {self._hop_key(hop, hop.to_label, hop.to_columns)} AS next_key, "
                f"{self._trail(hop)} AS identity"
            )
            branches.append(f"  FROM {quote_ident(hop.table)} AS {hop.alias}")
            conditions = [
                f"{_pinned(f'({frontier}::text[])[1]', True)} = {_text_literal(hop.from_label)}",
                *self._frontier_join(hop, frontier),
            ]
            arrived = self._arrived(hop)
            if arrived:
                conditions.append(arrived)
            branches.append(f"  WHERE {conditions[0]}")
            branches.extend(f"    AND {condition}" for condition in conditions[1:])
        return [
            f"SELECT {step}.next_key, {cte}.depth + 1, {cte}.trail || {step}.identity",
            f"FROM {cte}",
            "CROSS JOIN LATERAL (",
            *branches,
            f") AS {step}",
            f"WHERE {cte}.depth < {walk.depth_max}",
            f"  AND NOT ({step}.identity = ANY ({cte}.trail))",
        ]

    def _frontier_join(self, hop: WalkHop, frontier: str) -> list[str]:
        """One hop's key join: the edge row's leaving end is the frontier node's key.

        The frontier carries one text component per key column, after its label: `[label, k1, …]`.
        A typed branch compares the edge column with the frontier component cast to the type that
        produced it — the cast is on the frontier value, so an index on the edge table's own key
        columns can serve the recursive term. A branch whose producer cannot prove such a type
        compares as pinned text instead, which must cast the edge column to text and knowingly
        gives that index up (see `_frontier_key`): correctness before speed.
        """
        return [
            self._frontier_key(hop, column, text, kind, index + 2, frontier)
            for index, (column, text, kind) in enumerate(
                zip(hop.from_columns, hop.from_text, hop.from_types, strict=True)
            )
        ]

    def _frontier_key(
        self,
        hop: WalkHop,
        column: str,
        text: bool,
        kind: PgType | None,
        position: int,
        frontier: str,
    ) -> str:
        """One frontier component against one edge column: typed when the cast is exact.

        The component is the frontier's text rendering of a node key. A typed branch casts the
        *frontier* value and leaves the edge column bare. Otherwise the comparison is pinned code
        points: a text column keeps its own type, and a column the plan could not reconcile with
        the type that produced the component (`kind` is `None`, see `_frontier_type`) must be cast
        to text instead, which matches what the rendered cursor compared before.
        """
        edge = self._edge_column(hop.alias, column)
        if kind is not None and not text:
            return f"{edge} = ({frontier}::text[])[{position}]::{kind.value}"
        component = _pinned(f"({frontier}::text[])[{position}]", True)
        if text:
            return f"{_pinned(edge, True)} = {component}"
        return f"(({edge})::text{_PIN}) = {component}"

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
