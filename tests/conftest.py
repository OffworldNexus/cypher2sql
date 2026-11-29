"""Test composition root: boots one throwaway PostgreSQL cluster per test session.

The cluster lives on disk under `.cache/pg/` (never RAM `/tmp`), listens only on a private
Unix socket (no TCP), and is torn down at session end. Every test gets its own fresh database
via the `db` fixture, so tests never see each other's tables.
"""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import uuid
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from typing import Any

import psycopg
import pytest

REPO = Path(__file__).resolve().parent.parent


def _pg_bindir() -> Path:
    explicit = os.environ.get("PG_BINDIR")
    if explicit:
        return Path(explicit)
    for major in ("19", "18", "17", "16"):
        candidate = Path(f"/usr/lib/postgresql/{major}/bin")
        if (candidate / "initdb").exists():
            return candidate
    found = shutil.which("initdb")
    if found:
        return Path(found).parent
    raise RuntimeError(
        "PostgreSQL server binaries not found.\n"
        "next: install postgresql (e.g. `apt install postgresql`) or set PG_BINDIR=/path/to/bin"
    )


class PostgresCluster:
    """A private, socket-only PostgreSQL cluster owned by the test session."""

    def __init__(self, bindir: Path, root: Path) -> None:
        self.bindir = bindir
        self.root = root
        self.data = root / "data"
        self.socket_dir = root / "sock"

    def start(self) -> None:
        shutil.rmtree(self.root, ignore_errors=True)
        self.socket_dir.mkdir(parents=True)
        subprocess.run(
            [self.bindir / "initdb", "-D", self.data, "-A", "trust", "-U", "postgres", "--no-sync"],
            check=True,
            capture_output=True,
        )
        options = f"-k {self.socket_dir} -c listen_addresses='' -c fsync=off"
        log = self.root / "log"
        subprocess.run(
            [self.bindir / "pg_ctl", "-D", self.data, "-l", log, "-o", options, "-w", "start"],
            check=True,
            capture_output=True,
        )

    def stop(self) -> None:
        subprocess.run(
            [self.bindir / "pg_ctl", "-D", self.data, "-m", "immediate", "stop"],
            check=False,
            capture_output=True,
        )
        shutil.rmtree(self.root, ignore_errors=True)

    def conninfo(self, dbname: str) -> str:
        return f"host={self.socket_dir} user=postgres dbname={dbname}"


@pytest.fixture(scope="session")
def pg_cluster() -> Iterator[PostgresCluster]:
    cluster = PostgresCluster(_pg_bindir(), REPO / ".cache" / "pg" / uuid.uuid4().hex[:8])
    cluster.start()
    try:
        yield cluster
    finally:
        cluster.stop()


@contextmanager
def fresh_database(
    pg_cluster: PostgresCluster, *, prefix: str = "t_"
) -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """A connection to a brand-new, empty database (autocommit), dropped on exit.

    Databases whose setup is expensive share one through this helper's caller (module scope);
    the per-test `db` fixture is its one-database-per-test use.
    """
    name = prefix + uuid.uuid4().hex[:12]
    with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
        admin.execute(f'CREATE DATABASE "{name}"')
    try:
        with psycopg.connect(pg_cluster.conninfo(name), autocommit=True) as conn:
            yield conn
    finally:
        with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
            admin.execute(f'DROP DATABASE "{name}" WITH (FORCE)')


@pytest.fixture
def db(pg_cluster: PostgresCluster) -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """A connection to a brand-new, empty database (autocommit)."""
    with fresh_database(pg_cluster) as conn:
        yield conn


@dataclass(frozen=True, slots=True)
class DocumentDatabase:
    """One database, its connection and its Python namespace, shared by one document's blocks."""

    name: str
    socket_dir: Path
    conn: psycopg.Connection[tuple[object, ...]]
    namespace: dict[str, object]


@pytest.fixture(scope="session")
def document_database(
    pg_cluster: PostgresCluster,
) -> Iterator[Callable[[Path], DocumentDatabase]]:
    """A brand-new database per document, created on first use and dropped WITH (FORCE) at the end.

    Every block of a document runs against the same database, with a shared namespace, so the
    docs can build on each other exactly as a reader would run them top to bottom.
    """
    created: dict[Path, DocumentDatabase] = {}

    def database_for(document: Path) -> DocumentDatabase:
        if document not in created:
            stem = re.sub(r"[^a-z0-9]+", "_", document.stem.lower())
            name = f"doc_{stem}_{uuid.uuid4().hex[:8]}"
            with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
                admin.execute(f'CREATE DATABASE "{name}"')
            created[document] = DocumentDatabase(
                name=name,
                socket_dir=pg_cluster.socket_dir,
                conn=psycopg.connect(pg_cluster.conninfo(name), autocommit=True),
                namespace={"__name__": f"doc:{document.as_posix()}"},
            )
        return created[document]

    try:
        yield database_for
    finally:
        for database in created.values():
            database.conn.close()
        with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
            for database in created.values():
                admin.execute(f'DROP DATABASE "{database.name}" WITH (FORCE)')


def pytest_terminal_summary(terminalreporter: Any, config: pytest.Config) -> None:
    """Print the executable-docs report (`tests/test_docs.py`) after the test summary."""
    notes: list[str] = getattr(config, "_c2s_doc_notes", [])
    if notes:
        terminalreporter.section("executable docs")
        for line in notes:
            terminalreporter.write_line(line)
