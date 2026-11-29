"""The tutorial shop at benchmark size, built in a real PostgreSQL database.

`docs/performance.md` measures five shapes against this fixture; `tests/perf_report.py` does the
measuring and prints the document's table, and `tests/test_explain.py` asserts the plan
invariants those numbers rest on. One command builds the fixture in a scratch database and
prints the table (it drops and recreates the tables, so point it somewhere disposable):

    createdb shop_perf
    PGDATABASE=shop_perf uv run python -m tests.perf_fixture

The shop's declarations and its tables come from the shared test shop (`tests/_shop.py`) and
`tests/ddl.py`; only the bulk rows live here. Row counts are in `SIZES` and the data is
deterministic — the same database gets the same rows, so plans are comparable across runs.

The tutorial's `customer.country` and `product.sku` columns keep the database's default
collation. The emitter compares every text value with `COLLATE "C"` (see "Strings and
collation" in `docs/api.md`), so on a database whose default collation is not `C` those
columns need the matching expression index, which `collation_c_indexes` creates and
`build_fixture` applies by default. `build_fixture(conn, collation_c=False)` builds the other
case — the tutorial's plain `CREATE INDEX customer_country ON customer (country)` — which is
what a reader gets before adding the expression index; `tests/test_explain.py` measures that
too.
"""

from __future__ import annotations

import sys
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Final

import psycopg

from cypher2sql import Edge, Limits, Schema
from tests import ddl
from tests._shop import CONTAINS, CUSTOMER, ORDER, PRODUCT, SHOP

#: Row counts of the fixture. They scale together: 5 orders per customer, 2 lines per order.
SIZES: Final[Mapping[str, int]] = {
    "customer": 10_000,
    "order": 50_000,
    "order_line": 100_000,
    "product": 10_000,
    "review": 20_000,
    "substitute": 20_000,
}

#: The tutorial's `SUBSTITUTE` link: a product's alternatives, for the recursive-walk shape.
SUBSTITUTE: Final = Edge(
    "SUBSTITUTE",
    PRODUCT,
    PRODUCT,
    source_columns="product_sku",
    target_columns="alternative_sku",
    table="substitute",
)


#: One relationship type per alternative between `:Customer` and `:Order`. A schema declaring
#: one type per alternative reaches `max_inferred_paths` (32) exactly, so the emitted `OR EXISTS`
#: list is the widest the default limits allow. The types all name the same foreign key — a
#: stress fixture, not a realistic shop; a schema with 32 real link tables looks identical to
#: the binder, which only reads labels.
def alternatives(count: int = 32) -> tuple[Edge, ...]:
    """`count` declared relationship types between `:Customer` and `:Order`, one per alternative."""
    return tuple(
        Edge(f"PLACED{index:02d}", CUSTOMER, ORDER, source_columns="customer_id")
        for index in range(1, count + 1)
    )


#: The alternative count the inferred-path shape declares; also the default `max_inferred_paths`.
ALTERNATIVES: Final = alternatives()


def cap_shop(count: int = len(ALTERNATIVES)) -> Schema:
    """The inferred-path schema, declaring `count` alternatives between `:Customer` and `:Order`."""
    return Schema(
        nodes=[CUSTOMER, PRODUCT, ORDER],
        edges=[*alternatives(count), CONTAINS],
        # Each inferred alternative is charged 3 pattern elements, so the default 32-join budget
        # admits far fewer than 32 alternatives. Raise it until the widest alternative list the
        # default `max_inferred_paths` allows fits; `test_explain` proves a 33rd raises that limit.
        limits=Limits(max_pattern_size=200),
    )


#: The inferred-path shape's schema: as many alternatives as the default `max_inferred_paths`.
CAP_SHOP: Final = cap_shop()

#: `*1..3` stands for 1+3+5 = 9 joins; with a 5-join budget it is above the join tier, so it
#: compiles to the one `WITH RECURSIVE` walk the recursive shape measures.
SHELF: Final = Schema(nodes=[PRODUCT], edges=[SUBSTITUTE], limits=Limits(max_pattern_size=5))


@dataclass(frozen=True, slots=True)
class Shape:
    """One measured query: the schema, the Cypher text and its bound parameters."""

    name: str
    schema: Schema
    cypher: str
    params: Mapping[str, object]


#: The shapes `docs/performance.md` reports, in table order. The last two are the same walk:
#: one with the target open, matched against the endpoint set, and one with the target pinned by
#: a parameter. Both evaluate the recursive CTE once; the pinned one matches one candidate row.
SHAPES: Final[tuple[Shape, ...]] = (
    Shape(
        "simple match, selective filter",
        SHOP,
        "MATCH (c:Customer {country: $country}) RETURN c",
        {"country": "FR"},
    ),
    Shape(
        "two typed hops (join tier)",
        SHOP,
        "MATCH (c:Customer {country: $country})-[:PLACED]->(:Order)-[:CONTAINS]->(p:Product) "
        "RETURN p",
        {"country": "FR"},
    ),
    Shape(
        "untyped inferred path, 32 alternatives (max_inferred_paths)",
        CAP_SHOP,
        "MATCH (c:Customer {country: $country})--(p:Product {sku: $sku}) RETURN p",
        {"country": "FR", "sku": "MUG"},
    ),
    Shape(
        "recursive [*1..3] walk (WITH RECURSIVE)",
        SHELF,
        "MATCH (p:Product {sku: $sku})-[:SUBSTITUTE*1..3]->(alt:Product) RETURN alt",
        {"sku": "MUG"},
    ),
    Shape(
        "recursive walk, pinned target (WITH RECURSIVE)",
        SHELF,
        "MATCH (p:Product {sku: $sku})-[:SUBSTITUTE*1..3]->(alt:Product {sku: $to}) RETURN alt",
        # The fixture's substitution rows are deterministic: MUG has SKU-00018 (and SKU-07920).
        {"sku": "MUG", "to": "SKU-00018"},
    ),
)

#: Bound server-side so a pathological plan fails as a test error, never hangs the suite.
STATEMENT_TIMEOUT: Final = "120s"
LOCK_TIMEOUT: Final = "10s"

_TABLES: Final = tuple(SIZES)

# Every insert binds its cardinality as a parameter and derives keys with `mod()`, so no row
# count is ever spliced into SQL text and no literal `%` reaches psycopg's placeholder parser.
_INSERT_CUSTOMER: Final = """
INSERT INTO customer (id, name, country)
SELECT i, 'customer-' || i,
       CASE WHEN mod(i - 1, 100) = 0 THEN 'FR'
            WHEN mod(i, 20) = 0 THEN NULL
            ELSE (ARRAY['US', 'DE', 'NL'])[1 + mod(i, 3)] END
FROM generate_series(1, %s::int) AS i
"""

_INSERT_PRODUCT: Final = """
INSERT INTO product (sku, price_cents)
SELECT CASE WHEN i = 1 THEN 'MUG' ELSE 'SKU-' || lpad(i::text, 5, '0') END,
       100 + mod(i * 37, 9000)
FROM generate_series(1, %s::int) AS i
"""

_INSERT_ORDER: Final = """
INSERT INTO "order" (id, customer_id)
SELECT i, 1 + mod(i - 1, %s::int) FROM generate_series(1, %s::int) AS i
"""

_INSERT_ORDER_LINE: Final = """
INSERT INTO order_line (order_id, product_sku, quantity)
SELECT o, CASE WHEN p = 1 THEN 'MUG' ELSE 'SKU-' || lpad(p::text, 5, '0') END, 1 + mod(o + k, 5)
FROM generate_series(1, %s::int) AS o,
     generate_series(0, 1) AS k,
     LATERAL (
         SELECT CASE WHEN o = 1 AND k = 0 THEN 1
                     ELSE 1 + mod(o * 37 + k * 7919, %s::int) END AS p
     ) AS pick
"""

_INSERT_REVIEW: Final = """
INSERT INTO review (customer_id, product_sku, stars)
SELECT c, CASE WHEN p = 1 THEN 'MUG' ELSE 'SKU-' || lpad(p::text, 5, '0') END, 1 + mod(c, 5)
FROM generate_series(1, %s::int) AS c,
     generate_series(0, 1) AS k,
     LATERAL (SELECT 1 + mod(c * 13 + k * 7919, %s::int) AS p) AS pick
"""

_INSERT_SUBSTITUTE: Final = """
INSERT INTO substitute (product_sku, alternative_sku)
SELECT CASE WHEN s = 1 THEN 'MUG' ELSE 'SKU-' || lpad(s::text, 5, '0') END,
       CASE WHEN a = 1 THEN 'MUG' ELSE 'SKU-' || lpad(a::text, 5, '0') END
FROM generate_series(1, %s::int) AS s,
     generate_series(0, 1) AS k,
     LATERAL (SELECT 1 + mod(s * 17 + k * 7919, %s::int) AS a) AS pick
"""

#: The foreign-key and walk-side indexes the shapes need; the expression indexes are separate.
_INDEXES: Final = """
CREATE INDEX order_customer_id ON "order" (customer_id);
CREATE INDEX order_line_product_sku ON order_line (product_sku);
CREATE INDEX substitute_product_sku ON substitute (product_sku);
CREATE INDEX substitute_alternative_sku ON substitute (alternative_sku);
"""

_COUNTRY_INDEX_C: Final = (
    'CREATE INDEX IF NOT EXISTS customer_country_c ON customer ((country COLLATE "C"))'
)
_SKU_INDEX_C: Final = 'CREATE INDEX IF NOT EXISTS product_sku_c ON product ((sku COLLATE "C"))'
_COUNTRY_INDEX_PLAIN: Final = "CREATE INDEX customer_country ON customer (country)"


def apply_timeouts(conn: psycopg.Connection[tuple[object, ...]]) -> None:
    """Bound this session's statement and lock waits, so a bad plan fails instead of hanging."""
    conn.execute(f"SET statement_timeout = '{STATEMENT_TIMEOUT}'")
    conn.execute(f"SET lock_timeout = '{LOCK_TIMEOUT}'")


def collation_c_indexes(conn: psycopg.Connection[tuple[object, ...]]) -> None:
    """Create the expression indexes that let `COLLATE "C"` comparisons use an index.

    Idempotent, so the fixture, the document and `tests/test_explain.py` can each call it on a
    database that may already have them.
    """
    conn.execute(_COUNTRY_INDEX_C)
    conn.execute(_SKU_INDEX_C)


def build_fixture(
    conn: psycopg.Connection[tuple[object, ...]], *, collation_c: bool = True
) -> None:
    """Drop and recreate the fixture, load `SIZES` rows, create its indexes and `ANALYZE`.

    `collation_c=False` builds the pre-fix case instead: a plain index on `customer.country` and
    no expression index on the text key. Both cases are valid SQL; only the first one can serve
    the emitter's `COLLATE "C"` comparisons on a non-`C` database.
    """
    apply_timeouts(conn)
    quoted = ", ".join(ddl.quote(table) for table in _TABLES)
    conn.execute(f"DROP TABLE IF EXISTS {quoted} CASCADE")
    ddl.create_shop_tables(conn)
    ddl.create_table(
        conn,
        SUBSTITUTE.table,
        {"product_sku": "text", "alternative_sku": "text"},
        primary_key=("product_sku", "alternative_sku"),
        constraints=[
            ddl.foreign_key("product_sku", PRODUCT.table, PRODUCT.key),
            ddl.foreign_key("alternative_sku", PRODUCT.table, PRODUCT.key),
        ],
    )
    conn.execute(_INSERT_CUSTOMER, (SIZES["customer"],))
    conn.execute(_INSERT_PRODUCT, (SIZES["product"],))
    conn.execute(_INSERT_ORDER, (SIZES["customer"], SIZES["order"]))
    conn.execute(_INSERT_ORDER_LINE, (SIZES["order"], SIZES["product"]))
    conn.execute(_INSERT_REVIEW, (SIZES["customer"], SIZES["product"]))
    conn.execute(_INSERT_SUBSTITUTE, (SIZES["product"], SIZES["product"]))
    conn.execute(_INDEXES)
    if collation_c:
        collation_c_indexes(conn)
    else:
        conn.execute(_COUNTRY_INDEX_PLAIN)
    conn.execute("ANALYZE")


def main() -> int:
    """Rebuild the fixture in `$PGDATABASE`, measure it and print the document's table."""
    from tests.perf_report import report  # measurement lives beside the builder, not in it

    with psycopg.connect(autocommit=True) as conn:
        build_fixture(conn)
        print(report(conn))
    return 0


if __name__ == "__main__":
    sys.exit(main())
