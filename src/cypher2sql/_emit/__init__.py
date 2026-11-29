"""Plan → SQL text plus parameters: the only place identifiers are quoted and `%s` written.

Every table and column name is double quoted (embedded quotes doubled), every value becomes a
`%s::<cast>` placeholder appended in textual order, and keywords are upper case. Nothing here
decides what to select: that was decided by the planner. Operators are parenthesised by the node
they belong to, so a comparison's operands can themselves be comparisons (`(a = b) <> (c = d)`).

A query with a hoisted walk opens with one `WITH RECURSIVE` clause: its anchor entries, then the
materialized recursive walks, before the `SELECT` that matches the target against them.
"""

from __future__ import annotations

from cypher2sql._plan import Select
from cypher2sql._schema import SQLQuery, quote_ident

from ._walks import _WalkEmitter


def emit(select: Select, values: tuple[object, ...]) -> SQLQuery:
    """Render one `SELECT`, collecting each value as its placeholder is written.

    A query with a hoisted walk opens with `WITH RECURSIVE`: one entry per walk, written before
    the `SELECT` so the endpoint set is computed once for the whole statement.
    """
    emitter = _WalkEmitter(values)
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
