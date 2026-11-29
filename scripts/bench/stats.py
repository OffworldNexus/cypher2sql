"""Percentiles over every timed run — never a minimum, never a cherry-picked sample.

`summarize` reports p50 and p95 of the whole sample with linear interpolation between ranks
(the default of `numpy.percentile`), and the number of runs it saw, so a table can never be read
as more than it is.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Final

WARMUP_RUNS: Final = 3
TIMED_RUNS: Final = 25


def percentile(values: Sequence[float], fraction: float) -> float:
    """The `fraction` quantile of `values` (0 … 1), linearly interpolated between ranks."""
    if not values:
        raise ValueError("percentile of an empty sample")
    if not 0.0 <= fraction <= 1.0:
        raise ValueError(f"fraction must be in [0, 1], not {fraction}")
    ordered = sorted(values)
    position = (len(ordered) - 1) * fraction
    low = math.floor(position)
    high = math.ceil(position)
    if low == high:
        return ordered[low]
    return ordered[low] + (ordered[high] - ordered[low]) * (position - low)


@dataclass(frozen=True, slots=True)
class Summary:
    """One timing sample: its size, its median and its 95th percentile, in milliseconds."""

    runs: int
    p50_ms: float
    p95_ms: float


@dataclass(frozen=True, slots=True)
class Budget:
    """A measurement that ran into a wall-clock ceiling instead of finishing.

    Every run is still attempted and counted; `cancelled` says how many hit the ceiling. When
    `cancelled == runs` there is no sample to take a percentile of, and the only honest figure is
    the ceiling itself (`> ceiling_ms`). A shape reaches this state when the emitted SQL's cost at
    the measured size is far above the budget, not when the harness forgot to wait.
    """

    runs: int
    cancelled: int
    ceiling_ms: float
    finished: Summary | None = None

    @property
    def all_cancelled(self) -> bool:
        """True when not one run finished, so the ceiling is a lower bound, not a sample."""
        return self.finished is None


def median(values: Sequence[float]) -> float:
    """The middle of a sample: its 50th percentile, interpolated for an even count."""
    return percentile(values, 0.50)


def summarize(values: Sequence[float]) -> Summary:
    """p50/p95 of a sample of wall-clock seconds, in milliseconds, over every run."""
    if not values:
        raise ValueError("summarize of an empty sample")
    return Summary(
        runs=len(values),
        p50_ms=percentile(values, 0.50) * 1_000,
        p95_ms=percentile(values, 0.95) * 1_000,
    )
