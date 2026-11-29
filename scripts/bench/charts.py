"""Deterministic SVG box plots of the benchmark artifact.

`make bench` writes `scripts/bench/bench.json`; `scripts.bench.chartdata` validates it and hands
back frozen slices; this module is the layout and the CLI:

    python -m scripts.bench.charts            # write combined.svg and shape-1..6.svg
    python -m scripts.bench.charts --summary  # print the numbers the documents quote

The charts are a pure function of the JSON: every box comes from that measurement's raw samples
(never from a stored percentile — the loader refuses an artifact whose stored percentiles its own
samples do not reproduce), the marker and the annotation come from the p50, and nothing reads the
clock, the environment or a hash order. The same report therefore produces byte-identical SVG,
which `tests/test_charts.py` asserts against the committed files.

The layout is phone-first. Every figure is one 380-unit viewBox drawn at roughly 330 px on a
390 px screen, body text is 13 units (13 * 330 / 380 = 11.3 rendered pixels), and each read row
names the shape in the left gutter and tags its boxes `PG` / `Neo4j` in the right column instead
of printing their p50s: six rows of numbers on top of the boxes were unreadable at that width.
The exact figures live in the performance page's table and in the per-shape charts, which keep
their labels. `tests/test_charts.py` checks the type scale and every pairwise text gap at the
rendered width.

Boxes are Tukey's: q1/q3 are `scripts.bench.stats.percentile` at 0.25/0.75, the whiskers are the
most extreme sample within 1.5 IQR of each quartile, and anything further out is drawn as a point.
Three ingest samples are enough: the fences then cover the whole range, so the whiskers collapse
to min/max instead of inventing a spread.
"""

from __future__ import annotations

import argparse
import math
import sys
from collections.abc import Iterable, Mapping, Sequence
from pathlib import Path
from typing import Final, Literal
from xml.sax.saxutils import escape

from scripts.bench.chartdata import (
    Cancelled,
    Ingest,
    Measurement,
    Report,
    Shape,
    Timing,
    box_stats,
    finished_p50,
    headline,
    ingest_pair,
    load_report,
    ratios,
    summary_lines,
)
from scripts.bench.report import ARTIFACT
from scripts.bench.stats import percentile

#: The module's documented surface. The loader and the published numbers live in `chartdata`, but
#: `scripts.bench.charts` stays the entry point the documents, the Makefile and tests import.
__all__ = ["box_stats", "build_svgs", "headline", "load_report", "main", "ratios", "summary_lines"]

REPO: Final = Path(__file__).resolve().parents[2]
DEFAULT_OUT: Final = REPO / "docs" / "assets" / "charts"

#: A 380-unit viewBox rendered at 330 px: every text size renders at 330/380 of its units.
WIDTH: Final = 380
MARGIN: Final = 6
#: The left gutter ends the shape name; the plot starts one gap later, and the right column holds
#: one short engine tag or p50 value per box, right-aligned so a long number never leaves the frame.
GUTTER_RIGHT: Final = 152
PLOT_LEFT: Final = 158
PLOT_RIGHT: Final = 310

BODY: Final = 13
HEADING: Final = 14

#: The combined figure is one 390x844 first screen: 6 read rows plus the 2 ingest rows keep the
#: whole thing at 360 units, so the ingest panel is never below the fold.
ROW_HEIGHT: Final = 30
BOX_HEIGHT: Final = 10
#: Two boxes per read row sit this far above and below the row's centre line.
BOX_SPREAD: Final = 7.0
#: A tight interquartile range must still read as a box, never as a single tick.
MIN_BOX_WIDTH: Final = 6.0

FONT: Final = "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif"
TEXT: Final = "#111827"
MUTED: Final = "#4b5563"
GRID: Final = "#d1d5db"
RULE: Final = "#eef2f7"
COLOURS: Final[Mapping[str, str]] = {"postgres": "#1d4ed8", "neo4j": "#c2410c"}
TAGS: Final[Mapping[str, str]] = {"postgres": "PG", "neo4j": "Neo4j"}
LABELS: Final[Mapping[str, str]] = {"postgres": "PostgreSQL", "neo4j": "Neo4j"}

#: What a read row writes beside each box: its engine tag, or (in the other panels) its p50.
LabelMode = Literal["engine", "value"]


# --- SVG -------------------------------------------------------------------------------------


def build_svgs(report: Report) -> dict[str, str]:
    """Every figure the site publishes, keyed by file name, in a stable order."""
    svgs = {"combined.svg": _combined(report)}
    for shape in report.shapes:
        svgs[f"shape-{shape.kind}.svg"] = _shape_svg(shape)
    return svgs


def _combined(report: Report) -> str:
    """Panel A: the six read shapes in milliseconds. Panel B: the raw ingest in seconds."""
    shapes = report.shapes
    values = [
        value
        for shape in shapes
        for timing in (shape.postgres, shape.neo4j)
        for value in _axis_values(timing)
    ]
    low, high, ticks = _domain(values)
    postgres_ingest, neo4j_ingest = ingest_pair(report)
    ingest_values = [
        value
        for row in (postgres_ingest, neo4j_ingest)
        for value in (*row.raw_samples_seconds, row.raw_seconds)
    ]
    low_ingest, high_ingest, ticks_ingest = _domain(ingest_values)

    lines: list[str] = [
        _text_element(MARGIN, 16, "Read queries, end-to-end", size=HEADING, weight="600", fill=TEXT)
    ]
    rows_top = 24.0
    rows_bottom = rows_top + len(shapes) * ROW_HEIGHT
    lines.extend(_grid(ticks, rows_top, rows_bottom, low, high))
    for index, shape in enumerate(shapes):
        centre = rows_top + index * ROW_HEIGHT + ROW_HEIGHT / 2
        label = _left_label(f"{shape.kind}. {_short_name(shape.name)}")
        lines.append(
            _text_element(GUTTER_RIGHT, centre + 4, label, size=BODY, fill=TEXT, anchor="end")
        )
        lines.extend(
            _boxes(
                [(shape.postgres, "postgres"), (shape.neo4j, "neo4j")],
                centre,
                low,
                high,
                "ms",
                labels="engine",
            )
        )
        if index:
            lines.append(_rule(rows_top + index * ROW_HEIGHT))
    lines.extend(
        [
            _axis(ticks, rows_bottom + 13, low, high),
            _text_element(
                (PLOT_LEFT + PLOT_RIGHT) / 2,
                rows_bottom + 30,
                "ms, log scale — lower is better",
                size=BODY,
                fill=MUTED,
                anchor="middle",
            ),
        ]
    )
    panel_b_title = rows_bottom + 48
    lines.append(
        _text_element(
            MARGIN,
            panel_b_title,
            "One-time ingest: raw load",
            size=HEADING,
            weight="600",
            fill=TEXT,
        )
    )
    ingest_top = rows_bottom + 58
    ingest_bottom = ingest_top + 2 * ROW_HEIGHT
    lines.extend(_grid(ticks_ingest, ingest_top, ingest_bottom, low_ingest, high_ingest))
    ingest_rows = (
        ("PostgreSQL", [(_ingest_timing(postgres_ingest), "postgres")]),
        ("Neo4j", [(_ingest_timing(neo4j_ingest), "neo4j")]),
    )
    for index, (label, boxes) in enumerate(ingest_rows):
        centre = ingest_top + index * ROW_HEIGHT + ROW_HEIGHT / 2
        lines.append(
            _text_element(GUTTER_RIGHT, centre + 4, label, size=BODY, fill=TEXT, anchor="end")
        )
        lines.extend(_boxes(boxes, centre, low_ingest, high_ingest, "s", labels="value"))
        if index:
            lines.append(_rule(ingest_top + index * ROW_HEIGHT))
    lines.extend(
        [
            _axis(ticks_ingest, ingest_bottom + 13, low_ingest, high_ingest),
            _text_element(
                (PLOT_LEFT + PLOT_RIGHT) / 2,
                ingest_bottom + 30,
                "s, log scale — lower is better",
                size=BODY,
                fill=MUTED,
                anchor="middle",
            ),
        ]
    )
    height = int(ingest_bottom + 38)
    names = "; ".join(f"{shape.kind}. {shape.name}" for shape in shapes)
    return _svg(
        height,
        "cypher2sql vs Neo4j: read queries and one-time ingest",
        "Horizontal box plots on a log scale, lower is better. Panel A times six read query "
        "shapes end to end on both engines, in milliseconds, and tags each box with its engine; "
        "panel B times the raw ingest of the same rows, in seconds, and prints each raw median. "
        "Box: middle 50% of the timed runs, thick line: p50, whiskers: "
        "1.5 IQR, dots: outliers. A cancelled run has no p50: its ceiling is marked at the right "
        f"edge of its row. Shapes: {names}.",
        lines,
    )


def _cancelled_side(shape: Shape) -> tuple[str, Cancelled]:
    """The engine whose measurement is only a ceiling, and its name for the annotation."""
    for timing, name in ((shape.neo4j, "Neo4j"), (shape.postgres, "PostgreSQL")):
        if isinstance(timing, Cancelled) and timing.finished is None:
            return name, timing
    raise ValueError(f"shape {shape.kind} has no finished or cancelled measurement")


def _shape_svg(shape: Shape) -> str:
    values = [value for timing in (shape.postgres, shape.neo4j) for value in _axis_values(timing)]
    low, high, ticks = _domain(values)
    ours = finished_p50(shape.postgres)
    theirs = finished_p50(shape.neo4j)
    if ours is not None and theirs is not None:
        annotation = f"{theirs / ours:.1f}x at p50"
        description = (
            f"PostgreSQL p50 {_value_label(ours, 'ms')} against Neo4j p50 "
            f"{_value_label(theirs, 'ms')}, {annotation}. The dotted line is Neo4j's p50, 1x."
        )
    else:
        name, cancelled = _cancelled_side(shape)
        annotation = f"{name}: > {cancelled.ceiling_ms:g} ms (lower bound)"
        description = f"No ratio: {name} cancelled every run at {cancelled.ceiling_ms:g} ms."
    short, _, subtitle = shape.name.partition(":")
    lines: list[str] = [
        _text_element(
            MARGIN, 17, f"{shape.kind}. {short.strip()}", size=HEADING, weight="600", fill=TEXT
        ),
    ]
    if subtitle.strip():
        lines.append(_text_element(MARGIN, 37, subtitle.strip(), size=BODY, fill=MUTED))
    lines.append(
        _text_element(
            WIDTH - MARGIN, 54, annotation, size=BODY, weight="600", fill=TEXT, anchor="end"
        )
    )
    rows_top = 78.0
    rows_bottom = rows_top + 2 * ROW_HEIGHT
    lines.extend(_grid(ticks, rows_top, rows_bottom, low, high))
    if theirs is not None:
        reference = _x(theirs, low, high)
        lines.append(
            f'<line class="reference" x1="{_num(reference)}" y1="{_num(rows_top - 4)}" '
            f'x2="{_num(reference)}" y2="{_num(rows_bottom)}" stroke="{MUTED}" '
            'stroke-width="1" stroke-dasharray="3 3"/>'
        )
        lines.append(
            _text_element(
                _clamped_anchor_x(reference, "1x = Neo4j"),
                rows_top - 8,
                "1x = Neo4j",
                size=BODY,
                fill=MUTED,
                anchor=_edge_anchor(reference),
            )
        )
    for index, (timing, engine) in enumerate(
        ((shape.postgres, "postgres"), (shape.neo4j, "neo4j"))
    ):
        centre = rows_top + index * ROW_HEIGHT + ROW_HEIGHT / 2
        lines.append(
            _text_element(
                GUTTER_RIGHT,
                centre + 4,
                LABELS[engine],
                size=BODY,
                fill=TEXT,
                anchor="end",
            )
        )
        lines.extend(_boxes([(timing, engine)], centre, low, high, "ms", labels="value"))
    lines.extend(
        [
            _axis(ticks, rows_bottom + 13, low, high),
            _text_element(
                (PLOT_LEFT + PLOT_RIGHT) / 2,
                rows_bottom + 30,
                "ms, log scale — lower is better",
                size=BODY,
                fill=MUTED,
                anchor="middle",
            ),
        ]
    )
    return _svg(
        int(rows_bottom + 40),
        f"{shape.kind}. {shape.name}: PostgreSQL vs Neo4j",
        "Horizontal box plots of the end-to-end timed runs on a log scale, lower is better. Box: "
        "middle 50%, thick line: p50, whiskers: 1.5 IQR, dots: outliers. " + description,
        lines,
    )


def _ingest_timing(row: Ingest) -> Measurement:
    """The ingest raw load as a measurement in seconds, so it draws with the same boxes."""
    return Measurement(
        runs=len(row.raw_samples_seconds),
        p50=row.raw_seconds,
        p95=percentile(row.raw_samples_seconds, 0.95),
        samples=row.raw_samples_seconds,
    )


def _boxes(
    boxes: Sequence[tuple[Timing, str]],
    centre: float,
    low: float,
    high: float,
    unit: str,
    *,
    labels: LabelMode,
) -> list[str]:
    """Draw a category's boxes side by side: one box centred, two offset above and below it.

    The right-hand column follows the boxes, one line each, stacked with equal gaps inside the
    row so two engine tags never touch each other or the row above.
    """
    if len(boxes) == 1:
        centres = [centre]
    else:
        # A 30-unit row holds two 10-unit boxes and two baselines 14 units apart.
        step = 2 * BOX_SPREAD / (len(boxes) - 1)
        centres = [centre - BOX_SPREAD + index * step for index in range(len(boxes))]
    offsets = _stacked_baselines(len(boxes))
    return [
        _box_group(timing, engine, middle, low, high, unit, labels, centre + offset)
        for (timing, engine), middle, offset in zip(boxes, centres, offsets, strict=True)
    ]


def _stacked_baselines(count: int) -> tuple[float, ...]:
    """Baseline offsets from a row's centre that stack `count` body lines with equal gaps."""
    gap = (ROW_HEIGHT - count * BODY) / (count + 1)
    first = -ROW_HEIGHT / 2 + gap + 0.8 * BODY
    return tuple(first + (BODY + gap) * index for index in range(count))


def _box_group(
    timing: Timing,
    engine: str,
    centre: float,
    low: float,
    high: float,
    unit: str,
    labels: LabelMode,
    label_y: float,
) -> str:
    if isinstance(timing, Measurement):
        measurement = timing
    elif timing.finished is None:
        return _cancelled_group(timing, engine, centre, low, high, label_y)
    else:
        measurement = timing.finished
    samples = measurement.samples
    p50 = measurement.p50
    box = box_stats(samples)
    colour = COLOURS[engine]
    top = centre - BOX_HEIGHT / 2
    x1 = _x(box.q1, low, high)
    x3 = _x(box.q3, low, high)
    width = max(x3 - x1, MIN_BOX_WIDTH)
    attributes = " ".join(
        [
            f'data-engine="{engine}"',
            f'data-unit="{unit}"',
            f'data-samples="{len(samples)}"',
            f'data-p50="{_num(p50)}"',
            f'data-q1="{_num(box.q1)}"',
            f'data-q3="{_num(box.q3)}"',
            f'data-whisker-low="{_num(box.whisker_low)}"',
            f'data-whisker-high="{_num(box.whisker_high)}"',
            f'data-outliers="{",".join(_num(value) for value in box.outliers)}"',
        ]
    )
    parts = [f'<g class="box" {attributes}>']
    cy = _num(centre)
    parts.append(
        f'<line class="whisker" x1="{_num(_x(box.whisker_low, low, high))}" y1="{cy}" '
        f'x2="{_num(_x(box.whisker_high, low, high))}" y2="{cy}" '
        f'stroke="{TEXT}" stroke-width="1"/>'
    )
    for value in (box.whisker_low, box.whisker_high):
        cap = _num(_x(value, low, high))
        parts.append(
            f'<line class="whisker-cap" x1="{cap}" y1="{_num(centre - 3)}" '
            f'x2="{cap}" y2="{_num(centre + 3)}" stroke="{TEXT}" stroke-width="1"/>'
        )
    parts.append(
        f'<rect class="iqr" x="{_num(x1)}" y="{_num(top)}" width="{_num(width)}" '
        f'height="{BOX_HEIGHT}" fill="{colour}" fill-opacity="0.16" stroke="{colour}" '
        'stroke-width="1.2"/>'
    )
    parts.append(
        f'<line class="p50" x1="{_num(_x(p50, low, high))}" y1="{_num(top)}" '
        f'x2="{_num(_x(p50, low, high))}" y2="{_num(top + BOX_HEIGHT)}" '
        f'stroke="{colour}" stroke-width="2.4"/>'
    )
    for value in box.outliers:
        parts.append(
            f'<circle class="outlier" cx="{_num(_x(value, low, high))}" cy="{cy}" r="2" '
            f'fill="{colour}" fill-opacity="0.85"/>'
        )
    text, fill, weight = _right_text(measurement, engine, unit, labels)
    parts.append(
        _text_element(
            WIDTH - MARGIN, label_y, text, size=BODY, fill=fill, weight=weight, anchor="end"
        )
    )
    parts.append("</g>")
    return "".join(parts)


def _right_text(
    measurement: Measurement, engine: str, unit: str, labels: LabelMode
) -> tuple[str, str, str]:
    """The right column's text and its style: an engine tag, or the box's p50 in axis units."""
    if labels == "engine":
        return TAGS[engine], COLOURS[engine], "600"
    return _value_label(measurement.p50, unit), TEXT, "400"


def _cancelled_group(
    timing: Cancelled,
    engine: str,
    centre: float,
    low: float,
    high: float,
    label_y: float,
) -> str:
    x = min(_x(timing.ceiling_ms, low, high), PLOT_RIGHT)
    attributes = " ".join(
        [
            f'data-engine="{engine}"',
            'data-cancelled="true"',
            f'data-ceiling-ms="{_num(timing.ceiling_ms)}"',
            f'data-runs="{timing.runs}"',
        ]
    )
    parts = [
        f'<g class="cancelled" {attributes}>',
        f'<line class="ceiling" x1="{_num(x)}" y1="{_num(centre - 6)}" x2="{_num(x)}" '
        f'y2="{_num(centre + 6)}" stroke="{COLOURS[engine]}" stroke-width="2" '
        'stroke-dasharray="2 2"/>',
    ]
    # The shape's annotation (or the panel's own title) explains the bound; in the row itself the
    # ceiling sits on the box's line inside the plot, so it never lands on a neighbouring box.
    parts.append(
        _text_element(
            PLOT_RIGHT - 2,
            label_y,
            f"> {timing.ceiling_ms:g} ms",
            size=BODY,
            fill=TEXT,
            anchor="end",
        )
    )
    parts.append("</g>")
    return "".join(parts)


def _grid(ticks: Sequence[float], top: float, bottom: float, low: float, high: float) -> list[str]:
    return [
        f'<line class="grid" x1="{_num(_x(tick, low, high))}" y1="{_num(top)}" '
        f'x2="{_num(_x(tick, low, high))}" y2="{_num(bottom)}" stroke="{GRID}" '
        'stroke-width="1"/>'
        for tick in ticks
    ]


def _axis(ticks: Sequence[float], baseline: float, low: float, high: float) -> str:
    parts = ['<g class="axis">']
    for tick in ticks:
        parts.append(
            _text_element(
                _x(tick, low, high),
                baseline,
                _tick_label(tick),
                size=BODY,
                fill=MUTED,
                anchor="middle",
            )
        )
    parts.append("</g>")
    return "".join(parts)


def _rule(y: float) -> str:
    return (
        f'<line class="rule" x1="{MARGIN}" y1="{_num(y)}" x2="{PLOT_RIGHT}" y2="{_num(y)}" '
        f'stroke="{RULE}" stroke-width="1"/>'
    )


def _svg(height: int, title: str, description: str, body: Sequence[str]) -> str:
    head = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WIDTH} {height}" '
        f'width="100%" role="img" font-family="{FONT}">'
    )
    lines = [head, f"<title>{escape(title)}</title>", f"<desc>{escape(description)}</desc>", *body]
    return "\n".join([*lines, "</svg>"]) + "\n"


def _text_element(
    x: float,
    y: float,
    text: str,
    *,
    size: float,
    fill: str,
    weight: str = "400",
    anchor: str = "start",
) -> str:
    return (
        f'<text x="{_num(x)}" y="{_num(y)}" font-size="{size:g}" fill="{fill}" '
        f'font-weight="{weight}" text-anchor="{anchor}">{escape(text)}</text>'
    )


def _text_width(text: str, size: float = BODY) -> float:
    """A deliberately generous width estimate: labels must stay inside the viewBox."""
    return len(text) * size * 0.62


# --- scales and labels ------------------------------------------------------------------------


def _domain(values: Iterable[float]) -> tuple[float, float, tuple[float, ...]]:
    """A log domain padded out to the decades around the observed min/max, plus decade ticks.

    The domain is never a fixed range: each figure spans exactly the decades its own values
    occupy, with a 0.15-decade margin on each side so no whisker or label sits on the frame.
    """
    positive = [value for value in values if value > 0]
    if not positive:
        raise ValueError("a log axis needs a positive value")
    low_exp = math.floor(math.log10(min(positive)))
    high_exp = math.ceil(math.log10(max(positive)))
    if high_exp - low_exp < 1:
        high_exp = low_exp + 1
    return (
        10.0 ** (low_exp - 0.15),
        10.0 ** (high_exp + 0.15),
        tuple(10.0**exponent for exponent in range(low_exp, high_exp + 1)),
    )


def _x(value: float, low: float, high: float) -> float:
    position = (math.log10(value) - math.log10(low)) / (math.log10(high) - math.log10(low))
    return PLOT_LEFT + position * (PLOT_RIGHT - PLOT_LEFT)


def _axis_values(timing: Timing) -> tuple[float, ...]:
    """Every finished value a box will draw; a ceiling is beyond the axis, not on it.

    A fully cancelled measurement has no sample to place on a log axis: its `>` marker is drawn
    at the right edge, so including the ceiling would squeeze every real box into a few pixels.
    """
    if isinstance(timing, Measurement):
        return (*timing.samples, timing.p50)
    if timing.finished is not None:
        return (*timing.finished.samples, timing.finished.p50)
    return ()


def _value_label(value: float, unit: str) -> str:
    """A box's p50 in its axis unit: the panel plots seconds when it says so, milliseconds else."""
    if unit == "s":
        return f"{value:.3g} s"
    if value >= 1_000:
        return f"{value / 1_000:.3g} s"
    return f"{value:.3g} ms"


def _tick_label(value: float) -> str:
    if value >= 1_000:
        return f"{value / 1_000:g}k"
    return f"{value:g}"


def _num(value: float) -> str:
    """The shortest round-tripping decimal: exact in a data attribute, never locale-aware."""
    return repr(float(value))


def _short_name(name: str) -> str:
    """The part of a shape name before its colon: fits the gutter, the full name stays in title."""
    return name.split(":", 1)[0].strip()


def _left_label(text: str) -> str:
    """A row's name, shortened with an ellipsis rather than spilling out of the label gutter."""
    limit = GUTTER_RIGHT - MARGIN
    if _text_width(text) <= limit:
        return text
    while text and _text_width(f"{text}…") > limit:
        text = text[:-1]
    return f"{text}…"


def _edge_anchor(x: float) -> str:
    if x < PLOT_LEFT + 40:
        return "start"
    if x > PLOT_RIGHT - 40:
        return "end"
    return "middle"


def _clamped_anchor_x(x: float, text: str) -> float:
    anchor = _edge_anchor(x)
    if anchor == "start":
        return x + 3
    if anchor == "end":
        return x - 3
    return x


# --- CLI --------------------------------------------------------------------------------------


def main(argv: Sequence[str] | None = None) -> int:
    """Write the figures, or print the summary the documents quote with `--summary`."""
    parser = argparse.ArgumentParser(
        prog="python -m scripts.bench.charts",
        description=(
            "Turn the benchmark JSON into deterministic SVG box plots, or print the headline "
            "numbers the README and docs/performance.md quote."
        ),
    )
    parser.add_argument(
        "--json",
        type=Path,
        default=ARTIFACT,
        help=f"benchmark artifact to read (default {ARTIFACT.relative_to(REPO)})",
    )
    parser.add_argument(
        "--out",
        type=Path,
        default=DEFAULT_OUT,
        help=f"directory to write the SVGs to (default {DEFAULT_OUT.relative_to(REPO)})",
    )
    parser.add_argument(
        "--summary",
        action="store_true",
        help="print the headline lines instead of writing any file",
    )
    args = parser.parse_args(argv)
    try:
        report = load_report(args.json)
    except ValueError as error:
        print(f"charts: {error}", file=sys.stderr)
        return 2
    if args.summary:
        for line in summary_lines(report):
            print(line)
        return 0
    args.out.mkdir(parents=True, exist_ok=True)
    for name, body in build_svgs(report).items():
        path = args.out / name
        path.write_text(body, encoding="utf-8", newline="\n")
        print(path)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
