"""The ingest figures: the median, the rates and the table the report prints from them.

Pure and Docker-free: the timings themselves need both servers and minutes, so `make bench`
measures them, and this module proves the arithmetic and the rendered Markdown from the same
dataclasses the harness fills. A sample that is not three runs is refused here rather than
reported as if it were a median.
"""

from __future__ import annotations

import json
from pathlib import Path
from typing import Final

import pytest

from scripts.bench import neo4j
from scripts.bench.ingest import INGEST_RUNS, summarise
from scripts.bench.report import (
    Environment,
    Equality,
    Ingest,
    Report,
    ShapeResult,
    render,
    write_json,
)
from scripts.bench.stats import Summary, median

POSTGRES: Final = Ingest(
    engine="PostgreSQL",
    rows=603_500,
    relationships=None,
    requests=None,
    raw_seconds=2.0,
    index_seconds=4.0,
    excluded={"table DDL (drop + create)": 0.036, "ANALYZE": 0.21},
)

#: 1,000 rows per request, so the same 603,500 source rows arrive in 604 HTTP round trips.
NEO4J: Final = Ingest(
    engine="Neo4j",
    rows=603_500,
    relationships=601_000,
    requests=604,
    raw_seconds=50.0,
    index_seconds=0.4,
    excluded={"graph wipe": 2.5},
)


def _report(*ingest: Ingest) -> Report:
    return Report(
        environment=Environment(
            date="2026-11-29",
            host="a host",
            python="Python 3.13",
            postgres={"server": "PostgreSQL 18.7", "database_collation": "en_US.UTF-8"},
            neo4j_image="neo4j:5-community@sha256:0",
            neo4j_digest="neo4j@sha256:0",
            neo4j_memory="heap 2G, pagecache 1G",
        ),
        size="large",
        seed=20_261_129,
        runs=25,
        row_counts={"order": 200_000},
        neo4j_batch_requests=604,
        verification="tables, labels and types match at both sizes",
        shapes=(
            ShapeResult(
                kind=1,
                name="single hop",
                rows=400,
                rows_source="PostgreSQL",
                compile_only=Summary(runs=25, p50_ms=0.150, p95_ms=0.200),
                postgres=Summary(runs=25, p50_ms=0.390, p95_ms=0.500),
                neo4j=Summary(runs=25, p50_ms=1.200, p95_ms=2.000),
            ),
        ),
        equality=(Equality(kind=1, name="single hop", rows=400, equal=True),),
        postgres_indexes=("customer_country_c: CREATE INDEX …",),
        neo4j_indexes=("constraint customer_id_unique: UNIQUENESS NODE Customer(id)",),
        ingest=ingest,
    )


def test_median_is_the_middle_sample() -> None:
    assert median([0.3, 0.1, 0.2]) == 0.2
    assert median([3.0, 1.0]) == 2.0


def test_the_ingest_is_a_median_of_each_phase_not_a_best_case() -> None:
    row = summarise(
        engine="PostgreSQL",
        rows=603_500,
        relationships=None,
        requests=None,
        raw=[3.0, 1.0, 2.0],
        index=[0.3, 0.1, 0.2],
        excluded={"table DDL (drop + create)": [0.03, 0.01, 0.02]},
    )

    assert row.raw_seconds == 2.0
    assert row.index_seconds == 0.2
    assert row.excluded == {"table DDL (drop + create)": 0.02}


def test_a_sample_that_is_not_three_runs_is_refused() -> None:
    with pytest.raises(ValueError, match=f"median of {INGEST_RUNS} runs"):
        summarise(
            engine="Neo4j",
            rows=603_500,
            relationships=601_000,
            requests=604,
            raw=[1.0],
            index=[0.1, 0.2, 0.3],
            excluded={"graph wipe": [1.0, 2.0, 3.0]},
        )
    with pytest.raises(ValueError, match="graph wipe"):
        summarise(
            engine="Neo4j",
            rows=603_500,
            relationships=601_000,
            requests=604,
            raw=[1.0, 2.0, 3.0],
            index=[0.1, 0.2, 0.3],
            excluded={"graph wipe": [1.0, 2.0]},
        )


def test_the_rates_divide_the_same_rows_by_the_median_load() -> None:
    assert POSTGRES.rows_per_second == pytest.approx(301_750)
    assert POSTGRES.relationships_per_second is None, "PostgreSQL has no relationships to create"
    assert NEO4J.rows_per_second == pytest.approx(12_070)
    assert NEO4J.relationships_per_second == pytest.approx(12_020)


def test_the_report_renders_the_ingest_table_with_both_engines() -> None:
    text = render(_report(POSTGRES, NEO4J))

    assert "Ingest (one-time)" in text
    assert (
        "| Engine | Rows | Raw load (s, median of 3) | Rows/s | Relationships/s "
        "| Indexes/constraints (s, median of 3) |" in text
    )
    assert "| PostgreSQL | 603,500 | 2.000 | 301,750 | — | 4.000 |" in text
    assert "| Neo4j | 603,500 | 50.000 | 12,070 | 12,020 | 0.400 |" in text


def test_the_report_says_what_is_excluded_and_names_the_http_floor() -> None:
    text = render(_report(POSTGRES, NEO4J))

    assert "table DDL (drop + create) 36 ms" in text
    assert "ANALYZE 210 ms" in text
    assert "graph wipe 2.50 s" in text
    assert "HTTP" in text
    assert "604 requests of 1,000 rows" in text
    assert "empty graph" in text, "Neo4j builds constraints before loading, not over the rows"
    assert "cover the benchmark dataset at size large only" in text
    assert "sync from a system of record is measured" in text


def test_the_report_names_the_container_memory_next_to_the_image() -> None:
    """A smaller heap cannot commit the reset, so the budget belongs on the `neo4j:` line."""
    text = render(_report(POSTGRES, NEO4J))

    assert "neo4j: neo4j:5-community@sha256:0 (heap 2G, pagecache 1G)" in text


def test_the_container_is_started_with_the_heap_the_report_names() -> None:
    """The large graph's reset needs 2 GiB; at 1 GiB the commit failed, so both must agree."""
    args = neo4j._container_args("docker", "c2s-bench-neo4j-0")

    assert "NEO4J_server_memory_heap_max__size=2G" in args
    assert "NEO4J_server_memory_pagecache_size=1G" in args
    assert neo4j.MEMORY == "heap 2G, pagecache 1G"


def test_a_report_without_ingest_says_it_was_not_measured() -> None:
    text = render(_report())

    assert "Ingest: not measured in this report." in text
    assert "Ingest (one-time)" not in text


def test_the_json_artifact_carries_both_ingest_rows(tmp_path: Path) -> None:
    path = write_json(_report(POSTGRES, NEO4J), tmp_path / "bench.json")
    data = json.loads(path.read_text(encoding="utf-8"))

    assert [row["engine"] for row in data["ingest"]] == ["PostgreSQL", "Neo4j"]
    assert data["ingest"][0]["relationships"] is None
    assert data["ingest"][1]["requests"] == 604
    assert data["ingest"][1]["excluded"] == {"graph wipe": 2.5}
    assert data["environment"]["neo4j_memory"] == "heap 2G, pagecache 1G"


def test_the_graph_wipe_is_bounded_batches_not_one_transaction() -> None:
    """The wipe the ingest repeats must stay batched at the size the container can commit.

    A whole-graph `DETACH DELETE` is what ran out of commit memory on the large dataset and made
    the second ingest load fail; the 10,000-node batches are the shape proven at the 2 GiB heap.
    The loop that issues them needs a server, so it is covered by `make bench`, not here.
    """
    assert "$limit" in neo4j.WIPE_STATEMENT
    assert neo4j.WIPE_STATEMENT.startswith("MATCH (n) WITH n LIMIT $limit DETACH DELETE n")
    assert 0 < neo4j.WIPE_BATCH <= 10_000
