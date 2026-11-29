"""The benchmark artifact as the charts read it: validation, box statistics and the headline.

`scripts/bench/bench.json` is the single source of truth for every figure `README.md` and
`docs/performance.md` publish. This module reads it once, refuses an artifact whose stored
percentiles its own raw samples do not reproduce, and returns frozen slices;
`scripts.bench.charts` turns those slices into SVG. Nothing here draws anything, and nothing here
reads the clock, the environment or a hash order.
"""

from __future__ import annotations

import json
import math
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from pathlib import Path
from typing import Final

from scripts.bench.report import ARTIFACT, SCHEMA_VERSION
from scripts.bench.stats import median, percentile

#: A stored percentile and its raw samples are produced by the same `percentile` and survive a
#: JSON round trip bit for bit, so 1e-9 absorbs only that round trip, never a real edit.
TOLERANCE: Final = 1e-9


# --- the report as the chart code sees it -------------------------------------------------------


@dataclass(frozen=True, slots=True)
class Measurement:
    """A finished measurement: every run and its stored p50/p95, in the sample array's own unit."""

    runs: int
    p50: float
    p95: float
    samples: tuple[float, ...]


@dataclass(frozen=True, slots=True)
class Cancelled:
    """Runs that hit a wall-clock ceiling; `finished` is `None` when every run was cancelled."""

    runs: int
    cancelled: int
    ceiling_ms: float
    finished: Measurement | None


Timing = Measurement | Cancelled


@dataclass(frozen=True, slots=True)
class Shape:
    """One query shape on both engines, as the combined chart and its own file need it."""

    kind: int
    name: str
    rows: int
    rows_source: str
    postgres: Timing
    neo4j: Timing


@dataclass(frozen=True, slots=True)
class Ingest:
    """One engine's one-time raw load, in seconds, with all three raw samples."""

    engine: str
    rows: int
    raw_seconds: float
    index_seconds: float
    raw_samples_seconds: tuple[float, ...]
    index_samples_seconds: tuple[float, ...]
    relationships: int | None
    requests: int | None


@dataclass(frozen=True, slots=True)
class Report:
    """The parts of the artifact the charts read; everything else is ignored."""

    shapes: tuple[Shape, ...]
    ingest: tuple[Ingest, ...]


@dataclass(frozen=True, slots=True)
class Box:
    """Tukey quartiles, whiskers and outliers of one raw sample array, in the array's unit."""

    q1: float
    q3: float
    whisker_low: float
    whisker_high: float
    outliers: tuple[float, ...]


# --- parsing ------------------------------------------------------------------------------------


def load_report(path: Path = ARTIFACT) -> Report:
    """Read and validate the JSON artifact; a missing file or wrong version is one clear error."""
    try:
        text = path.read_text(encoding="utf-8")
    except FileNotFoundError:
        raise ValueError(f"no benchmark report at {path}; run `make bench` first") from None
    except OSError as error:
        raise ValueError(f"cannot read the benchmark report at {path}: {error}") from error
    try:
        raw = json.loads(text)
    except json.JSONDecodeError as error:
        raise ValueError(f"the benchmark report at {path} is not JSON: {error}") from error
    return parse_report(raw)


def parse_report(raw: object) -> Report:
    """Validate one decoded artifact and return the slices the charts need."""
    document = _mapping(raw, "the report")
    found = document.get("schema_version", "<missing>")
    if found != SCHEMA_VERSION:
        raise ValueError(
            f"bench report schema_version must be {SCHEMA_VERSION}, found {found!r}; "
            "regenerate it with the current harness (`make bench`)"
        )
    shapes = tuple(
        _shape(item, f"shapes[{index}]")
        for index, item in enumerate(_sequence(_field(document, "shapes", "the report"), "shapes"))
    )
    kinds = tuple(shape.kind for shape in shapes)
    if kinds != (1, 2, 3, 4, 5, 6):
        raise ValueError(f"the report must carry shapes 1..6 once each, found kinds {kinds}")
    ingest = tuple(
        _ingest(item, f"ingest[{index}]")
        for index, item in enumerate(_sequence(_field(document, "ingest", "the report"), "ingest"))
    )
    engines = tuple(row.engine for row in ingest)
    missing = [name for name in ("PostgreSQL", "Neo4j") if name not in engines]
    if missing:
        raise ValueError(f"the report has no ingest row for {', '.join(missing)}")
    return Report(shapes=shapes, ingest=ingest)


def _shape(raw: object, where: str) -> Shape:
    item = _mapping(raw, where)
    return Shape(
        kind=_count(_field(item, "kind", where), f"{where}.kind"),
        name=_text(_field(item, "name", where), f"{where}.name"),
        rows=_count(_field(item, "rows", where), f"{where}.rows"),
        rows_source=_text(_field(item, "rows_source", where), f"{where}.rows_source"),
        postgres=_timing(_field(item, "postgres", where), f"{where}.postgres"),
        neo4j=_timing(_field(item, "neo4j", where), f"{where}.neo4j"),
    )


def _timing(raw: object, where: str) -> Timing:
    item = _mapping(raw, where)
    if "cancelled" not in item:
        return _measurement(item, where)
    finished = item.get("finished")
    return Cancelled(
        runs=_count(_field(item, "runs", where), f"{where}.runs"),
        cancelled=_count(_field(item, "cancelled", where), f"{where}.cancelled"),
        ceiling_ms=_positive(_field(item, "ceiling_ms", where), f"{where}.ceiling_ms"),
        finished=None if finished is None else _measurement(_mapping(finished, where), where),
    )


def _measurement(item: Mapping[str, object], where: str) -> Measurement:
    """One finished measurement, with its p50/p95 re-derived from the samples it stores."""
    runs = _count(_field(item, "runs", where), f"{where}.runs")
    samples = tuple(
        _positive(value, f"{where}.samples_ms")
        for value in _floats(_field(item, "samples_ms", where), f"{where}.samples_ms")
    )
    if len(samples) != runs:
        raise ValueError(f"{where}.samples_ms holds {len(samples)} runs, not its {runs}")
    p50 = _positive(_field(item, "p50_ms", where), f"{where}.p50_ms")
    p95 = _positive(_field(item, "p95_ms", where), f"{where}.p95_ms")
    _check_stored(p50, percentile(samples, 0.50), "p50_ms", where)
    _check_stored(p95, percentile(samples, 0.95), "p95_ms", where)
    return Measurement(runs=runs, p50=p50, p95=p95, samples=samples)


def _ingest(raw: object, where: str) -> Ingest:
    item = _mapping(raw, where)
    raw_samples = _samples(
        _field(item, "raw_samples_seconds", where), f"{where}.raw_samples_seconds"
    )
    index_samples = _samples(
        _field(item, "index_samples_seconds", where), f"{where}.index_samples_seconds"
    )
    if len(raw_samples) != len(index_samples):
        raise ValueError(
            f"{where}: {len(raw_samples)} raw and {len(index_samples)} index samples; "
            "the ingest times the same number of loads in both phases"
        )
    raw_seconds = _positive(_field(item, "raw_seconds", where), f"{where}.raw_seconds")
    index_seconds = _positive(_field(item, "index_seconds", where), f"{where}.index_seconds")
    _check_stored(raw_seconds, median(raw_samples), "raw_seconds", where)
    _check_stored(index_seconds, median(index_samples), "index_seconds", where)
    return Ingest(
        engine=_text(_field(item, "engine", where), f"{where}.engine"),
        rows=_count(_field(item, "rows", where), f"{where}.rows"),
        raw_seconds=raw_seconds,
        index_seconds=index_seconds,
        raw_samples_seconds=raw_samples,
        index_samples_seconds=index_samples,
        relationships=_optional_count(item.get("relationships"), f"{where}.relationships"),
        requests=_optional_count(item.get("requests"), f"{where}.requests"),
    )


def _samples(raw: object, where: str) -> tuple[float, ...]:
    samples = tuple(_positive(_number(value, where), where) for value in _sequence(raw, where))
    if len(samples) < 3:
        raise ValueError(f"{where} needs at least 3 runs, found {len(samples)}")
    return samples


def _check_stored(stored: float, computed: float, key: str, where: str) -> None:
    """Refuse a stored figure its own raw samples do not reproduce, naming where it lives."""
    if not math.isclose(stored, computed, rel_tol=0.0, abs_tol=TOLERANCE):
        raise ValueError(
            f"{where}.{key} is {stored!r} but its raw samples give {computed!r}; "
            "a stored figure must be recomputable from the samples it travels with, so rerun "
            "`make bench` rather than editing it"
        )


def _field(mapping: Mapping[str, object], key: str, where: str) -> object:
    try:
        return mapping[key]
    except KeyError:
        raise ValueError(f"{where} has no {key!r}") from None


def _mapping(raw: object, where: str) -> Mapping[str, object]:
    if not isinstance(raw, Mapping):
        raise ValueError(f"{where} must be a JSON object, found {type(raw).__name__}")
    return raw


def _sequence(raw: object, where: str) -> Sequence[object]:
    if isinstance(raw, (str, bytes)) or not isinstance(raw, Sequence):
        raise ValueError(f"{where} must be a JSON array, found {type(raw).__name__}")
    return raw


def _floats(raw: object, where: str) -> tuple[float, ...]:
    return tuple(_number(value, where) for value in _sequence(raw, where))


def _number(raw: object, where: str) -> float:
    if isinstance(raw, bool) or not isinstance(raw, (int, float)):
        raise ValueError(f"{where} must be a number, found {raw!r}")
    value = float(raw)
    if not math.isfinite(value):
        raise ValueError(f"{where} must be finite, found {raw!r}")
    return value


def _positive(raw: object, where: str) -> float:
    value = _number(raw, where)
    if value <= 0.0:
        raise ValueError(f"{where} must be positive for a log axis, found {value!r}")
    return value


def _count(raw: object, where: str) -> int:
    if isinstance(raw, bool) or not isinstance(raw, int):
        raise ValueError(f"{where} must be an integer, found {raw!r}")
    return raw


def _optional_count(raw: object, where: str) -> int | None:
    return None if raw is None else _count(raw, where)


def _text(raw: object, where: str) -> str:
    if not isinstance(raw, str):
        raise ValueError(f"{where} must be a string, found {raw!r}")
    return raw


# --- statistics ---------------------------------------------------------------------------------


def box_stats(samples: Sequence[float]) -> Box:
    """Tukey's box of one raw sample: quartiles, 1.5-IQR whiskers and the points beyond them."""
    q1 = percentile(samples, 0.25)
    q3 = percentile(samples, 0.75)
    iqr = q3 - q1
    low_fence = q1 - 1.5 * iqr
    high_fence = q3 + 1.5 * iqr
    inside = [value for value in samples if low_fence <= value <= high_fence]
    if not inside:
        raise ValueError("a box with no sample inside 1.5 IQR of its quartiles")
    whisker_low = min(inside)
    whisker_high = max(inside)
    return Box(
        q1=q1,
        q3=q3,
        whisker_low=whisker_low,
        whisker_high=whisker_high,
        outliers=tuple(value for value in samples if value < whisker_low or value > whisker_high),
    )


def ratios(report: Report) -> tuple[tuple[int, float], ...]:
    """Each finished shape's p50 multiplier over Neo4j: Neo4j's p50 divided by ours.

    Above 1 means cypher2sql answered in less time, the direction every published headline uses
    ("up to Nx faster than Neo4j"), and the one a reader computes from the two p50s printed next
    to it. A shape with a fully cancelled engine has no p50 on that side and is skipped: `>` is a
    lower bound, not a ratio.
    """
    result: list[tuple[int, float]] = []
    for shape in report.shapes:
        ours = finished_p50(shape.postgres)
        theirs = finished_p50(shape.neo4j)
        if ours is None or theirs is None:
            continue
        result.append((shape.kind, theirs / ours))
    if not result:
        raise ValueError("no shape finished on both engines; there is no ratio to publish")
    return tuple(result)


def headline(report: Report) -> tuple[float, float, float]:
    """The max, median and geometric mean of the per-shape p50 multipliers, unrounded."""
    values = [ratio for _, ratio in ratios(report)]
    return (
        max(values),
        median(values),
        math.exp(math.fsum(math.log(value) for value in values) / len(values)),
    )


def summary_lines(report: Report) -> tuple[str, ...]:
    """The exact lines the documents quote, formatted once from unrounded values."""
    lines = []
    for shape in report.shapes:
        ours = finished_p50(shape.postgres)
        theirs = finished_p50(shape.neo4j)
        if ours is None or theirs is None:
            continue
        lines.append(
            f"shape {shape.kind}: pg {ours:.3f} ms / neo4j {theirs:.3f} ms = {theirs / ours:.1f}x"
        )
    maximum, middle, geometric = headline(report)
    lines.extend([f"max: {maximum:.1f}x", f"median: {middle:.1f}x", f"geomean: {geometric:.1f}x"])
    postgres, neo4j = ingest_pair(report)
    lines.append(
        f"ingest raw: PostgreSQL {postgres.raw_seconds:.3f} s vs "
        f"Neo4j {neo4j.raw_seconds:.3f} s = {neo4j.raw_seconds / postgres.raw_seconds:.1f}x"
    )
    return tuple(lines)


def finished_p50(timing: Timing) -> float | None:
    """The p50 of a measurement that has one; a fully cancelled one has only a ceiling."""
    if isinstance(timing, Measurement):
        return timing.p50
    return None if timing.finished is None else timing.finished.p50


def ingest_pair(report: Report) -> tuple[Ingest, Ingest]:
    """The PostgreSQL and Neo4j ingest rows, in that order."""
    postgres = next(row for row in report.ingest if row.engine == "PostgreSQL")
    neo4j = next(row for row in report.ingest if row.engine == "Neo4j")
    return postgres, neo4j
