"""Shared shop schema, DDL, fixtures and helpers for the `WHERE` suites.

Every test creates real tables, inserts rows that must *not* match, compiles through
`Schema.to_sql`, executes the emitted SQL on real PostgreSQL and asserts the exact primary-key
set. `test_where`, `test_where_comparisons`, `test_where_nulls` and `test_where_params` all import
their schema and fixtures from here, so no test module imports another."""

from datetime import UTC, date, datetime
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
from tests import ddl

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


PLACED = Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")
CONTAINS = Edge(
    "CONTAINS",
    ORDER,
    PRODUCT,
    source_columns="order_id",
    target_columns="product_sku",
    table="order_line",
    properties={"quantity": int},
)
# `stars` is a column of the review's own row, which carries this foreign key; here it
# lets a `WHERE` read a relationship property from an end's row rather than a join table.
WROTE = Edge("WROTE", CUSTOMER, REVIEW, source_columns="customer_id", properties={"stars": int})


def shop_edges() -> list[Edge]:
    """The tutorial's declared edges; `Schema` copies its own from them."""
    return [PLACED, CONTAINS, WROTE]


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


def create_shop_tables(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """The tutorial's shop tables, empty, built through `tests.ddl`.

    `load_shop` inserts its handful of rows here; the performance fixture of `tests/perf_fixture`
    loads bulk rows into the same tables, so both describe one shop.
    """
    ddl.create_node_table(db, CUSTOMER, {"id": "int", "name": "text NOT NULL", "country": "text"})
    ddl.create_node_table(db, PRODUCT, {"sku": "text", "price_cents": "int NOT NULL"})
    ddl.create_node_table(
        db,
        ORDER,
        {"id": "int", "customer_id": "int"},
        constraints=[ddl.foreign_key("customer_id", CUSTOMER.table, CUSTOMER.key)],
    )
    ddl.create_table(
        db,
        "order_line",
        {"order_id": "int", "product_sku": "text", "quantity": "int NOT NULL"},
        primary_key=("order_id", "product_sku"),
        constraints=[
            ddl.foreign_key("order_id", ORDER.table, ORDER.key),
            ddl.foreign_key("product_sku", PRODUCT.table, PRODUCT.key),
        ],
    )
    ddl.create_node_table(
        db,
        REVIEW,
        {"customer_id": "int", "product_sku": "text", "stars": "int NOT NULL"},
        constraints=[
            ddl.foreign_key("customer_id", CUSTOMER.table, CUSTOMER.key),
            ddl.foreign_key("product_sku", PRODUCT.table, PRODUCT.key),
        ],
    )


def load_shop(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """The tutorial's shop tables and rows, built through `tests.ddl`."""
    create_shop_tables(db)
    ddl.insert_rows(
        db,
        CUSTOMER.table,
        [(1, "Ada", "FR"), (2, "Grace", "US"), (3, "Alan", None), (4, "Zoe", "FR")],
    )
    ddl.insert_rows(db, PRODUCT.table, [("MUG", 900), ("LAMP", 4500), ("BOOK", 1500)])
    ddl.insert_rows(db, ORDER.table, [(10, 1), (11, 2), (12, 3)])
    ddl.insert_rows(
        db,
        "order_line",
        [(10, "MUG", 2), (10, "LAMP", 1), (11, "MUG", 1), (12, "BOOK", 3)],
    )
    ddl.insert_rows(db, REVIEW.table, [(1, "LAMP", 5), (2, "MUG", 2), (3, "BOOK", 4)])


def load_truth(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """All nine (a, b) combinations, so a leaked NULL is visible as an extra key."""
    ddl.create_node_table(db, TRUTH_NODE, {"id": "int", "a": "boolean", "b": "boolean"})
    ddl.insert_rows(
        db,
        TRUTH_NODE.table,
        [
            (1, True, True),
            (2, True, False),
            (3, True, None),
            (4, False, True),
            (5, False, False),
            (6, False, None),
            (7, None, True),
            (8, None, False),
            (9, None, None),
        ],
    )


def load_metric(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """Rows 1..12 cover every NaN/NULL/value pairing, plus the typed columns a `$param` meets."""
    ddl.create_node_table(
        db,
        METRIC_NODE,
        {
            "id": "int",
            "name": "text",
            "score": "bigint",
            "rating": "double precision",
            "balance": "numeric",
            "active": "boolean",
            "born": "date",
            "seen": "timestamptz",
            "token": "uuid",
            "x": "double precision",
            "y": "double precision",
            "m": "numeric",
            "n": "numeric",
        },
    )
    nan = float("nan")
    ddl.insert_rows(
        db,
        METRIC_NODE.table,
        [
            (
                1,
                "a",
                7,
                1.5,
                Decimal("1.5"),
                True,
                date(2020, 1, 1),
                datetime(2020, 1, 1, tzinfo=UTC),
                UUID("00000000-0000-0000-0000-000000000001"),
                nan,
                nan,
                Decimal("NaN"),
                Decimal("NaN"),
            ),
            (
                2,
                "B",
                8,
                2.5,
                Decimal("2.5"),
                False,
                date(2021, 6, 15),
                datetime(2021, 6, 15, 12, 30, tzinfo=UTC),
                UUID("00000000-0000-0000-0000-000000000002"),
                nan,
                2.0,
                Decimal("NaN"),
                Decimal("2"),
            ),
            (
                3,
                "Z",
                None,
                2.0,
                Decimal("2"),
                None,
                None,
                None,
                None,
                nan,
                None,
                Decimal("NaN"),
                None,
            ),
            (
                4,
                "b",
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                2.0,
                nan,
                Decimal("2"),
                Decimal("NaN"),
            ),
            (
                5,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                1.0,
                nan,
                Decimal("1"),
                Decimal("NaN"),
            ),
            (
                6,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                2.0,
                1.0,
                Decimal("2"),
                Decimal("1"),
            ),
            (
                7,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                1.0,
                2.0,
                Decimal("1"),
                Decimal("2"),
            ),
            (
                8,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                None,
                1.0,
                1.0,
                Decimal("1"),
                Decimal("1"),
            ),
            (9, None, None, None, None, None, None, None, None, 1.0, None, Decimal("1"), None),
            (10, None, None, None, None, None, None, None, None, None, nan, None, Decimal("NaN")),
            (11, None, None, None, None, None, None, None, None, None, 1.0, None, Decimal("1")),
            (12, None, None, None, None, None, None, None, None, None, None, None, None),
        ],
    )


def load_measure(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """5, 4, 6 and NULL in an int and a float column."""
    ddl.create_node_table(db, MEASURE_NODE, {"id": "int", "score": "bigint", "rating": "float8"})
    ddl.insert_rows(
        db, MEASURE_NODE.table, [(1, 5, 5.0), (2, 4, 4.0), (3, 6, 6.0), (4, None, None)]
    )


def load_big(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """Values on both sides of 2**53, where a `double precision` comparison stops being exact."""
    ddl.create_node_table(db, BIG_NODE, {"id": "int", "score": "bigint", "rating": "float8"})
    ddl.insert_rows(
        db,
        BIG_NODE.table,
        [
            (1, 5, 5.0),
            (2, 6, 5.5),
            (3, 9007199254740991, 9007199254740992.0),
            (4, 9007199254740993, 9007199254740990.0),
            (5, 1152921504606846976, float("inf")),
            (6, None, float("-inf")),
            (7, None, float("nan")),
            (8, None, None),
        ],
    )


def load_pair(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """An `int` and a `Decimal` column, exact on both sides of 2**53."""
    ddl.create_node_table(db, PAIR_NODE, {"id": "int", "i": "bigint", "d": "numeric"})
    ddl.insert_rows(
        db,
        PAIR_NODE.table,
        [
            (1, 9007199254740993, Decimal("9007199254740993")),
            (2, 9007199254740991, Decimal("9007199254740992")),
            (3, 5, Decimal("5")),
            (4, 6, Decimal("5")),
            (5, None, Decimal("5")),
            (6, 5, None),
            (7, None, None),
            (8, 5, Decimal("NaN")),
        ],
    )


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The tutorial's shop database, loaded once per test."""
    load_shop(db)
    return db


@pytest.fixture
def truth(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Every truth value of two boolean columns."""
    load_truth(db)
    return db


@pytest.fixture
def metric(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """NaN, NULL and ordinary values in float, numeric, text and every typed column."""
    load_metric(db)
    return db


@pytest.fixture
def measure(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """5, 4, 6 and NULL in an int and a float column."""
    load_measure(db)
    return db


@pytest.fixture
def big(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Values on both sides of 2**53, where a `double precision` comparison stops being exact."""
    load_big(db)
    return db


@pytest.fixture
def pair(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """An `int` and a `Decimal` column, exact on both sides of 2**53."""
    load_pair(db)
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
