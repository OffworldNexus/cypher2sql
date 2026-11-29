"""The SVG charts: deterministic bytes, boxes that agree with the raw samples, and honest docs.

Pure and Docker-free: a synthetic `schema_version: 2` artifact with known samples is written to
`tmp_path`, the generator runs over it, and every figure is checked against arithmetic done here.
The committed `scripts/bench/bench.json` and `docs/assets/charts/*.svg` are tracked in git, so a
missing one fails the suite instead of skipping it.
"""

from __future__ import annotations

import json
import math
import re
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from itertools import combinations
from pathlib import Path
from typing import Any, Final
from xml.sax.saxutils import escape, unescape

import pytest

from scripts.bench import chartdata, charts

REPO: Final = Path(__file__).resolve().parent.parent
BENCH_JSON: Final = REPO / "scripts" / "bench" / "bench.json"
CHARTS: Final = REPO / "docs" / "assets" / "charts"

#: shape kind -> engine -> its five timed runs in milliseconds (kind 5's PostgreSQL never finishes)
SAMPLES: Final[Mapping[int, Mapping[str, Sequence[float]]]] = {
    1: {
        "postgres": (0.92, 0.98, 1.0, 1.04, 2.6),
        "neo4j": (7.9, 8.2, 8.49, 8.7, 9.9),
    },
    2: {
        "postgres": (1.4, 1.5, 1.55, 1.6, 1.7),
        "neo4j": (12.1, 12.6, 12.9, 13.2, 14.0),
    },
    3: {
        "postgres": (2.0, 2.2, 2.3, 2.4, 2.6),
        "neo4j": (18.2, 19.1, 19.5, 20.2, 21.0),
    },
    4: {
        "postgres": (4.0, 4.2, 4.288, 4.4, 4.6),
        "neo4j": (68.0, 70.0, 71.755, 74.0, 83.5),
    },
    5: {"postgres": (), "neo4j": (5.0, 5.4, 5.6, 5.8, 6.2)},
    6: {
        "postgres": (0.34, 0.36, 0.37, 0.39, 0.42),
        "neo4j": (2.6, 2.7, 2.8, 3.0, 3.4),
    },
}

NAMES: Final[Mapping[int, str]] = {
    1: "single hop: one customer's orders",
    2: "join-table hop: an order's products (quantity >= 2)",
    3: "inferred A-C-B: products bought by one country",
    4: "untyped walk: depth 3 from one customer",
    5: "property filter: one category under a price bound",
    6: "paging: 20 customers by key, SKIP/LIMIT",
}

PG_RAW_SECONDS: Final = (8.6, 8.886, 9.2)
NEO_RAW_SECONDS: Final = (24.9, 25.694, 26.3)
INGEST: Final[Mapping[str, Mapping[str, object]]] = {
    "PostgreSQL": {
        "rows": 603_500,
        "raw_seconds": 8.886,
        "index_seconds": 0.2445,
        "raw_samples_seconds": list(PG_RAW_SECONDS),
        "index_samples_seconds": [0.24, 0.2445, 0.25],
        "relationships": None,
        "requests": None,
    },
    "Neo4j": {
        "rows": 603_500,
        "raw_seconds": 25.694,
        "index_seconds": 0.026,
        "raw_samples_seconds": list(NEO_RAW_SECONDS),
        "index_samples_seconds": [0.025, 0.026, 0.027],
        "relationships": 601_000,
        "requests": 604,
    },
}

BOX_FILES: Final = tuple(f"shape-{kind}.svg" for kind in range(1, 7))


def _percentile(values: Sequence[float], fraction: float) -> float:
    """An independent copy of linear interpolation: the tests never ask the code what it means."""
    ordered = sorted(values)
    position = (len(ordered) - 1) * fraction
    low = math.floor(position)
    high = math.ceil(position)
    if low == high:
        return ordered[low]
    return ordered[low] + (ordered[high] - ordered[low]) * (position - low)


def _measurement(samples: Sequence[float]) -> dict[str, object]:
    return {
        "runs": len(samples),
        "p50_ms": _percentile(samples, 0.50),
        "p95_ms": _percentile(samples, 0.95),
        "samples_ms": list(samples),
    }


def _report() -> dict[str, Any]:
    shapes: list[dict[str, Any]] = []
    for kind, engines in SAMPLES.items():
        row: dict[str, Any] = {
            "kind": kind,
            "name": NAMES[kind],
            "rows": 400,
            "rows_source": "PostgreSQL" if engines["postgres"] else "Neo4j",
            "compile_only": _measurement((0.4, 0.45, 0.5)),
        }
        for engine in ("postgres", "neo4j"):
            samples = engines[engine]
            row[engine] = (
                _measurement(samples)
                if samples
                else {"runs": 25, "cancelled": 25, "ceiling_ms": 15_000.0, "finished": None}
            )
        shapes.append(row)
    ingest: list[dict[str, Any]] = [{"engine": name, **values} for name, values in INGEST.items()]
    return {"schema_version": 2, "shapes": shapes, "ingest": ingest}


@pytest.fixture
def report_path(tmp_path: Path) -> Path:
    path = tmp_path / "bench.json"
    path.write_text(json.dumps(_report(), indent=2) + "\n", encoding="utf-8")
    return path


@dataclass(frozen=True, slots=True)
class Group:
    """One drawn box or ceiling marker, parsed back out of the SVG it was written into."""

    kind: str
    attributes: Mapping[str, str]
    body: str

    @property
    def engine(self) -> str:
        return self.attributes["data-engine"]

    @property
    def unit(self) -> str:
        return self.attributes["data-unit"]


_GROUP: Final = re.compile(
    r'<g class="(?P<kind>box|cancelled)" (?P<attrs>[^>]*)>(?P<body>.*?)</g>', re.DOTALL
)
_AXIS: Final = re.compile(r'<g class="axis">(?P<body>.*?)</g>', re.DOTALL)
_IQR: Final = re.compile(r'<rect class="iqr" x="([\d.]+)" y="[\d.]+" width="([\d.]+)"')


def _groups(svg: str) -> list[Group]:
    return [
        Group(
            kind=match.group("kind"),
            attributes=dict(re.findall(r'([\w-]+)="([^"]*)"', match.group("attrs"))),
            body=match.group("body"),
        )
        for match in _GROUP.finditer(svg)
    ]


def _generate(report_path: Path, out: Path) -> dict[str, bytes]:
    assert charts.main(["--json", str(report_path), "--out", str(out)]) == 0
    return {path.name: path.read_bytes() for path in sorted(out.iterdir())}


def _require_report() -> chartdata.Report:
    """The committed artifact; it is tracked, so its absence is a failure, never a skip."""
    assert BENCH_JSON.exists(), (
        f"{BENCH_JSON.relative_to(REPO)} is tracked in git: restore it, or run `make bench` and "
        "commit the artifact the documents quote"
    )
    return charts.load_report(BENCH_JSON)


def test_generation_is_deterministic_and_clock_free(report_path: Path, tmp_path: Path) -> None:
    first = _generate(report_path, tmp_path / "first")
    second = _generate(report_path, tmp_path / "second")

    assert first == second
    assert set(first) == {"combined.svg", *BOX_FILES}
    # The CLI writes exactly what the pure function returns: no path-dependent bytes.
    report = charts.load_report(report_path)
    assert {name: body.encode("utf-8") for name, body in charts.build_svgs(report).items()} == first
    for name, body in first.items():
        text = body.decode("utf-8")
        assert not re.search(r"\d{4}-\d{2}-\d{2}", text), name
        assert "date" not in text.lower(), name
        assert "timestamp" not in text.lower(), name
        assert "generated" not in text.lower(), name


def test_boxes_match_the_raw_samples(report_path: Path, tmp_path: Path) -> None:
    files = _generate(report_path, tmp_path / "charts")
    combined = files["combined.svg"].decode("utf-8")
    assert len(_groups(combined)) == 14  # 12 engine cells (one cancelled) + 2 ingest boxes

    for kind, engines in SAMPLES.items():
        for group in _groups(files[f"shape-{kind}.svg"].decode("utf-8")):
            samples = engines[group.engine]
            if samples:
                _assert_box(group, samples, "ms", label=f"shape {kind} {group.engine}")
            else:
                assert group.kind == "cancelled"
                assert group.attributes["data-ceiling-ms"] == "15000.0"
                assert escape("> 15000 ms") in group.body

    ingest = _ingest_boxes(combined)
    _assert_box(ingest["postgres"], PG_RAW_SECONDS, "s", label="ingest PG")
    _assert_box(ingest["neo4j"], NEO_RAW_SECONDS, "s", label="ingest Neo4j")
    # Panel B is plotted in seconds, and its boxes say so.
    assert ingest["postgres"].unit == "s"
    assert ingest["neo4j"].unit == "s"
    assert "8.89 s" in ingest["postgres"].body
    assert "25.7 s" in ingest["neo4j"].body
    # Three samples are not a spread to invent: the fences cover the whole range.
    neo4j = ingest["neo4j"]
    assert float(neo4j.attributes["data-whisker-low"]) == NEO_RAW_SECONDS[0]
    assert float(neo4j.attributes["data-whisker-high"]) == NEO_RAW_SECONDS[2]
    assert neo4j.attributes["data-outliers"] == ""


def _assert_box(group: Group, samples: Sequence[float], unit: str, label: str) -> None:
    attributes = group.attributes
    q1 = _percentile(samples, 0.25)
    q3 = _percentile(samples, 0.75)
    iqr = q3 - q1
    inside = [value for value in samples if q1 - 1.5 * iqr <= value <= q3 + 1.5 * iqr]
    whisker_low = min(inside)
    whisker_high = max(inside)
    outliers = [value for value in samples if value < whisker_low or value > whisker_high]
    p50 = _percentile(samples, 0.50)

    assert group.kind == "box", label
    assert attributes["data-unit"] == unit, label
    assert int(attributes["data-samples"]) == len(samples), label
    assert float(attributes["data-q1"]) == pytest.approx(q1, abs=1e-12), label
    assert float(attributes["data-q3"]) == pytest.approx(q3, abs=1e-12), label
    assert float(attributes["data-p50"]) == pytest.approx(p50, abs=1e-12), label
    assert float(attributes["data-whisker-low"]) == pytest.approx(whisker_low, abs=1e-12), label
    assert float(attributes["data-whisker-high"]) == pytest.approx(whisker_high, abs=1e-12), label
    assert q1 - 1.5 * iqr <= whisker_low <= q3 + 1.5 * iqr, label
    assert q1 - 1.5 * iqr <= whisker_high <= q3 + 1.5 * iqr, label
    assert whisker_low <= whisker_high, label
    assert q1 <= p50 <= q3, label
    drawn_outliers = [float(value) for value in attributes["data-outliers"].split(",") if value]
    assert drawn_outliers == pytest.approx(outliers, abs=1e-12), label
    assert group.body.count('class="outlier"') == len(outliers), label
    assert group.body.count('class="p50"') == 1, label
    assert "<text" in group.body, f"{label}: every box carries its own p50 label"


def _ingest_boxes(svg: str) -> dict[str, Group]:
    """Panel B's two groups, found after panel A's title."""
    panel_b = svg.split("One-time ingest", 1)[1]
    return {group.engine: group for group in _groups(panel_b)}


def _ratios() -> list[float]:
    return [
        _percentile(engines["neo4j"], 0.50) / _percentile(engines["postgres"], 0.50)
        for engines in SAMPLES.values()
        if engines["postgres"] and engines["neo4j"]
    ]


def test_summary_matches_an_independent_computation(
    report_path: Path, capsys: pytest.CaptureFixture[str]
) -> None:
    assert charts.main(["--summary", "--json", str(report_path)]) == 0
    output = capsys.readouterr().out
    lines = output.splitlines()

    ratios = _ratios()
    expected = {
        "max": max(ratios),
        "median": _percentile(ratios, 0.50),
        "geomean": math.exp(math.fsum(math.log(value) for value in ratios) / len(ratios)),
    }
    found = dict(re.findall(r"^(max|median|geomean): ([\d.]+)x$", output, re.MULTILINE))
    assert found == {name: f"{value:.1f}" for name, value in expected.items()}

    pg_median = _percentile(PG_RAW_SECONDS, 0.50)
    neo_median = _percentile(NEO_RAW_SECONDS, 0.50)
    assert lines[-1] == (
        f"ingest raw: PostgreSQL {pg_median:.3f} s vs Neo4j {neo_median:.3f} s = "
        f"{neo_median / pg_median:.1f}x"
    )
    assert len(lines) == 5 + 3 + 1  # five finished shapes, three headline lines, one ingest line
    assert "shape 5" not in output  # fully cancelled: a lower bound, never a ratio
    pattern = re.compile(r"^shape \d: pg [\d.]+ ms / neo4j [\d.]+ ms = [\d.]+x$")
    assert all(pattern.match(line) for line in lines[:5])


def test_each_shape_has_its_own_file_and_combined_names_all_six(
    report_path: Path, tmp_path: Path
) -> None:
    files = _generate(report_path, tmp_path / "charts")
    assert set(files) == {"combined.svg", *BOX_FILES}
    combined = files["combined.svg"].decode("utf-8")
    for kind, name in NAMES.items():
        assert escape(name) in combined, kind  # the full names live in the description
        assert escape(f"{kind}. {name.split(':', 1)[0]}") in combined, kind
    assert combined.count('class="box"') == 13  # 11 finished read boxes + 2 ingest boxes
    assert 'class="cancelled"' in combined

    # One 390x844 first screen: the ingest panel must not sit below the fold.
    view_box = re.search(r'viewBox="0 0 (\d+) (\d+)"', combined)
    assert view_box is not None
    height = int(view_box.group(2))
    assert height <= 360, f"combined.svg is {height} units tall; a 390x844 first screen fits 360"

    # Panel A is milliseconds, panel B is seconds: each axis says which, once.
    panel_a, panel_b = combined.split("One-time ingest", 1)
    assert "ms, log scale — lower is better" in panel_a
    assert "s, log scale — lower is better" in panel_b
    assert "ms, log scale" not in panel_b

    for name, body in files.items():
        text = body.decode("utf-8")
        assert 'width="100%"' in text, name
        assert 'role="img"' in text, name
        assert "<title>" in text, name
        assert "<desc>" in text, name
        assert "lower is better" in text, name
        sizes = [int(size) for size in re.findall(r'font-size="(\d+)"', text)]
        assert sizes, name
        assert min(sizes) >= 11, name


def test_per_shape_domains_span_the_data_decades(report_path: Path, tmp_path: Path) -> None:
    files = _generate(report_path, tmp_path / "charts")
    for kind, engines in SAMPLES.items():
        text = files[f"shape-{kind}.svg"].decode("utf-8")
        values = [value for samples in engines.values() for value in samples]
        low_exp = math.floor(math.log10(min(values)))
        high_exp = math.ceil(math.log10(max(values)))
        if high_exp - low_exp < 1:
            high_exp = low_exp + 1
        expected = [10.0**exponent for exponent in range(low_exp, high_exp + 1)]
        ticks = _axis_ticks(text)
        assert ticks == pytest.approx(expected), f"shape {kind} labels {ticks}, not {expected}"
        # The domain is the enclosing decade of these values, not a fixed 1..1000 ms axis.
        assert ticks[0] <= min(values) <= max(values) <= ticks[-1], kind


def _axis_ticks(svg: str) -> list[float]:
    match = _AXIS.search(svg)
    assert match is not None, "no axis group in the figure"
    return [_tick_value(label) for label in re.findall(r">([^<]+)</text>", match.group("body"))]


def _tick_value(label: str) -> float:
    if label.endswith("k"):
        return float(label[:-1]) * 1_000
    return float(label)


def test_a_tight_box_keeps_a_visible_width(report_path: Path, tmp_path: Path) -> None:
    files = _generate(report_path, tmp_path / "charts")
    # Shape 4's PostgreSQL quartiles are 4.2..4.4 ms: under one pixel on a 1..1000 ms axis.
    rectangles = _IQR.findall(files["shape-4.svg"].decode("utf-8"))
    assert len(rectangles) == 2
    x, width = (float(value) for value in rectangles[0])
    assert width == 6.0
    assert x >= 0.0
    assert x + width <= 420.0


def test_other_schema_versions_and_missing_files_are_refused(tmp_path: Path) -> None:
    wrong = tmp_path / "v1.json"
    wrong.write_text(
        json.dumps({"schema_version": 1, "shapes": [], "ingest": []}), encoding="utf-8"
    )
    with pytest.raises(ValueError, match="schema_version must be 2, found 1"):
        charts.load_report(wrong)
    legacy = tmp_path / "legacy.json"
    legacy.write_text(json.dumps({"shapes": [], "ingest": []}), encoding="utf-8")
    with pytest.raises(ValueError, match="found '<missing>'"):
        charts.load_report(legacy)
    with pytest.raises(ValueError, match="run `make bench` first"):
        charts.load_report(tmp_path / "absent.json")


def test_a_stored_percentile_must_be_reproducible_from_its_samples() -> None:
    document = _report()
    document["shapes"][0]["postgres"]["p50_ms"] += 0.01
    with pytest.raises(ValueError, match=r"shapes\[0\]\.postgres\.p50_ms"):
        chartdata.parse_report(document)

    document = _report()
    document["shapes"][3]["neo4j"]["p95_ms"] -= 0.5
    with pytest.raises(ValueError, match=r"shapes\[3\]\.neo4j\.p95_ms"):
        chartdata.parse_report(document)


def test_non_finite_numbers_are_refused() -> None:
    document = _report()
    document["shapes"][0]["postgres"]["samples_ms"][2] = float("nan")
    with pytest.raises(ValueError, match="samples_ms must be finite"):
        chartdata.parse_report(document)

    document = _report()
    document["shapes"][1]["neo4j"]["p50_ms"] = float("inf")
    with pytest.raises(ValueError, match="p50_ms must be finite"):
        chartdata.parse_report(document)


def test_the_committed_artifact_reproduces_every_stored_percentile() -> None:
    report = _require_report()
    for shape in report.shapes:
        for timing, engine in ((shape.postgres, "postgres"), (shape.neo4j, "neo4j")):
            measurement = timing if isinstance(timing, chartdata.Measurement) else timing.finished
            if measurement is None:
                continue
            label = f"shape {shape.kind} {engine}"
            p50 = _percentile(measurement.samples, 0.50)
            p95 = _percentile(measurement.samples, 0.95)
            assert measurement.p50 == pytest.approx(p50, abs=1e-9), label
            assert measurement.p95 == pytest.approx(p95, abs=1e-9), label
    for row in report.ingest:
        raw = _percentile(row.raw_samples_seconds, 0.50)
        index = _percentile(row.index_samples_seconds, 0.50)
        assert row.raw_seconds == pytest.approx(raw, abs=1e-9), row.engine
        assert row.index_seconds == pytest.approx(index, abs=1e-9), row.engine


# --- the documents that quote the artifact ------------------------------------------------------

README: Final = REPO / "README.md"
PERFORMANCE: Final = REPO / "docs" / "performance.md"
#: The multiplication sign the documents print: escaped, so ruff does not read it as a stray `x`.
TIMES: Final = "\N{MULTIPLICATION SIGN}"

CHART_REFERENCE: Final = re.compile(r"assets/charts/(?P<name>[\w.-]+\.svg)")
IMAGE: Final = re.compile(r"!\[(?P<alt>[^\]]*)\]\((?P<src>assets/charts/[^)]+)\)")
EXPECTED_CHARTS: Final = frozenset({"combined.svg", *BOX_FILES})


def _first_lines(path: Path, count: int) -> list[str]:
    """The first `count` rendered lines, blanks dropped: what a reader sees on the first screen."""
    lines = [line for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    assert len(lines) >= count, f"{_display(path)} has only {len(lines)} non-empty lines"
    return lines[:count]


def _display(path: Path) -> str:
    """A repo-relative name for a message; never raise on a path outside the checkout."""
    try:
        return str(path.relative_to(REPO))
    except ValueError:
        return str(path)


def _lines_message(path: Path, opening: Sequence[str]) -> str:
    rendered = "\n".join(f"  {line}" for line in opening)
    return f"the first {len(opening)} non-empty lines of {_display(path)} say:\n{rendered}"


def _ingest_row(report: chartdata.Report, engine: str) -> chartdata.Ingest:
    return next(row for row in report.ingest if row.engine == engine)


def _finished_p50(timing: chartdata.Timing) -> float | None:
    """The p50 of a finished measurement; a fully cancelled one has only a ceiling."""
    if isinstance(timing, chartdata.Measurement):
        return timing.p50
    return None if timing.finished is None else timing.finished.p50


def test_the_readme_headline_equals_the_computed_ratio() -> None:
    report = _require_report()
    maximum, median, _ = charts.headline(report)
    opening = _first_lines(README, 10)
    window = "\n".join(opening)

    assert f"up to {maximum:.1f}{TIMES} faster" in window, _lines_message(README, opening)
    assert f"median {median:.1f}{TIMES}" in window, _lines_message(README, opening)
    stated = set(re.findall(rf"up to (\d+\.\d+){TIMES}", window))
    assert stated == {f"{maximum:.1f}"}, (
        "README states 'up to ...' as "
        + (", ".join(sorted(stated)) or "nothing")
        + f"; the artifact's per-shape maximum is {maximum:.1f}. "
        + _lines_message(README, opening)
    )
    # The headline is one measured shape's p50 ratio, never the ingest ratio or an average.
    assert maximum == max(ratio for _, ratio in charts.ratios(report))

    # The ingest sentence next to it quotes the artifact's own medians, to the millisecond.
    postgres = _ingest_row(report, "PostgreSQL")
    neo4j = _ingest_row(report, "Neo4j")
    for figure in (f"{postgres.raw_seconds:.3f}", f"{neo4j.raw_seconds:.3f}"):
        assert figure in window, _lines_message(README, opening)


def test_the_performance_page_opens_with_the_headline() -> None:
    report = _require_report()
    maximum, median, geomean = charts.headline(report)
    postgres = _ingest_row(report, "PostgreSQL")
    neo4j = _ingest_row(report, "Neo4j")

    opening = _first_lines(PERFORMANCE, 15)
    window = "\n".join(opening)
    required = (
        f"Up to {maximum:.1f}{TIMES} faster than Neo4j",
        f"median {median:.1f}{TIMES}",
        f"geometric mean {geomean:.1f}{TIMES}",
        f"{postgres.raw_seconds:.3f}",
        f"{neo4j.raw_seconds:.3f}",
    )
    absent = [text for text in required if text not in window]
    assert not absent, f"docs/performance.md must open with {absent}. " + _lines_message(
        PERFORMANCE, opening
    )

    page = PERFORMANCE.read_text(encoding="utf-8")
    combined_at = page.find("assets/charts/combined.svg")
    first_shape_at = page.find("assets/charts/shape-")
    assert combined_at != -1, "docs/performance.md never shows assets/charts/combined.svg"
    assert first_shape_at == -1 or combined_at < first_shape_at, (
        "the first chart on the page must be assets/charts/combined.svg, before any shape-N.svg"
    )


def test_the_performance_page_charts_are_referenced_and_accessible() -> None:
    _require_report()
    committed = {path.name for path in CHARTS.glob("*.svg")}
    absent_from_disk = sorted(EXPECTED_CHARTS - committed)
    assert not absent_from_disk, (
        f"docs/assets/charts/ is missing {absent_from_disk}; the figures are tracked, so restore "
        "them or run `python -m scripts.bench.charts` and commit them"
    )

    page = PERFORMANCE.read_text(encoding="utf-8")
    referenced = {match.group("name") for match in CHART_REFERENCE.finditer(page)}
    dangling = sorted(name for name in referenced if name not in committed)
    assert not dangling, f"docs/performance.md shows charts that are not committed: {dangling}"
    never_shown = sorted(EXPECTED_CHARTS - referenced)
    assert not never_shown, f"these committed charts appear on no page: {never_shown}"

    images = list(IMAGE.finditer(page))
    assert images, "docs/performance.md embeds none of the charts as a Markdown image"
    blank_alt = [match.group("src") for match in images if not match.group("alt").strip()]
    assert not blank_alt, f"chart images without alt text: {blank_alt}"

    broken = {name: _chart_problems(CHARTS / name) for name in sorted(referenced)}
    assert not any(broken.values()), f"charts that fail the mobile-first contract: {broken}"


def _chart_problems(path: Path) -> list[str]:
    """What keeps one chart from being readable and accessible, as the page contract asks."""
    body = path.read_text(encoding="utf-8")
    problems: list[str] = []
    if "<title>" not in body:
        problems.append("no <title>")
    if "<desc>" not in body:
        problems.append("no <desc>")
    if "lower is better" not in body.lower():
        problems.append("never says 'lower is better'")
    view_box = re.search(r'viewBox="0 0 (\d+) \d+"', body)
    if view_box is None:
        problems.append("no numeric viewBox")
    elif int(view_box.group(1)) > 480:
        problems.append(f"viewBox is {view_box.group(1)} px wide, wider than a 480 px phone")
    return problems


def test_the_performance_page_tables_fit_a_phone() -> None:
    lines = PERFORMANCE.read_text(encoding="utf-8").splitlines()
    blocks = _table_blocks(lines)
    assert blocks, "docs/performance.md holds no Markdown table"
    too_wide: list[str] = []
    for block in blocks:
        widest = max(_column_count(row) for row in block)
        if widest > 3:
            too_wide.append(f"{widest} columns, header: {block[0].strip()}")
    assert not too_wide, (
        "docs/performance.md tables must fit a 390 px phone in at most three columns:\n  "
        + "\n  ".join(too_wide)
    )


def _table_blocks(lines: Sequence[str]) -> list[list[str]]:
    """Each contiguous run of rows starting with `|` is one Markdown table."""
    blocks: list[list[str]] = []
    current: list[str] = []
    for line in lines:
        if line.startswith("|"):
            current.append(line)
        elif current:
            blocks.append(current)
            current = []
    if current:
        blocks.append(current)
    return blocks


def _cells(row: str) -> list[str]:
    return [cell.strip() for cell in row.strip().strip("|").split("|")]


def _column_count(row: str) -> int:
    return len(_cells(row))


def _engine_columns(header: str) -> tuple[int, int] | None:
    """A table header's PostgreSQL and Neo4j value columns, or None for any other table."""
    cells = _cells(header)
    postgres = next((index for index, cell in enumerate(cells) if "PostgreSQL" in cell), None)
    neo4j = next((index for index, cell in enumerate(cells) if "Neo4j" in cell), None)
    if postgres is None or neo4j is None:
        return None
    return postgres, neo4j


def test_the_performance_table_matches_the_artifact() -> None:
    report = _require_report()
    tables = [
        block
        for block in _table_blocks(PERFORMANCE.read_text(encoding="utf-8").splitlines())
        if _engine_columns(block[0]) is not None
    ]
    assert len(tables) == 1, "docs/performance.md must hold exactly one PostgreSQL vs Neo4j table"

    table = tables[0]
    columns = _engine_columns(table[0])
    assert columns is not None
    postgres_at, neo4j_at = columns
    width = len(_cells(table[0]))
    rows: dict[int, tuple[str, str]] = {}
    for line in table[2:]:
        cells = _cells(line)
        assert len(cells) == width, f"unexpected row: {line}"
        rows[int(cells[0].split(".", 1)[0])] = (cells[postgres_at], cells[neo4j_at])
    assert sorted(rows) == [1, 2, 3, 4, 5, 6]

    stale: list[str] = []
    for shape in report.shapes:
        postgres = _box_measurement(shape.postgres)
        neo4j = _box_measurement(shape.neo4j)
        assert postgres is not None, f"shape {shape.kind} violates the page table contract"
        assert neo4j is not None, f"shape {shape.kind} violates the page table contract"
        expected = (
            f"{postgres.p50:.3f} / {postgres.p95:.3f}",
            f"{neo4j.p50:.3f} / {neo4j.p95:.3f}",
        )
        if rows[shape.kind] != expected:
            stale.append(f"shape {shape.kind}: page {rows[shape.kind]}, artifact {expected}")
    assert not stale, (
        "docs/performance.md's end-to-end table does not match scripts/bench/bench.json:\n  "
        + "\n  ".join(stale)
    )


def _box_measurement(timing: chartdata.Timing) -> chartdata.Measurement | None:
    if isinstance(timing, chartdata.Measurement):
        return timing
    return timing.finished


def test_the_per_shape_prose_ratios_match_the_artifact() -> None:
    report = _require_report()
    page = PERFORMANCE.read_text(encoding="utf-8")
    shapes = {shape.kind: shape for shape in report.shapes}
    for kind, ratio in charts.ratios(report):
        shape = shapes[kind]
        ours = _finished_p50(shape.postgres)
        theirs = _finished_p50(shape.neo4j)
        assert ours is not None, kind
        assert theirs is not None, kind
        sentence = f"PostgreSQL {ours:.3f} ms p50 against Neo4j {theirs:.3f} ms"
        lines = [line for line in page.splitlines() if sentence in line]
        assert len(lines) == 1, f"shape {kind}: the page does not state {sentence!r}"
        assert f"{ratio:.1f}{TIMES} faster" in lines[0], (
            f"shape {kind}: the artifact's p50 ratio is {ratio:.1f}{TIMES}, but the page says "
            f"{lines[0]!r}"
        )


def test_the_performance_page_numbers_match_the_artifact() -> None:
    report = _require_report()
    page = PERFORMANCE.read_text(encoding="utf-8")
    stale: list[str] = []
    for shape in report.shapes:
        for timing, label in ((shape.postgres, "PostgreSQL"), (shape.neo4j, "Neo4j")):
            p50 = _finished_p50(timing)
            if p50 is None:
                continue  # a ceiling is a lower bound, not a number the page can quote
            if f"{p50:.3f}" not in page:
                stale.append(f"shape {shape.kind} {label} p50 {p50:.3f} ms")
    for engine in ("PostgreSQL", "Neo4j"):
        row = _ingest_row(report, engine)
        if f"{row.raw_seconds:.3f}" not in page:
            stale.append(f"{engine} ingest raw {row.raw_seconds:.3f} s")
    assert not stale, (
        "docs/performance.md was not refreshed after the last `make bench`; these numbers are in "
        "scripts/bench/bench.json but not on the page: " + ", ".join(stale)
    )


def test_committed_charts_match_the_generator() -> None:
    expected = charts.build_svgs(_require_report())
    committed = sorted(CHARTS.glob("*.svg"))
    assert committed, (
        f"{CHARTS.relative_to(REPO)} holds no chart; run `python -m scripts.bench.charts`"
    )
    assert [path.name for path in committed] == sorted(expected)
    for path in committed:
        assert path.read_bytes() == expected[path.name].encode("utf-8"), path.name


# --- the phone layout: type scale, no collisions, no value labels in the read panel -------------

PHONE_WIDTH: Final = 330.0
MIN_RENDERED_FONT: Final = 10.0
#: The generator's deterministic advance (`0.62 * font-size * characters`), applied to the real
#: glyphs here so a label that only just fits is still caught.
ADVANCE: Final = 0.62
#: Boxes that merely touch are not a collision: the advance is an estimate, not a measurement.
TOUCH: Final = 0.5

_TEXT_ELEMENT: Final = re.compile(r"<text (?P<attrs>[^>]*)>(?P<content>[^<]*)</text>")
_VIEWBOX: Final = re.compile(r'viewBox="0 0 (?P<width>[\d.]+) (?P<height>[\d.]+)"')


@dataclass(frozen=True, slots=True)
class TextBox:
    """One `<text>` element as a bounding box at a rendered scale."""

    content: str
    size: float
    left: float
    right: float
    top: float
    bottom: float


def _viewbox(svg: str) -> tuple[float, float]:
    match = _VIEWBOX.search(svg)
    assert match is not None, "the figure has no numeric viewBox"
    return float(match.group("width")), float(match.group("height"))


def _text_boxes(svg: str, scale: float) -> list[TextBox]:
    """Every text element as a box, in viewBox units when `scale` is 1 and in pixels otherwise."""
    boxes: list[TextBox] = []
    for element in _TEXT_ELEMENT.finditer(svg):
        attributes = dict(re.findall(r'([\w-]+)="([^"]*)"', element.group("attrs")))
        content = unescape(element.group("content"))
        size = float(attributes["font-size"])
        width = ADVANCE * size * len(content) * scale
        height = size * scale
        x = float(attributes["x"]) * scale
        y = float(attributes["y"]) * scale
        match attributes.get("text-anchor", "start"):
            case "start":
                left = x
            case "middle":
                left = x - width / 2
            case "end":
                left = x - width
            case anchor:
                raise AssertionError(f"unknown text-anchor {anchor!r}")
        boxes.append(
            TextBox(
                content=content,
                size=size,
                left=left,
                right=left + width,
                top=y - 0.8 * height,
                bottom=y + 0.2 * height,
            )
        )
    return boxes


def test_every_committed_chart_has_phone_sized_text() -> None:
    committed = sorted(CHARTS.glob("*.svg"))
    assert {path.name for path in committed} == {"combined.svg", *BOX_FILES}, (
        "expected the seven committed figures; run `python -m scripts.bench.charts`"
    )
    too_small: list[str] = []
    for path in committed:
        svg = path.read_text(encoding="utf-8")
        width, _ = _viewbox(svg)
        for box in _text_boxes(svg, 1.0):
            rendered = box.size * PHONE_WIDTH / width
            if rendered < MIN_RENDERED_FONT:
                too_small.append(f"{path.name}: {box.content!r} renders at {rendered:.1f} px")
    assert not too_small, (
        f"text smaller than {MIN_RENDERED_FONT:.0f} px at a {PHONE_WIDTH:.0f} px phone width:\n  "
        + "\n  ".join(too_small)
    )


@pytest.mark.parametrize("name", ["combined.svg", "shape-4.svg"])
def test_no_two_text_boxes_collide_at_phone_width(name: str) -> None:
    svg = (CHARTS / name).read_text(encoding="utf-8")
    width, _ = _viewbox(svg)
    boxes = _text_boxes(svg, PHONE_WIDTH / width)
    collisions: list[str] = []
    for first, second in combinations(boxes, 2):
        across = min(first.right, second.right) - max(first.left, second.left)
        down = min(first.bottom, second.bottom) - max(first.top, second.top)
        if across > TOUCH and down > TOUCH:
            collisions.append(f"{first.content!r} overlaps {second.content!r}")
    assert not collisions, f"{name} at {PHONE_WIDTH:.0f} px:\n  " + "\n  ".join(collisions)


def test_the_combined_read_panel_prints_no_p50_values() -> None:
    report = _require_report()
    svg = (CHARTS / "combined.svg").read_text(encoding="utf-8")
    panel_a, panel_b = svg.split("One-time ingest", 1)
    read_texts = [box.content for box in _text_boxes(panel_a, 1.0)]

    leaked: list[str] = []
    for shape in report.shapes:
        for timing in (shape.postgres, shape.neo4j):
            p50 = _finished_p50(timing)
            if p50 is None:
                continue
            label = f"{p50 / 1_000:.3g} s" if p50 >= 1_000 else f"{p50:.3g} ms"
            if label in read_texts:
                leaked.append(f"shape {shape.kind}: {label}")
    assert not leaked, (
        "the read panel must not print p50 values at phone width; each box carries its engine "
        f"tag instead, and the numbers live in the table: {leaked}"
    )
    assert not [text for text in read_texts if re.fullmatch(r"[\d.]+ ms", text)]
    assert {"PG", "Neo4j"} <= set(read_texts), "every read box must still name its engine"

    postgres, neo4j = chartdata.ingest_pair(report)
    ingest_texts = [box.content for box in _text_boxes(panel_b, 1.0)]
    for row in (postgres, neo4j):
        assert f"{row.raw_seconds:.3g} s" in ingest_texts, (
            f"the ingest panel must keep {row.engine}'s raw median; it only has two rows"
        )
