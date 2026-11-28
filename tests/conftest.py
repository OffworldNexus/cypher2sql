"""Test composition root: boots one throwaway PostgreSQL cluster per test session.

The cluster lives on disk under `.cache/pg/` (never RAM `/tmp`), listens only on a private
Unix socket (no TCP), and is torn down at session end. Every test gets its own fresh database
via the `db` fixture, so tests never see each other's tables.
"""

from __future__ import annotations

import os
import shutil
import subprocess
import uuid
from collections.abc import Iterator
from pathlib import Path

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


@pytest.fixture
def db(pg_cluster: PostgresCluster) -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """A connection to a brand-new, empty database (autocommit)."""
    name = "t_" + uuid.uuid4().hex[:12]
    with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
        admin.execute(f'CREATE DATABASE "{name}"')
    try:
        with psycopg.connect(pg_cluster.conninfo(name), autocommit=True) as conn:
            yield conn
    finally:
        with psycopg.connect(pg_cluster.conninfo("postgres"), autocommit=True) as admin:
            admin.execute(f'DROP DATABASE "{name}" WITH (FORCE)')
