"""Entry point: `make bench` writes the full report, `make bench-check` only the equality gate.

Both paths load the small dataset into both engines and compare the six key sets. The full run
then loads the large dataset from empty three times per engine to time the one-time ingest, leaves
the last load in place and times every shape on both. Compilation happens on the cypher2sql side
only, so the compile-only figure is reported separately and never compared with an execution
column.

Progress goes to stderr, so stdout is exactly the report a reader pastes into
`docs/performance.md`.
"""

from __future__ import annotations

import argparse
import platform
import sys
from collections.abc import Mapping, Sequence
from pathlib import Path

import psycopg

from scripts.bench import dataset, ingest, neo4j, postgres, report
from scripts.bench.shapes import SHAPES, Shape
from scripts.bench.stats import TIMED_RUNS, summarize


def main(argv: Sequence[str] | None = None) -> int:
    """Run the benchmark, or the equality check with `--check`."""
    parser = argparse.ArgumentParser(
        prog="python -m scripts.bench",
        description=(
            "Time six query shapes on PostgreSQL and Neo4j with identical data and indexes. "
            "Requires Docker: it pulls the pinned neo4j:5-community image."
        ),
    )
    parser.add_argument(
        "--check",
        action="store_true",
        help="load the small dataset only and fail unless both engines return the same keys",
    )
    parser.add_argument(
        "--runs",
        type=int,
        default=TIMED_RUNS,
        help=f"timed runs per shape per measurement (at least 20; default {TIMED_RUNS})",
    )
    parser.add_argument("--seed", type=int, default=dataset.SEED, help="dataset seed")
    parser.add_argument(
        "--json",
        type=Path,
        default=report.ARTIFACT,
        help="where to write the JSON artifact (default: the tracked scripts/bench/bench.json)",
    )
    args = parser.parse_args(argv)
    if args.runs < 20:
        parser.error("--runs must be at least 20: the report is a percentile, not a best case")

    with postgres.database() as conn, neo4j.server() as server:
        _progress(f"loading PostgreSQL, small ({dataset.SIZES['small']:,} orders)")
        postgres.load(conn, "small", args.seed)
        _progress(f"loading Neo4j, small ({neo4j.batch_count('small')} batched requests)")
        neo4j.load(server.client, "small", args.seed)
        verify(conn, server.client, "small")
        equality = compare(conn, server.client)
        if args.check:
            return _print_check(equality)

        _progress(
            f"timing ingest, large ({dataset.SIZES['large']:,} orders): "
            f"{ingest.INGEST_RUNS} PostgreSQL loads via COPY"
        )
        postgres_ingest = ingest.measure_postgres(conn, "large", args.seed)
        _progress(
            f"timing ingest, large: {ingest.INGEST_RUNS} Neo4j loads via "
            f"{neo4j.batch_count('large'):,} batched UNWIND requests"
        )
        neo4j_ingest = ingest.measure_neo4j(server.client, "large", args.seed)
        # The last ingest load is the state both engines are timed against.
        verify(conn, server.client, "large")

        # Cheap and failure-prone: collect the inventories before the timed loop.
        postgres_indexes = postgres.index_inventory(conn)
        neo4j_indexes = neo4j.index_inventory(server.client)
        shapes = _measure(conn, server.client, args.runs)
        environment = report.Environment(
            date=report.today(),
            host=report.host_description(),
            python=f"Python {platform.python_version()}",
            postgres=postgres.server_meta(conn),
            neo4j_image=server.image,
            neo4j_digest=server.digest,
            neo4j_memory=server.memory,
        )
        full = report.Report(
            environment=environment,
            size="large",
            seed=args.seed,
            runs=args.runs,
            row_counts=dataset.row_counts("large"),
            neo4j_batch_requests=neo4j.batch_count("large"),
            verification=(
                "PostgreSQL tables and Neo4j labels/relationship types match the generator "
                f"at {dataset.SIZES['small']:,} and {dataset.SIZES['large']:,} orders"
            ),
            shapes=shapes,
            equality=equality,
            postgres_indexes=postgres_indexes,
            neo4j_indexes=neo4j_indexes,
            ingest=(postgres_ingest, neo4j_ingest),
        )
        print(report.render(full))
        path = report.write_json(full, args.json)
        print(f"\njson artifact: {path.relative_to(report.REPO)}")
        return 0 if all(result.equal for result in equality) else 1


def verify(conn: psycopg.Connection[tuple[object, ...]], client: neo4j.Client, size: str) -> None:
    """Prove both engines hold the rows, nodes and relationships the generator promised.

    Runs after every load, before any equality check or timing: a duplicated or missing batch is
    a failed benchmark, not a quietly different graph on one side.
    """
    actual_tables = postgres.counts(conn)
    actual_nodes, actual_relationships = neo4j.counts(client)
    problems = [
        *_differences("table", dataset.row_counts(size), actual_tables),
        *_differences("node label", dataset.node_counts(size), actual_nodes),
        *_differences("relationship type", dataset.relationship_counts(size), actual_relationships),
    ]
    if problems:
        raise RuntimeError(
            f"the loaded data differs from the generator at size {size}:\n"
            + "\n".join(f"  {problem}" for problem in problems)
        )
    _progress(
        f"verified {size}: {sum(actual_tables.values()):,} PostgreSQL rows, "
        f"{sum(actual_nodes.values()):,} Neo4j nodes, "
        f"{sum(actual_relationships.values()):,} relationships"
    )


def _differences(kind: str, expected: Mapping[str, int], actual: Mapping[str, int]) -> list[str]:
    """Every name whose count is missing, extra or different, as one sentence each."""
    problems = [
        f"{kind} {name}: expected {count:,}, found {actual.get(name, 0):,}"
        for name, count in expected.items()
        if actual.get(name) != count
    ]
    problems.extend(
        f"{kind} {name}: unexpected {count:,}"
        for name, count in actual.items()
        if name not in expected
    )
    return problems


def _measure(
    conn: psycopg.Connection[tuple[object, ...]], client: neo4j.Client, runs: int
) -> tuple[report.ShapeResult, ...]:
    results = []
    for shape in SHAPES:
        _progress(f"measuring shape {shape.kind} ({shape.name})")
        if shape.budget_s is None:
            returned = len(postgres.rows(conn, shape))
            rows_source = "PostgreSQL"
        else:
            # A budgeted shape's PostgreSQL run is cancelled, so count its rows on Neo4j.
            returned = len(neo4j.rows_of(neo4j.rows(client, shape)))
            rows_source = "Neo4j"
        compile_times, execution = postgres.measure(conn, shape, runs, budget_s=shape.budget_s)
        end_to_end = neo4j.measure(client, shape, runs)
        results.append(
            report.ShapeResult(
                kind=shape.kind,
                name=shape.name,
                rows=returned,
                rows_source=rows_source,
                compile_only=summarize(compile_times),
                postgres=execution.outcome(),
                neo4j=summarize(end_to_end),
            )
        )
    return tuple(results)


def compare(
    conn: psycopg.Connection[tuple[object, ...]], client: neo4j.Client
) -> tuple[report.Equality, ...]:
    """Run every shape on both engines and compare the key rows they return."""
    results = []
    for shape in SHAPES:
        ours = _normalised(postgres.rows(conn, shape))
        theirs = _normalised(neo4j.rows_of(neo4j.rows(client, shape)))
        equal = len(ours) == len(theirs) and _same_rows(shape, ours, theirs)
        results.append(
            report.Equality(kind=shape.kind, name=shape.name, rows=len(ours), equal=equal)
        )
    return tuple(results)


def _normalised(rows: Sequence[Sequence[object]]) -> list[str]:
    """Row values with their type names, so `1` and `"1"` compare unequal across engines."""
    return [" | ".join(f"{type(value).__name__}:{value}" for value in row) for row in rows]


def _same_rows(shape: Shape, ours: Sequence[str], theirs: Sequence[str]) -> bool:
    """A page is compared in order; every other shape is a set of keys."""
    if shape.ordered:
        return list(ours) == list(theirs)
    return sorted(ours) == sorted(theirs)


def _print_check(equality: Sequence[report.Equality]) -> int:
    for result in equality:
        status = "identical" if result.equal else "MISMATCH"
        print(f"{result.kind}. {result.name}: {result.rows:,} keys — {status}")
    failed = [result for result in equality if not result.equal]
    passed = len(equality) - len(failed)
    print(f"bench-check: {passed}/{len(equality)} shapes identical on the small dataset")
    return 1 if failed else 0


def _progress(message: str) -> None:
    print(f"… {message}", file=sys.stderr, flush=True)


if __name__ == "__main__":
    raise SystemExit(main())
