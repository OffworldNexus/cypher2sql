"""A purpose-built reader for the Gherkin subset used by the vendored openCypher TCK.

The TCK is data, not a general Gherkin corpus: we only support the constructs it actually
contains (Feature, one optional Background, Scenario, Scenario Outline with Examples, steps,
doc strings and data tables). Unsupported or malformed input raises :class:`GherkinError`
with the source path and line number instead of being silently ignored.

Keys used by ``tests/tck/scope.toml`` are the scenario titles produced here: an outline
example is titled ``"<title> #<row>"`` where ``<row>`` is its 1-based data row number
(excluding the header row, continuing across several ``Examples:`` blocks).
"""

from __future__ import annotations

import re
import textwrap
from dataclasses import dataclass
from pathlib import Path

Row = tuple[str, ...]

_STEP = re.compile(r"(Given|When|Then|And|But|\*)[ \t]+(.*)")
_KNOWN_KEYWORDS = ("Feature:", "Background:", "Scenario:", "Scenario Outline:", "Examples:")


class GherkinError(ValueError):
    """The feature text is not in the supported Gherkin subset."""

    def __init__(self, message: str, *, source: str, line: int) -> None:
        super().__init__(f"{source}:{line}: {message}")
        self.source = source
        self.line = line


@dataclass(frozen=True, slots=True)
class Step:
    """One Given/When/Then/And/But step with its optional doc string or data table."""

    keyword: str
    text: str
    line: int
    doc_string: str | None = None
    table: tuple[Row, ...] = ()


@dataclass(frozen=True, slots=True)
class Scenario:
    """A scenario instance; outline examples are expanded into one instance each.

    ``steps`` already begins with the feature's background steps (substituted for outline
    rows), so a runner must not prepend :attr:`Feature.background` again.
    """

    title: str
    tags: tuple[str, ...]
    steps: tuple[Step, ...]
    line: int
    outline: bool = False
    row: int | None = None


@dataclass(frozen=True, slots=True)
class Feature:
    """One ``.feature`` file: its name, tags, background and expanded scenarios.

    ``background`` is kept for readers and diagnostics only: every scenario's ``steps``
    already contains them, so runner code must not add them a second time.
    """

    name: str
    tags: tuple[str, ...]
    background: tuple[Step, ...]
    scenarios: tuple[Scenario, ...]


@dataclass(frozen=True, slots=True)
class _ExampleTable:
    header: Row
    rows: tuple[Row, ...]
    line: int


@dataclass(frozen=True, slots=True)
class _ScenarioBlock:
    title: str
    tags: tuple[str, ...]
    steps: tuple[Step, ...]
    line: int
    outline: bool
    examples: tuple[_ExampleTable, ...]


def read_feature(path: Path) -> Feature:
    """Read and parse one ``.feature`` file."""
    return parse_feature(path.read_text(encoding="utf-8-sig"), source=str(path))


def parse_feature(text: str, *, source: str = "<feature>") -> Feature:
    """Parse Gherkin text into a :class:`Feature` with outline examples expanded."""
    lines = text.splitlines()
    feature_name: str | None = None
    feature_tags: tuple[str, ...] = ()
    background: tuple[Step, ...] = ()
    blocks: list[_ScenarioBlock] = []
    pending_tags: list[str] = []

    index = 0
    while index < len(lines):
        raw = lines[index]
        stripped = raw.strip()
        line_no = index + 1
        index += 1

        if not stripped or stripped.startswith("#"):
            continue

        if stripped.startswith("@"):
            pending_tags.extend(tag for tag in stripped.split() if tag.startswith("@"))
            continue

        keyword = _keyword(stripped)
        if keyword is None:
            raise GherkinError(
                f"unsupported Gherkin line {stripped!r}", source=source, line=line_no
            )

        if keyword == "Feature:":
            if feature_name is not None:
                raise GherkinError("second Feature: line", source=source, line=line_no)
            feature_name = stripped[len("Feature:") :].strip()
            feature_tags = tuple(pending_tags)
            pending_tags = []
            continue

        if keyword == "Background:":
            if blocks:
                raise GherkinError(
                    "Background: must come before any Scenario:", source=source, line=line_no
                )
            if background:
                raise GherkinError("second Background:", source=source, line=line_no)
            background, index = _read_steps(lines, index, source=source)
            if not background:
                raise GherkinError("empty Background:", source=source, line=line_no)
            continue

        if keyword in {"Scenario:", "Scenario Outline:"}:
            if feature_name is None:
                raise GherkinError("Scenario: before Feature:", source=source, line=line_no)
            title = stripped[len(keyword) :].strip()
            if not title:
                raise GherkinError("scenario without a title", source=source, line=line_no)
            steps, index = _read_steps(lines, index, source=source)
            examples: list[_ExampleTable] = []
            while True:
                ahead = _next_content_line(lines, index)
                if ahead is None:
                    break
                ahead_index, ahead_stripped = ahead
                if _keyword(ahead_stripped) != "Examples:":
                    break
                table, index = _read_examples(lines, ahead_index + 1, source=source)
                examples.append(table)
            blocks.append(
                _ScenarioBlock(
                    title=title,
                    tags=tuple(pending_tags),
                    steps=steps,
                    line=line_no,
                    outline=keyword == "Scenario Outline:",
                    examples=tuple(examples),
                )
            )
            pending_tags = []
            continue

        raise GherkinError(f"unexpected {keyword}", source=source, line=line_no)

    if feature_name is None:
        raise GherkinError("no Feature: line", source=source, line=1)
    if pending_tags:
        raise GherkinError("tags without a following scenario", source=source, line=len(lines))

    scenarios: list[Scenario] = []
    for block in blocks:
        if block.outline:
            scenarios.extend(_expand(block, background, source=source))
        else:
            if block.examples:
                raise GherkinError("Examples: on a plain Scenario", source=source, line=block.line)
            scenarios.append(
                Scenario(
                    title=block.title,
                    tags=block.tags,
                    steps=background + block.steps,
                    line=block.line,
                )
            )
    return Feature(
        name=feature_name,
        tags=feature_tags,
        background=background,
        scenarios=tuple(scenarios),
    )


def _keyword(stripped: str) -> str | None:
    for candidate in _KNOWN_KEYWORDS:
        if stripped.startswith(candidate):
            return candidate
    return None


def _next_content_line(lines: list[str], index: int) -> tuple[int, str] | None:
    while index < len(lines):
        stripped = lines[index].strip()
        if stripped and not stripped.startswith("#"):
            return index, stripped
        index += 1
    return None


def _read_steps(lines: list[str], index: int, *, source: str) -> tuple[tuple[Step, ...], int]:
    steps: list[Step] = []
    while index < len(lines):
        raw = lines[index]
        stripped = raw.strip()
        line_no = index + 1
        if not stripped or stripped.startswith("#"):
            index += 1
            continue
        keyword = _keyword(stripped)
        if stripped.startswith("@"):
            break
        if keyword in {"Scenario:", "Scenario Outline:", "Examples:", "Feature:", "Background:"}:
            break
        match = _STEP.fullmatch(stripped)
        if match is None:
            raise GherkinError(
                f"unsupported Gherkin line {stripped!r}", source=source, line=line_no
            )
        step = Step(keyword=match.group(1), text=match.group(2), line=line_no)
        index += 1
        step, index = _read_step_argument(step, lines, index, source=source)
        steps.append(step)
    return tuple(steps), index


def _read_step_argument(
    step: Step, lines: list[str], index: int, *, source: str
) -> tuple[Step, int]:
    ahead = _next_content_line(lines, index)
    if ahead is None:
        return step, index
    ahead_index, ahead_stripped = ahead
    if ahead_stripped.startswith('"""'):
        content, index = _read_doc_string(lines, ahead_index, source=source)
        return (
            Step(keyword=step.keyword, text=step.text, line=step.line, doc_string=content),
            index,
        )
    if ahead_stripped.startswith("|"):
        rows, index = _read_table(lines, ahead_index, source=source)
        return (
            Step(keyword=step.keyword, text=step.text, line=step.line, table=rows),
            index,
        )
    return step, index


def _read_doc_string(lines: list[str], index: int, *, source: str) -> tuple[str, int]:
    # The caller already established that this line opens a doc string.
    body: list[str] = []
    index += 1
    while index < len(lines):
        stripped = lines[index].strip()
        if stripped == '"""':
            return textwrap.dedent("\n".join(body)), index + 1
        body.append(lines[index])
        index += 1
    raise GherkinError("unterminated doc string", source=source, line=len(lines))


def _read_table(lines: list[str], index: int, *, source: str) -> tuple[tuple[Row, ...], int]:
    rows: list[Row] = []
    width: int | None = None
    while index < len(lines):
        stripped = lines[index].strip()
        if not stripped or stripped.startswith("#"):
            index += 1
            continue
        if not stripped.startswith("|"):
            break
        row = _split_row(stripped, source=source, line=index + 1)
        if width is None:
            width = len(row)
        elif len(row) != width:
            raise GherkinError(
                f"table row has {len(row)} cells, header has {width}",
                source=source,
                line=index + 1,
            )
        rows.append(row)
        index += 1
    # Callers only enter with a "|" line, so ``rows`` always has at least the header row.
    return tuple(rows), index


def _split_row(stripped: str, *, source: str, line: int) -> Row:
    if not stripped.endswith("|"):
        raise GherkinError("table row must end with '|'", source=source, line=line)
    if stripped == "|":
        return ()
    cells: list[str] = []
    current: list[str] = []
    body = stripped[1:]  # drop the leading "|"; every remaining cell ends with one too
    index = 0
    while index < len(body):
        char = body[index]
        if char == "\\" and body[index + 1 : index + 2] in {"|", "\\"}:
            # Gherkin only escapes the cell separator and itself; '\'' stays for Cypher.
            current.append(body[index + 1])
            index += 2
            continue
        if char == "|":
            cells.append("".join(current).strip())
            current = []
        else:
            current.append(char)
        index += 1
    if not cells or "".join(current).strip():
        raise GherkinError("table row must end with '|'", source=source, line=line)
    return tuple(cells)


def _read_examples(lines: list[str], index: int, *, source: str) -> tuple[_ExampleTable, int]:
    ahead = _next_content_line(lines, index)
    if ahead is None or not ahead[1].startswith("|"):
        raise GherkinError("Examples: without a table", source=source, line=index + 1)
    rows, index = _read_table(lines, ahead[0], source=source)
    header, *data = rows
    if not data:
        raise GherkinError("Examples: table has no data rows", source=source, line=ahead[0] + 1)
    return _ExampleTable(header=header, rows=tuple(data), line=ahead[0] + 1), index


def _expand(block: _ScenarioBlock, background: tuple[Step, ...], *, source: str) -> list[Scenario]:
    if not block.examples:
        raise GherkinError("Scenario Outline: without Examples:", source=source, line=block.line)
    expanded: list[Scenario] = []
    row_number = 0
    for example in block.examples:
        for row in example.rows:
            row_number += 1
            # _read_table already proved every example row is as wide as its header.
            values = dict(zip(example.header, row, strict=True))
            title = _substitute(block.title, values)
            steps = tuple(_substitute_step(step, values) for step in block.steps)
            context = tuple(_substitute_step(step, values) for step in background)
            expanded.append(
                Scenario(
                    title=f"{title} #{row_number}",
                    tags=block.tags,
                    steps=context + steps,
                    line=block.line,
                    outline=True,
                    row=row_number,
                )
            )
    return expanded


def _substitute(text: str, values: dict[str, str]) -> str:
    if not values:
        return text
    pattern = re.compile(
        "<(" + "|".join(re.escape(name) for name in sorted(values, key=len, reverse=True)) + ")>"
    )
    return pattern.sub(lambda match: values[match.group(1)], text)


def _substitute_step(step: Step, values: dict[str, str]) -> Step:
    return Step(
        keyword=step.keyword,
        text=_substitute(step.text, values),
        line=step.line,
        doc_string=None if step.doc_string is None else _substitute(step.doc_string, values),
        table=tuple(tuple(_substitute(cell, values) for cell in row) for row in step.table),
    )
