"""Query-level `ORDER BY`, `SKIP` and `LIMIT` end to end on real PostgreSQL.

Every test creates the tutorial's shop tables, compiles through `Schema.to_sql`, executes the
emitted SQL and asserts the exact rows: the order for an ordered query, and the primary-key set
otherwise. The page is always a bound parameter (`%s::bigint`), so a number a caller supplies can
never enter the SQL text; a negative or oversized value is refused before emission, and a
`$param` value is never echoed in the message.

A composite key orders by every key column in key order, `DESC` reverses every column, ordering
is by the returned variable alone (a property, another variable or an expression is refused with a
hint), a text key declared as `str` is pinned to code-point order (`COLLATE "C"`), and `DISTINCT`
dedupes before the order and the page. The `SKIP $skip LIMIT $limit` tutorial query is pinned as a
SQL snapshot in `tests/snapshots/tutorial_order_limit.sql`.
"""

from __future__ import annotations

from pathlib import Path

import psycopg
import pytest

from cypher2sql import (
    Column,
    CypherSemanticError,
    CypherSyntaxError,
    Edge,
    Node,
    ParameterError,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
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
ORDER = Node("Order", table="order", key="id", properties={"id": int})
REVIEW = Node(
    "Review",
    table="review",
    key=("customer_id", "product_sku"),
    properties={"stars": int},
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

# The tutorial's rows, plus two products that make a code-point order differ from a
# case-insensitive one and a second review of the MUG so the composite key repeats a prefix.
SHOP_DDL = """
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
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500), ('BOOK', 1500), ('a', 100), ('B', 200);
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, 3);
INSERT INTO order_line VALUES (10, 'MUG', 2), (10, 'LAMP', 1), (11, 'MUG', 1), (12, 'BOOK', 3);
INSERT INTO review VALUES (1, 'LAMP', 5), (2, 'MUG', 2), (3, 'BOOK', 4), (1, 'MUG', 3);
"""


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The tutorial's shop, with the rows an order or a page has to distinguish."""
    db.execute(SHOP_DDL)
    return db


def rows(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query and return its rows exactly as PostgreSQL ordered them."""
    return connection.execute(query.sql, query.params).fetchall()


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query and return the sorted primary keys (the result is a set)."""
    return sorted(rows(connection, query))


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- single and composite keys


def test_single_key_orders_ascending(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o ORDER BY o")

    assert rows(shop, query) == [(10,), (11,), (12,)]


def test_desc_reverses_the_single_key(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o ORDER BY o DESC")

    assert rows(shop, query) == [(12,), (11,), (10,)]


def test_composite_key_orders_in_key_order(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (r:Review) RETURN r ORDER BY r")

    # Key columns are (customer_id, product_sku): customer 1's two reviews come first, by sku.
    assert rows(shop, query) == [(1, "LAMP"), (1, "MUG"), (2, "MUG"), (3, "BOOK")]


def test_composite_key_desc_reverses_every_column(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (r:Review) RETURN r ORDER BY r DESC")

    assert rows(shop, query) == [(3, "BOOK"), (2, "MUG"), (1, "MUG"), (1, "LAMP")]


# ---------------------------------------------------------------- skip and limit


def test_skip_and_limit_pick_a_window(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o ORDER BY o SKIP 1 LIMIT 1"
    )

    assert rows(shop, query) == [(11,)]


def test_skip_past_the_end_returns_nothing(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY o SKIP 99")

    assert rows(shop, query) == []


def test_limit_zero_is_valid(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (o:Order) RETURN o LIMIT 0")

    assert query.params == (0,)
    assert rows(shop, query) == []


def test_a_page_literal_is_bound_not_written(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (p:Product) RETURN p LIMIT 2")

    assert "FETCH FIRST (%s::bigint) ROWS ONLY" in query.sql
    assert query.params == (2,)
    assert "2" not in query.sql
    assert len(rows(shop, query)) == 2


def test_page_parameters_bind_in_query_order(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o ORDER BY o SKIP $skip LIMIT $limit",
        {"skip": 1, "limit": 1},
    )

    assert query.sql == snapshot("tutorial_order_limit.sql")
    assert query.params == (1, 1)
    assert rows(shop, query) == [(11,)]


# ---------------------------------------------------------------- refused page values


@pytest.mark.parametrize("clause", ["SKIP", "LIMIT"])
def test_a_negative_literal_is_a_compile_error(clause: str) -> None:
    text = f"MATCH (o:Order) RETURN o {clause} -1"

    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == f"{clause} must be a non-negative integer"
    assert caught.value.span == (text.index("-1"), len(text))


@pytest.mark.parametrize("clause", ["SKIP", "LIMIT"])
def test_a_negative_parameter_is_named_and_not_echoed(clause: str) -> None:
    text = f"MATCH (o:Order) RETURN o {clause} $page"

    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(text, {"page": -3})

    assert caught.value.reason == "parameter $page must be non-negative"
    assert "-3" not in str(caught.value)
    assert caught.value.span == (text.index("$page"), len(text))


def test_an_oversize_parameter_is_rejected_without_its_value() -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o LIMIT $page", {"page": 2**63})

    assert caught.value.reason == "parameter $page is beyond bigint"
    assert str(2**63) not in str(caught.value)
    assert caught.value.hint == "pass at most 9223372036854775807"


@pytest.mark.parametrize("value", [True, 1.5, "10", None])
def test_a_page_parameter_must_be_an_int(value: object) -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o SKIP $page", {"page": value})

    assert caught.value.reason == "parameter $page must be an integer"
    assert repr(value) not in str(caught.value)


def test_a_page_parameter_is_never_sql_text() -> None:
    payload = '1; DROP TABLE "order"'
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o SKIP $page", {"page": payload})

    assert caught.value.reason == "parameter $page must be an integer"
    assert "DROP" not in str(caught.value)


# ---------------------------------------------------------------- distinct, order and page

# A pattern whose optional side can repeat the target, so the planner emits `SELECT DISTINCT`.
DISTINCT_PRODUCTS = (
    "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
    "MATCH (o)-[:CONTAINS]->(p:Product) RETURN DISTINCT p ORDER BY p"
)


def test_distinct_dedupes_before_the_order_and_the_limit(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Ada gets a second order, so a customer can meet the optional side twice.
    shop.execute('INSERT INTO "order" VALUES (13, 1)')
    query = SHOP.to_sql(
        "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
        "MATCH (o)-[:CONTAINS]->(p:Product) RETURN DISTINCT c ORDER BY c LIMIT 2"
    )

    # Dedupe first: a LIMIT applied to the pre-dedupe rows would return customer 1 twice.
    assert query.sql.startswith("SELECT DISTINCT")
    assert 'ORDER BY n1."id"' in query.sql
    assert query.params == (2,)
    assert rows(shop, query) == [(1,), (2,)]


def test_distinct_projects_the_text_key_collated_in_the_select_list(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # PostgreSQL refuses `SELECT DISTINCT n."sku" … ORDER BY n."sku" COLLATE "C"`: the collated
    # expression must itself be in the select list, so both sides are the same operand.
    shop.execute("INSERT INTO order_line VALUES (10, 'B', 1), (11, 'a', 1)")
    query = SHOP.to_sql(DISTINCT_PRODUCTS)

    assert query.sql.startswith('SELECT DISTINCT n3."sku" COLLATE "C"')
    assert 'ORDER BY n3."sku" COLLATE "C"' in query.sql
    assert query.columns == ("sku",)
    assert rows(shop, query) == [("B",), ("BOOK",), ("LAMP",), ("MUG",), ("a",)]


def test_distinct_text_key_desc_reverses_the_collated_order(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    shop.execute("INSERT INTO order_line VALUES (10, 'B', 1), (11, 'a', 1)")
    query = SHOP.to_sql(f"{DISTINCT_PRODUCTS} DESC")

    assert query.sql.startswith('SELECT DISTINCT n3."sku" COLLATE "C"')
    assert 'ORDER BY n3."sku" COLLATE "C" DESC' in query.sql
    assert rows(shop, query) == [("a",), ("MUG",), ("LAMP",), ("BOOK",), ("B",)]


def test_distinct_text_key_pages_the_collated_order(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    shop.execute("INSERT INTO order_line VALUES (10, 'B', 1), (11, 'a', 1)")
    query = SHOP.to_sql(f"{DISTINCT_PRODUCTS} LIMIT 2")

    assert query.sql.startswith('SELECT DISTINCT n3."sku" COLLATE "C"')
    assert 'ORDER BY n3."sku" COLLATE "C"' in query.sql
    assert query.params == (2,)
    assert rows(shop, query) == [("B",), ("BOOK",)]


# ---------------------------------------------------------------- text keys


def non_c_collation(db: psycopg.Connection[tuple[object, ...]]) -> str | None:
    """A collation in which `'a' < 'B'`, or None when the database default already is one."""
    names = [
        str(row[0])
        for row in db.execute(
            "SELECT collname FROM pg_collation WHERE collname IN "
            "('en-x-icu', 'en-US-x-icu', 'und-x-icu', 'en_US.utf8', 'en_US')"
        ).fetchall()
    ]
    for name in names:
        quoted = '"' + name.replace('"', '""') + '"'
        if db.execute(f"SELECT 'a'::text < 'B'::text COLLATE {quoted}").fetchone() == (True,):
            return name
    default = db.execute(
        "SELECT datcollate FROM pg_database WHERE datname = current_database()"
    ).fetchone()
    if (
        default is not None
        and default[0] not in ("C", "POSIX")
        and db.execute("SELECT 'a'::text < 'B'::text").fetchone() == (True,)
    ):
        return None
    db.execute("CREATE COLLATION c2s_en (provider = icu, locale = 'en')")
    return "c2s_en"


def test_a_text_key_orders_by_code_point(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    collation = non_c_collation(shop)
    if collation is not None:
        quoted = '"' + collation.replace('"', '""') + '"'
        shop.execute(f"ALTER TABLE product ALTER COLUMN sku TYPE text COLLATE {quoted}")

    # PostgreSQL's default collation puts 'a' before 'B'; code points put 'B' (66) before 'a'.
    raw = [row[0] for row in shop.execute("SELECT sku FROM product ORDER BY sku").fetchall()]
    assert raw != ["B", "BOOK", "LAMP", "MUG", "a"]

    query = SHOP.to_sql("MATCH (p:Product) RETURN p ORDER BY p")
    assert 'ORDER BY n1."sku" COLLATE "C"' in query.sql
    assert rows(shop, query) == [("B",), ("BOOK",), ("LAMP",), ("MUG",), ("a",)]


def test_a_composite_text_key_without_a_declared_type_keeps_its_collation(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `Review.product_sku` is a key column no property declares, so it has no declared type: the
    # column's own collation decides, exactly as api.md says, and no COLLATE "C" is emitted.
    query = SHOP.to_sql("MATCH (r:Review) RETURN r ORDER BY r")

    assert "COLLATE" not in query.sql


# ---------------------------------------------------------------- no order


def test_a_query_without_order_by_still_compiles(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (o:Order) RETURN o")

    assert "ORDER BY" not in query.sql
    assert "OFFSET" not in query.sql
    assert "FETCH" not in query.sql
    assert keys(shop, query) == [(10,), (11,), (12,)]


def test_skip_without_order_by_is_allowed(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (p:Product) RETURN p SKIP 3")

    # Which rows is PostgreSQL's choice; that the page is applied is not.
    assert len(rows(shop, query)) == 2


def test_limit_without_order_by_is_allowed(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql("MATCH (p:Product) RETURN p LIMIT 5")

    # Which rows (and in which order) is PostgreSQL's choice; the page still applies to all five.
    assert keys(shop, query) == [("B",), ("BOOK",), ("LAMP",), ("MUG",), ("a",)]


def test_a_filtered_page_only_returns_matching_rows(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer {country: 'FR'})-[:PLACED]->(o:Order) RETURN o ORDER BY o LIMIT 5"
    )

    # Only Ada is French: a limit above the match count never invents the other orders.
    assert query.params == ("FR", 5)
    assert rows(shop, query) == [(10,)]


# ---------------------------------------------------------------- refused orderings


def test_ordering_by_a_property_is_refused() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY o.id")

    assert caught.value.reason == "ordering by a property is not supported yet"
    assert caught.value.hint == (
        "the result is a key set: order by the variable RETURN names, e.g. ORDER BY o"
    )


def test_ordering_by_an_expression_is_refused() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY o + 1")

    assert caught.value.reason == "ordering by an expression is not supported yet"


def test_a_second_order_by_is_a_syntax_error() -> None:
    text = "MATCH (o:Order) RETURN o ORDER BY o ORDER BY o DESC"
    second = text.rindex("ORDER")

    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == "ORDER BY may appear only once"
    assert caught.value.hint == "write RETURN v ORDER BY v SKIP n LIMIT n, in that order"
    assert caught.value.span == (second, second + len("ORDER"))


def test_ordering_by_another_variable_is_refused() -> None:
    text = "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o ORDER BY c"

    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == "cannot order by a variable other than the returned one"
    assert caught.value.span == (text.index("BY c") + 3, len(text))


def test_ordering_by_an_unknown_variable_is_a_semantic_error() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY missing")

    assert caught.value.reason == "unknown variable missing"


def test_ordering_by_several_values_is_refused() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY o, o")

    assert caught.value.reason == "ordering by several values is not supported yet"


def test_ordering_with_the_long_direction_spelling_is_refused() -> None:
    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY o ASCENDING")

    assert caught.value.reason == "write ASC for the direction, found 'ASCENDING'"
    assert caught.value.hint == "only ASC and DESC are compiled, in that spelling"


def test_ordering_without_an_item_is_a_syntax_error() -> None:
    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql("MATCH (o:Order) RETURN o ORDER BY")

    assert (
        caught.value.reason == "ORDER BY needs the returned variable after it, found end of query"
    )


def test_an_out_of_int64_page_literal_names_its_clause() -> None:
    text = "MATCH (o:Order) RETURN o LIMIT 9223372036854775808"

    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == "LIMIT must be an integer in 0 … 2^63-1"
    assert caught.value.span == (text.index("9223"), len(text))


# ---------------------------------------------------------------- determinism


def test_every_placeholder_has_exactly_one_bound_parameter(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer {country: 'FR'})-[:PLACED]->(o:Order) "
        "RETURN o ORDER BY o SKIP $skip LIMIT $limit",
        {"skip": 0, "limit": 1},
    )

    assert query.sql.count("%s") == len(query.params) == 3
    assert query.params == ("FR", 0, 1)
    assert rows(shop, query) == [(10,)]


def test_compilation_is_byte_identical() -> None:
    text = "MATCH (r:Review) RETURN r ORDER BY r DESC SKIP 1 LIMIT 2"
    first = SHOP.to_sql(text)
    second = SHOP.to_sql(text)

    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )
