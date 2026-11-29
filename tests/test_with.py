"""`WITH`: a variable-scope boundary and a real filter after an optional match, on PostgreSQL.

Every test creates the tables, inserts rows that must *not* match (customers with no order, a row
in the other direction of a self-edge, a row of another label), compiles through `Schema.to_sql`,
executes the emitted SQL and asserts the exact primary-key set. The tutorial's filter-then-continue
query is pinned as a SQL snapshot, and compiling it twice must be byte-identical.
"""

from __future__ import annotations

from pathlib import Path

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    Edge,
    Node,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)
from cypher2sql._unsupported import hint_for

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"

CUSTOMER = Node(
    "Customer",
    table="customer",
    key="id",
    properties={"name": str, "country": str},
)
ORDER = Node(
    "Order",
    table="order",
    key="id",
    properties={"id": int, "customer_id": int, "total": int, "reference": str},
)
PRODUCT = Node("Product", table="product", key="sku", properties={"sku": str})
CANCELLED = Node("Cancelled", table="cancelled_order", key="id", properties={"customer_id": int})


def shop_edges() -> list[Edge]:
    """The shop's declared edges, fresh so every `Schema` owns its own copy."""
    return [
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        ),
        Edge("CANCELLED", CUSTOMER, CANCELLED, source_columns="customer_id"),
    ]


SHOP = Schema(nodes=[CUSTOMER, ORDER, PRODUCT, CANCELLED], edges=shop_edges())


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The shop graph: customers 3 and 4 have no order; 1 has order 10, 2 has 11 and 12."""
    db.execute("CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL, country text)")
    db.execute(
        'CREATE TABLE "order" (id int PRIMARY KEY, customer_id int NOT NULL '
        "REFERENCES customer, total int, reference text)"
    )
    db.execute("CREATE TABLE product (sku text PRIMARY KEY)")
    db.execute(
        'CREATE TABLE order_line (order_id int REFERENCES "order", '
        "product_sku text REFERENCES product, PRIMARY KEY (order_id, product_sku))"
    )
    db.execute(
        "CREATE TABLE cancelled_order (id int PRIMARY KEY, "
        "customer_id int NOT NULL REFERENCES customer)"
    )
    db.execute(
        "INSERT INTO customer VALUES (1, 'Ada', 'FR'), (2, 'Grace', 'US'), "
        "(3, 'Alan', NULL), (4, 'Hopper', 'FR')"
    )
    db.execute(
        'INSERT INTO "order" VALUES '
        "(10, 1, 5, 'first'), (11, 2, 7, 'second'), (12, 2, 9, 'third')"
    )
    db.execute("INSERT INTO product VALUES ('MUG'), ('BOOK')")
    db.execute("INSERT INTO order_line VALUES (10, 'MUG'), (11, 'BOOK')")
    db.execute("INSERT INTO cancelled_order VALUES (20, 1)")
    return db


def keys(shop: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[tuple[object, ...]]:
    """Run one compiled query and return its keys sorted, the exact set a rewrite must match."""
    return sorted(shop.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- acceptance: the filter boundary


def test_a_where_after_with_is_a_filter_boundary_not_a_pushdown(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WITH a, b WHERE b IS NULL RETURN a"
    )

    query = SHOP.to_sql(text)

    # `b IS NULL` must reject the outer row, not filter the optional body: a body filtered by
    # the same predicate matches nothing for every customer and would return all four.
    assert 'o1."found" IS NULL' in query.sql
    assert "DISTINCT" not in query.sql
    assert keys(shop, query) == [(3,), (4,)]


def test_the_optional_with_query_is_a_stable_sql_snapshot() -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WITH a, b WHERE b IS NULL RETURN a"
    )

    first = SHOP.to_sql(text)
    second = SHOP.to_sql(text)

    assert first.sql == snapshot("with_optional_filter.sql")
    assert first.params == ()
    assert first.columns == ("id",)
    assert (second.sql, second.params) == (first.sql, first.params)


def test_with_sees_a_variable_the_clause_then_drops(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Cypher evaluates a WITH's WHERE over the names bound before it as well as the projected
    # ones, so `b` is visible in the filter even though `WITH a` does not keep it.
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) WITH a WHERE b IS NULL RETURN a"
    )

    assert keys(shop, query) == [(3,), (4,)]


def test_a_where_after_with_filters_the_rows_the_optional_side_left_null(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A comparison with NULL is never true, so customers 3 and 4 are dropped by the filter, not
    # kept by the LEFT JOIN; only Grace's order 11 (total 7) and 12 (total 9) survive.
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WITH a, b WHERE b.total > 6 RETURN a"
    )

    assert keys(shop, query) == [(2,)]


def test_a_not_null_filter_keeps_one_row_per_key(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Grace has two orders, so the optional side repeats her row; `b IS NOT NULL` keeps both
    # copies and the key set collapses them.
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WITH a, b WHERE b IS NOT NULL RETURN a"
    )

    assert "SELECT DISTINCT" in query.sql
    assert keys(shop, query) == [(1,), (2,)]


def test_a_filter_before_a_second_optional_match_stays_outside_its_body(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `b IS NOT NULL` is a row filter, not part of the cancellation expansion that follows it.
    # Folded into that body it would fail for customers 3 and 4 (no order), and the LEFT JOIN's
    # null row would then survive the later `c IS NULL`, so their keys would come back too.
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) WITH a, b WHERE b IS NOT NULL "
        "OPTIONAL MATCH (a)-[:CANCELLED]->(c:Cancelled) WITH a, c WHERE c IS NULL RETURN a"
    )

    body, after_body = query.sql.split(") AS o2 ON TRUE", 1)
    assert 'o1."found" IS NOT NULL' not in body, "the filter must not reach the later body"
    assert 'o1."found" IS NOT NULL' in after_body
    assert keys(shop, query) == [(2,)]


def test_a_dropped_variable_cannot_be_used_later() -> None:
    text = "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) WITH a RETURN b"

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(text)

    error = caught.value
    assert error.reason == "unknown variable b"
    assert error.hint == "it was dropped by WITH; list it there to keep it"
    at = text.rindex("b")
    assert error.span == (at, at + 1), "the span must cover the use, not the declaration"


def test_as_renames_without_changing_the_key_set(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    renamed = SHOP.to_sql("MATCH (a:Customer) WITH a AS b RETURN b")
    plain = SHOP.to_sql("MATCH (a:Customer) RETURN a")

    assert renamed.sql == plain.sql
    assert keys(shop, renamed) == keys(shop, plain) == [(1,), (2,), (3,), (4,)]


def test_chained_withs_rebind_and_filter_in_turn(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    chained = SHOP.to_sql(
        "MATCH (a:Customer) WITH a AS b WHERE b.country = 'FR' WITH b AS c RETURN c"
    )
    plain = SHOP.to_sql("MATCH (a:Customer) WITH a AS x WITH x AS y RETURN y")

    assert keys(shop, chained) == [(1,), (4,)]
    assert keys(shop, plain) == [(1,), (2,), (3,), (4,)]


def test_a_name_dropped_by_with_can_be_declared_again(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `WITH a` drops `b`; the later MATCH declares a new `b`, which is the old order variable's
    # name only, never the same node.
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WITH a MATCH (a)-[:PLACED]->(b:Order) RETURN a"
    )

    assert keys(shop, query) == [(1,), (2,)]


def test_an_alias_shadowing_a_dropped_optional_variable_is_not_null(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `WITH a AS b` reuses the name of the optional order variable, but the projected `b` is a
    # mandatory Customer: it does not inherit the old variable's null-ness.
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WITH a AS b WHERE b IS NULL RETURN b"
    )

    assert keys(shop, query) == []


def test_with_distinct_is_accepted_and_changes_nothing(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    distinct = SHOP.to_sql("MATCH (a:Customer) WITH DISTINCT a RETURN a")
    plain = SHOP.to_sql("MATCH (a:Customer) RETURN a")

    # The result is a key set already, so DISTINCT on the projection is a documented no-op.
    assert distinct.sql == plain.sql
    assert keys(shop, distinct) == [(1,), (2,), (3,), (4,)]


# ---------------------------------------------------------------- refusals


def test_with_aggregation_is_refused_with_a_hint() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (a:Customer) WITH count(a) AS n RETURN n")

    error = caught.value
    assert error.reason == "aggregation in WITH is not supported yet"
    assert error.hint == "WITH keeps whole variables: list them, optionally renaming one with AS"


def test_with_a_property_projection_is_refused_with_a_hint() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (a:Customer) WITH a.name AS n RETURN n")

    assert caught.value.reason == "projecting a property in WITH is not supported yet"
    assert caught.value.hint == hint_for("with-projection")


def test_with_star_is_refused() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (a:Customer) WITH * RETURN a")

    assert caught.value.reason == "WITH * is not supported yet"


@pytest.mark.parametrize(
    ("clause", "reason"),
    [
        ("ORDER BY a.name", "ORDER BY in WITH is not supported yet"),
        ("SKIP 1", "SKIP in WITH is not supported yet"),
        ("LIMIT 1", "LIMIT in WITH is not supported yet"),
    ],
)
def test_ordering_and_paging_inside_with_are_refused_with_a_hint(clause: str, reason: str) -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(f"MATCH (a:Customer) WITH a {clause} RETURN a")

    assert caught.value.reason == reason
    assert caught.value.hint == (
        "filter with WHERE instead; a key set has no order or page in this compiler"
    )


def test_an_unknown_name_in_with_is_a_semantic_error() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (a:Customer) WITH a AS b, c AS d RETURN b")

    assert caught.value.reason == "unknown variable c"
    assert caught.value.hint == "declare it in MATCH"

    # The items read the scope *before* the WITH, so an alias an earlier item of the same WITH
    # introduced is not visible to a later one either.
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (a:Customer) WITH a AS b, b AS c RETURN c")

    assert caught.value.reason == "unknown variable b"
    assert caught.value.hint == "a WITH item sees the scope before WITH; chain another WITH"


def test_two_items_may_not_project_to_the_same_name() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (a:Customer), (o:Order) WITH a AS x, o AS x RETURN x")

    assert caught.value.reason == "variable x is declared twice by WITH"


# ---------------------------------------------------------------- negative rows


def test_with_never_invents_rows_for_a_wrong_direction(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    backwards = SHOP.to_sql(
        "MATCH (o:Order) OPTIONAL MATCH (o)<-[:PLACED]-(c:Customer) "
        "WITH o, c WHERE c IS NULL RETURN o"
    )

    # Every order has a customer in that direction, so the filter keeps no order at all.
    assert keys(shop, backwards) == []

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (o:Order) OPTIONAL MATCH (o)-[:PLACED]->(c:Customer) WITH o RETURN o")
    assert caught.value.reason == "relationship :PLACED does not connect :Order and :Customer"


def test_with_never_invents_rows_for_a_wrong_label(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:CANCELLED]->(c:Cancelled) "
        "WITH a, c WHERE c IS NULL RETURN a"
    )

    # Only customer 1 has a cancellation row; the label's rows never invent a customer and their
    # absence never drops one.
    assert keys(shop, query) == [(2,), (3,), (4,)]

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(c:Customer) WITH a RETURN a")
    assert caught.value.reason == "relationship :PLACED does not connect :Customer and :Customer"


def test_a_hostile_value_after_with_stays_a_bound_parameter(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "x'); DROP TABLE customer; --"
    query = SHOP.to_sql(
        "MATCH (a:Customer) WITH a WHERE a.name = $name RETURN a", {"name": payload}
    )

    assert payload not in query.sql
    assert query.params == (payload,)
    assert keys(shop, query) == []
    assert shop.execute("SELECT count(*) FROM customer").fetchall() == [(4,)]
