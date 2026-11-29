"""The published benchmark charts: a theme-aware ES bundle of two custom elements, its data, and
the documents that mount them.

Node-free and Docker-free: `charts-src/build.mjs` writes every figure the elements draw into
`docs/assets/charts/c2s-charts.data.json`, and this suite reads that file back and recomputes it
from `scripts/bench/bench.json` — headline, six p50/p95 pairs, ratios, ingest, and the box plot's
quartiles, 1.5xIQR whiskers and outliers from the raw `samples_ms`. A stale committed bundle fails
loudly instead of shipping a different number from the table beside it.
"""

from __future__ import annotations

import json
import math
import re
import subprocess
import sys
import tomllib
from collections.abc import Mapping, Sequence
from pathlib import Path
from typing import Any, Final

import pytest

from scripts.bench import chartdata

REPO: Final = Path(__file__).resolve().parent.parent
BENCH_JSON: Final = REPO / "scripts" / "bench" / "bench.json"
CHARTS: Final = REPO / "docs" / "assets" / "charts"
BUNDLE: Final = CHARTS / "c2s-charts.js"
STYLESHEET: Final = CHARTS / "c2s-charts.css"
DATA: Final = CHARTS / "c2s-charts.data.json"
CONFIG: Final = REPO / "zensical.toml"
PERFORMANCE: Final = REPO / "docs" / "performance.md"
README: Final = REPO / "README.md"
EXTRA_CSS: Final = REPO / "docs" / "assets" / "stylesheets" / "extra.css"
BOXPLOT_SOURCE: Final = REPO / "charts-src" / "src" / "Boxplot.svelte"
SITE_PAGE: Final = REPO / "site" / "performance" / "index.html"
ELEMENTS: Final = ("c2s-speedup", "c2s-boxplot")

#: The multiplication sign the documents print, escaped so ruff does not read it as a stray `x`.
TIMES: Final = "\N{MULTIPLICATION SIGN}"

_FRAME: Final = re.compile(r"<iframe\b", re.DOTALL)
_BENCH_HTML: Final = re.compile(r"assets/charts/[\w.-]+\.html")
_CHART_SVG: Final = re.compile(r"assets/charts/[\w.-]+\.svg")
_ELEMENT: Final = re.compile(r"<(?P<tag>c2s-speedup|c2s-boxplot)\b(?P<attrs>[^>]*)>", re.DOTALL)
_ATTRIBUTE: Final = re.compile(r'(?P<name>[\w:-]+)="(?P<value>[^"]*)"')


# --- the artifact -------------------------------------------------------------------------------


def _require_report() -> chartdata.Report:
    """The committed artifact; it is tracked, so its absence is a failure, never a skip."""
    assert BENCH_JSON.exists(), (
        f"{BENCH_JSON.relative_to(REPO)} is tracked in git: restore it, or run `make bench` and "
        "commit the artifact the documents quote"
    )
    return chartdata.load_report(BENCH_JSON)


def _percentile(values: Sequence[float], fraction: float) -> float:
    """An independent copy of linear interpolation: the tests never ask the code what it means."""
    ordered = sorted(values)
    position = (len(ordered) - 1) * fraction
    low = math.floor(position)
    high = math.ceil(position)
    if low == high:
        return ordered[low]
    return ordered[low] + (ordered[high] - ordered[low]) * (position - low)


def _box(values: Sequence[float]) -> dict[str, Any]:
    """The five numbers and the outliers, from the raw runs, with fences at 1.5x IQR."""
    ordered = sorted(values)
    q1 = _percentile(ordered, 0.25)
    median = _percentile(ordered, 0.50)
    q3 = _percentile(ordered, 0.75)
    spread = q3 - q1
    low_fence, high_fence = q1 - 1.5 * spread, q3 + 1.5 * spread
    inside = [value for value in ordered if low_fence <= value <= high_fence]
    return {
        "min": inside[0] if inside else q1,
        "q1": q1,
        "median": median,
        "q3": q3,
        "max": inside[-1] if inside else q3,
        "outliers": [value for value in ordered if value < low_fence or value > high_fence],
        "samples": len(ordered),
    }


def _measurement(timing: chartdata.Timing) -> chartdata.Measurement:
    assert isinstance(timing, chartdata.Measurement), "the charts need a finished run"
    return timing


def _ingest_row(report: chartdata.Report, engine: str) -> chartdata.Ingest:
    return next(row for row in report.ingest if row.engine == engine)


def _published() -> Mapping[str, Any]:
    assert DATA.is_file(), (
        f"{DATA.relative_to(REPO)} is committed; rebuild the elements with `make charts` "
        "(needs Node, dev-only) and commit the result"
    )
    decoded: Mapping[str, Any] = json.loads(DATA.read_text(encoding="utf-8"))
    return decoded


def _shapes(data: Mapping[str, Any]) -> dict[int, Mapping[str, Any]]:
    return {int(shape["kind"]): shape for shape in data["shapes"]}


# --- the bundle and its stylesheet --------------------------------------------------------------


def test_the_bundle_defines_both_elements() -> None:
    assert BUNDLE.is_file(), f"{BUNDLE.relative_to(REPO)} is the committed element bundle"
    source = BUNDLE.read_text(encoding="utf-8")
    assert "customElements.define" in source, "the bundle defines no custom element"
    for tag in ELEMENTS:
        assert f'"{tag}"' in source, f"the bundle never registers <{tag}>"


def test_the_stylesheet_carries_the_element_contract() -> None:
    assert STYLESHEET.is_file(), f"{STYLESHEET.relative_to(REPO)} is the committed stylesheet"
    css = STYLESHEET.read_text(encoding="utf-8")
    for tag in ELEMENTS:
        assert tag in css, f"no host rule lays out <{tag}>"
    assert not re.search(r"c2s-(?:speedup|boxplot)\s*\{[^}]*\bheight\s*:", css), (
        "the host must not carry a height: the `.chart` wrapper in extra.css owns the box, so the "
        "element is already sized before this sheet arrives"
    )
    assert "width:100%" in css.replace(" ", ""), "the elements are not full width"
    assert "prefers-color-scheme" not in css, "the palettes are passed from the module, not CSS"
    assert ".c2s-tip" in css, "the tooltip chrome is missing from the published stylesheet"
    assert ".c2s-error" in css, "the visible failure surface is missing from the stylesheet"


def test_the_published_data_is_the_artifact() -> None:
    report = _require_report()
    data = _published()

    assert data["schema_version"] == 2
    maximum, median, geomean = chartdata.headline(report)
    assert data["headline"]["max"] == pytest.approx(maximum, abs=1e-12)
    assert data["headline"]["median"] == pytest.approx(median, abs=1e-12)
    assert data["headline"]["geomean"] == pytest.approx(geomean, abs=1e-12)

    shapes = _shapes(data)
    assert sorted(shapes) == [1, 2, 3, 4, 5, 6], "the bundle must carry all six shapes"
    for shape in report.shapes:
        embedded = shapes[shape.kind]
        postgres = _measurement(shape.postgres)
        neo4j = _measurement(shape.neo4j)
        assert embedded["pg_p50"] == pytest.approx(postgres.p50, abs=1e-12), shape.kind
        assert embedded["pg_p95"] == pytest.approx(postgres.p95, abs=1e-12), shape.kind
        assert embedded["neo_p50"] == pytest.approx(neo4j.p50, abs=1e-12), shape.kind
        assert embedded["neo_p95"] == pytest.approx(neo4j.p95, abs=1e-12), shape.kind
        assert embedded["ratio"] == pytest.approx(neo4j.p50 / postgres.p50, abs=1e-12)
        assert embedded["rows"] == shape.rows
        assert embedded["label"], f"shape {shape.kind} has no label for the axis"

    loaded = _ingest_row(report, "PostgreSQL")
    stored = _ingest_row(report, "Neo4j")
    assert data["ingest"]["PostgreSQL"]["raw_seconds"] == pytest.approx(
        loaded.raw_seconds, abs=1e-12
    )
    assert data["ingest"]["Neo4j"]["raw_seconds"] == pytest.approx(stored.raw_seconds, abs=1e-12)
    # The two figures the documents quote, formatted once from the artifact.
    assert data["ingest"]["PostgreSQL"]["raw_label"] == f"{loaded.raw_seconds:.3f}" == "8.781"
    assert data["ingest"]["Neo4j"]["raw_label"] == f"{stored.raw_seconds:.3f}" == "26.786"


def test_the_speedup_bars_are_sorted_fastest_first() -> None:
    data = _published()
    ratios = [float(shape["ratio"]) for shape in data["hero"]]
    assert ratios == sorted(ratios, reverse=True)
    assert data["hero"][0]["kind"] == 4, "the 17.1x untyped walk is the headline bar"


def test_the_box_plot_has_two_boxes_per_shape_from_the_raw_samples() -> None:
    report = _require_report()
    data = _published()
    rows = data["box"]
    assert len(rows) == 12, f"expected two boxes for each of six shapes, found {len(rows)}"
    assert [row["kind"] for row in rows] == [kind for kind in range(1, 7) for _ in (0, 1)]
    assert [row["engine"] for row in rows] == ["PostgreSQL", "Neo4j"] * 6
    assert len({row["category"] for row in rows}) == 12, "two boxes share one band"
    for row in rows:
        for key in ("min", "q1", "median", "q3", "max"):
            value = row[key]
            assert isinstance(value, (int, float)), f"{row['category']} has no numeric {key}"
            assert math.isfinite(value), f"{row['category']} has no finite {key}"
        assert isinstance(row["outliers"], list)
        assert row["samples"] == 25, f"{row['category']} must carry the 25 raw runs"

    by_category = {row["category"]: row for row in rows}
    for shape in report.shapes:
        for engine, timing in (("postgres", shape.postgres), ("neo4j", shape.neo4j)):
            measurement = _measurement(timing)
            expected = _box(measurement.samples)
            row = by_category[f"{shape.kind}:{engine}"]
            label = f"shape {shape.kind} {engine}"
            assert row["samples"] == len(measurement.samples) == 25, label
            for key in ("min", "q1", "median", "q3", "max"):
                assert row[key] == pytest.approx(expected[key], abs=1e-12), f"{label} {key}"
            assert len(row["outliers"]) == len(expected["outliers"]), label
            for stored, computed in zip(row["outliers"], expected["outliers"], strict=True):
                assert stored == pytest.approx(computed, abs=1e-12), label
            assert row["min"] <= row["q1"] <= row["median"] <= row["q3"] <= row["max"], label


def test_the_box_plot_draws_six_labelled_engine_lanes() -> None:
    """The plot is six lanes of two rows, not twelve anonymous bands: each row says which engine
    it is, and each row's median is printed in milliseconds at the lane's right edge."""
    data = _published()
    rows = data["box"]
    assert len(rows) == 12, f"expected two lanes per shape, found {len(rows)} rows"

    lanes: dict[int, list[Mapping[str, Any]]] = {}
    for row in rows:
        lanes.setdefault(int(row["kind"]), []).append(row)
    assert sorted(lanes) == [1, 2, 3, 4, 5, 6], "each shape needs its own lane"
    for kind, pair in lanes.items():
        assert len(pair) == 2, f"shape {kind} has {len(pair)} rows, not PostgreSQL + Neo4j"
        assert {row["engineKey"] for row in pair} == {"postgres", "neo4j"}, kind
        for row in pair:
            label = row["label"]
            assert isinstance(label, str), f"{row['category']} has no label"
            assert label.strip(), f"{row['category']} has a blank label"
            assert math.isfinite(row["median"]), f"{row['category']} has no finite median"

    source = BOXPLOT_SOURCE.read_text(encoding="utf-8")
    for engine in ("PostgreSQL", "Neo4j"):
        assert engine in source, f"the component never labels the {engine} row"
    assert '" ms"' in source, "the lane's right-edge number is not formatted with its unit"
    assert "MILLIS" in source, "the median formatter does not share one unit"
    assert 'placement="right"' not in source, "a bare-number column is still drawn"

    bundle = BUNDLE.read_text(encoding="utf-8")
    for engine in ("PostgreSQL", "Neo4j"):
        assert engine in bundle, f"the bundle never labels the {engine} row"
    assert " ms" in bundle, "the bundle's median label lost its millisecond unit"


# --- the page that mounts them ------------------------------------------------------------------


@pytest.fixture(scope="module")
def built_site() -> Path:
    """Build the docs site once, exactly as `make docs` does, and return the performance page."""
    result = subprocess.run(
        [sys.executable, "-m", "zensical", "build", "--strict"],
        cwd=REPO,
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, (
        f"zensical build --strict failed:\n{result.stdout}{result.stderr}"
    )
    assert SITE_PAGE.is_file(), f"{SITE_PAGE.relative_to(REPO)} is missing from the build"
    return SITE_PAGE


def test_zensical_loads_the_bundle_and_its_stylesheet(built_site: Path) -> None:
    project = tomllib.loads(CONFIG.read_text(encoding="utf-8"))["project"]
    scripts = project["extra_javascript"]
    assert {"path": "assets/charts/c2s-charts.js", "type": "module"} in scripts, (
        f"{CONFIG.relative_to(REPO)}: extra_javascript is {scripts}, not the element module"
    )
    assert "assets/charts/c2s-charts.css" in project["extra_css"], (
        f"{CONFIG.relative_to(REPO)}: extra_css does not load the element stylesheet"
    )

    page = built_site.read_text(encoding="utf-8")
    assert re.search(
        r'<script[^>]*src="[^"]*assets/charts/c2s-charts\.js"[^>]*type="module"', page
    ), "the built page does not load the element bundle as a module"
    assert re.search(r'<link[^>]*href="[^"]*assets/charts/c2s-charts\.css"', page), (
        "the built page does not load the element stylesheet"
    )


def test_the_performance_page_mounts_both_elements(built_site: Path) -> None:
    page = built_site.read_text(encoding="utf-8")
    found: dict[str, dict[str, str]] = {}
    for match in _ELEMENT.finditer(page):
        found[match.group("tag")] = dict(_ATTRIBUTE.findall(match.group("attrs")))
    assert sorted(found) == sorted(ELEMENTS), f"the page mounts {sorted(found)}"
    for tag, attributes in found.items():
        assert attributes.get("role") == "img", f"<{tag}> has no role"
        assert len(attributes.get("aria-label", "").strip()) > 30, f"<{tag}> has no description"

    assert not _FRAME.search(page), "the page still embeds an iframe"
    assert not _BENCH_HTML.search(page), "the page still embeds a standalone chart page"
    assert not _CHART_SVG.search(page), "the page still references an SVG chart"

    source = PERFORMANCE.read_text(encoding="utf-8")
    assert not _FRAME.search(source), "docs/performance.md still embeds an iframe"
    for caption in ("Each bar is how many times faster", "One box per engine and shape"):
        assert caption in source, f"the caption for a chart is missing: {caption!r}"
    assert "lower is better" in source, "the chart captions no longer say which direction wins"


def test_each_element_sits_in_a_sized_chart_wrapper(built_site: Path) -> None:
    """A custom element is a block box: inside a Markdown `<p>` it inherits the paragraph, and with
    no wrapper height a late or failed bundle collapses it to nothing. The wrapper owns the box."""
    page = built_site.read_text(encoding="utf-8")
    assert not re.search(r"<p>\s*<c2s-", page), (
        "an element is paragraph-nested; it belongs in a div"
    )
    source = PERFORMANCE.read_text(encoding="utf-8")
    for tag, kind in (("c2s-speedup", "speedup"), ("c2s-boxplot", "boxplot")):
        pattern = rf'<div class="chart chart--{kind}">\s*<{tag}\b[^>]*>\s*</{tag}>\s*</div>'
        assert re.search(pattern, source), (
            f"docs/performance.md must wrap <{tag}> in "
            f'<div class="chart chart--{kind}">…</div> exactly'
        )
        assert re.search(pattern, page), f"the built page lost the .chart--{kind} wrapper"


def test_the_chart_wrapper_owns_the_height() -> None:
    css = EXTRA_CSS.read_text(encoding="utf-8")
    block = re.search(r"\.chart\s*\{([^}]*)\}", css)
    assert block, "extra.css has no shared .chart block"
    body = block.group(1)
    assert "display: block" in body, "the chart wrapper is not a block box"
    assert "width: 100%" in body, "the chart wrapper is not full width"
    for kind, height in (("speedup", 460), ("boxplot", 500)):
        rule = re.search(rf"\.chart--{kind}\s*\{{([^}}]*)\}}", css)
        assert rule, f"extra.css has no .chart--{kind} height"
        assert f"height: {height}px" in rule.group(1), (
            f".chart--{kind} must be {height}px tall; found {rule.group(1).strip()!r}"
        )
    assert re.search(r"\.chart > c2s-speedup,\s*\.chart > c2s-boxplot\s*\{([^}]*)\}", css), (
        "the element must fill its wrapper (display/width/height/margin)"
    )
    mobile = re.search(
        r"@media \(max-width: 600px\)\s*\{.*?\.chart--boxplot\s*\{([^}]*)\}", css, re.DOTALL
    )
    assert mobile, "the mobile chart heights are missing"
    assert "height: 540px" in mobile.group(1), "the mobile box plot height is missing"
    assert re.search(r"\.chart--speedup:not\(:has\(c2s-speedup:defined\)\)::after", css), (
        "an undefined element would leave a silent hole"
    )


def test_the_chart_frame_style_is_gone() -> None:
    css = EXTRA_CSS.read_text(encoding="utf-8")
    assert ".chart-frame" not in css, "the iframe frame style outlived the iframes"
    assert "overflow-x: auto" in css, "the table scroll affordance must stay"


def test_no_svg_chart_reference_remains() -> None:
    assert not list(CHARTS.rglob("*.svg")), (
        f"{CHARTS.relative_to(REPO)} still holds SVG charts; the bundle replaces them"
    )
    documents = [PERFORMANCE, README, *sorted((REPO / "docs").glob("*.md"))]
    stale = [
        f"{path.relative_to(REPO)}: {match.group(0)}"
        for path in documents
        for match in _CHART_SVG.finditer(path.read_text(encoding="utf-8"))
    ]
    assert not stale, "old SVG chart references remain:\n  " + "\n  ".join(stale)


# --- the documents the charts live beside -------------------------------------------------------


def _first_lines(path: Path, count: int) -> list[str]:
    lines = [line for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    assert len(lines) >= count, f"{path.name} has only {len(lines)} non-empty lines"
    return lines[:count]


def test_the_readme_headline_equals_the_computed_ratio() -> None:
    report = _require_report()
    maximum, median, _ = chartdata.headline(report)
    window = "\n".join(_first_lines(README, 10))

    assert f"up to {maximum:.1f}{TIMES} faster" in window, window
    assert f"median {median:.1f}{TIMES}" in window, window
    stated = set(re.findall(rf"up to (\d+\.\d+){TIMES}", window))
    assert stated == {f"{maximum:.1f}"}, (
        f"README states 'up to ...' as {sorted(stated)}; the artifact's maximum is {maximum:.1f}"
    )
    assert maximum == max(ratio for _, ratio in chartdata.ratios(report))


def test_the_performance_page_opens_with_the_end_to_end_comparison() -> None:
    report = _require_report()
    maximum, median, _ = chartdata.headline(report)
    minimum = min(ratio for _, ratio in chartdata.ratios(report))
    window = "\n".join(_first_lines(PERFORMANCE, 8))

    assert "This page compares the two end to end:" in window, window
    assert (
        f"**{minimum:.1f}{TIMES} to {maximum:.1f}{TIMES} faster on all six query shapes**" in window
    ), f"the page must open with the range and median:\n{window}"
    assert f"(median {median:.1f}{TIMES})" in window, window

    # The one-time load belongs to the ingest section: it must not crowd the opening comparison.
    opening = PERFORMANCE.read_text(encoding="utf-8").split("\n## ", 1)[0]
    early = [value for value in ("8.781", "26.786") if value in opening]
    assert not early, f"ingest figures appear before the first section: {early}"


# --- the page table guard -----------------------------------------------------------------------


def _table_blocks(lines: Sequence[str]) -> list[list[str]]:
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


def _engine_columns(header: str) -> tuple[int, int] | None:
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
        postgres = _measurement(shape.postgres)
        neo4j = _measurement(shape.neo4j)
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


# --- the artifact itself ------------------------------------------------------------------------


def test_the_committed_artifact_reproduces_every_stored_percentile() -> None:
    report = _require_report()
    for shape in report.shapes:
        for timing, engine in ((shape.postgres, "postgres"), (shape.neo4j, "neo4j")):
            measurement = _measurement(timing)
            label = f"shape {shape.kind} {engine}"
            assert measurement.p50 == pytest.approx(
                _percentile(measurement.samples, 0.50), abs=1e-9
            ), label
            assert measurement.p95 == pytest.approx(
                _percentile(measurement.samples, 0.95), abs=1e-9
            ), label
    for row in report.ingest:
        assert row.raw_seconds == pytest.approx(
            _percentile(row.raw_samples_seconds, 0.50), abs=1e-9
        ), row.engine
        assert row.index_seconds == pytest.approx(
            _percentile(row.index_samples_seconds, 0.50), abs=1e-9
        ), row.engine


def test_a_wrong_schema_version_is_refused(tmp_path: Path) -> None:
    wrong = tmp_path / "v1.json"
    wrong.write_text(json.dumps({"schema_version": 1, "shapes": [], "ingest": []}), "utf-8")
    with pytest.raises(ValueError, match="schema_version must be 2, found 1"):
        chartdata.load_report(wrong)
    with pytest.raises(ValueError, match="run `make bench` first"):
        chartdata.load_report(tmp_path / "absent.json")
