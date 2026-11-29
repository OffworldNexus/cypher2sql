"""The shop schema, its rows and the helpers the pattern suites share.

`test_pattern_predicates` asks what a pattern predicate or an `EXISTS` body selects;
`test_pattern_refusals` asks what it refuses, what it charges against the limits and how its SQL
reads. Both compile through `Schema.to_sql` and execute on real PostgreSQL tables, so no test
module imports another.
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


def shop(limits: Limits | None = None) -> Schema:
    """The shop schema, built fresh so every `Schema` owns its own copy of the edges."""
    customer = Node(
        "Customer",
        table="customer",
        key="id",
        properties={"name": str, "country": str, "referrer_id": int},
    )
    order = Node(
        "Order",
        table="order",
        key="id",
        properties={"id": int, "customer_id": int, "total": int},
    )
    product = Node("Product", table="product", key="sku", properties={"sku": str})
    shipment = Node("Shipment", table="shipment", key="id", properties={"id": int, "order_id": int})
    cancelled = Node(
        "Cancelled", table="cancelled_order", key="id", properties={"id": int, "customer_id": int}
    )
    edges = [
        Edge("PLACED", customer, order, source_columns="customer_id"),
        # A self-reference: `(c)-[:REFERRED]->(r)` means r names c as its referrer.
        Edge("REFERRED", customer, customer, source_columns="referrer_id"),
        Edge(
            "CONTAINS",
            order,
            product,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        ),
        Edge("SHIPPED", order, shipment, source_columns="order_id"),
        Edge("CANCELLED", customer, cancelled, source_columns="customer_id"),
    ]
    return Schema(
        nodes=[customer, order, product, shipment, cancelled],
        edges=edges,
        **({"limits": limits} if limits is not None else {}),
    )


SHOP = shop()


@pytest.fixture
def db(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The shop graph: customers 1 and 2 ordered, 3-6 did not; 4's only edge is a cancellation.

    `REFERRED` runs 1 -> 2, 2 -> 4, 3 -> 5, so 1 and 2 each refer someone and 2 and 4 each have
    a referrer. Customer 6 has no edge at all. Order 10 is the only shipped order; order 13 is the
    only order with no products, so it is the row a negated pattern predicate keeps.
    """
    ddl.create_shop_tables(
        db,
        customer={
            "id": "int",
            "name": "text NOT NULL",
            "country": "text",
            "referrer_id": "int REFERENCES customer",
        },
        order={"id": "int", "customer_id": "int NOT NULL", "total": "int"},
        product={"sku": "text"},
        order_line={"order_id": "int", "product_sku": "text"},
    )
    ddl.create_table(
        db,
        "shipment",
        {"id": "int", "order_id": "int NOT NULL"},
        primary_key="id",
        constraints=[ddl.foreign_key("order_id", "order", "id")],
    )
    ddl.create_table(
        db,
        "cancelled_order",
        {"id": "int", "customer_id": "int NOT NULL"},
        primary_key="id",
        constraints=[ddl.foreign_key("customer_id", "customer", "id")],
    )
    db.execute(
        "INSERT INTO customer VALUES "
        "(1, 'Ada', 'FR', NULL), (2, 'Grace', 'US', 1), (3, 'Alan', NULL, NULL), "
        "(4, 'Hopper', 'FR', 2), (5, 'Edsger', 'US', 3), (6, 'Barbara', 'DE', NULL)"
    )
    db.execute('INSERT INTO "order" VALUES (10, 1, 100), (11, 1, 5), (12, 2, 250), (13, 2, 7)')
    db.execute("INSERT INTO product VALUES ('p1'), ('p2'), ('p3')")
    db.execute("INSERT INTO order_line VALUES (10, 'p1'), (10, 'p2'), (11, 'p3'), (12, 'p1')")
    db.execute("INSERT INTO shipment VALUES (100, 10)")
    db.execute("INSERT INTO cancelled_order VALUES (1000, 4)")
    return db


def keys(db: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[tuple[object, ...]]:
    """Run one compiled query and return its keys sorted, the exact set a rewrite must match."""
    return sorted(db.execute(query.sql, query.params).fetchall())
