"""Neo4j side of the benchmark: a pinned Docker image, the HTTP transactional endpoint, the loader.

No driver is added to the project: the harness speaks Neo4j's HTTP transactional endpoint
(`POST /db/neo4j/tx/commit`) with stdlib `urllib`, exactly as a reader with `curl` would. Loads
are batched `UNWIND` statements with a parameter map of about a thousand rows; a request that
times out is retried once. Node batches are guarded by the uniqueness constraints below, so a
retry that finds its first attempt already committed fails loudly instead of duplicating nodes.

The image is pinned by its multi-arch index digest; the report prints the resolved repo digest so
the table always names the exact server build it measured.
"""

from __future__ import annotations

import base64
import json
import shutil
import subprocess
import time
import urllib.error
import urllib.request
import uuid
from collections.abc import Iterator, Mapping, Sequence
from contextlib import contextmanager
from dataclasses import dataclass
from typing import Any, Final, cast

from scripts.bench import dataset
from scripts.bench.shapes import Shape
from scripts.bench.stats import WARMUP_RUNS

#: `neo4j:5-community`, pinned by index digest (linux/amd64 manifest
#: `sha256:90b3a90c99b2550f3dd778d517c9d9fe5644ef49a457d7670556a7f10df4ac4b`).
IMAGE: Final = (
    "neo4j:5-community@sha256:c5fd91e41d44858ea678813fd53f8e60602e771a7656c502385247ffbcb0aec0"
)
USER: Final = "neo4j"
PASSWORD: Final = "cypher2sql-bench"  # noqa: S105  # loopback-only bench credential
HTTP_PORT: Final = 7474

#: Rows per `UNWIND` request, as the issue asks.
LOAD_BATCH: Final = 1_000

#: How long a container may take to answer `RETURN 1` before the run fails with its logs.
STARTUP_SECONDS: Final = 240

#: A measured query gets the same 15-second ceiling as PostgreSQL's budgeted shape, so both
#: engines are treated alike; a query that hits it fails loudly instead of silently skewing a
#: percentile.
QUERY_TIMEOUT: Final = 15.0

#: A load batch may take longer than a query: 1,000 node/relationship merges per request.
LOAD_TIMEOUT: Final = 120.0

#: The data-definition statements, applied to the empty container in this order. They are the
#: same index inventory as the PostgreSQL side: a uniqueness constraint per node key, and an
#: index on every filter property a shape reads.
SCHEMA_STATEMENTS: Final[tuple[str, ...]] = (
    "CREATE CONSTRAINT customer_id_unique IF NOT EXISTS FOR (c:Customer) REQUIRE c.id IS UNIQUE",
    "CREATE CONSTRAINT product_sku_unique IF NOT EXISTS FOR (p:Product) REQUIRE p.sku IS UNIQUE",
    "CREATE CONSTRAINT order_id_unique IF NOT EXISTS FOR (o:Order) REQUIRE o.id IS UNIQUE",
    "CREATE CONSTRAINT review_key_unique IF NOT EXISTS "
    "FOR (r:Review) REQUIRE (r.customer_id, r.product_sku) IS UNIQUE",
    "CREATE INDEX customer_country IF NOT EXISTS FOR (c:Customer) ON (c.country)",
    "CREATE INDEX product_category_price IF NOT EXISTS FOR (p:Product) ON (p.category, p.price)",
)

#: One batch statement per dataset table, in load order. Every statement is idempotent — nodes
#: and relationships are `MERGE`d on their key or endpoints — so the single retry in `Client.run`
#: can never turn one timed-out-but-committed batch into a duplicate thousand rows.
_LOAD_STATEMENTS: Final[Mapping[str, str]] = {
    "customer": (
        "UNWIND $rows AS row MERGE (:Customer {id: row.id, name: row.name, country: row.country})"
    ),
    "product": (
        "UNWIND $rows AS row "
        "MERGE (:Product {sku: row.sku, category: row.category, price: row.price_cents})"
    ),
    "order": (
        "UNWIND $rows AS row "
        "MATCH (c:Customer {id: row.customer_id}) "
        "MERGE (o:Order {id: row.id}) "
        "MERGE (c)-[:PLACED]->(o)"
    ),
    "order_line": (
        "UNWIND $rows AS row "
        "MATCH (o:Order {id: row.order_id}) "
        "MATCH (p:Product {sku: row.product_sku}) "
        "MERGE (o)-[r:CONTAINS]->(p) "
        "SET r.quantity = row.quantity"
    ),
    "review": (
        "UNWIND $rows AS row "
        "MATCH (c:Customer {id: row.customer_id}) "
        "MERGE (c)-[w:WROTE]->"
        "(:Review {customer_id: row.customer_id, product_sku: row.product_sku}) "
        "SET w.stars = row.stars"
    ),
}


class Neo4jError(RuntimeError):
    """The server answered, but reported an error for the statement."""


@dataclass(frozen=True, slots=True)
class Server:
    """A running container: its client, the resolved image digest and the container id."""

    client: Client
    image: str
    digest: str


class Client:
    """The HTTP transactional endpoint, with a single retry on a timeout or transport error."""

    def __init__(self, url: str) -> None:
        self._endpoint = url.rstrip("/") + "/db/neo4j/tx/commit"
        token = base64.b64encode(f"{USER}:{PASSWORD}".encode()).decode("ascii")
        self._authorization = f"Basic {token}"

    def run(
        self,
        statement: str,
        parameters: Mapping[str, object] | None = None,
        *,
        timeout: float = QUERY_TIMEOUT,
        retries: int = 1,
    ) -> list[list[object]]:
        """Run one statement, returning its rows; retries once on a transport failure."""
        body = json.dumps(
            {"statements": [{"statement": statement, "parameters": dict(parameters or {})}]}
        ).encode("utf-8")
        payload = self._post(body, timeout=timeout, retries=retries)
        errors = payload.get("errors") or []
        if errors:
            messages = "; ".join(str(error.get("message", error)) for error in errors)
            raise Neo4jError(f"{statement.splitlines()[0]}: {messages}")
        return [row["row"] for result in payload["results"] for row in result["data"]]

    def _post(self, body: bytes, *, timeout: float, retries: int) -> dict[str, Any]:
        for attempt in range(retries + 1):
            request = urllib.request.Request(  # noqa: S310  # a fixed http://127.0.0.1 URL
                self._endpoint,
                data=body,
                headers={
                    "Content-Type": "application/json",
                    "Authorization": self._authorization,
                },
                method="POST",
            )
            try:
                with urllib.request.urlopen(request, timeout=timeout) as response:  # noqa: S310
                    return cast("dict[str, Any]", json.loads(response.read()))  # a JSON object
            except (urllib.error.URLError, TimeoutError, ConnectionError):
                if attempt == retries:
                    raise
                time.sleep(0.5)
        raise AssertionError("unreachable: the loop either returns or raises")


@contextmanager
def server() -> Iterator[Server]:
    """Start the pinned image, wait until it answers, and remove it when the run ends."""
    docker = shutil.which("docker")
    if docker is None:
        raise RuntimeError(
            "docker not found; `make bench` starts a neo4j:5-community container and needs it "
            "(see docs/performance.md)"
        )
    name = f"c2s-bench-neo4j-{uuid.uuid4().hex[:8]}"
    subprocess.run(  # noqa: S603  # fixed arguments, no shell, container name is a hex suffix
        [
            docker,
            "run",
            "--detach",
            "--rm",
            "--name",
            name,
            "--publish",
            f"127.0.0.1:0:{HTTP_PORT}",
            "--env",
            f"NEO4J_AUTH={USER}/{PASSWORD}",
            "--env",
            "NEO4J_server_memory_heap_max__size=1G",
            "--env",
            "NEO4J_server_memory_pagecache_size=512M",
            IMAGE,
        ],
        check=True,
        capture_output=True,
        text=True,
    )
    try:
        port = _published_port(docker, name)
        client = Client(f"http://127.0.0.1:{port}")
        digest = _resolved_digest(docker)
        _wait_until_ready(docker, name, client)
        yield Server(client=client, image=IMAGE, digest=digest)
    finally:
        subprocess.run(  # noqa: S603  # fixed arguments, no shell
            [docker, "stop", "--time", "1", name],
            check=False,
            capture_output=True,
            text=True,
        )


def load(client: Client, size: str, seed: int) -> None:
    """Empty the graph, create the constraints and indexes, then load every table in batches.

    The container starts empty, so the wipe only matters when one run loads two sizes in turn;
    it is a plain delete because only the small dataset is ever removed that way. Every batch
    statement is idempotent, so the one retry in `Client.run` cannot duplicate rows.
    """
    client.run("MATCH (n) DETACH DELETE n", timeout=LOAD_TIMEOUT)
    for statement in SCHEMA_STATEMENTS:
        client.run(statement, timeout=LOAD_TIMEOUT)
    for table in dataset.TABLES:
        statement = _LOAD_STATEMENTS[table.name]
        for batch in _batches(table, seed, size):
            client.run(statement, {"rows": batch}, timeout=LOAD_TIMEOUT)


def counts(client: Client) -> tuple[Mapping[str, int], Mapping[str, int]]:
    """Node counts per label and relationship counts per type, for the post-load verification."""
    nodes = client.run("MATCH (n) UNWIND labels(n) AS label RETURN label, count(*)")
    relationships = client.run("MATCH ()-[r]->() RETURN type(r), count(*)")
    return (
        {str(row[0]): cast(int, row[1]) for row in nodes},
        {str(row[0]): cast(int, row[1]) for row in relationships},
    )


def index_inventory(client: Client) -> tuple[str, ...]:
    """Every index and constraint on the graph, one line each, plus Neo4j's built-in lookups.

    This image's `SHOW INDEXES` has no uniqueness column; the constraint list carries that fact
    (`UNIQUENESS`), so both are reported together.
    """
    lines = []
    for row in client.run(
        "SHOW INDEXES YIELD name, type, entityType, labelsOrTypes, properties, owningConstraint "
        "RETURN name, type, entityType, labelsOrTypes, properties, owningConstraint"
    ):
        name, kind, entity, labels, properties, owning = row
        owned = f" constraint={owning}" if owning else ""
        lines.append(
            f"index {name}: {kind} {_target(entity, labels)}({_properties(properties)}){owned}"
        )
    for row in client.run(
        "SHOW CONSTRAINTS YIELD name, type, entityType, labelsOrTypes, properties "
        "RETURN name, type, entityType, labelsOrTypes, properties"
    ):
        name, kind, entity, labels, properties = row
        lines.append(
            f"constraint {name}: {kind} {_target(entity, labels)}({_properties(properties)})"
        )
    return tuple(sorted(lines))


def _target(entity: object, labels: object) -> str:
    """`NODE Customer` / `RELATIONSHIP CONTAINS` / `NODE` for a label-less lookup index."""
    names = ":".join(str(label) for label in _sequence(labels))
    return f"{entity} {names}" if names else str(entity)


def _properties(properties: object) -> str:
    return ", ".join(str(property_) for property_ in _sequence(properties))


def _sequence(value: object) -> Sequence[object]:
    """The endpoint returns a JSON list; anything else is treated as one value."""
    if isinstance(value, (list, tuple)):  # JSON arrays only
        return value
    return [value]


def rows(client: Client, shape: Shape) -> list[list[object]]:
    """Execute a shape end to end: one HTTP request, its round trip, JSON and all."""
    return client.run(shape.neo4j, shape.params)


def measure(client: Client, shape: Shape, runs: int) -> list[float]:
    """Timed end-to-end runs (HTTP round trip included), in seconds, after warm-ups."""
    for _ in range(WARMUP_RUNS):
        rows(client, shape)
    timings: list[float] = []
    for _ in range(runs):
        started = time.perf_counter()
        rows(client, shape)
        timings.append(time.perf_counter() - started)
    return timings


def _batches(table: dataset.Table, seed: int, size: str) -> Iterator[list[dict[str, object]]]:
    batch: list[dict[str, object]] = []
    for row in table.rows(seed, size):
        batch.append(dict(zip(table.columns, row, strict=True)))
        if len(batch) == LOAD_BATCH:
            yield batch
            batch = []
    if batch:
        yield batch


def _published_port(docker: str, name: str) -> str:
    output = subprocess.run(  # noqa: S603  # fixed arguments, no shell
        [docker, "port", name, f"{HTTP_PORT}/tcp"],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    # `docker port` prints `127.0.0.1:49153` (one line per address family, IPv4 first).
    host_and_port = output.strip().splitlines()[0]
    return host_and_port.rsplit(":", 1)[1]


def _resolved_digest(docker: str) -> str:
    output = subprocess.run(  # noqa: S603  # fixed arguments, no shell
        [docker, "image", "inspect", "--format", "{{index .RepoDigests 0}}", IMAGE],
        check=True,
        capture_output=True,
        text=True,
    ).stdout
    return output.strip()


def _wait_until_ready(docker: str, name: str, client: Client) -> None:
    deadline = time.monotonic() + STARTUP_SECONDS
    while time.monotonic() < deadline:
        try:
            client.run("RETURN 1", timeout=5.0, retries=0)
            return
        except (urllib.error.URLError, TimeoutError, ConnectionError, Neo4jError, OSError):
            time.sleep(1.0)
        running = subprocess.run(  # noqa: S603  # fixed arguments, no shell
            [docker, "inspect", "--format", "{{.State.Running}}", name],
            check=False,
            capture_output=True,
            text=True,
        ).stdout.strip()
        if running != "true":
            logs = subprocess.run(  # noqa: S603  # fixed arguments, no shell
                [docker, "logs", "--tail", "40", name],
                check=False,
                capture_output=True,
                text=True,
            )
            raise RuntimeError(f"neo4j container stopped during startup:\n{logs.stdout}")
    raise RuntimeError(f"neo4j did not answer within {STARTUP_SECONDS}s")


def batch_count(size: str) -> int:
    """How many `UNWIND` requests a load of this size makes (for the report)."""
    return sum(
        (count + LOAD_BATCH - 1) // LOAD_BATCH for count in dataset.row_counts(size).values()
    )


def rows_of(result: Sequence[Sequence[object]]) -> list[tuple[object, ...]]:
    """The key column of every row, as a one-column row, as our compiled query returns it."""
    return [(row[0],) for row in result]
