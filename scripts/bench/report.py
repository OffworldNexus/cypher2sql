"""The report: one Markdown table plus a JSON artifact under `scripts/bench/results/`.

The table names every condition the numbers depend on — this machine, the server versions, the
pinned Neo4j image digest, the dataset and seed, the run count and the percentile method — and
keeps compile-only in its own column, labelled as such, so it can never be read as execution.
"""

from __future__ import annotations

import dataclasses
import json
import os
import platform
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import UTC, datetime
from pathlib import Path
from typing import Final

from scripts.bench.stats import Budget, Summary

REPO: Final = Path(__file__).resolve().parents[2]
RESULTS: Final = REPO / "scripts" / "bench" / "results"


@dataclass(frozen=True, slots=True)
class Environment:
    """What the numbers were measured on and against, with the date they were recorded."""

    date: str
    host: str
    python: str
    postgres: Mapping[str, str]
    neo4j_image: str
    neo4j_digest: str
    #: The container's memory budget, e.g. `heap 2G, pagecache 1G`: the reset of the large graph
    #: does not commit at a smaller heap, so it belongs next to the image digest.
    neo4j_memory: str


@dataclass(frozen=True, slots=True)
class Equality:
    """One shape's cross-engine check on the small dataset."""

    kind: int
    name: str
    rows: int
    equal: bool


@dataclass(frozen=True, slots=True)
class ShapeResult:
    """One shape's returned rows and its timing samples (compile-only included).

    `rows_source` names the engine whose execution produced `rows`: PostgreSQL for a shape that
    finished, Neo4j for one measured against a ceiling (the equality check still proves the key
    sets agree on the small dataset).
    """

    kind: int
    name: str
    rows: int
    rows_source: str
    compile_only: Summary
    postgres: Summary | Budget
    neo4j: Summary


@dataclass(frozen=True, slots=True)
class Ingest:
    """One engine's one-time load at the timed size: its two timed phases and what is excluded.

    `rows` is the benchmark's own source rows, which both loaders consume, so the two `rows/s`
    figures divide the same numerator by the same phase. `relationships` is the relationship
    count Neo4j creates from those rows — PostgreSQL has none, its foreign keys are columns — and
    `requests` is how many batched HTTP requests Neo4j's load makes. `excluded` holds the phases
    that were measured outside the timed regions (the reset, `ANALYZE`), so the report can name
    them rather than leave a reader to wonder what the figure did not include.
    """

    engine: str
    rows: int
    relationships: int | None
    requests: int | None
    raw_seconds: float
    index_seconds: float
    excluded: Mapping[str, float]

    @property
    def rows_per_second(self) -> float:
        """The source rows the raw load ingested per second."""
        return self.rows / self.raw_seconds

    @property
    def relationships_per_second(self) -> float | None:
        """The relationships created per second of raw load; `None` for an engine without any."""
        if self.relationships is None:
            return None
        return self.relationships / self.raw_seconds


@dataclass(frozen=True, slots=True)
class Report:
    """Everything the Markdown table and the JSON artifact carry."""

    environment: Environment
    size: str
    seed: int
    runs: int
    row_counts: Mapping[str, int]
    neo4j_batch_requests: int
    verification: str
    shapes: tuple[ShapeResult, ...]
    equality: tuple[Equality, ...]
    postgres_indexes: tuple[str, ...]
    neo4j_indexes: tuple[str, ...]
    #: One row per engine from `make bench`; a partial caller may render a report without them,
    #: and the table then says the ingest was not measured instead of showing a zero.
    ingest: tuple[Ingest, ...] = ()


def host_description() -> str:
    """The machine, from `/proc` where it exists and `platform` otherwise."""
    cores = os.cpu_count() or 1
    memory = _memory_gib()
    model = _cpu_model()
    system = f"{platform.system()} {platform.release()}"
    return f"{model}, {cores} logical cores, {memory} GiB RAM, {system}"


def today() -> str:
    """The measurement date, ISO-8601 in UTC."""
    return datetime.now(UTC).date().isoformat()


def _cpu_model() -> str:
    try:
        for line in Path("/proc/cpuinfo").read_text(encoding="utf-8").splitlines():
            if line.startswith("model name"):
                return line.split(":", 1)[1].strip()
    except OSError:
        pass
    return platform.processor() or "unknown CPU"


def _memory_gib() -> int:
    try:
        for line in Path("/proc/meminfo").read_text(encoding="utf-8").splitlines():
            if line.startswith("MemTotal:"):
                kib = int(line.split()[1])
                return round(kib / 1024 / 1024)
    except (OSError, ValueError, IndexError):
        pass
    return 0


def render(report: Report) -> str:
    """The printed report: conditions, the table, the indexes and the equality result."""
    environment = report.environment
    lines = [
        f"cypher2sql vs Neo4j — measured {environment.date}",
        f"host: {environment.host}",
        f"python: {environment.python}; {environment.postgres['server']}; "
        f"database collation: {environment.postgres['database_collation']}",
        f"neo4j: {environment.neo4j_image} ({environment.neo4j_memory})",
        f"neo4j resolved digest: {environment.neo4j_digest}",
        f"dataset: seed {report.seed}, size {report.size}: "
        + ", ".join(f"{table} {count:,}" for table, count in report.row_counts.items()),
        f"neo4j load: {report.neo4j_batch_requests} UNWIND requests of 1,000 rows",
        f"data: {report.verification}",
        f"timing: {report.runs} runs per measurement after 3 discarded warm-ups; "
        "p50/p95 are linear-interpolated over every run",
        "",
        "| Shape | Rows | cypher2sql compile only (µs, p50/p95) "
        "| cypher2sql compile + execute, PostgreSQL (ms, p50/p95) "
        "| Neo4j end to end, HTTP included (ms, p50/p95) |",
        "|---|---|---|---|---|",
    ]
    for shape in report.shapes:
        lines.append(
            f"| {shape.kind}. {shape.name} "
            f"| {shape.rows:,} "
            f"| {_µs(shape.compile_only)} "
            f"| {_execution(shape.postgres)} "
            f"| {_ms(shape.neo4j)} |"
        )
    if any(shape.rows_source != "PostgreSQL" for shape in report.shapes):
        lines.extend(
            [
                "",
                "A `>` cell is a wall-clock ceiling: every one of that shape's timed runs was "
                "cancelled at the ceiling, so the figure is a lower bound and not a percentile. "
                "That shape's Rows figure comes from Neo4j's execution; the key sets are"
                " proven identical on the small dataset.",
            ]
        )
    lines.extend(
        [
            "",
            "The compile-only column is the pure-Python compile; it is not execution and is not "
            "compared with either execution column.",
        ]
    )
    lines.extend(_ingest_section(report))
    lines.extend(
        [
            "",
            "Equality on the small dataset:",
        ]
    )
    for equality in report.equality:
        status = "identical" if equality.equal else "MISMATCH"
        lines.append(f"- {equality.kind}. {equality.name}: {equality.rows:,} keys, {status}")
    lines.extend(["", "PostgreSQL indexes:"])
    lines.extend(f"- {index}" for index in report.postgres_indexes)
    lines.extend(["", "Neo4j indexes and constraints:"])
    lines.extend(f"- {index}" for index in report.neo4j_indexes)
    lines.extend(
        [
            "",
            "Reproduce: `make bench` (Docker required; it pulls the pinned image).",
        ]
    )
    return "\n".join(lines)


def _µs(summary: Summary) -> str:
    return f"{summary.p50_ms * 1_000:,.0f} / {summary.p95_ms * 1_000:,.0f}"


def _ms(summary: Summary) -> str:
    return f"{summary.p50_ms:.3f} / {summary.p95_ms:.3f}"


def _execution(value: Summary | Budget) -> str:
    """An execution column: a percentile, or the ceiling that cancelled every run."""
    if not isinstance(value, Budget):
        return _ms(value)
    if value.finished is None:
        return f"> {value.ceiling_ms:,.0f} ({value.cancelled}/{value.runs} cancelled)"
    return f"{_ms(value.finished)} ({value.cancelled}/{value.runs} cancelled)"


def _ingest_section(report: Report) -> list[str]:
    """The one-time ingest table and the conditions that make its figures readable.

    A report built without ingest rows says so in one line: the full run always measures both
    engines, so an absent table is a partial report, never a load that took zero seconds.
    """
    if not report.ingest:
        return ["", "Ingest: not measured in this report."]
    lines = [
        "",
        "Ingest (one-time): the benchmark dataset loaded from empty, 3 loads per engine, the raw "
        "and index phases timed on their own",
        "",
        "| Engine | Rows | Raw load (s, median of 3) | Rows/s | Relationships/s "
        "| Indexes/constraints (s, median of 3) |",
        "|---|---|---|---|---|---|",
    ]
    for row in report.ingest:
        rate = row.relationships_per_second
        lines.append(
            f"| {row.engine} "
            f"| {row.rows:,} "
            f"| {row.raw_seconds:.3f} "
            f"| {row.rows_per_second:,.0f} "
            f"| {'—' if rate is None else format(rate, ',.0f')} "
            f"| {row.index_seconds:.3f} |"
        )
    excluded = ", ".join(f"{row.engine}: {_exclusions(row)}" for row in report.ingest)
    requests = next((row.requests for row in report.ingest if row.requests is not None), None)
    lines.extend(
        [
            "",
            f"- Excluded from the timed regions and measured separately — {excluded}. Each "
            "engine's first of the three loads starts from an empty store, so those figures are "
            "medians that include the cheaper first reset.",
            "- Neo4j's raw load is the harness's batched HTTP `UNWIND` path"
            + (
                f": {requests:,} requests of 1,000 rows, so a request round trip — not the "
                "storage engine — is the floor in its figure."
                if requests is not None
                else "."
            ),
            "- Neo4j creates its constraints and indexes on the empty graph before loading, while "
            "PostgreSQL builds its indexes over the loaded rows: the two index figures are not "
            "the same work.",
            f"- The figures cover the benchmark dataset at size {report.size} only"
            f" ({report.ingest[0].rows:,} source rows, the same rows both loaders consume); no "
            "ongoing sync from a system of record is measured.",
        ]
    )
    return lines


def _exclusions(row: Ingest) -> str:
    """One engine's excluded phases as a clause, in milliseconds below a second."""
    return ", ".join(f"{phase} {_elapsed(seconds)}" for phase, seconds in row.excluded.items())


def _elapsed(seconds: float) -> str:
    """A phase shorter than a second in milliseconds; a longer one in seconds."""
    if seconds < 1.0:
        return f"{seconds * 1_000:,.0f} ms"
    return f"{seconds:.2f} s"


def write_json(report: Report, path: Path = RESULTS / "bench.json") -> Path:
    """Write the whole report as JSON; the results directory is gitignored."""
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(dataclasses.asdict(report), indent=2, sort_keys=True) + "\n",
        encoding="utf-8",
    )
    return path
