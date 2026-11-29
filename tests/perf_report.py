"""Measure the `tests/perf_fixture.py` shapes and print `docs/performance.md`'s table.

`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` runs server-side with the compiled query's own bound
parameters: no literal is ever rendered into SQL text. Every figure is a median of `repeats`
runs after one warm-up; `Measurement.plan` is the first of the measured runs, which is the plan
the table's one-line shape describes. `tests/perf_fixture` is the builder and the CLI entry point.
"""

from __future__ import annotations

import statistics
import time
from collections.abc import Iterator, Mapping
from dataclasses import dataclass
from typing import Any, cast

import psycopg

from cypher2sql import SQLQuery
from tests.perf_fixture import SHAPES, SIZES, Shape, apply_timeouts


def explain(conn: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> dict[str, Any]:
    """`EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` for one compiled query, server-side.

    `query.sql` carries one placeholder per parameter and no other `%`; the values stay in
    `query.params`, exactly as `conn.execute(query.sql, query.params)` would run them.
    """
    apply_timeouts(conn)
    statement = "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + query.sql  # values bound
    rows = conn.execute(statement, query.params).fetchall()
    # FORMAT JSON returns one row holding a one-element list of the plan object.
    payload = cast(list[dict[str, Any]], rows[0][0])
    return payload[0]


def plan_nodes(plan: Mapping[str, Any]) -> Iterator[Mapping[str, Any]]:
    """Every node of an `EXPLAIN` JSON plan, parents before children."""
    yield plan
    for child in plan.get("Plans", ()):
        yield from plan_nodes(child)


@dataclass(frozen=True, slots=True)
class Measurement:
    """One shape's compilation cost and one representative `EXPLAIN ANALYZE` plan."""

    shape: str
    rows: int
    compile_us: float
    planning_ms: float
    execution_ms: float
    shared_hit: int
    shared_read: int
    plan: Mapping[str, Any]


def _median_compile(shape: Shape, repeats: int) -> tuple[float, SQLQuery]:
    """Compile `repeats` times and return the median microseconds and the last query."""
    timings: list[float] = []
    query: SQLQuery | None = None
    for _ in range(repeats):
        started = time.perf_counter()
        query = shape.schema.to_sql(shape.cypher, shape.params)
        timings.append((time.perf_counter() - started) * 1_000_000)
    assert query is not None  # repeats >= 1
    return statistics.median(timings), query


def measure(
    conn: psycopg.Connection[tuple[object, ...]], shape: Shape, *, repeats: int = 5
) -> Measurement:
    """Compile (median of `repeats`) and `EXPLAIN ANALYZE` (median of `repeats`) one shape."""
    compile_us, query = _median_compile(shape, repeats)
    explain(conn, query)  # warm the catalog and the relation caches before measuring
    runs = [explain(conn, query) for _ in range(repeats)]
    plan: Mapping[str, Any] = runs[0]["Plan"]
    return Measurement(
        shape=shape.name,
        rows=int(plan["Actual Rows"]),
        compile_us=compile_us,
        planning_ms=statistics.median(run["Planning Time"] for run in runs),
        execution_ms=statistics.median(run["Execution Time"] for run in runs),
        # Per-node buffer counts already include their children's, so the root node's counters
        # are the query's totals; summing every node would count shared blocks many times over.
        shared_hit=int(plan.get("Shared Hit Blocks", 0)),
        shared_read=int(plan.get("Shared Read Blocks", 0)),
        plan=plan,
    )


def measure_all(
    conn: psycopg.Connection[tuple[object, ...]], *, repeats: int = 5
) -> tuple[Measurement, ...]:
    """Every documented shape, in table order."""
    return tuple(measure(conn, shape, repeats=repeats) for shape in SHAPES)


def _count(value: int) -> str:
    return f"{value:,}"


def _milliseconds(value: float) -> str:
    return f"{value:.3f} ms"


def report(conn: psycopg.Connection[tuple[object, ...]], *, repeats: int = 5) -> str:
    """Build-free report of the fixture, the server and every measured shape as a table."""
    version = _one(conn, "SHOW server_version")
    collation = _one(conn, "SELECT datcollate FROM pg_database WHERE datname = current_database()")
    rows = [
        f"PostgreSQL {version}",
        f"database collation: {collation}",
        "fixture rows: " + ", ".join(f"{table} {_count(count)}" for table, count in SIZES.items()),
        _collation_case(conn),
        f"every timing below is a median of {repeats}",
        "",
        "| Shape | Compile µs | Planning | Execution | Rows | Buffers | Plan |",
        "|---|---|---|---|---|---|---|",
    ]
    for measurement in measure_all(conn, repeats=repeats):
        rows.append(
            f"| {measurement.shape} "
            f"| {_count(round(measurement.compile_us))} µs "
            f"| {_milliseconds(measurement.planning_ms)} "
            f"| {_milliseconds(measurement.execution_ms)} "
            f"| {_count(measurement.rows)} "
            f"| {_count(measurement.shared_hit)} hit + {_count(measurement.shared_read)} read "
            f"| {_plan_summary(measurement.plan)} |"
        )
    return "\n".join(rows)


def _collation_case(conn: psycopg.Connection[tuple[object, ...]]) -> str:
    """Which index case the fixture in this database is: the one the table reports, or not."""
    names = {
        str(row[0])
        for row in conn.execute(
            "SELECT indexname FROM pg_indexes WHERE tablename IN ('customer', 'product')"
        ).fetchall()
    }
    if {"customer_country_c", "product_sku_c"} <= names:
        return 'measured with expression indexes on text columns (COLLATE "C")'
    return "measured without the expression indexes: text comparisons fall back to seq scans"


def _one(conn: psycopg.Connection[tuple[object, ...]], sql: str) -> object:
    row = conn.execute(sql).fetchone()
    assert row is not None
    return row[0]


def _plan_summary(plan: Mapping[str, Any]) -> str:
    """The node types of a plan's top level, joined — a one-line shape for the table."""
    levels: list[str] = []
    node: Mapping[str, Any] | None = plan
    while node is not None:
        levels.append(str(node["Node Type"]))
        children = node.get("Plans", ())
        node = children[0] if children else None
    return " → ".join(levels)
