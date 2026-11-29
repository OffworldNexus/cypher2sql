"""Shared schemas, DDL, fixtures and helpers for the variable-length suites.

`test_var_length` pins the bounded expansions and the refusals, `test_var_length_walk` the walk
tiers; both import their schema, their rows and these helpers from here, so no test module imports
another. Every test compiles through `Schema.to_sql`, executes the emitted SQL on real tables and
asserts the exact primary-key set.
"""

from __future__ import annotations

import psycopg
import pytest

from cypher2sql import (
    Edge,
    Limits,
    Node,
    Schema,
    SQLQuery,
)
from tests import ddl

NODE = Node("Node", table="node", key="id", properties={"id": int})
GHOST = Node("Ghost", table="ghost", key="id")

# `NEXT` is a foreign key in the target's row; `LINK` is a join table with a row of its own, so
# the same row cannot be walked twice in one path.
STEP = Schema(
    nodes=[NODE],
    edges=[
        Edge("NEXT", NODE, NODE, source_columns="next_id"),
        Edge("LINK", NODE, NODE, source_columns="from_id", target_columns="to_id", table="link"),
    ],
)
STEP_WITH_GHOST = Schema(
    nodes=[NODE, GHOST],
    edges=[
        Edge("NEXT", NODE, NODE, source_columns="next_id"),
        Edge("LINK", NODE, NODE, source_columns="from_id", target_columns="to_id", table="link"),
    ],
)

DDL = """
CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
CREATE TABLE link (
    from_id int REFERENCES node,
    to_id int REFERENCES node,
    PRIMARY KEY (from_id, to_id)
);
CREATE TABLE ghost (id int PRIMARY KEY);
INSERT INTO node VALUES (1, NULL), (2, 1), (3, 2), (4, 3), (5, NULL), (6, 5), (7, 7);
INSERT INTO link VALUES (1, 2), (2, 3), (3, 4), (2, 1), (7, 7);
INSERT INTO ghost VALUES (99);
"""


@pytest.fixture
def chain(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """A chain 1-2-3-4, an unrelated chain 5-6, a self-loop 7, and a join-table graph."""
    db.execute(DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


CUSTOMER = Node("Customer", table="customer", key="id")
PRODUCT = Node("Product", table="product", key="sku")
ORDER = Node("Order", table="order", key="id")
WISHLIST = Node("Wishlist", table="wishlist", key="id")

COMPOSED = Schema(
    nodes=[CUSTOMER, PRODUCT, ORDER, WISHLIST],
    edges=[
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        ),
        Edge("COVETS", CUSTOMER, WISHLIST, source_columns="customer_id"),
        Edge(
            "OFFERS",
            WISHLIST,
            PRODUCT,
            source_columns="wishlist_id",
            target_columns="product_sku",
            table="wishlist_line",
        ),
        Edge(
            "LINK",
            PRODUCT,
            PRODUCT,
            source_columns="from_sku",
            target_columns="to_sku",
            table="product_link",
        ),
    ],
)

COMPOSED_ROWS = """
INSERT INTO customer VALUES (1), (2), (3);
INSERT INTO product VALUES ('MUG'), ('LAMP'), ('BOOK'), ('ERASER');
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, 3);
INSERT INTO order_line VALUES (10, 'MUG'), (11, 'LAMP'), (12, 'ERASER');
INSERT INTO wishlist VALUES (20, 1), (21, 2);
INSERT INTO wishlist_line VALUES (20, 'LAMP'), (21, 'BOOK');
INSERT INTO product_link VALUES ('MUG', 'LAMP'), ('LAMP', 'BOOK');
"""


def load_composed(db: psycopg.Connection[tuple[object, ...]]) -> None:
    """The composed-path graph: a customer reaches a product by an order and by a wishlist."""
    ddl.create_shop_tables(
        db,
        include=("customer", "product", "order", "order_line"),
        customer={"id": "int"},
        product={"sku": "text"},
        order_line={"order_id": "int", "product_sku": "text"},
    )
    ddl.create_table(
        db,
        "wishlist",
        {"id": "int", "customer_id": "int"},
        primary_key="id",
        constraints=[ddl.foreign_key("customer_id", "customer", "id")],
    )
    ddl.create_table(
        db,
        "wishlist_line",
        {"wishlist_id": "int", "product_sku": "text"},
        primary_key=("wishlist_id", "product_sku"),
        constraints=[
            ddl.foreign_key("wishlist_id", "wishlist", "id"),
            ddl.foreign_key("product_sku", "product", "sku"),
        ],
    )
    ddl.create_table(
        db,
        "product_link",
        {"from_sku": "text", "to_sku": "text"},
        primary_key=("from_sku", "to_sku"),
        constraints=[
            ddl.foreign_key("from_sku", "product", "sku"),
            ddl.foreign_key("to_sku", "product", "sku"),
        ],
    )
    db.execute(COMPOSED_ROWS)


RECURSIVE = Schema(
    nodes=[NODE],
    edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
    limits=Limits(open_path_length=3),
)
# `LINK` stays a join expansion (`*1..1`); `NEXT*1..4` is 16 joins, past this budget, so it is
# a recursive walk in the same pattern.
TIGHT = Schema(
    nodes=[NODE],
    edges=[
        Edge("NEXT", NODE, NODE, source_columns="next_id"),
        Edge("LINK", NODE, NODE, source_columns="from_id", target_columns="to_id", table="link"),
    ],
    limits=Limits(open_path_length=4, max_pattern_size=8),
)
