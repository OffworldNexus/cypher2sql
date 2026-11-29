"""t-string queries: `to_sql(str | Template)` and `SQLQuery.to_template()` on real PostgreSQL.

`string.templatelib.Template` only exists on Python 3.14, and a `t"..."` literal is a
`SyntaxError` before it, so nothing here writes one: the front end is driven through a tiny
structural template (`FakeTemplate`, with exactly the read-only `strings`/`interpolations` shape
PEP 750 gives), which Python 3.12/3.13 and 3.14 all accept. The 3.14-only tests build the real
stdlib object through `importlib`, and `tests/test_docs.py` runs the documented `t"..."` blocks on
3.14. `SQLQuery.to_template()` has one test for every interpreter: on < 3.14 it must raise
`RuntimeError` naming 3.14, and on 3.14 the rest build and execute a real `Template`.

Every test that emits SQL executes it on real PostgreSQL and asserts the exact primary-key set;
values that must not match (injection payloads, NULL, the wrong type) are inserted on purpose.
"""

from __future__ import annotations

import importlib
import sys
from dataclasses import dataclass
from typing import Any, Protocol, cast

import psycopg
import pytest

from cypher2sql import (
    Cypher2SQLError,
    CypherSyntaxError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    ParameterError,
    QueryError,
    Schema,
    SQLQuery,
)
from tests import ddl

NEEDS_PYTHON_3_14 = pytest.mark.skipif(
    sys.version_info < (3, 14), reason="t-strings need Python 3.14"
)
BELOW_PYTHON_3_14 = pytest.mark.skipif(
    sys.version_info >= (3, 14), reason="to_template() only refuses to run below Python 3.14"
)


def load_templatelib() -> Any:
    """The 3.14-only stdlib module, imported lazily so 3.12/3.13 can collect this file."""
    return importlib.import_module("string.templatelib")


CUSTOMER = Node(
    "Customer",
    table="customer",
    key="id",
    properties={"name": str, "country": str, "active": bool},
)
PRODUCT = Node("Product", table="product", key="sku", properties={"sku": str})
ORDER = Node("Order", table="order", key="id")
WISHLIST = Node("Wishlist", table="wishlist", key="id")

SHOP = Schema(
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
    ],
)

SHOP_ROWS = """
INSERT INTO customer VALUES (1, 'Ada', 'FR', TRUE), (2, 'Grace', 'US', FALSE),
                            (3, 'Alan', NULL, TRUE), (4, 'Zoe', 'FR', NULL);
INSERT INTO product VALUES ('MUG'), ('LAMP'), ('BOOK'), ('PEN');
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, NULL);
INSERT INTO order_line VALUES (10, 'MUG'), (11, 'MUG'), (12, 'PEN');
INSERT INTO wishlist VALUES (20, 2), (21, 3), (22, NULL);
INSERT INTO wishlist_line VALUES (20, 'BOOK'), (21, 'LAMP'), (22, 'PEN');
"""


class InterpolationLike(Protocol):
    """The shape the front end reads from one interpolation, without importing templatelib."""

    @property
    def value(self) -> object: ...

    @property
    def expression(self) -> str: ...

    @property
    def conversion(self) -> str | None: ...

    @property
    def format_spec(self) -> str: ...


@dataclass(frozen=True, slots=True)
class FakeInterpolation:
    """One interpolation, exactly as PEP 750 hands it to a template."""

    value: object
    expression: str
    conversion: str | None = None
    format_spec: str = ""


@dataclass(frozen=True, slots=True)
class FakeTemplate:
    """A non-`Template` object carrying `.strings`/`.interpolations` (the structural protocol)."""

    strings: tuple[str, ...]
    interpolations: tuple[InterpolationLike, ...]


def value(
    item: object,
    expression: str,
    *,
    conversion: str | None = None,
    format_spec: str = "",
) -> FakeInterpolation:
    """One value token as `t"... {expression} ..."` would carry it."""
    return FakeInterpolation(item, expression, conversion, format_spec)


def template(*parts: str | FakeInterpolation) -> FakeTemplate:
    """A template from alternating text and values, the way a `t"..."` literal builds one."""
    strings: list[str] = [""]
    interpolations: list[InterpolationLike] = []
    for part in parts:
        if isinstance(part, FakeInterpolation):
            interpolations.append(part)
            strings.append("")
        else:
            strings[-1] += part
    return FakeTemplate(tuple(strings), tuple(interpolations))


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The shop database: two countries, a NULL country, a NULL boolean and an orphan order."""
    ddl.create_shop_tables(
        db,
        include=("customer", "product", "order", "order_line"),
        customer={
            "id": "int",
            "name": "text NOT NULL",
            "country": "text",
            "active": "boolean",
        },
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
    db.execute(SHOP_ROWS)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


def error_of(source: FakeTemplate) -> QueryError:
    try:
        SHOP.to_sql(source)
    except QueryError as error:
        return error
    raise AssertionError("the query compiled; expected a QueryError")


def assert_caret(error: QueryError, query: str, needle: str) -> None:
    """The span, the quoted line and the carets all point at `needle` inside `query`."""
    start = query.index(needle)
    assert error.line == 1
    assert error.column == start + 1
    assert error.span == (start, start + len(needle))
    assert str(error).splitlines()[:3] == [
        f"{error.reason} (line 1, column {start + 1})",
        f"  {query}",
        "  " + " " * start + "^" * len(needle),
    ]


# ---------------------------------------------------------------- values, on real PostgreSQL


def test_interpolations_bind_in_source_order_and_the_planner_reorders_them(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Two path alternatives between Customer and Product: one EXISTS per path. The values are
    # written name first, sku second, but the target's own `sku` condition is emitted first.
    query = SHOP.to_sql(
        template(
            "MATCH (c:Customer {name: ",
            value("Ada", "name"),
            "})--(p:Product {sku: ",
            value("MUG", "sku"),
            "}) RETURN p",
        )
    )

    assert query.sql.count("OR EXISTS (") == 1
    assert query.params == ("MUG", "Ada")
    # Swapping the two would filter on name = 'MUG', so the row proves the reordering is right.
    assert keys(shop, query) == [("MUG",)]


def test_a_property_map_interpolation_matches_the_param_query(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    interpolated = SHOP.to_sql(
        template("MATCH (c:Customer {country: ", value("FR", "country"), "}) RETURN c")
    )
    parameterized = SHOP.to_sql(
        "MATCH (c:Customer {country: $country}) RETURN c", {"country": "FR"}
    )

    assert interpolated == parameterized
    # Alan's country is NULL: he is neither in nor out of France.
    assert keys(shop, interpolated) == [(1,), (4,)]


def test_a_where_interpolation_binds_like_a_param(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        template("MATCH (c:Customer) WHERE c.country = ", value("FR", "country"), " RETURN c")
    )

    assert query.params == ("FR",)
    assert keys(shop, query) == [(1,), (4,)]


def test_a_boolean_interpolation_filters_without_leaking_nulls(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        template("MATCH (c:Customer) WHERE c.active = ", value(True, "active"), " RETURN c")
    )

    # Zoe's `active` is NULL; Cypher never answers true for a missing value.
    assert query.params == (True,)
    assert keys(shop, query) == [(1,), (3,)]


def test_a_bare_boolean_interpolation_is_a_condition(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(template("MATCH (c:Customer) WHERE ", value(True, "active"), " RETURN c"))

    # `WHERE {active}` is a constant condition, exactly as `WHERE $active` is.
    assert query.params == (True,)
    assert keys(shop, query) == [(1,), (2,), (3,), (4,)]


def test_two_interpolations_with_the_same_expression_keep_their_own_values(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Each interpolation is addressed by position, not by the text of its expression: the same
    # `{country}` twice carries `FR` and `Ada`, and both have to arrive.
    query = SHOP.to_sql(
        template(
            "MATCH (a:Customer {country: ",
            value("FR", "country"),
            "}), (b:Customer {name: ",
            value("Ada", "country"),
            "}) RETURN a",
        )
    )

    assert query.params == ("FR", "Ada")
    assert keys(shop, query) == [(1,), (4,)]


def test_an_injection_payload_stays_a_value(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "Ada'; DROP TABLE customer; --"
    query = SHOP.to_sql(
        template("MATCH (c:Customer {name: ", value(payload, "name"), "}) RETURN c")
    )

    assert query.params == (payload,)
    assert payload not in query.sql
    assert query.sql.count("%s") == 1
    assert keys(shop, query) == []
    assert shop.execute("SELECT count(*) FROM customer").fetchone() == (4,)


def test_a_structurally_shaped_template_is_accepted(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    source = template("MATCH (c:Customer {country: ", value("US", "country"), "}) RETURN c")

    # Not a str and not a stdlib Template: only `.strings`/`.interpolations` are read.
    assert not isinstance(source, str)
    assert keys(shop, SHOP.to_sql(source)) == [(2,)]


def test_the_same_template_compiles_byte_identically(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    source = template("MATCH (c:Customer) WHERE c.country = ", value("FR", "country"), " RETURN c")

    first = SHOP.to_sql(source)
    second = SHOP.to_sql(source)

    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )
    assert keys(shop, first) == [(1,), (4,)]


# ---------------------------------------------------------------- rejections


def test_a_conversion_is_rejected_at_the_conversion() -> None:
    source = template(
        "MATCH (c:Customer) WHERE c.country = ",
        value("FR", "country", conversion="r"),
        " RETURN c",
    )
    error = error_of(source)

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolation {country!r} cannot use a conversion"
    assert error.hint == "an interpolation is a value: write {country}"
    assert_caret(error, "MATCH (c:Customer) WHERE c.country = {country!r} RETURN c", "!r")
    assert "FR" not in str(error)


def test_a_format_spec_is_rejected_at_the_format_spec() -> None:
    source = template(
        "MATCH (c:Customer) WHERE c.country = ",
        value("FR", "country", format_spec=">5"),
        " RETURN c",
    )
    error = error_of(source)

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolation {country:>5} cannot use a format spec"
    assert error.hint == "an interpolation is a value: write {country}"
    assert_caret(error, "MATCH (c:Customer) WHERE c.country = {country:>5} RETURN c", ":>5")


def test_an_interpolation_in_a_label_position_names_the_rule() -> None:
    error = error_of(template("MATCH (c:", value("Customer", "label"), ") RETURN c"))

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolations are values; names come from the query text"
    assert_caret(error, "MATCH (c:{label}) RETURN c", "{label}")


def test_an_interpolation_in_a_relationship_type_position_names_the_rule() -> None:
    error = error_of(
        template(
            "MATCH (c:Customer)-[:",
            value("PLACED", "type"),
            "]->(o:Order) RETURN c",
        )
    )

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolations are values; names come from the query text"
    assert_caret(error, "MATCH (c:Customer)-[:{type}]->(o:Order) RETURN c", "{type}")


def test_an_interpolation_in_a_property_name_position_names_the_rule() -> None:
    error = error_of(
        template(
            "MATCH (c:Customer) WHERE c.",
            value("country", "key"),
            " = 'FR' RETURN c",
        )
    )

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolations are values; names come from the query text"
    assert_caret(error, "MATCH (c:Customer) WHERE c.{key} = 'FR' RETURN c", "{key}")


def test_an_interpolation_in_a_variable_position_names_the_rule() -> None:
    error = error_of(template("MATCH (", value("c", "var"), ":Customer) RETURN c"))

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolations are values; names come from the query text"
    assert_caret(error, "MATCH ({var}:Customer) RETURN c", "{var}")


def test_an_interpolation_in_a_relationship_variable_position_names_the_rule() -> None:
    error = error_of(template("MATCH (c:Customer)-[", value("r", "rel"), "]->(o:Order) RETURN c"))

    assert type(error) is CypherSyntaxError
    assert error.reason == "interpolations are values; names come from the query text"
    assert_caret(error, "MATCH (c:Customer)-[{rel}]->(o:Order) RETURN c", "{rel}")


def test_params_with_a_template_is_a_type_error() -> None:
    source = template("MATCH (c:Customer {country: ", value("FR", "country"), "}) RETURN c")

    with pytest.raises(TypeError, match="params is only for a str query") as caught:
        SHOP.to_sql(source, {"country": "FR"})

    assert "{name}" in str(caught.value)


def test_a_non_query_is_a_type_error() -> None:
    with pytest.raises(TypeError, match="cypher must be a str or a t-string template"):
        SHOP.to_sql(5)  # type: ignore[arg-type]  # deliberately wrong caller type


def test_a_template_with_a_missing_string_is_a_type_error() -> None:
    malformed = FakeTemplate(("MATCH (c:Customer) RETURN c", ""), ())

    with pytest.raises(TypeError, match="one more string than interpolations") as caught:
        SHOP.to_sql(malformed)

    assert "2 strings for 0 interpolations" in str(caught.value)

    singular = FakeTemplate(("MATCH (", ":Customer", ") RETURN c"), (value("c", "var"),))

    with pytest.raises(TypeError, match="one more string than interpolations") as caught:
        SHOP.to_sql(singular)

    assert "3 strings for 1 interpolation" in str(caught.value)


def test_a_template_with_a_malformed_interpolation_is_a_type_error() -> None:
    malformed = FakeTemplate(
        ("MATCH (c:Customer {country: ", "}) RETURN c"),
        cast("tuple[InterpolationLike, ...]", ("FR",)),
    )

    with pytest.raises(TypeError, match="must have value, expression, conversion") as caught:
        SHOP.to_sql(malformed)

    assert "interpolation 0" in str(caught.value)


def test_a_dollar_name_in_template_text_never_binds_an_interpolation() -> None:
    # A backticked `$`0`` spells interpolation 0's internal index; it must still be a missing `$`.
    source = template(
        "MATCH (c:Customer) WHERE c.country = ",
        value("FR", "country"),
        " OR c.country = $`0` RETURN c",
    )
    error = error_of(source)

    assert type(error) is ParameterError
    assert error.reason == "missing parameter $0"
    assert error.hint == "use an interpolation instead: {0}"
    assert_caret(
        error,
        "MATCH (c:Customer) WHERE c.country = {country} OR c.country = $`0` RETURN c",
        "$`0`",
    )


def test_a_dollar_name_in_template_text_asks_for_an_interpolation() -> None:
    error = error_of(template("MATCH (c:Customer {country: $country}) RETURN c"))

    assert type(error) is ParameterError
    assert error.reason == "missing parameter $country"
    assert error.hint == "use an interpolation instead: {country}"
    assert_caret(error, "MATCH (c:Customer {country: $country}) RETURN c", "$country")


def test_a_misfit_interpolation_names_the_expression_never_the_value() -> None:
    error = error_of(
        template("MATCH (c:Customer) WHERE c.country = ", value(b"SECRET", "country"), " RETURN c")
    )

    assert type(error) is ParameterError
    assert error.reason == "parameter {country} is not a valid str"
    assert "SECRET" not in str(error)
    assert_caret(error, "MATCH (c:Customer) WHERE c.country = {country} RETURN c", "{country}")


def test_the_length_limit_counts_joined_text_plus_one_per_interpolation() -> None:
    strings = "MATCH (c:Customer) WHERE c.country = "
    tail = " RETURN c"
    counted = len(strings) + len(tail) + 1
    limited = Schema(nodes=[CUSTOMER], limits=Limits(max_query_length=counted - 1))

    with pytest.raises(LimitExceededError) as caught:
        limited.to_sql(template(strings, value("FR", "country"), tail))

    assert caught.value.reason == (
        f"query is {counted} characters; max_query_length is {counted - 1}"
    )
    assert caught.value.line == 1


def test_the_length_limit_does_not_count_the_rendered_expression(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `{expression}` is display text for errors: it never reaches the parser, so a long
    # expression does not count, exactly as `len("".join(.strings)) + len(.interpolations)` says.
    strings = "MATCH (c:Customer {country: "
    tail = "}) RETURN c"
    limited = Schema(nodes=[CUSTOMER], limits=Limits(max_query_length=len(strings) + len(tail) + 1))
    expression = "a" * 200

    query = limited.to_sql(template(strings, value("FR", expression), tail))

    assert query.params == ("FR",)
    assert len(strings + "{" + expression + "}" + tail) > limited.limits.max_query_length
    assert keys(shop, query) == [(1,), (4,)]


# ---------------------------------------------------------------- the stdlib Template


@NEEDS_PYTHON_3_14
def test_the_stdlib_template_is_accepted_structurally(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    templatelib = load_templatelib()
    source = templatelib.Template(
        "MATCH (c:Customer {country: ",
        templatelib.Interpolation("FR", "country"),
        "}) RETURN c",
    )

    query = SHOP.to_sql(source)

    assert query.params == ("FR",)
    assert keys(shop, query) == [(1,), (4,)]


@NEEDS_PYTHON_3_14
def test_the_stdlib_interpolation_conversion_is_rejected() -> None:
    templatelib = load_templatelib()
    source = templatelib.Template(
        "MATCH (c:Customer) WHERE c.country = ",
        templatelib.Interpolation("FR", "country", conversion="r"),
        " RETURN c",
    )

    with pytest.raises(Cypher2SQLError) as caught:
        SHOP.to_sql(source)

    assert type(caught.value) is CypherSyntaxError
    assert caught.value.reason == "interpolation {country!r} cannot use a conversion"


# ---------------------------------------------------------------- SQLQuery.to_template()


@NEEDS_PYTHON_3_14
def test_to_template_interpolates_every_placeholder_with_its_param_in_order() -> None:
    query = SHOP.to_sql(
        template(
            "MATCH (c:Customer {name: ",
            value("Ada", "name"),
            "})--(p:Product {sku: ",
            value("MUG", "sku"),
            "}) RETURN p",
        )
    )

    built = query.to_template()

    # The planner emitted the target's own condition first, so `params` is already textual order.
    assert query.params == ("MUG", "Ada")
    assert tuple(item.value for item in built.interpolations) == query.params
    assert built.values == query.params
    assert {(item.conversion, item.format_spec) for item in built.interpolations} == {(None, "")}
    assert "".join(built.strings) == query.sql.replace("%s", "")
    assert "%s" not in "".join(built.strings)


@NEEDS_PYTHON_3_14
def test_to_template_turns_a_double_percent_into_a_literal_percent(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The emitter writes only `%s` today; a future LIKE emission would write `%%`, and psycopg
    # t-strings have no `%%` rule of their own, so the Template has to carry one `%`.
    query = SQLQuery("SELECT '100%%' AS p, %s::text AS kept", ("value",), ("p", "kept"))

    built = query.to_template()

    assert "".join(built.strings) == "SELECT '100%' AS p, ::text AS kept"
    assert tuple(item.value for item in built.interpolations) == ("value",)
    # psycopg executes the Template directly; left as `%%`, the server would return '100%%'.
    assert shop.execute(built).fetchall() == [("100%", "value")]


@NEEDS_PYTHON_3_14
def test_a_nested_template_binds_outer_and_inner_values_in_textual_order(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    buyers = SHOP.to_sql("MATCH (c:Customer {name: $name}) RETURN c", {"name": "Ada"})
    lib = load_templatelib()
    before, after = "FR", "Grace"
    outer = lib.Template(
        "SELECT name FROM customer WHERE country = ",
        lib.Interpolation(before, "before"),
        " AND EXISTS (SELECT 1 FROM (",
        lib.Interpolation(buyers.to_template(), "q", format_spec="q"),
        ") AS b WHERE b.id = customer.id) AND name <> ",
        lib.Interpolation(after, "after"),
    )

    assert buyers.params == ("Ada",)
    # The statement binds `(before, *buyers.params, after)`. Any other order matches nothing:
    # no country is 'Ada' and no name is 'FR'.
    assert shop.execute(outer).fetchall() == [("Ada",)]


@NEEDS_PYTHON_3_14
def test_a_query_without_params_builds_a_template_without_interpolations() -> None:
    query = SHOP.to_sql("MATCH (c:Customer) RETURN c")

    built = query.to_template()

    assert query.params == ()
    assert built.interpolations == ()
    assert built.values == ()
    assert built.strings == (query.sql,)


@NEEDS_PYTHON_3_14
def test_to_template_is_deterministic_for_one_query() -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer {country: $country}) WHERE c.name <> $name RETURN c",
        {"country": "FR", "name": "Ada"},
    )

    first = query.to_template()
    second = query.to_template()

    # PEP 750's `Interpolation` has no `__eq__`, so `Template.__eq__` compares interpolation
    # identity; determinism is the strings and every interpolation field.
    assert first.strings == second.strings
    fields = [
        (item.value, item.expression, item.conversion, item.format_spec)
        for item in first.interpolations
    ]
    assert fields == [
        (item.value, item.expression, item.conversion, item.format_spec)
        for item in second.interpolations
    ]
    assert query.params == ("FR", "Ada")


@BELOW_PYTHON_3_14
def test_to_template_requires_python_3_14() -> None:
    query = SHOP.to_sql("MATCH (c:Customer) RETURN c")

    with pytest.raises(RuntimeError) as caught:
        query.to_template()

    assert "Python 3.14" in str(caught.value)
    assert "q.sql" in str(caught.value)
