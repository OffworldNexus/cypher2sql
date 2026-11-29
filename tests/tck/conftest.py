"""TCK session plumbing: one rolled-back transaction per scenario, one printed report.

Every scenario runs inside a transaction of a single session database. DDL is transactional in
PostgreSQL, so the tables a scenario creates vanish when its transaction rolls back: the next
scenario starts on an empty database without paying for a fresh one. That is what keeps the
planned promotion checks plus the in-scope suite in the seconds range.

The report is printed once by :func:`pytest_terminal_summary`, and only when TCK scenarios ran.
"""

from __future__ import annotations

import uuid
from collections.abc import Iterator
from typing import Protocol

import psycopg
import pytest

from ._scope import Category, load_manifest


class _Cluster(Protocol):
    """The part of the session cluster fixture the TCK database needs."""

    def conninfo(self, dbname: str) -> str: ...


class TckReport:
    """Outcomes of the scenarios that ran, and the manifest's category counts.

    The first summary line keeps its documented shape, and its out-of-scope number counts every
    category except ``in`` and ``planned``: planned scenarios do run and must not pass, so they get
    their own ``planned: N (must not pass)`` line. The numerator of the first line only ever counts
    scenarios that actually ran: a filtered or early-stopped run says so on the lines below instead
    of letting ``N / N`` look like a full pass.
    """

    def __init__(self, categories: dict[Category, int], in_total: int, planned_total: int) -> None:
        self.categories = categories
        self.in_total = in_total
        self.planned_total = planned_total
        self.in_passed = 0
        self.in_executed = 0
        self.planned_executed = 0
        self.recorded = 0

    def record(self, category: Category, passed: bool) -> None:
        self.recorded += 1
        match category:
            case Category.IN:
                self.in_executed += 1
                if passed:
                    self.in_passed += 1
            case Category.PLANNED:
                self.planned_executed += 1

    def summary_lines(self) -> list[str]:
        total = sum(self.categories.values())
        out_of_scope = total - self.in_total - self.planned_total
        lines = [
            f"in-scope passing: {self.in_passed} / {self.in_total}, "
            f"out-of-scope: {out_of_scope} (by category)",
            f"planned: {self.planned_total} (must not pass)",
        ]
        lines.extend(self._not_run("in-scope", self.in_executed, self.in_total))
        lines.extend(self._not_run("planned", self.planned_executed, self.planned_total))
        lines.extend(
            f"{category.value}: {count}"
            for category, count in self.categories.items()
            if category is not Category.PLANNED
        )
        return lines

    @staticmethod
    def _not_run(label: str, executed: int, total: int) -> list[str]:
        if executed >= total:
            return []
        return [f"{label} not run: {total - executed} / {total} (filtered or stopped early)"]


_REPORT = pytest.StashKey[TckReport]()


@pytest.fixture(scope="session")
def tck_database(pg_cluster: _Cluster) -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """The one database every scenario borrows; each scenario rolls its transaction back."""
    name = "tck_" + uuid.uuid4().hex[:12]
    with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
        admin.execute(f'CREATE DATABASE "{name}"')
    try:
        with psycopg.connect(pg_cluster.conninfo(name), autocommit=False) as connection:
            yield connection
    finally:
        with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
            admin.execute(f'DROP DATABASE "{name}" WITH (FORCE)')


@pytest.fixture(scope="session")
def tck_report(request: pytest.FixtureRequest) -> TckReport:
    """The run's TCK report, also reachable from the terminal-summary hook."""
    manifest = load_manifest()
    report = TckReport(
        categories=manifest.categories(),
        in_total=manifest.in_scope,
        planned_total=manifest.categories()[Category.PLANNED],
    )
    request.config.stash[_REPORT] = report
    return report


def pytest_terminal_summary(
    terminalreporter: pytest.TerminalReporter, config: pytest.Config
) -> None:
    """Print the TCK summary lines and the per-category counts, once per run."""
    report = config.stash.get(_REPORT, None)
    if report is None or report.recorded == 0:
        return
    terminalreporter.section("openCypher TCK")
    for line in report.summary_lines():
        terminalreporter.write_line(line)
