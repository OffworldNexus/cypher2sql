"""The one fenced-block reader shared by the docs harness and the site tests.

It reads the fence skeleton (opening line, closing line, info string, body) and the document's
heading skeleton; the docs harness adds the `title="output"` pairing and `{requires="py3.14"}`
handling on top, and the packaging test uses the same reader to pick the tutorial's numbered
sections. Keeping it here, with no pytest import, lets `tests/test_packaging.py` run directly in
the clean wheel venv.

The info string is one language followed by attributes. A `title` the site build knows is written
bare, as in a fence whose language is `text` with `title="output"`; our own `requires` rides in a
braced group, because Zensical 0.1.4 drops any block carrying a bare attribute it does not know:

    ```python {requires="py3.14"}

A bare second word — a fence whose language is `text` with the extra word `output` — is a harness
error, never silently tolerated: Zensical does not see such a line as a fence, leaks the block and
the lines after it as raw text, and still exits 0 (#48). The same happens to a bare `requires=`,
and the retired `requires: py3.14` colon form, so both are harness errors naming the braced form.
Only backtick fences exist: a `~~~` fence is invisible to this reader and to the site build, so it
is rejected by file:line rather than silently skipped.
"""

from __future__ import annotations

import re
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

FENCE = re.compile(r"^[ \t]*(?P<marker>`{3,}|~{3,})(?P<info>.*)$")
HEADING = re.compile(r"^(?P<level>#{1,6})[ \t]+(?P<text>.+?)[ \t]*$")
LANGUAGE = re.compile(r"[A-Za-z0-9_+-]*")
ATTRIBUTE = re.compile(
    r'[ \t]+(?P<key>[A-Za-z_][A-Za-z0-9_-]*)[ \t]*=[ \t]*(?P<value>"[^"]*"|[^" \t,{}]+)'
)
BRACED = re.compile(r"[ \t]*\{(?P<attributes>[^{}]*)\}")
INNER_ATTRIBUTE = re.compile(
    r'[ \t,]*(?P<key>[A-Za-z_][A-Za-z0-9_-]*)[ \t]*=[ \t]*(?P<value>"[^"]*"|[^", \t]+)'
)
COLON_ATTRIBUTE = re.compile(r"[ \t]+(?P<key>[A-Za-z_][A-Za-z0-9_-]*)[ \t]*:")
KNOWN_ATTRIBUTES = ("requires", "title")
# Zensical renders a bare `title="output"` (as the code block's filename) but treats any other bare
# attribute as not-a-fence, leaking the block and following lines as raw text while exiting 0. Our
# own `requires` therefore rides in a braced attribute group: `python {requires="py3.14"}`.
BARE_ATTRIBUTES = ("title",)


class HarnessError(Exception):
    """The markdown broke the harness contract (as opposed to a block that fails)."""


@dataclass(frozen=True, slots=True)
class Info:
    """One parsed fence info string: its language and its `key="value"` attributes."""

    language: str
    attributes: tuple[tuple[str, str], ...] = ()

    def value(self, key: str) -> str | None:
        for name, value in self.attributes:
            if name == key:
                return value
        return None


@dataclass(frozen=True, slots=True)
class Fence:
    """One fenced block: where it starts and ends, its info string and its body."""

    start: int
    end: int
    info: str
    body: str


@dataclass(frozen=True, slots=True)
class Heading:
    """One ATX heading outside every fence: its 0-based line, its level and its text."""

    line: int
    level: int
    text: str


def _attribute(match: re.Match[str], where: str, text: str) -> tuple[str, str]:
    """Validate one `key="value"` match: a known key, a non-empty value, a supported title."""
    key = match.group("key")
    value = match.group("value")
    if len(value) >= 2 and value.startswith('"') and value.endswith('"'):
        value = value[1:-1]
    if key not in KNOWN_ATTRIBUTES:
        raise HarnessError(
            f"{where}: unknown fence attribute `{key}` in `{text}`; "
            f"known attributes: {', '.join(KNOWN_ATTRIBUTES)}"
        )
    if not value:
        raise HarnessError(f"{where}: fence attribute `{key}` has no value in `{text}`")
    if key == "title" and value != "output":
        raise HarnessError(
            f'{where}: unsupported fence title `{value}` in `{text}`; only title="output"'
        )
    return key, value


def _braced_attributes(body: str, where: str, text: str) -> list[tuple[str, str]]:
    """Every `key="value"` of one `{...}` group, with the group's whole body consumed."""
    attributes: list[tuple[str, str]] = []
    rest = body
    while rest.strip():
        match = INNER_ATTRIBUTE.match(rest)
        if match is None:
            raise HarnessError(
                f"{where}: cannot parse `{{{body.strip()}}}` in fence info string `{text}`"
            )
        attributes.append(_attribute(match, where, text))
        rest = rest[match.end() :]
    if not attributes:
        raise HarnessError(f"{where}: empty `{{}}` in fence info string `{text}`")
    return attributes


def parse_info(info: str, where: str) -> Info:
    """Parse one fence info string; `where` (a file:line) prefixes every error."""
    text = info.strip()
    language_match = LANGUAGE.match(text)
    assert language_match is not None  # the language pattern matches the empty string
    language = language_match.group()
    attributes: list[tuple[str, str]] = []
    rest = text[language_match.end() :]
    while rest:
        braced = BRACED.match(rest)
        if braced is not None:
            attributes.extend(_braced_attributes(braced.group("attributes"), where, text))
            rest = rest[braced.end() :]
            continue
        attribute = ATTRIBUTE.match(rest)
        if attribute is not None:
            key, value = _attribute(attribute, where, text)
            if key not in BARE_ATTRIBUTES:
                raise HarnessError(
                    f'{where}: `{key}="..."` must be braced as `{{{key}="{value}"}}` in `{text}`; '
                    "the site build drops a bare attribute it does not know"
                )
            attributes.append((key, value))
            rest = rest[attribute.end() :]
            continue
        colon = COLON_ATTRIBUTE.match(rest)
        if colon is not None:
            key = colon.group("key")
            raise HarnessError(
                f"{where}: the legacy `{key}:` colon form is gone in `{text}`; "
                f'write `{{{key}="..."}}` (e.g. ```python {{requires="py3.14"}})'
            )
        word = rest.split(maxsplit=1)[0]
        raise HarnessError(
            f"{where}: `{word}` is a bare word in the fence info string `{text}`; "
            'write a language plus key="value" attributes (e.g. ```text title="output")'
        )
    return Info(language=language, attributes=tuple(attributes))


def fences(lines: Sequence[str], path: Path) -> list[Fence]:
    """Every backtick-fenced block of one document, in order; tilde fences are rejected."""
    blocks: list[Fence] = []
    index = 0
    while index < len(lines):
        opening = FENCE.match(lines[index])
        if opening is None:
            index += 1
            continue
        marker = opening.group("marker")
        if marker.startswith("~"):
            raise HarnessError(
                f"{path}:{index + 1}: tilde fences (~~~) are not supported; use ``` backticks"
            )
        closing = index + 1
        while closing < len(lines) and not _closes(lines[closing], marker):
            closing += 1
        if closing == len(lines):
            raise HarnessError(f"{path}:{index + 1}: unclosed {marker} fence")
        blocks.append(
            Fence(
                start=index,
                end=closing,
                info=opening.group("info").strip(),
                body="\n".join(lines[index + 1 : closing]),
            )
        )
        index = closing + 1
    return blocks


def _closes(line: str, marker: str) -> bool:
    """Whether `line` closes a fence opened with `marker` (same character, long enough)."""
    stripped = line.strip()
    return (
        len(stripped) >= len(marker)
        and stripped[0] == marker[0]
        and stripped == marker[0] * len(stripped)
    )


def fenced_lines(blocks: Sequence[Fence]) -> set[int]:
    """The line indices a fenced block occupies, opening and closing lines included."""
    return {index for fence in blocks for index in range(fence.start, fence.end + 1)}


def headings(lines: Sequence[str], path: Path) -> list[Heading]:
    """Every ATX heading outside a fenced block, in order."""
    inside = fenced_lines(fences(lines, path))
    found: list[Heading] = []
    for index, line in enumerate(lines):
        if index in inside:
            continue
        match = HEADING.match(line)
        if match is not None:
            found.append(
                Heading(line=index, level=len(match.group("level")), text=match.group("text"))
            )
    return found
