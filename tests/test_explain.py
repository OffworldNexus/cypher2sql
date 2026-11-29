"""The plans behind `docs/performance.md`: what the emitted SQL must make PostgreSQL do.

One module-scoped fixture builds the tutorial shop at the documented `SIZES` and `ANALYZE`s it;
every assertion below reads `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` for a compiled query —
never the SQL text — so a rewrite that keeps the plan shape stays green while a plan regression
fails here. A target-table seq scan is accepted only when the plan's own row estimate says it
will read at least half the table, never because the SQL happens to look right.

The shapes, their meaning and their measured numbers are in `docs/performance.md`; the same
fixture and `tests/perf_report.py` reproduce the table from a scratch database.
"""

from __future__ import annotations

import json
from collections.abc import Iterator, Mapping, Sequence
from typing import Any, Final

import psycopg
import pytest
from psycopg import sql

from cypher2sql import LimitExceededError, Limits, SQLQuery
from tests._shop import SHOP
from tests.conftest import PostgresCluster, fresh_database
from tests.helpers import plan_nodes
from tests.perf_fixture import (
    ALTERNATIVES,
    SHAPES,
    SIZES,
    build_fixture,
    cap_shop,
    collation_c_indexes,
)
from tests.perf_report import Measurement, explain, measure_all

#: Plan node types that reach their relation through an index (a bitmap heap scan is the
#: heap half of a bitmap index path; its index child carries the index name).
_INDEX_ACCESS = frozenset({"Index Scan", "Index Only Scan", "Bitmap Heap Scan"})

Keys = tuple[tuple[object, ...], ...]


@pytest.fixture(scope="module")
def shop(pg_cluster: PostgresCluster) -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """One fixture database for every plan assertion in this module."""
    with fresh_database(pg_cluster, prefix="perf_") as conn:
        build_fixture(conn)
        yield conn


@pytest.fixture(scope="module")
def measured(shop: psycopg.Connection[tuple[object, ...]]) -> tuple[Measurement, ...]:
    """Every documented shape, compiled and `EXPLAIN ANALYZE`d once per module."""
    return measure_all(shop)


def _by_name(measurements: Sequence[Measurement], name: str) -> Measurement:
    for measurement in measurements:
        if measurement.shape == name:
            return measurement
    raise AssertionError(f"no measurement for {name!r}")


def _relation_nodes(plan: Mapping[str, Any], relation: str) -> list[Mapping[str, Any]]:
    return [node for node in plan_nodes(plan) if node.get("Relation Name") == relation]


def _index_served(plan: Mapping[str, Any], relation: str) -> bool:
    """Whether some scan of `relation` goes through an index."""
    return any(node["Node Type"] in _INDEX_ACCESS for node in _relation_nodes(plan, relation))


def _parents(plan: Mapping[str, Any]) -> dict[int, Mapping[str, Any] | None]:
    parents: dict[int, Mapping[str, Any] | None] = {}

    def walk(node: Mapping[str, Any], parent: Mapping[str, Any] | None) -> None:
        parents[id(node)] = parent
        for child in node.get("Plans", ()):
            walk(child, node)

    walk(plan, None)
    return parents


def _nested_beneath(
    parents: Mapping[int, Mapping[str, Any] | None], node: Mapping[str, Any]
) -> bool:
    """Whether an enclosing node is itself a subplan branch (a branch inside a branch)."""
    parent = parents[id(node)]
    while parent is not None:
        if "Subplan Name" in parent:
            return True
        parent = parents[id(parent)]
    return False


def _index_definition(conn: psycopg.Connection[tuple[object, ...]], name: str) -> str:
    row = conn.execute("SELECT indexdef FROM pg_indexes WHERE indexname = %s", (name,)).fetchone()
    assert row is not None, f"the plan names index {name!r}, which is not in pg_indexes"
    return str(row[0])


def _scalar(
    conn: psycopg.Connection[tuple[object, ...]],
    query: str | sql.Composed,
    params: tuple[object, ...] = (),
) -> object:
    row = conn.execute(query, params).fetchone()
    assert row is not None
    return row[0]


def _integer(
    conn: psycopg.Connection[tuple[object, ...]],
    query: str | sql.Composed,
    params: tuple[object, ...] = (),
) -> int:
    value = _scalar(conn, query, params)
    assert isinstance(value, int)
    return value


def _keys(
    conn: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    return sorted(conn.execute(query.sql, query.params).fetchall())


def _counts(conn: psycopg.Connection[tuple[object, ...]]) -> dict[str, int]:
    return {
        table: _integer(conn, sql.SQL("SELECT count(*) FROM {}").format(sql.Identifier(table)))
        for table in SIZES
    }


def _walked_skus(conn: psycopg.Connection[tuple[object, ...]], start: object) -> set[str]:
    """Every product key reachable from `start` in one to three `SUBSTITUTE` hops."""
    successors: dict[str, set[str]] = {}
    for source, target in conn.execute(
        "SELECT product_sku, alternative_sku FROM substitute"
    ).fetchall():
        successors.setdefault(str(source), set()).add(str(target))
    reached: set[str] = set()
    frontier = {str(start)}
    for _ in range(3):
        frontier = {target for source in frontier for target in successors.get(source, ())}
        reached |= frontier
    return reached


def _reference_keys(conn: psycopg.Connection[tuple[object, ...]]) -> tuple[Keys, ...]:
    """Each shape's answer from SQL that never goes through the compiler, in `SHAPES` order."""
    country = SHAPES[0].params["country"]
    sku = SHAPES[2].params["sku"]
    target = str(SHAPES[4].params["to"])
    # A walk's trail only removes paths that repeat an edge row; dropping a cycle from such a
    # path leaves a shorter, repetition-free one inside the same bound, so depth-bounded
    # reachability is exactly the walk's answer.
    walked = _walked_skus(conn, sku)
    customers = conn.execute(
        'SELECT id FROM customer WHERE country COLLATE "C" = %s', (country,)
    ).fetchall()
    joined = conn.execute(
        """
        SELECT DISTINCT ol.product_sku
        FROM customer AS c
        JOIN "order" AS o ON o.customer_id = c.id
        JOIN order_line AS ol ON ol.order_id = o.id
        WHERE c.country COLLATE "C" = %s
        """,
        (country,),
    ).fetchall()
    pinned_join = conn.execute(
        """
        SELECT DISTINCT ol.product_sku
        FROM customer AS c
        JOIN "order" AS o ON o.customer_id = c.id
        JOIN order_line AS ol ON ol.order_id = o.id
        WHERE c.country COLLATE "C" = %s AND ol.product_sku COLLATE "C" = %s
        """,
        (country, sku),
    ).fetchall()
    pinned_walk: Keys = ((target,),) if target in walked else ()
    return (
        tuple(sorted(tuple(row) for row in customers)),
        tuple(sorted(tuple(row) for row in joined)),
        tuple(sorted(tuple(row) for row in pinned_join)),
        tuple(sorted((key,) for key in walked)),
        pinned_walk,
    )


# ---------------------------------------------------------------- the fixture itself


def test_the_fixture_has_the_documented_row_counts(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    assert _counts(shop) == dict(SIZES)


# ---------------------------------------------------------------- simple match


def test_the_selective_match_is_index_served_on_customer(
    shop: psycopg.Connection[tuple[object, ...]],
    measured: Sequence[Measurement],
) -> None:
    measurement = _by_name(measured, SHAPES[0].name)
    nodes = _relation_nodes(measurement.plan, "customer")
    assert nodes
    assert all(node["Node Type"] != "Seq Scan" for node in nodes)
    assert _index_served(measurement.plan, "customer")
    # The index the scan chose must be one that applies the emitter's pinned collation; the
    # collation trap below proves a plain index cannot serve this comparison.
    indexes = {
        str(node["Index Name"]) for node in plan_nodes(measurement.plan) if "Index Name" in node
    }
    assert indexes
    for name in indexes:
        definition = _index_definition(shop, name)
        assert 'COLLATE "C"' in definition, f"{name} does not pin the collation: {definition}"


# ---------------------------------------------------------------- two typed hops


def test_two_typed_hops_is_one_hashed_semi_join(measured: Sequence[Measurement]) -> None:
    measurement = _by_name(measured, SHAPES[1].name)
    nodes = list(plan_nodes(measurement.plan))
    semis = [node for node in nodes if node.get("Join Type") == "Semi"]
    assert len(semis) == 1, "one typed path with one EXISTS must produce one semi-join"
    semi = semis[0]
    assert semi["Node Type"] == "Hash Join"
    assert semi["Actual Loops"] == 1
    inner = semi["Plans"][1]
    assert inner["Node Type"] == "Hash"
    assert inner["Actual Loops"] == 1, "a per-outer-row probe would show Loops growing here"
    # The target has no predicate of its own: the emitted target-in-FROM shape lets PostgreSQL
    # decorrelate the EXISTS into a hash semi-join over the candidate lines. A seq scan is the
    # documented fallback, accepted only when the plan expects to read at least half the table.
    target = _relation_nodes(measurement.plan, "product")
    assert target
    if not _index_served(measurement.plan, "product"):
        assert all(
            node["Node Type"] == "Seq Scan" and 2 * int(node["Plan Rows"]) >= SIZES["product"]
            for node in target
        ), "a target seq scan must be expected to read at least half the table"


# ---------------------------------------------------------------- inferred alternatives


def _inferred_node_count(conn: psycopg.Connection[tuple[object, ...]], count: int) -> int:
    """Plan-node count of the inferred-path shape with `count` declared alternatives."""
    query = cap_shop(count).to_sql(SHAPES[2].cypher, SHAPES[2].params)
    return len(list(plan_nodes(explain(conn, query)["Plan"])))


def test_inferred_alternatives_are_sibling_branches_not_nested_loops(
    shop: psycopg.Connection[tuple[object, ...]],
    measured: Sequence[Measurement],
) -> None:
    measurement = _by_name(measured, SHAPES[2].name)
    assert measurement.plan.get("Join Type") == "Semi"
    assert measurement.plan["Actual Loops"] == 1
    nodes = list(plan_nodes(measurement.plan))
    branches = [node for node in nodes if "Subplan Name" in node]
    assert len(branches) == len(ALTERNATIVES), (
        "the cap accepts one shortest path per declared alternative; each is one OR EXISTS"
    )
    assert len({node["Subplan Name"] for node in branches}) == len(ALTERNATIVES)
    parents = _parents(measurement.plan)
    assert not [node for node in branches if _nested_beneath(parents, node)]
    # Breadth, not a product: doubling the alternative count must roughly double the plan, while
    # a plan whose branches nested inside one another would grow with the square of the cap.
    assert len(nodes) <= 2 * _inferred_node_count(shop, len(ALTERNATIVES) // 2)
    assert _index_served(measurement.plan, "product"), "the pinned target must stay index-served"


def test_one_alternative_past_the_cap_is_refused_by_the_limit() -> None:
    schema = cap_shop(len(ALTERNATIVES) + 1)
    with pytest.raises(
        LimitExceededError, match=f"max_inferred_paths is {Limits().max_inferred_paths}"
    ):
        schema.to_sql(SHAPES[2].cypher, SHAPES[2].params)


# ---------------------------------------------------------------- recursive walk


def _recursive_unions(plan: Mapping[str, Any]) -> list[Mapping[str, Any]]:
    return [node for node in plan_nodes(plan) if node["Node Type"] == "Recursive Union"]


#: `EXPLAIN (BUFFERS)` reports a disk spill through both counters, at every node that made one.
_TEMP_COUNTERS: Final = ("Temp Read Blocks", "Temp Written Blocks")


def _sorts(plan: Mapping[str, Any]) -> list[Mapping[str, Any]]:
    return [node for node in plan_nodes(plan) if node["Node Type"] == "Sort"]


def _temp_blocks(plan: Mapping[str, Any]) -> int:
    """Every temporary block the plan read or wrote, at any depth."""
    return sum(int(node.get(counter, 0)) for node in plan_nodes(plan) for counter in _TEMP_COUNTERS)


def test_the_recursive_walk_is_one_cte(
    measured: Sequence[Measurement],
) -> None:
    # Both documented rows of the same walk: the open target and the pinned one. `Actual Loops`
    # = 1 on each proves the walk runs once, never once per candidate product.
    for name in (SHAPES[3].name, SHAPES[4].name):
        measurement = _by_name(measured, name)
        unions = _recursive_unions(measurement.plan)
        assert len(unions) == 1, f"{name}: one walk, one recursive union — never one per hop"
        # The walk is hoisted out of every row scope and matched to the target once, so the
        # number of candidate targets never multiplies its cost: it runs once, not per row.
        assert unions[0]["Actual Loops"] == 1, name


def test_the_recursive_walk_neither_sorts_nor_spills(
    measured: Sequence[Measurement],
) -> None:
    """`docs/performance.md`: the typed walk reaches its edge rows through their keys, not a sort.

    This is the recursive `[:SUBSTITUTE*1..3]` shape: its step joins the edge table's own key
    columns, so the server's plan holds no `Sort` and no temporary blocks. The untyped frontier
    step — the shape a derived table over every edge row would sort and spill — is covered by
    `test_an_untyped_walk_step_reaches_the_edge_table_through_its_keys`, which asserts the same.
    """
    measurement = _by_name(measured, SHAPES[3].name)
    assert not _sorts(measurement.plan), "a sorted step is the derived-table shape returning"
    assert _temp_blocks(measurement.plan) == 0, "the walk must not spill to a temporary file"


def test_a_pinned_target_is_one_indexed_row_against_the_endpoint_set(
    measured: Sequence[Measurement],
) -> None:
    """The pinned shape's own property: its target side is one key lookup, not a scan.

    `test_the_recursive_walk_is_one_cte` proves the walk itself runs once for both shapes; this
    one proves the pinned target is still read through its key, so the semi-join over the endpoint
    set cannot quietly become a scan of every candidate product.
    """
    measurement = _by_name(measured, SHAPES[4].name)
    nodes = _relation_nodes(measurement.plan, "product")
    assert nodes, "the pinned target must be read"
    assert all(node["Node Type"] != "Seq Scan" for node in nodes)
    assert _index_served(measurement.plan, "product")
    assert all(int(node["Actual Rows"]) == 1 for node in nodes), (
        "every product access is one key lookup: the pinned start and the pinned target"
    )


#: An untyped depth-three walk from one product: a declared-edge hop that can still reach the
#: target label is a step branch, and the join table between orders and products is the one large
#: relation a branch reads.
UNTYPED_WALK: Final = "MATCH (p:Product {sku: $sku})-[*1..3]-(q:Product) RETURN q"

#: The untyped walk's recursive term reads this edge table once per frontier row.
_BIG_EDGE: Final = "order_line"


def test_an_untyped_walk_step_reaches_the_edge_table_through_its_keys(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The untyped recursion is frontier-driven: no step may scan the large edge table.

    A step branch used to read a derived table over every declared edge row and match a rendered
    text cursor, which at benchmark size is a sequential scan plus an external sort per recursion
    level (see "The walk, before and after" in `docs/performance.md`). A branch must instead join
    its edge table's own key columns against the frontier's key components, so PostgreSQL reaches
    the edge table through an index from the small frontier. The failure carries the plan: a
    regression here is a plan regression, and it has to be diagnosable from CI output.
    """
    query = SHOP.to_sql(UNTYPED_WALK, {"sku": "MUG"})
    plan = explain(shop, query)["Plan"]
    unions = _recursive_unions(plan)
    assert len(unions) == 1, "one walk, one recursive union — never one per hop"
    assert unions[0]["Actual Loops"] == 1
    assert len(unions[0]["Plans"]) == 2, "one anchor term, one recursive term"
    recursive = unions[0]["Plans"][1]
    assert not _sorts(recursive), (
        "the frontier step must not sort a constructed key; plan:\n"
        + json.dumps(plan, indent=2, default=str)
    )
    assert _temp_blocks(plan) == 0, (
        "the frontier step must not spill to a temporary file; plan:\n"
        + json.dumps(plan, indent=2, default=str)
    )
    nodes = [node for node in plan_nodes(recursive) if node.get("Relation Name") == _BIG_EDGE]
    assert nodes, f"the step must read the {_BIG_EDGE} edge table"
    assert not [node for node in nodes if node["Node Type"] == "Seq Scan"], (
        f"the untyped step must not scan the {_BIG_EDGE} edge table; plan:\n"
        + json.dumps(plan, indent=2, default=str)
    )
    assert all(node["Node Type"] in _INDEX_ACCESS for node in nodes), (
        f"every {_BIG_EDGE} access in the step must go through an index; plan:\n"
        + json.dumps(plan, indent=2, default=str)
    )


# ---------------------------------------------------------------- the collation trap


def test_a_plain_index_cannot_serve_the_collate_c_comparison(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    collation = _scalar(db, "SELECT datcollate FROM pg_database WHERE datname = current_database()")
    if collation in ("C", "POSIX"):
        pytest.skip(
            f"database collation is {collation}; a plain index already compares by code point"
        )
    build_fixture(db, collation_c=False)
    simple = SHAPES[0].schema.to_sql(SHAPES[0].cypher, SHAPES[0].params)
    before = explain(db, simple)["Plan"]
    assert [node for node in _relation_nodes(before, "customer") if node["Node Type"] == "Seq Scan"]
    assert not _index_served(before, "customer"), (
        'a plain btree index on a non-C column cannot serve `col COLLATE "C" = $1`'
    )
    inferred = SHAPES[2].schema.to_sql(SHAPES[2].cypher, SHAPES[2].params)
    assert not _index_served(explain(db, inferred)["Plan"], "product")

    collation_c_indexes(db)
    db.execute("ANALYZE")
    after = explain(db, simple)["Plan"]
    assert _index_served(after, "customer")
    assert not [
        node for node in _relation_nodes(after, "customer") if node["Node Type"] == "Seq Scan"
    ]
    assert _index_served(explain(db, inferred)["Plan"], "product")


# ---------------------------------------------------------------- the answers themselves


def test_every_documented_shape_returns_the_reference_keys(
    shop: psycopg.Connection[tuple[object, ...]],
    measured: Sequence[Measurement],
) -> None:
    reference = _reference_keys(shop)
    for shape, keys in zip(SHAPES, reference, strict=True):
        query = shape.schema.to_sql(shape.cypher, shape.params)
        assert _keys(shop, query) == list(keys)
    for measurement, keys in zip(measured, reference, strict=True):
        assert measurement.rows == len(keys)
