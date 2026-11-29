"""PostgreSQL side of the benchmark: a throwaway database, the shop DDL, the loader, the timings.

With no `PGBENCH_DSN`, the harness boots a private, socket-only cluster under `.cache/bench-pg/`
and drops it afterwards — the same throwaway-cluster code the test suite uses, so the bench has
no prerequisite beyond the PostgreSQL binaries. `PGBENCH_DSN` points the harness at an existing
database instead; `load` drops and recreates the five shop tables there, so point it somewhere
disposable.

Indexes mirror the Neo4j side: primary keys, the foreign-key indexes, and a `COLLATE "C"`
expression index for every text column a pinned comparison or an `ORDER BY` reads (see "Strings
and collation" in `docs/api.md`), plus the composite `(category, price)` index the property-filter
shape needs.
"""

from __future__ import annotations

import os
import time
import uuid
from collections.abc import Iterator, Mapping
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from typing import Final, cast

import psycopg

from cypher2sql import SQLQuery
from scripts.bench import dataset
from scripts.bench.shapes import SHOP, Shape
from scripts.bench.stats import WARMUP_RUNS, Budget, Summary, summarize
from tests import ddl
from tests.conftest import PostgresCluster, _pg_bindir, fresh_database

REPO: Final = Path(__file__).resolve().parents[2]

#: A measured query gets the same 15-second ceiling as Neo4j's own query timeout, so neither
#: engine is allowed longer to answer than the other. Bulk loading gets a larger bound.
QUERY_TIMEOUT_SECONDS: Final = 15.0
_LOAD_TIMEOUT_SECONDS: Final = 300.0

#: The only statements that create an index. They are printed into the report, and the catalog
#: inventory below is what actually got created. No measured shape reads `review`, so its
#: foreign-key column gets no index of its own (`review_pkey` already covers `customer_id`).
INDEX_STATEMENTS: Final[tuple[str, ...]] = (
    'CREATE INDEX order_customer_id ON "order" (customer_id)',
    'CREATE INDEX order_line_product_sku_c ON order_line ((product_sku COLLATE "C"))',
    'CREATE INDEX customer_country_c ON customer ((country COLLATE "C"))',
    'CREATE INDEX product_sku_c ON product ((sku COLLATE "C"))',
    'CREATE INDEX product_category_price_c ON product ((category COLLATE "C"), price_cents)',
)

#: The product table's columns the declarations name: `price_cents` is the `Product.price` column.
_PRODUCT_COLUMNS: Final[Mapping[str, str]] = {
    "sku": "text",
    "price_cents": "int NOT NULL",
    "category": "text NOT NULL",
}


@contextmanager
def database(*, prefix: str = "bench_") -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """A connection to a disposable shop database, created for this run and dropped after it."""
    dsn = os.environ.get("PGBENCH_DSN")
    if dsn:
        with psycopg.connect(dsn, autocommit=True) as conn:
            yield conn
        return
    # `_pg_bindir` is the test suite's one implementation of "where is initdb on this host".
    cluster = PostgresCluster(_pg_bindir(), REPO / ".cache" / "bench-pg" / uuid.uuid4().hex[:8])
    cluster.start()
    try:
        with fresh_database(cluster, prefix=prefix) as conn:
            yield conn
    finally:
        cluster.stop()


@dataclass(frozen=True, slots=True)
class LoadPhases:
    """The wall clock of one shop load's phases, in seconds.

    Only `copy` and `index` are ingest figures the report compares; `ddl` (the drop and recreate
    that resets the database) and `analyze` are timed too, so the report can name what it leaves
    out of a timed region instead of hiding it.
    """

    ddl: float
    copy: float
    index: float
    analyze: float


def load(conn: psycopg.Connection[tuple[object, ...]], size: str, seed: int) -> LoadPhases:
    """Drop and recreate the shop, bulk-load every row, create the indexes and `ANALYZE`.

    Each surviving phase is timed on its own: `COPY … FROM STDIN` is the raw load and the index
    statements are the index build. The reset and `ANALYZE` are returned rather than counted.
    """
    apply_timeouts(conn, _LOAD_TIMEOUT_SECONDS)
    names = ", ".join(ddl.quote(table.name) for table in dataset.TABLES)
    started = time.perf_counter()
    conn.execute(f"DROP TABLE IF EXISTS {names} CASCADE")
    ddl.create_shop_tables(conn, product=_PRODUCT_COLUMNS)
    ddl_seconds = time.perf_counter() - started
    started = time.perf_counter()
    for table in dataset.TABLES:
        columns = ", ".join(ddl.quote(column) for column in table.columns)
        statement = f"COPY {ddl.quote(table.name)} ({columns}) FROM STDIN"
        with conn.cursor().copy(statement) as copy:
            for row in table.rows(seed, size):
                copy.write_row(row)
    copy_seconds = time.perf_counter() - started
    started = time.perf_counter()
    for statement in INDEX_STATEMENTS:
        conn.execute(statement)
    index_seconds = time.perf_counter() - started
    started = time.perf_counter()
    conn.execute("ANALYZE")
    return LoadPhases(ddl_seconds, copy_seconds, index_seconds, time.perf_counter() - started)


def apply_timeouts(
    conn: psycopg.Connection[tuple[object, ...]], budget_s: float | None = None
) -> None:
    """Bound this session's statements so a bad plan fails instead of hanging."""
    seconds = QUERY_TIMEOUT_SECONDS if budget_s is None else budget_s
    conn.execute(
        "SELECT set_config('statement_timeout', %s, false)", (f"{int(seconds * 1_000)}ms",)
    )


def counts(conn: psycopg.Connection[tuple[object, ...]]) -> Mapping[str, int]:
    """The actual row count of every shop table, for the post-load verification."""
    actual = {}
    for table in dataset.TABLES:
        row = conn.execute(
            f"SELECT count(*) FROM {ddl.quote(table.name)}"  # noqa: S608  # a quoted name we own
        ).fetchone()
        if row is None:
            raise RuntimeError(f"no count for {table.name}")
        actual[table.name] = cast(int, row[0])
    return actual


def server_meta(conn: psycopg.Connection[tuple[object, ...]]) -> Mapping[str, str]:
    """The server version and the database collation, for the report."""
    version = _one(conn, "SHOW server_version")
    collation = _one(conn, "SELECT datcollate FROM pg_database WHERE datname = current_database()")
    return {"server": f"PostgreSQL {version}", "database_collation": str(collation)}


def index_inventory(conn: psycopg.Connection[tuple[object, ...]]) -> tuple[str, ...]:
    """Every index on the shop tables, as `table: definition`, in name order."""
    tables = tuple(table.name for table in dataset.TABLES)
    rows = conn.execute(
        "SELECT tablename, indexname, indexdef FROM pg_indexes "
        "WHERE schemaname = 'public' AND tablename = ANY(%s) "
        "ORDER BY tablename, indexname",
        (list(tables),),
    ).fetchall()
    return tuple(f"{row[1]}: {row[2]}" for row in rows)


def compile_query(shape: Shape) -> SQLQuery:
    """Compile one shape once; the compiler is pure, so this is the whole compile cost."""
    return SHOP.to_sql(shape.cypher, shape.params)


def rows(conn: psycopg.Connection[tuple[object, ...]], shape: Shape) -> list[tuple[object, ...]]:
    """Execute a shape and return its rows, in the emitted SQL's order."""
    query = compile_query(shape)
    return conn.execute(query.sql, query.params).fetchall()


@dataclass(frozen=True, slots=True)
class Execution:
    """Timed PostgreSQL executions: the samples that finished, and the runs that hit a ceiling."""

    seconds: tuple[float, ...]
    cancelled: int
    ceiling_s: float | None = None

    def outcome(self) -> Summary | Budget:
        """A percentile over the finished runs, or the ceiling when none finished."""
        finished = summarize(self.seconds) if self.seconds else None
        if self.ceiling_s is None:
            if self.cancelled:
                raise RuntimeError("cancelled a run without a ceiling: the sample is corrupt")
            if finished is None:
                raise RuntimeError("no timed run finished")
            return finished
        return Budget(
            runs=len(self.seconds) + self.cancelled,
            cancelled=self.cancelled,
            ceiling_ms=self.ceiling_s * 1_000,
            finished=finished,
        )


def measure(
    conn: psycopg.Connection[tuple[object, ...]],
    shape: Shape,
    runs: int,
    *,
    budget_s: float | None = None,
) -> tuple[list[float], Execution]:
    """Timed runs of (compile only) and (compile + execute + fetch), in seconds.

    Warm-ups run first and are discarded; every timed run is kept, in order. A run cancelled by a
    shape's ceiling is counted, never dropped, so the report says how many of `runs` finished.
    """
    apply_timeouts(conn, budget_s)
    for _ in range(WARMUP_RUNS):
        _warm_up(conn, shape, budget_s)
    compile_times: list[float] = []
    execute_times: list[float] = []
    cancelled = 0
    for _ in range(runs):
        started = time.perf_counter()
        compile_query(shape)
        compile_times.append(time.perf_counter() - started)
        started = time.perf_counter()
        try:
            rows(conn, shape)
        except psycopg.errors.QueryCanceled:
            cancelled += 1
            continue
        execute_times.append(time.perf_counter() - started)
    return compile_times, Execution(tuple(execute_times), cancelled, budget_s)


def _warm_up(
    conn: psycopg.Connection[tuple[object, ...]], shape: Shape, budget_s: float | None
) -> None:
    """One discarded execution; a budgeted shape's ceiling is a finding, not a failure."""
    try:
        rows(conn, shape)
    except psycopg.errors.QueryCanceled:
        if budget_s is None:
            raise


def _one(conn: psycopg.Connection[tuple[object, ...]], sql: str) -> object:
    row = conn.execute(sql).fetchone()
    if row is None:
        raise RuntimeError(f"no row from {sql!r}")
    return row[0]
