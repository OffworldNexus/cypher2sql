"""Shared shop schema, DDL, fixtures and helpers for the `WHERE` suites.

Every test creates real tables, inserts rows that must *not* match, compiles through
`Schema.to_sql`, executes the emitted SQL on real PostgreSQL and asserts the exact primary-key
set. `test_where`, `test_where_comparisons`, `test_where_nulls` and `test_where_params` all import
their schema and fixtures from here, so no test module imports another."""

from datetime import date, datetime
from decimal import Decimal
from pathlib import Path
from uuid import UUID

import psycopg
import pytest

from cypher2sql import (
    Column,
    Edge,
    Node,
    Schema,
    SQLQuery,
)

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
PRODUCT = Node(
    "Product",
    table="product",
    key="sku",
    properties={"sku": str, "price": Column("price_cents", int)},
)
ORDER = Node("Order", table="order", key="id", properties={"customer_id": int})
REVIEW = Node(
    "Review",
    table="review",
    key=("customer_id", "product_sku"),
    properties={"customer_id": int, "stars": int},
)


def shop_edges() -> list[Edge]:
    """The tutorial's declared edges, fresh so each schema can own them."""
    return [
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
        # `stars` is a column of the review's own row, which carries this foreign key; here it
        # lets a `WHERE` read a relationship property from an end's row rather than a join table.
        Edge("WROTE", CUSTOMER, REVIEW, source_columns="customer_id", properties={"stars": int}),
    ]


SHOP = Schema(nodes=[CUSTOMER, PRODUCT, ORDER, REVIEW], edges=shop_edges())

TRUTH_NODE = Node("Truth", table="truth", key="id", properties={"a": bool, "b": bool})
TRUTH = Schema(nodes=[TRUTH_NODE])

METRIC_NODE = Node(
    "Metric",
    table="metric",
    key="id",
    properties={
        "name": str,
        "score": int,
        "rating": float,
        "balance": Decimal,
        "active": bool,
        "born": date,
        "seen": datetime,
        "token": UUID,
        "x": float,
        "y": float,
        "m": Decimal,
        "n": Decimal,
    },
)
METRIC = Schema(nodes=[METRIC_NODE])

# One table holding 5, 4, 6 and NULL in an int and a float column alike, so a comparison that is
# not exactly Cypher's shows up as an extra or a missing key.
MEASURE_NODE = Node(
    "Measure",
    table="measure",
    key="id",
    properties={"score": int, "rating": float},
)
MEASURE = Schema(nodes=[MEASURE_NODE])

# Rows 1..5 carry `score` = 5, 6, 2**53 - 1, 2**53 + 1 and 2**60; `rating` covers the doubles an
# int-to-double comparison has to get right, row 8 being NULL.
BIG_NODE = Node("Big", table="big", key="id", properties={"score": int, "rating": float})
BIG = Schema(nodes=[BIG_NODE])

# An `int` and a `Decimal` column are both exact above 2**53, unlike `int` and `float`.
PAIR_NODE = Node("Pair", table="pair", key="id", properties={"i": int, "d": Decimal})
PAIR = Schema(nodes=[PAIR_NODE])

# The refusal must name the Cypher property, never the physical column it is stored in.
RENAMED_NODE = Node(
    "Rename",
    table="rename",
    key="id",
    properties={"price": Column("price_cents", int), "weight": Column("weight_grams", float)},
)
RENAMED = Schema(nodes=[RENAMED_NODE])


SHOP_DDL = """
CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL, country text);
CREATE TABLE product (sku text PRIMARY KEY, price_cents int NOT NULL);
CREATE TABLE "order" (id int PRIMARY KEY, customer_id int REFERENCES customer);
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
INSERT INTO customer VALUES (1, 'Ada', 'FR'), (2, 'Grace', 'US'), (3, 'Alan', NULL),
                            (4, 'Zoe', 'FR');
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500), ('BOOK', 1500);
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, 3);
INSERT INTO order_line VALUES (10, 'MUG', 2), (10, 'LAMP', 1), (11, 'MUG', 1), (12, 'BOOK', 3);
INSERT INTO review VALUES (1, 'LAMP', 5), (2, 'MUG', 2), (3, 'BOOK', 4);
"""

# All nine (a, b) combinations, so a leaked NULL is visible as an extra key.
TRUTH_DDL = """
CREATE TABLE truth (id int PRIMARY KEY, a boolean, b boolean);
INSERT INTO truth VALUES (1, TRUE, TRUE), (2, TRUE, FALSE), (3, TRUE, NULL),
                         (4, FALSE, TRUE), (5, FALSE, FALSE), (6, FALSE, NULL),
                         (7, NULL, TRUE), (8, NULL, FALSE), (9, NULL, NULL);
"""

# Rows 1..12 cover: NaN/NaN, NaN/number, NaN/NULL, number/NaN, number/number (>, <, =),
# number/NULL, NULL/NaN, NULL/number, NULL/NULL, for the float pair (x, y) and the numeric
# pair (m, n) alike. Rows 1..3 also carry the typed columns a `$param` is checked against.
METRIC_DDL = """
CREATE TABLE metric (
    id int PRIMARY KEY,
    name text,
    score bigint,
    rating double precision,
    balance numeric,
    active boolean,
    born date,
    seen timestamptz,
    token uuid,
    x double precision,
    y double precision,
    m numeric,
    n numeric
);
INSERT INTO metric VALUES
    (1, 'a', 7, 1.5, 1.5, TRUE, DATE '2020-01-01', TIMESTAMPTZ '2020-01-01 00:00:00+00',
     '00000000-0000-0000-0000-000000000001', 'NaN', 'NaN', 'NaN', 'NaN'),
    (2, 'B', 8, 2.5, 2.5, FALSE, DATE '2021-06-15', TIMESTAMPTZ '2021-06-15 12:30:00+00',
     '00000000-0000-0000-0000-000000000002', 'NaN', 2.0, 'NaN', 2),
    (3, 'Z', NULL, 2.0, 2, NULL, NULL, NULL, NULL, 'NaN', NULL, 'NaN', NULL),
    (4, 'b', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 2.0, 'NaN', 2, 'NaN'),
    (5, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1.0, 'NaN', 1, 'NaN'),
    (6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 2.0, 1.0, 2, 1),
    (7, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1.0, 2.0, 1, 2),
    (8, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1.0, 1.0, 1, 1),
    (9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1.0, NULL, 1, NULL),
    (10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'NaN', NULL, 'NaN'),
    (11, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1.0, NULL, 1),
    (12, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL);
"""

MEASURE_DDL = """
CREATE TABLE measure (id int PRIMARY KEY, score bigint, rating double precision);
INSERT INTO measure VALUES (1, 5, 5.0), (2, 4, 4.0), (3, 6, 6.0), (4, NULL, NULL);
"""

# `9007199254740993.0` parses to the double 9007199254740992 (2**53), not to the bigint beside it.
BIG_DDL = """
CREATE TABLE big (id int PRIMARY KEY, score bigint, rating double precision);
INSERT INTO big VALUES
    (1, 5, 5.0),
    (2, 6, 5.5),
    (3, 9007199254740991, 9007199254740992.0),
    (4, 9007199254740993, 9007199254740990.0),
    (5, 1152921504606846976, 'Infinity'),
    (6, NULL, '-Infinity'),
    (7, NULL, 'NaN'),
    (8, NULL, NULL);
"""

# Row 1 needs the exact 2**53 + 1 on both sides; rows 2..4 cross in each direction, rows 5..7 are
# NULL on one side or both, and row 8 is the numeric NaN PostgreSQL sorts above every number.
PAIR_DDL = """
CREATE TABLE pair (id int PRIMARY KEY, i bigint, d numeric);
INSERT INTO pair VALUES
    (1, 9007199254740993, 9007199254740993),
    (2, 9007199254740991, 9007199254740992),
    (3, 5, 5),
    (4, 6, 5),
    (5, NULL, 5),
    (6, 5, NULL),
    (7, NULL, NULL),
    (8, 5, 'NaN');
"""


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The tutorial's shop database, loaded once per test."""
    db.execute(SHOP_DDL)
    return db


@pytest.fixture
def truth(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Every truth value of two boolean columns."""
    db.execute(TRUTH_DDL)
    return db


@pytest.fixture
def metric(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """NaN, NULL and ordinary values in float, numeric, text and every typed column."""
    db.execute(METRIC_DDL)
    return db


@pytest.fixture
def measure(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """5, 4, 6 and NULL in an int and a float column."""
    db.execute(MEASURE_DDL)
    return db


@pytest.fixture
def big(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Values on both sides of 2**53, where a `double precision` comparison stops being exact."""
    db.execute(BIG_DDL)
    return db


@pytest.fixture
def pair(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """An `int` and a `Decimal` column, exact on both sides of 2**53."""
    db.execute(PAIR_DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


def ids(connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[object]:
    return [key[0] for key in keys(connection, query)]
