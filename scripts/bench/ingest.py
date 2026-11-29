"""The one-time ingest: the benchmark dataset loaded from empty, phase by phase, three times.

Both engines load the benchmark's own rows at the timed size: PostgreSQL through `COPY … FROM
STDIN` into the five shop tables, Neo4j through the harness's batched `UNWIND` HTTP requests. The
raw load is `COPY`/`UNWIND` alone; index and constraint creation has its own figure; the reset
before each load and PostgreSQL's `ANALYZE` are timed too and reported as excluded, so a reader
never has to guess what a figure left out. Every run is a full load from empty; the medians are
over all three, never over the fastest one, and the three raw samples per phase travel into the
JSON artifact so each median stays recomputable.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from typing import Final

import psycopg

from scripts.bench import dataset, neo4j, postgres, report
from scripts.bench.stats import median

#: A load is repeated this many times and reduced by its median, so a single cold-cache run cannot
#: become the number the report publishes.
INGEST_RUNS: Final = 3


def summarise(
    *,
    engine: str,
    rows: int,
    relationships: int | None,
    requests: int | None,
    raw: Sequence[float],
    index: Sequence[float],
    excluded: Mapping[str, Sequence[float]],
) -> report.Ingest:
    """Reduce each phase's samples to one `Ingest` row; refuses anything but `INGEST_RUNS` runs."""
    phases = {"raw load": raw, "index build": index, **excluded}
    for phase, samples in phases.items():
        if len(samples) != INGEST_RUNS:
            raise ValueError(
                f"{engine}'s {phase} has {len(samples)} samples; "
                f"the ingest is a median of {INGEST_RUNS} runs"
            )
    return report.Ingest(
        engine=engine,
        rows=rows,
        relationships=relationships,
        requests=requests,
        raw_seconds=median(raw),
        index_seconds=median(index),
        excluded={phase: median(samples) for phase, samples in excluded.items()},
        raw_samples_seconds=tuple(raw),
        index_samples_seconds=tuple(index),
        excluded_samples_seconds={phase: tuple(samples) for phase, samples in excluded.items()},
    )


def measure_postgres(
    conn: psycopg.Connection[tuple[object, ...]], size: str, seed: int
) -> report.Ingest:
    """Load the shop `INGEST_RUNS` times from empty; the last load is left in place."""
    loads = [postgres.load(conn, size, seed) for _ in range(INGEST_RUNS)]
    return summarise(
        engine="PostgreSQL",
        rows=_rows(size),
        relationships=None,
        requests=None,
        raw=[load.copy for load in loads],
        index=[load.index for load in loads],
        excluded={
            "table DDL (drop + create)": [load.ddl for load in loads],
            "ANALYZE": [load.analyze for load in loads],
        },
    )


def measure_neo4j(client: neo4j.Client, size: str, seed: int) -> report.Ingest:
    """Load the graph `INGEST_RUNS` times from empty; the last load is left in place."""
    loads = [neo4j.load(client, size, seed) for _ in range(INGEST_RUNS)]
    return summarise(
        engine="Neo4j",
        rows=_rows(size),
        relationships=sum(dataset.relationship_counts(size).values()),
        requests=neo4j.batch_count(size),
        raw=[load.unwind for load in loads],
        index=[load.schema for load in loads],
        excluded={"graph wipe": [load.wipe for load in loads]},
    )


def _rows(size: str) -> int:
    """The source rows both loaders consume at a size: the same numerator on both sides."""
    return sum(dataset.row_counts(size).values())
