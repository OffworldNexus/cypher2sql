"""The helpers every suite shares: a pinned SQL snapshot and an `EXPLAIN` plan walk.

A suite that pins the emitted SQL keeps one file per representative query under
`tests/snapshots/`; this module is the only place that knows where they live, so a snapshot
comparison reads the same way in every module. `plan_nodes` is the one walker over an
`EXPLAIN (FORMAT JSON)` plan, so the benchmark report, the plan assertions and the walk matrix
all read a server plan the same way.
"""

from __future__ import annotations

from collections.abc import Iterator, Mapping
from pathlib import Path
from typing import Any, Final

SNAPSHOTS: Final = Path(__file__).resolve().parent / "snapshots"


def snapshot(name: str) -> str:
    """The named snapshot's text, without its trailing newline."""
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


def plan_nodes(plan: Mapping[str, Any]) -> Iterator[Mapping[str, Any]]:
    """Every node of an `EXPLAIN` JSON plan, parents before children."""
    yield plan
    for child in plan.get("Plans", ()):
        yield from plan_nodes(child)
