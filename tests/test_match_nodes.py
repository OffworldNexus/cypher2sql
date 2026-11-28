"""The first query end to end: compile a single-node MATCH and run it on real PostgreSQL.

Every test creates the tutorial's shop database, compiles through the public `Schema.to_sql`, and
executes the emitted SQL with its parameters. Assertions are the exact set of primary keys, so a
predicate that leaks a row (a NULL, another table's row, another country) is a failure.
"""

from __future__ import annotations

from pathlib import Path

import psycopg
import pytest

from cypher2sql import Column, Edge, Node, Schema, SQLQuery

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
PRODUCT = Node(
    "Product",
    table="product",
    key="sku",
    properties={"sku": str, "price": Column("price_cents", int)},
)
ORDER = Node("Order", table="order", key="id")
REVIEW = Node(
    "Review", table="review", key=("customer_id", "product_sku"), properties={"stars": int}
)
SHOP = Schema(
    nodes=[CUSTOMER, PRODUCT, ORDER, REVIEW],
    edges=[
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
            properties={"quantity": int},
        ),
        Edge("WROTE", CUSTOMER, REVIEW, source_columns="customer_id"),
    ],
)

DDL = """
CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL, country text);
CREATE TABLE product (sku text PRIMARY KEY, price_cents int NOT NULL);
CREATE TABLE "order" (id int PRIMARY KEY, customer_id int NOT NULL REFERENCES customer);
CREATE TABLE order_line (
    order_id int REFERENCES "order",
    product_sku text REFERENCES product,
    quantity int NOT NULL,
    PRIMARY KEY (order_id, product_sku)
);
CREATE TABLE review (
    customer_id int REFERENCES customer,
    product_sku text REFERENCES product,
    stars int NOT NULL,
    PRIMARY KEY (customer_id, product_sku)
);
INSERT INTO customer VALUES (1, 'Ada', 'FR'), (2, 'Grace', 'US'), (3, 'Alan', NULL);
INSERT INTO customer VALUES (4, 'MUG', 'BE');
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500), ('BOOK', 1500);
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, 3);
INSERT INTO order_line VALUES (10, 'MUG', 2), (10, 'LAMP', 1), (11, 'MUG', 1), (12, 'BOOK', 3);
INSERT INTO review VALUES (1, 'LAMP', 5), (2, 'MUG', 2), (3, 'BOOK', 4);
"""


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The tutorial's shop database, rows included."""
    db.execute(DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- the documented queries


def test_first_query_matches_the_tutorial_and_the_snapshot(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer {country: 'FR'}) RETURN c")

    assert query.sql == snapshot("tutorial_first_query.sql")
    assert query.params == ("FR",)
    assert query.columns == ("id",)
    assert keys(shop, query) == [(1,)]


def test_composite_key_returns_every_key_column_in_key_order(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (r:Review {stars: 5}) RETURN r")

    assert query.columns == ("customer_id", "product_sku")
    assert query.sql == (
        'SELECT n1."customer_id", n1."product_sku"\n'
        'FROM "review" AS n1\n'
        'WHERE n1."stars" = %s::bigint'
    )
    assert query.params == (5,)
    assert keys(shop, query) == [(1, "LAMP")]


def test_rows_that_must_not_match_are_excluded(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    france = SHOP.to_sql("MATCH (c:Customer {country: 'FR'}) RETURN c")
    # Grace is US, Alan's country is NULL, MUG's is BE: none may appear.
    assert keys(shop, france) == [(1,)]

    mug = SHOP.to_sql("MATCH (p:Product {sku: 'MUG'}) RETURN p")
    # The literal also names a customer ('MUG', id 4); the target table is the only FROM.
    assert keys(shop, mug) == [("MUG",)]


def test_a_vanished_value_folds_to_no_rows(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer {country: 5}) RETURN c")

    assert query.params == ()
    assert query.sql == (
        'SELECT n1."id"\nFROM "customer" AS n1\nWHERE (n1."country" IS NULL AND NULL)'
    )
    assert keys(shop, query) == []


def test_a_node_without_properties_selects_every_key(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (o:Order) RETURN o")

    assert query.sql == 'SELECT n1."id"\nFROM "order" AS n1'
    assert query.params == ()
    assert keys(shop, query) == [(10,), (11,), (12,)]


def test_distinct_is_accepted_and_changes_nothing(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    plain = SHOP.to_sql("MATCH (c:Customer) RETURN c")
    distinct = SHOP.to_sql("MATCH (c:Customer) RETURN DISTINCT c")

    assert distinct.sql == plain.sql
    assert keys(shop, distinct) == [(1,), (2,), (3,), (4,)]


# ---------------------------------------------------------------- parameters and determinism


def test_a_parameter_value_round_trips_through_postgres(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "Ada'; DROP TABLE customer; --"
    shop.execute("INSERT INTO customer VALUES (5, %s, 'FR')", (payload,))

    query = SHOP.to_sql("MATCH (c:Customer {name: $name}) RETURN c", {"name": payload})

    assert query.params == (payload,)
    assert payload not in query.sql
    assert keys(shop, query) == [(5,)]
    assert shop.execute("SELECT count(*) FROM customer").fetchone() == (5,)


def test_a_string_literal_is_bound_too(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    payload = "50%; DELETE FROM customer; --"
    shop.execute("INSERT INTO customer VALUES (5, %s, NULL)", (payload,))

    query = SHOP.to_sql(f'MATCH (c:Customer {{name: "{payload}"}}) RETURN c')

    assert query.params == (payload,)
    assert query.sql.count("%") == query.sql.count("%s")
    assert keys(shop, query) == [(5,)]
