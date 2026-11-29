"""The six measured query shapes: our Cypher, Neo4j's Cypher and the parameters both receive.

The two statements of a shape live in one `Shape` row, so changing one without the other is a
visible edit to the same literal pair; `tests/test_bench_semantics.py` compiles ours and checks
that the labels and property names of the pair still agree. Both statements use the same
`$name` parameters, and `params` is passed to both engines (our compiler ignores extras).

Each shape returns node keys only: the primary keys of the target node type for us, and the same
key property values for Neo4j. Statements that can reach one node by several paths `RETURN
DISTINCT`, because our compiler returns a key set while Neo4j would otherwise return one row per
path.

Shape 4 is the untyped depth-3 walk. Our `-[*1..3]-` walks every declared edge; Neo4j walks every
relationship type. The Neo4j graph holds exactly the declared edges, so the two searches reach the
same nodes, and the equality check proves it on the small dataset.

The shop declarations below name the columns `dataset.py` loads. `Product.price` is a `Column`
over `price_cents`; the Neo4j statement stores the same property as an integer cent count, so
neither side compares a float.
"""

from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from typing import Final

from cypher2sql import Column, Edge, Node, Schema

CUSTOMER: Final = Node(
    "Customer",
    table="customer",
    key="id",
    properties={"id": int, "name": str, "country": str},
)
PRODUCT: Final = Node(
    "Product",
    table="product",
    key="sku",
    properties={"sku": str, "category": str, "price": Column("price_cents", int)},
)
ORDER: Final = Node(
    "Order",
    table="order",
    key="id",
    properties={"id": int, "customer_id": int},
)
REVIEW: Final = Node(
    "Review",
    table="review",
    key=("customer_id", "product_sku"),
    properties={"customer_id": int, "product_sku": str, "stars": int},
)

PLACED: Final = Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")
CONTAINS: Final = Edge(
    "CONTAINS",
    ORDER,
    PRODUCT,
    source_columns="order_id",
    target_columns="product_sku",
    table="order_line",
    properties={"quantity": int},
)
WROTE: Final = Edge(
    "WROTE",
    CUSTOMER,
    REVIEW,
    source_columns="customer_id",
    properties={"stars": int},
)

#: The declarations the measured shapes compile against. Every key column is also a declared
#: property, which is what lets a shape filter on it and what pins the text links to code points.
SHOP: Final = Schema(nodes=[CUSTOMER, PRODUCT, ORDER, REVIEW], edges=[PLACED, CONTAINS, WROTE])


@dataclass(frozen=True, slots=True)
class Shape:
    """One query kind: the number that names it, both engines' statements and their parameters.

    `keys` is the key column list both queries return; `ordered` marks the paging shape, whose
    rows are compared as an ordered list because the page itself is the answer. `budget_s` is a
    wall-clock ceiling for a shape whose cost at benchmark size is far above the others: runs that
    hit it are counted, never silently dropped.
    """

    kind: int
    name: str
    cypher: str
    neo4j: str
    params: Mapping[str, object]
    keys: tuple[str, ...]
    ordered: bool = False
    budget_s: float | None = None


SHAPES: Final[tuple[Shape, ...]] = (
    Shape(
        kind=1,
        name="single hop: one customer's orders",
        cypher="MATCH (c:Customer {id: $customer})-[:PLACED]->(o:Order) RETURN o",
        neo4j=("MATCH (c:Customer {id: $customer})-[:PLACED]->(o:Order) RETURN o.id AS key"),
        params={"customer": 7},
        keys=("id",),
    ),
    Shape(
        kind=2,
        name="join-table hop: an order's products (quantity >= 2)",
        cypher=(
            "MATCH (o:Order {id: $order})-[r:CONTAINS]->(p:Product) "
            "WHERE r.quantity >= $min RETURN p"
        ),
        neo4j=(
            "MATCH (o:Order {id: $order})-[r:CONTAINS]->(p:Product) "
            "WHERE r.quantity >= $min RETURN DISTINCT p.sku AS key"
        ),
        # Order 3's two lines hold 3 and 1, so the predicate keeps one and drops one.
        params={"order": 3, "min": 2},
        keys=("sku",),
    ),
    Shape(
        kind=3,
        name="inferred A-C-B: products bought by one country",
        cypher=(
            "MATCH (c:Customer {country: $country})-[:PLACED]->(:Order)-[:CONTAINS]->(p:Product) "
            "RETURN p"
        ),
        neo4j=(
            "MATCH (:Customer {country: $country})-[:PLACED]->(:Order)-[:CONTAINS]->(p:Product) "
            "RETURN DISTINCT p.sku AS key"
        ),
        params={"country": "FR"},
        keys=("sku",),
    ),
    Shape(
        kind=4,
        name="untyped walk: depth 3 from one customer",
        cypher="MATCH (c:Customer {id: $customer})-[*1..3]-(p:Product) RETURN p",
        neo4j=(
            "MATCH (c:Customer {id: $customer})-[*1..3]-(p:Product) RETURN DISTINCT p.sku AS key"
        ),
        params={"customer": 7},
        keys=("sku",),
        # The emitted SQL evaluates the recursive walk once per candidate product (2,000 rows)
        # and each evaluation scans order_line (400,000 rows at the large size): well over two
        # minutes here. The harness counts runs that hit this ceiling instead of dropping them.
        budget_s=15.0,
    ),
    Shape(
        kind=5,
        name="property filter: one category under a price bound",
        cypher="MATCH (p:Product {category: $category}) WHERE p.price < $bound RETURN p",
        neo4j=(
            "MATCH (p:Product {category: $category}) WHERE p.price < $bound RETURN p.sku AS key"
        ),
        params={"category": "mugs", "bound": 4_500},
        keys=("sku",),
    ),
    Shape(
        kind=6,
        name="paging: 20 customers by key, SKIP/LIMIT",
        cypher=(
            "MATCH (c:Customer {country: $country}) RETURN c ORDER BY c SKIP $skip LIMIT $limit"
        ),
        neo4j=(
            "MATCH (c:Customer {country: $country}) RETURN c.id AS key "
            "ORDER BY c.id SKIP $skip LIMIT $limit"
        ),
        params={"country": "FR", "skip": 10, "limit": 20},
        keys=("id",),
        ordered=True,
    ),
)
