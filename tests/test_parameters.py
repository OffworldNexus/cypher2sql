"""A `$param` in a label or type position selects a declared name at compile time.

The template is written once and compiled once per declared label or type: the selected name
comes from the schema, so it never becomes SQL text and never travels as a `%s` parameter. Every
case runs on real PostgreSQL: the tables are created, rows inserted, the emitted SQL executed, and
the exact set of primary keys asserted. The tutorial step and the API example are pinned as SQL
snapshots, so per-label SQL and determinism stay visible.
"""

from __future__ import annotations

from dataclasses import dataclass

import psycopg
import pytest

from cypher2sql import (
    Column,
    CypherSemanticError,
    CypherSyntaxError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    ParameterError,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)
from tests import ddl
from tests.helpers import snapshot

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
        ),
        Edge("WROTE", CUSTOMER, REVIEW, source_columns="customer_id"),
    ],
)

API_CUSTOMER = Node("Customer", table="customer", key="id", properties={"country": str})
API_ORDER = Node("Order", table="order", key="id")
API_SHOP = Schema(
    nodes=[API_CUSTOMER, API_ORDER],
    edges=[Edge("PLACED", API_CUSTOMER, API_ORDER, source_columns="customer_id")],
)

TEMPLATE = "MATCH (x:$kind) RETURN x"
TUTORIAL = "MATCH (c:Customer {name: $name})-[:$rel]->(x:$kind) RETURN x"

LONG_LABEL = "L" * 60
LONG_SCHEMA = Schema(nodes=[Node(LONG_LABEL, table="long_table", key="id")])


@dataclass(frozen=True, slots=True)
class _NameTemplate:
    """A structural template whose text still writes a `$name` where a name belongs."""

    strings: tuple[str, ...]
    interpolations: tuple[()] = ()


SHOP_ROWS = """
INSERT INTO customer VALUES (1, 'Ada', 'FR'), (2, 'Grace', 'US'), (3, 'Alan', NULL);
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500), ('BOOK', 1500);
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, 3);
INSERT INTO order_line VALUES (10, 'MUG'), (10, 'LAMP'), (11, 'MUG'), (12, 'BOOK');
INSERT INTO review VALUES (1, 'LAMP', 5), (2, 'MUG', 2), (3, 'BOOK', 4);
"""


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    ddl.create_shop_tables(db, order_line={"order_id": "int", "product_sku": "text"})
    db.execute(SHOP_ROWS)
    return db


def keys(conn: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[tuple[object, ...]]:
    return sorted(conn.execute(query.sql, query.params).fetchall())


# ---------------------------------------------------------------- one template, many types


def test_one_template_compiles_for_each_label(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    by_customer = SHOP.to_sql(TEMPLATE, {"kind": "Customer"})
    by_order = SHOP.to_sql(TEMPLATE, {"kind": "Order"})

    assert by_customer.columns == by_order.columns == ("id",)
    assert by_customer.params == by_order.params == ()
    assert by_customer.sql == 'SELECT n1."id"\nFROM "customer" AS n1'
    assert by_order.sql == 'SELECT n1."id"\nFROM "order" AS n1'
    assert keys(shop, by_customer) == [(1,), (2,), (3,)]
    assert keys(shop, by_order) == [(10,), (11,), (12,)]


def test_the_tutorial_template_compiles_for_two_types(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    orders = SHOP.to_sql(TUTORIAL, {"name": "Ada", "rel": "PLACED", "kind": "Order"})
    reviews = SHOP.to_sql(TUTORIAL, {"name": "Ada", "rel": "WROTE", "kind": "Review"})

    assert orders.sql == snapshot("tutorial_one_template_orders.sql")
    assert reviews.sql == snapshot("tutorial_one_template_reviews.sql")
    assert orders.params == reviews.params == ("Ada",)
    assert orders.columns == ("id",)
    assert reviews.columns == ("customer_id", "product_sku")
    assert keys(shop, orders) == [(10,)]
    assert keys(shop, reviews) == [(1, "LAMP")]


def test_the_api_example_prints_one_query_per_label() -> None:
    by_customer = API_SHOP.to_sql(TEMPLATE, {"kind": "Customer"})
    by_order = API_SHOP.to_sql(TEMPLATE, {"kind": "Order"})

    assert by_customer.sql == snapshot("api_label_selector_customer.sql")
    assert by_order.sql == snapshot("api_label_selector_order.sql")
    assert by_customer.columns == by_order.columns == ("id",)


def test_the_selector_value_is_never_sql_text() -> None:
    for kind, table in (("Customer", "customer"), ("Order", "order")):
        query = SHOP.to_sql(TEMPLATE, {"kind": kind})
        # The identifier comes from the declaration, never from the value.
        assert kind not in query.sql
        assert f'"{table}"' in query.sql


def test_the_same_template_and_params_compile_byte_identically() -> None:
    params = {"name": "Ada", "rel": "PLACED", "kind": "Order"}
    first = SHOP.to_sql(TUTORIAL, params)
    second = SHOP.to_sql(TUTORIAL, params)

    assert first.sql == second.sql
    assert first.params == second.params
    assert first.columns == second.columns
    assert SHOP.to_sql(TUTORIAL, {"name": "Ada", "rel": "WROTE", "kind": "Review"}).sql != first.sql


def test_a_fixed_label_still_binds_its_values(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer {name: $name}) RETURN c", {"name": "Ada"})

    assert "%s::text" in query.sql
    assert "Ada" not in query.sql
    assert query.params == ("Ada",)
    assert keys(shop, query) == [(1,)]


def test_inference_is_the_same_as_the_literal(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    literal = SHOP.to_sql("MATCH (x:Customer)--(p:Product {sku: 'MUG'}) RETURN p")
    selected = SHOP.to_sql(
        "MATCH (x:$kind)--(p:Product {sku: 'MUG'}) RETURN p", {"kind": "Customer"}
    )

    assert selected.sql == literal.sql
    assert selected.params == literal.params
    assert keys(shop, selected) == keys(shop, literal) == [("MUG",)]


def test_limits_are_unchanged_by_a_selector() -> None:
    tight = Schema(
        nodes=[CUSTOMER, ORDER],
        edges=[Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")],
        limits=Limits(max_nesting=2),
    )
    over = "MATCH (x:$kind) WHERE NOT NOT NOT (x.name = 'Ada') RETURN x"

    with pytest.raises(LimitExceededError):
        tight.to_sql(over, {"kind": "Customer"})
    # The same query under the default limits compiles: only the limit decides.
    assert SHOP.to_sql(over, {"kind": "Customer"}).columns == ("id",)

    with pytest.raises(LimitExceededError):
        Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_pattern_size=2)).to_sql(
            "MATCH (x:$kind)-[:PLACED]->(:Order)-[:PLACED]->(:Order) RETURN x", {"kind": "Customer"}
        )


# ---------------------------------------------------------------- rejected selectors


def test_an_unknown_label_value_names_the_value_and_suggests() -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": "Custmer"})

    error = caught.value
    assert error.reason == "parameter $kind names no declared label: 'Custmer'"
    assert error.hint == "did you mean :Customer?"
    assert len(error.hint.encode("utf-8")) <= 63
    assert error.span == (9, 14)


def test_a_missing_selector_parameter_keeps_the_missing_parameter_error() -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {})

    assert caught.value.reason == "missing parameter $kind"
    assert caught.value.hint == 'pass it in params: to_sql(cypher, {"kind": ...})'


@pytest.mark.parametrize(
    "value",
    [
        "Project; DROP TABLE product",
        "Custom",
        'Cust"omer',
        "Custom\u0435r",  # the Cyrillic letter that looks like a Latin one
    ],
)
def test_an_injection_attempt_is_a_parameter_error_and_never_sql(value: str) -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": value})

    # The value is echoed only so the message can name the declaration it should have been.
    assert value in caught.value.reason
    assert "SELECT" not in caught.value.reason


def test_a_value_near_no_declared_name_still_gets_the_declared_labels() -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": "Project; DROP TABLE product"})

    assert caught.value.hint == "labels: :Customer, :Product, :Order, :Review"
    assert len(caught.value.hint.encode("utf-8")) <= 63


def test_a_nul_or_a_surrogate_in_a_selector_never_reaches_sql() -> None:
    with pytest.raises(ParameterError) as nul:
        SHOP.to_sql(TEMPLATE, {"kind": "Custo\x00mer"})
    with pytest.raises(ParameterError) as surrogate:
        SHOP.to_sql(TEMPLATE, {"kind": "Custo\ud800mer"})

    assert "\\x00" in nul.value.reason
    assert "\x00" not in nul.value.reason
    assert "\\ud800" in surrogate.value.reason
    assert "\ud800" not in surrogate.value.reason


@pytest.mark.parametrize("value", ["x" * 1_000_000, "\x00" * 1_000_000])
def test_a_huge_selector_value_is_bounded_in_the_message(value: str) -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": value})

    # The echo is truncated to the 63-byte suggestion budget, escaped first, so a caller-sized
    # value cannot make the message (or its controls) caller-sized.
    assert len(caught.value.reason) <= 120
    assert "\x00" not in caught.value.reason
    assert caught.value.reason.endswith("\u2026'")


@pytest.mark.parametrize("value", ["\u2028hint: did you mean :Customer?", "\u202ehint: no"])
def test_a_selector_value_cannot_forge_a_message_line(value: str) -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": value})

    error = caught.value
    # U+2028 (line separator) and U+202E (right-to-left override) are escaped, never printed.
    assert value[0] not in error.reason
    assert f"\\u{ord(value[0]):04x}" in error.reason
    lines = str(error).splitlines()
    assert len(lines) == 4
    assert lines[0].startswith("parameter $kind names no declared label:")
    assert lines[3].startswith("hint: ")


def test_a_quoted_selector_echo_escapes_quotes_and_controls() -> None:
    value = "'\x00\u202e" + "a" * 10_000
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": value})

    error = caught.value
    assert len(str(error).splitlines()) == 4
    prefix = "parameter $kind names no declared label: "
    assert error.reason.startswith(prefix)
    echo = error.reason[len(prefix) :]
    assert echo.startswith("'")
    assert echo.endswith("'")
    assert len(echo.encode("utf-8")) <= 63
    body = echo[1:-1]
    assert "\x00" not in body
    assert "\u202e" not in body
    assert "\\x00" in body
    assert "\\u202e" in body
    # Every inner quote is escaped, so the enclosing pair is the only unescaped quoting.
    assert body.replace("\\'", "").count("'") == 0
    hint = error.hint or ""
    assert len(hint.encode("utf-8")) <= 63
    assert "a" * 64 not in hint


def test_a_list_or_tuple_of_labels_is_not_supported() -> None:
    for value in (["Customer", "Order"], ("Customer", "Order")):
        with pytest.raises(UnsupportedCypherError) as caught:
            SHOP.to_sql(TEMPLATE, {"kind": value})

        assert caught.value.reason == "parameter $kind names several labels"
        assert caught.value.hint == (
            "use one label per pattern element; matching several labels at once is not supported"
        )


def test_a_list_of_relationship_types_is_not_supported() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (c:Customer)-[:$rel]->(o:Order) RETURN o", {"rel": ("PLACED", "WROTE")})

    assert caught.value.reason == "parameter $rel names several relationship types"
    assert caught.value.hint == (
        "use one relationship type per pattern element; matching several relationship types "
        "at once is not supported"
    )


def test_a_non_str_selector_is_a_parameter_error() -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(TEMPLATE, {"kind": 5})

    assert caught.value.reason == "parameter $kind must be a declared label, not int"
    assert caught.value.hint == "labels: :Customer, :Product, :Order, :Review"


def test_a_long_declared_name_keeps_the_hint_within_the_budget() -> None:
    with pytest.raises(ParameterError) as caught:
        LONG_SCHEMA.to_sql(TEMPLATE, {"kind": LONG_LABEL[:-1] + "X"})

    hint = caught.value.hint
    assert hint is not None
    assert len(hint.encode("utf-8")) <= 63


def test_a_t_string_cannot_select_a_name() -> None:
    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql(_NameTemplate((TEMPLATE,)))

    assert caught.value.reason == "a t-string cannot select a label or relationship type"
    assert caught.value.hint == (
        "write the name as text in the template; interpolations are values, never names"
    )
    assert caught.value.span == (9, 14)


def test_an_unknown_relationship_type_is_a_parameter_error() -> None:
    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql("MATCH (c:Customer)-[:$rel]->(o:Order) RETURN o", {"rel": "OWNZZ"})

    assert caught.value.reason == "parameter $rel names no declared relationship type: 'OWNZZ'"
    assert caught.value.hint == "relationship types: :PLACED, :CONTAINS, :WROTE"


def test_a_declared_type_that_does_not_join_raises_the_literal_error() -> None:
    selected = "MATCH (c:Customer)-[:$rel]->(o:Order) RETURN o"
    literal = "MATCH (c:Customer)-[:WROTE]->(o:Order) RETURN o"

    with pytest.raises(CypherSemanticError) as caught_selector:
        SHOP.to_sql(selected, {"rel": "WROTE"})
    with pytest.raises(CypherSemanticError) as caught_literal:
        SHOP.to_sql(literal)

    assert caught_selector.value.reason == caught_literal.value.reason
    assert caught_selector.value.hint == caught_literal.value.hint
    assert (
        caught_selector.value.reason == "relationship :WROTE does not connect :Customer and :Order"
    )


def test_a_wrong_direction_raises_the_literal_error() -> None:
    selected = "MATCH (c:Customer)<-[:$rel]-(o:Order) RETURN c"
    literal = "MATCH (c:Customer)<-[:PLACED]-(o:Order) RETURN c"

    with pytest.raises(CypherSemanticError) as caught_selector:
        SHOP.to_sql(selected, {"rel": "PLACED"})
    with pytest.raises(CypherSemanticError) as caught_literal:
        SHOP.to_sql(literal)

    assert caught_selector.value.reason == caught_literal.value.reason
    assert caught_selector.value.hint == caught_literal.value.hint


def test_a_declared_label_no_edge_fits_raises_the_literal_error() -> None:
    selected = "MATCH (x:$kind)-[:PLACED]->(p:Product) RETURN p"
    literal = "MATCH (x:Order)-[:PLACED]->(p:Product) RETURN p"

    with pytest.raises(CypherSemanticError) as caught_selector:
        SHOP.to_sql(selected, {"kind": "Order"})
    with pytest.raises(CypherSemanticError) as caught_literal:
        SHOP.to_sql(literal)

    assert caught_selector.value.reason == caught_literal.value.reason
    assert caught_selector.value.hint == caught_literal.value.hint
