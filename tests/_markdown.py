"""The one fenced-block reader shared by the docs harness and the packaging test.

It reads only the fence skeleton (opening line, closing line, info string, body); the docs
harness adds `requires: py3.14` and pending markers on top, and the packaging test uses the same
reader to pick the tutorial's numbered sections. Keeping it here, with no pytest import, lets
`tests/test_packaging.py` run directly in the clean wheel venv.
"""

from __future__ import annotations

import re
from collections.abc import Sequence
from dataclasses import dataclass
from pathlib import Path

FENCE = re.compile(r"^[ \t]*```(?P<info>.*)$")


class HarnessError(Exception):
    """The markdown broke the harness contract (as opposed to a block that fails)."""


@dataclass(frozen=True, slots=True)
class Fence:
    """One fenced block: where it starts and ends, its info string and its body."""

    start: int
    end: int
    info: str
    body: str


def fences(lines: Sequence[str], path: Path) -> list[Fence]:
    """Every fenced block of one document, in order; an unclosed fence is a harness error."""
    blocks: list[Fence] = []
    index = 0
    while index < len(lines):
        opening = FENCE.match(lines[index])
        if opening is None:
            index += 1
            continue
        closing = index + 1
        while closing < len(lines) and lines[closing].strip() != "```":
            closing += 1
        if closing == len(lines):
            raise HarnessError(f"{path}:{index + 1}: unclosed ``` fence")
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
