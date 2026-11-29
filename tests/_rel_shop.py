"""Shared relationship schemas, DDL, fixtures and helpers for the relationship suites.

Every test creates real tables, inserts rows that must *not* match (the wrong direction, the other
orientation, the extra row uniqueness forbids), compiles through `Schema.to_sql` and executes the
emitted SQL, asserting the exact set of primary keys. `test_rel_edges` and `test_rel_paths` import
their schema and fixtures from here, so no test module imports another."""

from __future__ import annotations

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

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
PRODUCT = Node(
    "Product",
    table="product",
    key="sku",
    properties={"sku": str, "price": Column("price_cents", int)},
)
ORDER = Node("Order", table="order", key="id")
REVIEW = Node(
    "Review",
    table="review",
    key=("customer_id", "product_sku"),
    properties={"stars": int, "note": str},
)
GHOST = Node("Ghost", table="ghost", key="id")
EMPLOYEE = Node("Employee", table="employee", key="id")
WISHLIST = Node("Wishlist", table="wishlist", key="id")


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
        Edge("WROTE", CUSTOMER, REVIEW, source_columns="customer_id"),
    ]


SHOP = Schema(
    nodes=[CUSTOMER, PRODUCT, ORDER, REVIEW, GHOST],
    edges=shop_edges(),
)

STAFF = Schema(
    nodes=[EMPLOYEE],
    edges=[
        Edge("MANAGES", EMPLOYEE, EMPLOYEE, source_columns="manager_id"),
        Edge("MENTORS", EMPLOYEE, EMPLOYEE, source_columns="mentor_id"),
    ],
)


# Two shortest paths of length two relate Customer and Product: through order_line and through
# wishlist_line. The first path is declared first, so it is the first OR branch.
def catalogue_edges() -> list[Edge]:
    """The two equal-length paths from Customer to Product, in declaration order."""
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
        Edge("COVETS", CUSTOMER, WISHLIST, source_columns="customer_id"),
        Edge(
            "OFFERS",
            WISHLIST,
            PRODUCT,
            source_columns="wishlist_id",
            target_columns="product_sku",
            table="wishlist_line",
        ),
    ]


CATALOGUE = Schema(
    nodes=[CUSTOMER, PRODUCT, ORDER, WISHLIST],
    edges=catalogue_edges(),
)

# A self-type join table (both orientations possible) and a self-type foreign key (carrier is the
# target's own row): the two shapes that need an undirected OR and a correlated alias.
PERSON = Node("Person", table="person", key="id")
FRIENDSHIP = Schema(
    nodes=[PERSON],
    edges=[
        Edge(
            "FRIEND",
            PERSON,
            PERSON,
            source_columns="a_id",
            target_columns="b_id",
            table="friendship",
            properties={"since": int},
        ),
        Edge("KNOWS", PERSON, PERSON, source_columns="knows_id"),
    ],
)

# A join table with its own key can hold two rows for the same endpoint pair, so a relationship
# property must be read from the matching row, never from either node's table.
ADDED = Edge(
    "ADDED",
    ORDER,
    PRODUCT,
    source_columns="order_id",
    target_columns="product_sku",
    table="basket_line",
    properties={"quantity": int},
    key="line_id",
)
BASKET = Schema(nodes=[ORDER, PRODUCT], edges=[ADDED])

# A foreign key lives in one end's row; the no-edge hint must name that FK column, never the key
# it points at, whether the FK is declared on the source side or the target side.
A_NODE = Node("A", table="a", key="id")
B_NODE = Node("B", table="b", key="id", properties={"a_id": int, "owner_id": int})
C_NODE = Node("C", table="c", key="id")
TARGET_FK = Schema(
    nodes=[A_NODE, B_NODE, C_NODE],
    edges=[Edge("AB", A_NODE, B_NODE, source_columns="a_id")],
)
SOURCE_FK = Schema(
    nodes=[A_NODE, B_NODE, C_NODE],
    edges=[Edge("OWNS", B_NODE, A_NODE, target_columns="owner_id")],
)

PERSON_DDL = """
CREATE TABLE person (id int PRIMARY KEY, knows_id int REFERENCES person);
CREATE TABLE friendship (
    a_id int REFERENCES person,
    b_id int REFERENCES person,
    since int NOT NULL,
    PRIMARY KEY (a_id, b_id)
);
INSERT INTO person VALUES (1, NULL), (2, 1), (3, 2), (4, NULL);
INSERT INTO friendship VALUES (1, 2, 2000), (2, 3, 2001), (1, 3, 2002);
"""


@pytest.fixture
def people(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Self-type edges: a friendship join table and a knowing foreign key."""
    db.execute(PERSON_DDL)
    return db


# The shop's review carries a note column here; its row of `DDL` above lists one per key.
SHOP_REVIEW = {"customer_id": "int", "product_sku": "text", "stars": "int NOT NULL", "note": "text"}

SHOP_ROWS = """
INSERT INTO customer VALUES (1, 'Ada', 'FR'), (2, 'Grace', 'US'), (3, 'Alan', NULL),
                            (4, 'Zoe', 'FR');
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500), ('BOOK', 1500);
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, NULL);
INSERT INTO order_line VALUES (10, 'MUG', 2), (10, 'LAMP', 1), (11, 'MUG', 1), (12, 'BOOK', 3);
INSERT INTO review VALUES (1, 'LAMP', 5, 'gift'), (2, 'MUG', 2, 'plain'), (3, 'BOOK', 4, 'gift');
INSERT INTO employee VALUES (1, NULL, NULL), (2, 1, 1), (3, NULL, NULL), (4, 3, NULL),
                            (5, NULL, NULL);
INSERT INTO ghost VALUES (1);
"""


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The tutorial's shop database plus the edge-case rows, loaded once per test."""
    ddl.create_shop_tables(db, review=SHOP_REVIEW)
    ddl.create_table(
        db,
        "employee",
        {"id": "int", "manager_id": "int", "mentor_id": "int"},
        primary_key="id",
        constraints=[
            ddl.foreign_key("manager_id", "employee", "id"),
            ddl.foreign_key("mentor_id", "employee", "id"),
        ],
    )
    ddl.create_table(db, "ghost", {"id": "int"}, primary_key="id")
    db.execute(SHOP_ROWS)
    return db


CATALOGUE_ROWS = """
INSERT INTO customer VALUES (1, 'Ada'), (2, 'Grace'), (3, 'Zoe');
INSERT INTO product VALUES ('MUG'), ('BOOK'), ('LAMP'), ('PEN'), ('ERASER');
INSERT INTO "order" VALUES (10, 1), (11, NULL);
INSERT INTO order_line VALUES (10, 'MUG'), (11, 'PEN');
INSERT INTO wishlist VALUES (20, 2), (21, 3), (22, NULL);
INSERT INTO wishlist_line VALUES (20, 'BOOK'), (21, 'LAMP'), (22, 'ERASER');
"""


@pytest.fixture
def catalogue(
    db: psycopg.Connection[tuple[object, ...]],
) -> psycopg.Connection[tuple[object, ...]]:
    """Two equal-length paths between Customer and Product, with rows only one path reaches."""
    ddl.create_shop_tables(
        db,
        include=("customer", "product", "order", "order_line"),
        customer={"id": "int", "name": "text NOT NULL"},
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
    db.execute(CATALOGUE_ROWS)
    return db


BASKET_ROWS = """
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500);
INSERT INTO "order" VALUES (10), (11);
INSERT INTO basket_line VALUES (1, 10, 'MUG', 2), (2, 10, 'MUG', 5), (3, 11, 'LAMP', 4);
"""


@pytest.fixture
def basket(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """A keyed join table with two rows for one pair and one row for another."""
    ddl.create_shop_tables(db, include=("product", "order"), order={"id": "int"})
    ddl.create_table(
        db,
        "basket_line",
        {"line_id": "int", "order_id": "int", "product_sku": "text", "quantity": "int NOT NULL"},
        primary_key="line_id",
        constraints=[
            ddl.foreign_key("order_id", "order", "id"),
            ddl.foreign_key("product_sku", "product", "sku"),
        ],
    )
    db.execute(BASKET_ROWS)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())
