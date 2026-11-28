"""`WHERE` end to end: comparisons, three-valued boolean logic, IS NULL, labels, parameter typing.

Every test creates real tables, inserts rows that must *not* match (the wrong type, the NULL, the
NaN, the other collation), compiles through `Schema.to_sql`, executes the emitted SQL on real
PostgreSQL and asserts the exact primary-key set. Expected answers are Cypher's, not PostgreSQL's:
`NaN` comparisons are false (`<>` true) and a comparison with a missing value is never true.

The two tutorial `WHERE` queries are pinned as SQL snapshots, so their placement and parameter
order stay visible, and one NaN guard and one int/float value are pinned the same way.
"""

from __future__ import annotations

import math
from datetime import UTC, date, datetime
from decimal import Decimal
from pathlib import Path
from uuid import UUID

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


# ---------------------------------------------------------------- the documented queries


def test_the_tutorial_bulk_query(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(:Order)-[line:CONTAINS]->(p:Product) "
        "WHERE c.country = $country AND line.quantity >= 2 RETURN p",
        {"country": "FR"},
    )

    assert query.sql == snapshot("tutorial_where_bulk.sql")
    # Params follow the emitted text: the target link first, then the country, then the quantity.
    assert query.params == ("FR", 2)
    # Both conjuncts are inside the EXISTS that holds their aliases.
    assert query.sql.index('"country"') > query.sql.index("EXISTS")
    assert query.sql.index('"quantity"') > query.sql.index("EXISTS")
    # Grace's mug was a single one, Alan is not French, LAMP was one and BOOK is Alan's.
    assert keys(shop, query) == [("MUG",)]


def test_the_tutorial_missing_values(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    outside = SHOP.to_sql("MATCH (c:Customer) WHERE c.country <> 'FR' RETURN c")
    assert outside.sql == snapshot("tutorial_where_missing.sql")
    assert outside.params == ("FR",)
    # Alan has no country: `<> 'FR'` is NULL for him, never true.
    assert keys(shop, outside) == [(2,)]

    either = SHOP.to_sql("MATCH (c:Customer) WHERE c.country <> 'FR' OR c.country IS NULL RETURN c")
    assert either.sql == snapshot("tutorial_where_missing_or_null.sql")
    assert either.params == ("FR",)
    assert keys(shop, either) == [(2,), (3,)]


def test_the_nan_guard_snapshot(metric: psycopg.Connection[tuple[object, ...]]) -> None:
    query = METRIC.to_sql("MATCH (m:Metric) WHERE m.x > 1.5 RETURN m")

    assert query.sql == snapshot("where_nan_guard.sql")
    assert query.params == (1.5,)
    # NaN is above every number to PostgreSQL but compares false in Cypher, and NULL stays NULL.
    assert ids(metric, query) == [4, 6]


# ---------------------------------------------------------------- three-valued logic


@pytest.mark.parametrize(
    ("condition", "expected"),
    [
        ("t.a AND t.b", [1]),
        ("t.a OR t.b", [1, 2, 3, 4, 7]),
        ("t.a XOR t.b", [2, 4]),
        ("NOT t.a", [4, 5, 6]),
        ("NOT (t.a AND t.b)", [2, 4, 5, 6, 8]),
        ("NOT (t.a OR t.b)", [5]),
        ("t.a OR NOT t.b", [1, 2, 3, 5, 8]),
        ("t.a AND NOT t.b", [2]),
        ("t.a = t.b", [1, 5]),
        ("t.a <> t.b", [2, 4]),
        ("NOT (t.a <> t.b)", [1, 5]),
        # Booleans are not ordered: PostgreSQL's false < true must not leak in.
        ("t.a < t.b", []),
        ("t.a <= t.b", []),
    ],
)
def test_boolean_truth_tables_with_null_operands(
    truth: psycopg.Connection[tuple[object, ...]], condition: str, expected: list[int]
) -> None:
    # Rows 3, 6, 7, 8 and 9 carry a NULL operand. An expected set only includes one of them
    # when the other operand already decides the answer (FALSE AND NULL, TRUE OR NULL), so
    # reading a NULL as FALSE or as TRUE changes these exact sets.
    query = TRUTH.to_sql(f"MATCH (t:Truth) WHERE {condition} RETURN t")
    assert ids(truth, query) == expected


def test_null_comparisons_are_never_true_and_is_null_asks_the_question(
    truth: psycopg.Connection[tuple[object, ...]],
) -> None:
    nothing = TRUTH.to_sql("MATCH (t:Truth) WHERE t.a = NULL RETURN t")
    assert nothing.params == ()
    assert ids(truth, nothing) == []

    unequal = TRUTH.to_sql("MATCH (t:Truth) WHERE t.a <> NULL RETURN t")
    assert ids(truth, unequal) == []

    null_rows = TRUTH.to_sql("MATCH (t:Truth) WHERE t.a IS NULL RETURN t")
    assert ids(truth, null_rows) == [7, 8, 9]

    value_rows = TRUTH.to_sql("MATCH (t:Truth) WHERE t.a IS NOT NULL RETURN t")
    assert ids(truth, value_rows) == [1, 2, 3, 4, 5, 6]


def test_a_parameter_can_be_tested_for_null(
    truth: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `$p IS NULL` is decided at bind time; no row is filtered and no value is emitted.
    every_row = TRUTH.to_sql("MATCH (t:Truth) WHERE $p IS NULL RETURN t", {"p": None})
    assert every_row.params == ()
    assert "WHERE" not in every_row.sql
    assert ids(truth, every_row) == [1, 2, 3, 4, 5, 6, 7, 8, 9]

    no_row = TRUTH.to_sql("MATCH (t:Truth) WHERE $p IS NULL RETURN t", {"p": 1})
    assert ids(truth, no_row) == []


def test_a_boolean_parameter_is_a_whole_condition(
    truth: psycopg.Connection[tuple[object, ...]],
) -> None:
    kept = TRUTH.to_sql("MATCH (t:Truth) WHERE $keep RETURN t", {"keep": True})
    assert kept.params == (True,)
    assert kept.sql.endswith("WHERE %s::boolean")
    assert len(keys(truth, kept)) == 9

    dropped = TRUTH.to_sql("MATCH (t:Truth) WHERE $keep RETURN t", {"keep": False})
    assert ids(truth, dropped) == []

    # A non-boolean parameter is not a condition; the message names the declared type.
    with pytest.raises(ParameterError) as caught:
        TRUTH.to_sql("MATCH (t:Truth) WHERE $keep RETURN t", {"keep": 1})
    assert caught.value.reason == "parameter $keep is not a valid bool"


def test_a_boolean_column_is_a_condition_by_itself(
    truth: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = TRUTH.to_sql("MATCH (t:Truth) WHERE t.a RETURN t")
    # Rows 4..9 have `a` false or NULL: neither is true.
    assert ids(truth, query) == [1, 2, 3]

    both_true = TRUTH.to_sql("MATCH (t:Truth) WHERE t.a = true AND t.b = true RETURN t")
    assert ids(truth, both_true) == [1]


def test_a_comparison_can_be_compared_with_a_boolean(
    truth: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = TRUTH.to_sql("MATCH (t:Truth) WHERE (t.a = true) = true RETURN t")
    assert ids(truth, query) == [1, 2, 3]

    negated = TRUTH.to_sql("MATCH (t:Truth) WHERE (t.a = true) = false RETURN t")
    assert ids(truth, negated) == [4, 5, 6]


@pytest.mark.parametrize(
    ("condition", "params"),
    [
        ("m.active < true", {}),
        # PostgreSQL says FALSE < TRUE, so this must not leak row 2.
        ("m.active > $p", {"p": False}),
        ("m.active < $p", {"p": True}),
        # `NOT` of a null comparison stays null, so not even a value row matches.
        ("NOT (m.active < true)", {}),
    ],
)
def test_ordering_a_boolean_column_is_null(
    metric: psycopg.Connection[tuple[object, ...]], condition: str, params: dict[str, object]
) -> None:
    # Row 1 is TRUE, row 2 FALSE and the rest NULL: Cypher has no ordering for booleans, so no
    # row matches and no parameter travels.
    query = METRIC.to_sql(f"MATCH (m:Metric) WHERE {condition} RETURN m", params)
    assert query.params == ()
    assert ids(metric, query) == []
    assert query.sql.endswith("WHERE NULL") or query.sql.endswith("WHERE NOT NULL")


def test_the_null_leak_trio_from_the_design(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    # Ada and Zoe are FR, Grace is US, Alan is NULL: a type-mismatched literal folds, but the
    # fold keeps Cypher's null-ness, so NOT cannot turn Alan's missing country into a match.
    negated_eq = SHOP.to_sql("MATCH (c:Customer) WHERE NOT (c.country = 5) RETURN c")
    assert negated_eq.params == ()
    assert ids(shop, negated_eq) == [1, 2, 4]

    negated_ne = SHOP.to_sql("MATCH (c:Customer) WHERE NOT (c.country <> 5) RETURN c")
    assert ids(shop, negated_ne) == []

    or_null = SHOP.to_sql("MATCH (c:Customer) WHERE c.country = 5 OR c.country IS NULL RETURN c")
    assert ids(shop, or_null) == [3]


def test_is_null_can_ask_about_a_comparison(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A folded comparison is NULL exactly on the rows where the column is: Alan's row.
    query = SHOP.to_sql("MATCH (c:Customer) WHERE (c.country = 5) IS NULL RETURN c")
    assert ids(shop, query) == [3]

    negated = SHOP.to_sql("MATCH (c:Customer) WHERE (c.country = 5) IS NOT NULL RETURN c")
    assert ids(shop, negated) == [1, 2, 4]


def test_comparisons_of_two_values_are_decided_at_bind_time(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    everything = METRIC.to_sql("MATCH (m:Metric) WHERE 1 = 1 RETURN m")
    assert everything.params == ()
    assert "WHERE" not in everything.sql
    assert len(keys(metric, everything)) == 12

    # Different types never compare equal in Cypher, and no value reaches the SQL text.
    mismatched = METRIC.to_sql("MATCH (m:Metric) WHERE 1 = 'a' RETURN m")
    assert mismatched.params == ()
    assert ids(metric, mismatched) == []

    ordered = METRIC.to_sql("MATCH (m:Metric) WHERE 1 < 2 RETURN m")
    assert len(keys(metric, ordered)) == 12

    equal_params = METRIC.to_sql("MATCH (m:Metric) WHERE $a = $b RETURN m", {"a": 1, "b": 1})
    assert equal_params.params == ()
    assert len(keys(metric, equal_params)) == 12

    unequal_params = METRIC.to_sql("MATCH (m:Metric) WHERE $a = $b RETURN m", {"a": 1, "b": 2})
    assert ids(metric, unequal_params) == []


def test_incomparable_values_are_a_semantic_error_not_a_traceback() -> None:
    # Two datetimes of one kind, but Python refuses to order a naive one against an aware one.
    query = "MATCH (m:Metric) WHERE $a < $b RETURN m"
    with pytest.raises(CypherSemanticError) as caught:
        METRIC.to_sql(
            query,
            {
                "a": datetime(2020, 1, 1),
                "b": datetime(2020, 1, 1, tzinfo=UTC),
            },
        )

    assert caught.value.reason == "values cannot be compared"
    assert caught.value.hint == "$a and $b must hold values of the same kind"
    assert caught.value.span == (query.index("<"), query.index("<") + 1)
    assert "2020" not in str(caught.value)


def test_a_parameter_of_an_unsupported_type_is_rejected() -> None:
    # Two parameters have no declared type to fit, but an unsupported Python type is still a
    # rejected parameter: the message names it and the type, never the value.
    with pytest.raises(ParameterError) as caught:
        METRIC.to_sql("MATCH (m:Metric) WHERE $a = $b RETURN m", {"a": {}, "b": {}})
    assert caught.value.reason == "parameter $a has unsupported type dict"
    assert "{}" not in str(caught.value)

    # Against a declared property the same value is a misfit of that property's type.
    with pytest.raises(ParameterError) as column:
        METRIC.to_sql("MATCH (m:Metric) WHERE m.active = $p RETURN m", {"p": {}})
    assert column.value.reason == "parameter $p is not a valid bool"
    assert "{}" not in str(column.value)


# ---------------------------------------------------------------- labels and parentheses


def test_label_predicates_fold_against_the_static_schema(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    matched = SHOP.to_sql("MATCH (c:Customer) WHERE c:Customer RETURN c")
    assert matched.params == ()
    assert "WHERE" not in matched.sql
    assert len(keys(shop, matched)) == 4

    negated = SHOP.to_sql("MATCH (c:Customer) WHERE NOT c:Customer RETURN c")
    assert ids(shop, negated) == []

    # The type is inferred from the edge, and the label predicate still folds.
    inferred = SHOP.to_sql("MATCH (c)-[:PLACED]->(o:Order) WHERE c:Customer AND o:Order RETURN c")
    assert ids(shop, inferred) == [1, 2, 3]

    wrong = SHOP.to_sql("MATCH (c:Customer) WHERE c:Order RETURN c")
    assert ids(shop, wrong) == []


def test_an_unknown_label_in_where_is_a_semantic_error() -> None:
    with pytest.raises(CypherSemanticError, match="unknown label :Custmer") as caught:
        SHOP.to_sql("MATCH (c:Customer) WHERE c:Custmer RETURN c")
    assert caught.value.hint == "did you mean :Customer?"


@pytest.mark.parametrize(
    "text",
    [
        "MATCH (c:Customer) WHERE toUpper(c.name) = 'ADA' RETURN c",
        "MATCH (c:Customer) WHERE c.name IN $names RETURN c",
        "MATCH (c:Customer) WHERE c.name STARTS WITH 'A' RETURN c",
        "MATCH (c:Customer) WHERE c.name ENDS WITH 'a' RETURN c",
        "MATCH (c:Customer) WHERE c.name CONTAINS 'd' RETURN c",
    ],
)
def test_expressions_outside_the_slice_are_unsupported_with_a_span(text: str) -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)
    assert caught.value.reason.endswith("is not supported yet")
    assert caught.value.span[1] > caught.value.span[0]


def test_parentheses_and_precedence(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    grouped = SHOP.to_sql(
        "MATCH (c:Customer) WHERE (c.country = 'FR' OR c.country = 'US') AND c.name <> 'Zoe' "
        "RETURN c"
    )
    # Ada and Grace match the country pair; Zoe is filtered out and Alan has no country.
    assert ids(shop, grouped) == [1, 2]

    ungrouped = SHOP.to_sql(
        "MATCH (c:Customer) WHERE c.country = 'FR' OR c.country = 'US' AND c.name = 'Zoe' RETURN c"
    )
    # AND binds tighter: Zoe matches the country but not the name, Ada still matches by country.
    assert ids(shop, ungrouped) == [1, 4]


# ---------------------------------------------------------------- placement


def test_target_only_predicates_stay_in_the_outer_where(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(:Order) WHERE c.country = 'FR' RETURN c")

    assert query.sql.index('"country"') < query.sql.index("EXISTS")
    # Zoe is French but has no order; only Ada's order can satisfy the EXISTS.
    assert keys(shop, query) == [(1,)]


def test_a_predicate_linking_two_elements_merges_their_groups(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(o:Order), (r:Review) "
        "WHERE o.customer_id = r.customer_id RETURN c"
    )

    # One EXISTS holds the order and the review, so the predicate sees both aliases.
    assert query.sql.count("EXISTS") == 1
    assert keys(shop, query) == [(1,), (2,), (3,)]


def test_a_relationship_property_is_published_by_its_join_table(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (:Customer)-[:PLACED]->(:Order)-[line:CONTAINS]->(p:Product) "
        "WHERE line.quantity = 3 RETURN p"
    )

    assert 'r1."quantity" = %s::bigint' in query.sql
    assert query.params == (3,)
    assert keys(shop, query) == [("BOOK",)]


def test_a_relationship_property_can_live_in_an_ends_own_row(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `WROTE` is a foreign key inside `review`: the relationship's row is the review's row, so
    # its property is that row's column, not a separate alias.
    query = SHOP.to_sql("MATCH (c:Customer)-[w:WROTE]->(:Review) WHERE w.stars = 5 RETURN c")

    assert 'n2."stars" = %s::bigint' in query.sql
    assert query.params == (5,)
    assert keys(shop, query) == [(1,)]


# ---------------------------------------------------------------- parameter typing


@pytest.mark.parametrize(
    ("condition", "params", "expected"),
    [
        ("m.score = $p", {"p": 8}, [2]),
        ("m.rating = $p", {"p": 1.5}, [1]),
        # An integer fits a float property and is still compared numerically.
        ("m.rating = $p", {"p": 2}, [3]),
        ("m.name = $p", {"p": "a"}, [1]),
        ("m.active = $p", {"p": True}, [1]),
        ("m.active = $p", {"p": False}, [2]),
        ("m.born = $p", {"p": date(2020, 1, 1)}, [1]),
        ("m.balance = $p", {"p": Decimal("2.5")}, [2]),
        # An integer fits a numeric property.
        ("m.balance = $p", {"p": 2}, [3]),
        ("m.token = $p", {"p": UUID(int=1)}, [1]),
        (
            "m.seen = $p",
            {"p": datetime(2021, 6, 15, 12, 30, tzinfo=UTC)},
            [2],
        ),
    ],
)
def test_a_parameter_fits_the_declared_property_type(
    metric: psycopg.Connection[tuple[object, ...]],
    condition: str,
    params: dict[str, object],
    expected: list[int],
) -> None:
    query = METRIC.to_sql(f"MATCH (m:Metric) WHERE {condition} RETURN m", params)

    assert "WHERE" in query.sql
    assert query.params != ()
    assert ids(metric, query) == expected


@pytest.mark.parametrize(
    ("condition", "value", "declared"),
    [
        ("m.name = $p", 5, "str"),
        ("m.score = $p", 2**70, "int"),
        # A Decimal is not stored into an int property; only a float compares in the numeric domain.
        ("m.score = $p", Decimal("5"), "int"),
        ("m.rating = $p", 2**70, "float"),
        ("m.active = $p", 1, "bool"),
        ("m.born = $p", datetime(2020, 1, 1), "datetime.date"),
        ("m.balance = $p", "2.5", "decimal.Decimal"),
        ("m.token = $p", "not-a-uuid", "uuid.UUID"),
        ("m.name = $p", "a\x00b", "str"),
    ],
)
def test_a_misfit_parameter_names_its_type_never_its_value(
    condition: str, value: object, declared: str
) -> None:
    with pytest.raises(ParameterError) as caught:
        METRIC.to_sql(f"MATCH (m:Metric) WHERE {condition} RETURN m", {"p": value})

    assert caught.value.reason == f"parameter $p is not a valid {declared}"


def test_a_misfit_parameter_value_never_appears_in_the_error() -> None:
    payload = "SECRET'; DROP TABLE metric; --"
    with pytest.raises(ParameterError) as caught:
        METRIC.to_sql("MATCH (m:Metric) WHERE m.score = $p RETURN m", {"p": payload})

    assert caught.value.reason == "parameter $p is not a valid int"
    assert "SECRET" not in str(caught.value)


@pytest.mark.parametrize(
    ("condition", "value", "hint"),
    [
        ("m.score = $p", Decimal("5"), "pass an int in int64 range or a float"),
        ("m.score = $p", 2**70, "pass an int in int64 range or a float"),
        ("m.rating = $p", Decimal("5"), "pass an int in int64 range or a float"),
        ("m.balance = $p", 5.0, "pass an int or Decimal"),
    ],
)
def test_a_numeric_misfit_parameter_names_its_accepted_types(
    condition: str, value: object, hint: str
) -> None:
    # A Decimal (or bool) is not folded into an int/float: only Cypher's two number types are.
    with pytest.raises(ParameterError) as caught:
        METRIC.to_sql(f"MATCH (m:Metric) WHERE {condition} RETURN m", {"p": value})

    assert caught.value.hint == hint


def test_a_float_does_not_fit_a_decimal_property(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A Decimal property takes an int or a Decimal only; a float literal is a type mismatch.
    query = METRIC.to_sql("MATCH (m:Metric) WHERE m.balance = 5.0 RETURN m")
    assert query.params == ()
    assert ids(metric, query) == []


def test_a_misfit_literal_folds_instead_of_raising(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `name` is text: `= 5` is false on a value row and NULL on a NULL row, never true.
    equal = METRIC.to_sql("MATCH (m:Metric) WHERE m.name = 5 RETURN m")
    assert equal.params == ()
    assert equal.sql.endswith('WHERE (n1."name" IS NULL AND NULL)')
    assert ids(metric, equal) == []

    # `<> 5` is true on every non-NULL name, and still NULL (not true) on the NULL rows.
    unequal = METRIC.to_sql("MATCH (m:Metric) WHERE m.name <> 5 RETURN m")
    assert unequal.sql.endswith('WHERE (NOT (n1."name" IS NULL) OR NULL)')
    assert ids(metric, unequal) == [1, 2, 3, 4]

    # Ordering with another type is plain NULL: no row, no parameter.
    ordered = METRIC.to_sql("MATCH (m:Metric) WHERE m.name < 5 RETURN m")
    assert ordered.params == ()
    assert ordered.sql.endswith("WHERE NULL")
    assert ids(metric, ordered) == []


# ---------------------------------------------------------------- one numeric domain


# `MEASURE` holds 5, 4, 6 and NULL in an int and a float column alike; each float below is
# compared with both, so a comparison that is not exactly Cypher's shows up as a wrong key set.
_MEASURE_FLOATS: dict[str, dict[str, list[int]]] = {
    "5.0": {"=": [1], "<>": [2, 3], "<": [2], "<=": [1, 2], ">": [3], ">=": [1, 3]},
    "5.5": {"=": [], "<>": [1, 2, 3], "<": [1, 2], "<=": [1, 2], ">": [3], ">=": [3]},
    "-0.5": {"=": [], "<>": [1, 2, 3], "<": [], "<=": [], ">": [1, 2, 3], ">=": [1, 2, 3]},
}
# The value an int property binds for each literal: an integral float is its `int` (bigint),
# a fractional one the double's exact decimal (numeric).
_MEASURE_BINDINGS: dict[str, tuple[object, str]] = {
    "5.0": (5, "bigint"),
    "5.5": (Decimal("5.5"), "numeric"),
    "-0.5": (Decimal("-0.5"), "numeric"),
}
_MEASURE_VALUE_CASES: list[tuple[str, str, list[int]]] = [
    (literal, operator, expected)
    for literal, by_operator in _MEASURE_FLOATS.items()
    for operator, expected in by_operator.items()
]
_MEASURE_INTS: dict[str, dict[str, list[int]]] = {
    "5": {"=": [1], "<>": [2, 3], "<": [2], "<=": [1, 2], ">": [3], ">=": [1, 3]},
    "6": {"=": [3], "<>": [1, 2], "<": [1, 2], "<=": [1, 2, 3], ">": [], ">=": [3]},
}
_MEASURE_INT_CASES: list[tuple[str, str, list[int]]] = [
    (number, operator, expected)
    for number, by_operator in _MEASURE_INTS.items()
    for operator, expected in by_operator.items()
]
_OPERATORS = ("=", "<>", "<", "<=", ">", ">=")


@pytest.mark.parametrize("as_parameter", [False, True], ids=["literal", "parameter"])
@pytest.mark.parametrize(("literal", "operator", "expected"), _MEASURE_VALUE_CASES)
def test_an_int_property_compares_with_a_float_value_by_value(
    measure: psycopg.Connection[tuple[object, ...]],
    literal: str,
    operator: str,
    expected: list[int],
    as_parameter: bool,
) -> None:
    # Cypher has one numeric domain: `5 = 5.0`, and `<> 5.0` must exclude the 5, not leak it.
    if as_parameter:
        query = MEASURE.to_sql(
            f"MATCH (m:Measure) WHERE m.score {operator} $p RETURN m", {"p": float(literal)}
        )
    else:
        query = MEASURE.to_sql(f"MATCH (m:Measure) WHERE m.score {operator} {literal} RETURN m")

    param, cast = _MEASURE_BINDINGS[literal]
    assert f"%s::{cast}" in query.sql
    assert query.params == (param,)
    assert ids(measure, query) == expected


@pytest.mark.parametrize(("literal", "operator", "expected"), _MEASURE_VALUE_CASES)
def test_a_float_property_compares_with_a_float_value(
    measure: psycopg.Connection[tuple[object, ...]],
    literal: str,
    operator: str,
    expected: list[int],
) -> None:
    query = MEASURE.to_sql(f"MATCH (m:Measure) WHERE m.rating {operator} {literal} RETURN m")

    assert "%s::double precision" in query.sql
    assert query.params == (float(literal),)
    assert ids(measure, query) == expected


@pytest.mark.parametrize(("number", "operator", "expected"), _MEASURE_INT_CASES)
def test_a_float_property_compares_with_a_representable_int(
    measure: psycopg.Connection[tuple[object, ...]],
    number: str,
    operator: str,
    expected: list[int],
) -> None:
    query = MEASURE.to_sql(f"MATCH (m:Measure) WHERE m.rating {operator} {number} RETURN m")

    # An int a double represents exactly is one `double precision` comparison, and the value is
    # that double, so PostgreSQL never converts the int itself.
    assert "%s::double precision" in query.sql
    assert query.params == (float(number),)
    assert ids(measure, query) == expected


# `BIG` rows 1..5 carry these int64 values in `score`; their `rating` covers the doubles the
# int-to-double boundary needs. Row 8 is NULL in both.
_EXTREME_INTS: tuple[int, ...] = (5, 6, 2**53 - 1, 2**53 + 1, 2**60)
_FLOAT_ROWS: tuple[tuple[int, float], ...] = (
    (1, 5.0),
    (2, 5.5),
    (3, float(2**53)),
    (4, float(2**53 - 2)),
    (5, math.inf),
    (6, -math.inf),
    (7, math.nan),
)
_EXTREME_FLOATS: tuple[tuple[str, float | None], ...] = (
    ("5.0", 5.0),
    ("5.5", 5.5),
    ("2**53", float(2**53)),
    ("2**53-2", float(2**53 - 2)),
    ("inf", math.inf),
    ("-inf", -math.inf),
    ("nan", math.nan),
    ("null", None),
)


def _matches(left: float | int | None, operator: str, right: float | int | None) -> bool:
    """Cypher's answer for `left <operator> right`; Python compares an int and a float exactly."""
    if left is None or right is None:
        return False
    if (isinstance(left, float) and math.isnan(left)) or (
        isinstance(right, float) and math.isnan(right)
    ):
        return operator == "<>"
    match operator:
        case "=":
            return left == right
        case "<>":
            return left != right
        case "<":
            return left < right
        case "<=":
            return left <= right
        case ">":
            return left > right
        case _:
            return left >= right


@pytest.mark.parametrize("number", _EXTREME_INTS)
@pytest.mark.parametrize("operator", _OPERATORS)
def test_a_float_property_compares_with_an_int_exactly(
    big: psycopg.Connection[tuple[object, ...]], operator: str, number: int
) -> None:
    query = BIG.to_sql(f"MATCH (b:Big) WHERE b.rating {operator} $p RETURN b", {"p": number})

    expected = [row for row, value in _FLOAT_ROWS if _matches(value, operator, number)]
    assert ids(big, query) == expected


@pytest.mark.parametrize(("label", "value"), _EXTREME_FLOATS)
@pytest.mark.parametrize("operator", _OPERATORS)
def test_an_int_property_compares_with_a_float_value_exactly(
    big: psycopg.Connection[tuple[object, ...]],
    operator: str,
    label: str,
    value: float | None,
) -> None:
    query = BIG.to_sql(f"MATCH (b:Big) WHERE b.score {operator} $p RETURN b", {"p": value})

    expected = [
        row
        for row, number in enumerate(_EXTREME_INTS, start=1)
        if _matches(number, operator, value)
    ]
    assert ids(big, query) == expected, label


def test_an_int_no_double_equals_folds_or_nears_the_neighbour(
    big: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 2**53 + 1 is not a double: `=` folds false (NULL on NULL) and `<>` folds true.
    equal = BIG.to_sql("MATCH (b:Big) WHERE b.rating = 9007199254740993 RETURN b")
    assert equal.params == ()
    assert equal.sql.endswith('WHERE (n1."rating" IS NULL AND NULL)')
    assert ids(big, equal) == []

    unequal = BIG.to_sql("MATCH (b:Big) WHERE b.rating <> 9007199254740993 RETURN b")
    assert unequal.params == ()
    assert unequal.sql.endswith('WHERE (NOT (n1."rating" IS NULL) OR NULL)')
    assert ids(big, unequal) == [1, 2, 3, 4, 5, 6, 7]

    # The nearest double is 2**53, below the int: `d < n` is `d <= 2**53`, `d > n` is `d > 2**53`.
    below = BIG.to_sql("MATCH (b:Big) WHERE b.rating < 9007199254740993 RETURN b")
    assert 'n1."rating" <= %s::double precision' in below.sql
    assert below.params == (float(2**53),)
    assert ids(big, below) == [1, 2, 3, 4, 6]

    above = BIG.to_sql("MATCH (b:Big) WHERE b.rating > 9007199254740993 RETURN b")
    assert 'n1."rating" > %s::double precision' in above.sql
    assert above.params == (float(2**53),)
    assert ids(big, above) == [5]


@pytest.mark.parametrize("number", [5, 2**60])
def test_an_exactly_representable_int_is_bound_as_its_double(
    big: psycopg.Connection[tuple[object, ...]], number: int
) -> None:
    query = BIG.to_sql("MATCH (b:Big) WHERE b.rating < $p RETURN b", {"p": number})

    assert query.sql.endswith('WHERE n1."rating" < %s::double precision')
    assert query.params == (float(number),)


def test_a_float_property_keeps_cyphers_nan_rule_against_an_int(
    big: psycopg.Connection[tuple[object, ...]],
) -> None:
    # NaN sorts above every number to PostgreSQL but compares false in Cypher.
    above = BIG.to_sql("MATCH (b:Big) WHERE b.rating > 5 RETURN b")
    assert "'NaN'::double precision" in above.sql
    assert 7 not in ids(big, above)
    below = BIG.to_sql("MATCH (b:Big) WHERE b.rating < 5 RETURN b")
    assert 7 not in ids(big, below)

    # The NULL row is not true for any operator.
    for operator in _OPERATORS:
        query = BIG.to_sql(f"MATCH (b:Big) WHERE b.rating {operator} 5 RETURN b")
        assert 8 not in ids(big, query)


def test_int64_precision_is_never_lost_to_a_float_value(
    big: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 2**53 + 1 (row 4) is not representable as a double; a `float8` comparison would round it to
    # 2**53 and match. The double 2**53 binds as the exact int, so the bigint side never rounds.
    equal = BIG.to_sql("MATCH (b:Big) WHERE b.score = $p RETURN b", {"p": float(2**53)})
    assert "%s::bigint" in equal.sql
    assert equal.params == (2**53,)
    assert ids(big, equal) == []
    assert 4 not in ids(big, equal)

    unequal = BIG.to_sql("MATCH (b:Big) WHERE b.score <> $p RETURN b", {"p": float(2**53)})
    assert ids(big, unequal) == [1, 2, 3, 4, 5]

    literal = BIG.to_sql("MATCH (b:Big) WHERE b.score = 9007199254740992.0 RETURN b")
    assert ids(big, literal) == []


def test_an_integral_float_outside_int64_stays_numeric(
    big: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 1e19 is integral but past int64, so it binds as the double's exact decimal in `numeric`.
    query = BIG.to_sql("MATCH (b:Big) WHERE b.score = $p RETURN b", {"p": 1e19})

    assert "%s::numeric" in query.sql
    assert query.params == (Decimal("10000000000000000000"),)
    assert isinstance(query.params[0], Decimal)
    assert ids(big, query) == []


def test_a_negative_zero_float_binds_the_integer_zero(
    big: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = BIG.to_sql("MATCH (b:Big) WHERE b.score = -0.0 RETURN b")

    assert "%s::bigint" in query.sql
    assert query.params == (0,)
    assert ids(big, query) == []


def test_not_reverses_an_int_float_comparison_and_null_stays_null(
    measure: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `<> 5.0` excludes the 5; `NOT` brings exactly that row back, and never the NULL row.
    negated = MEASURE.to_sql("MATCH (m:Measure) WHERE NOT (m.score <> 5.0) RETURN m")
    assert negated.params == (5,)
    assert ids(measure, negated) == [1]

    asked = MEASURE.to_sql("MATCH (m:Measure) WHERE (m.score <> 5.0) IS NULL RETURN m")
    assert ids(measure, asked) == [4]


def test_a_property_map_float_compares_with_an_int_property(
    measure: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = MEASURE.to_sql("MATCH (m:Measure {score: 5.0}) RETURN m")

    assert "%s::bigint" in query.sql
    assert ids(measure, query) == [1]


def test_a_column_comparison_keeps_null_through_its_nan_guards(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Both columns are `double precision`; the guards keep NaN and NULL out of `>` exactly as
    # Cypher wants. An `int`/`float` pair cannot be answered exactly and is refused (below).
    above = METRIC.to_sql("MATCH (m:Metric) WHERE m.x > m.y RETURN m")
    assert "'NaN'::double precision" in above.sql
    assert ids(metric, above) == [6]

    negated = METRIC.to_sql("MATCH (m:Metric) WHERE NOT (m.x > m.y) RETURN m")
    assert ids(metric, negated) == [1, 2, 4, 5, 7, 8]

    asked = METRIC.to_sql("MATCH (m:Metric) WHERE (m.x > m.y) IS NULL RETURN m")
    assert ids(metric, asked) == [3, 9, 10, 11, 12]


def test_a_non_finite_float_against_an_int_property_is_decided_and_keeps_null(
    measure: psycopg.Connection[tuple[object, ...]],
) -> None:
    def compiled(operator: str, value: float) -> SQLQuery:
        return MEASURE.to_sql(
            f"MATCH (m:Measure) WHERE m.score {operator} $p RETURN m", {"p": value}
        )

    # Every int64 is below +infinity and above -infinity: the answer is definite, not a fold to
    # false, and the NULL row still answers NULL.
    assert ids(measure, compiled("<", math.inf)) == [1, 2, 3]
    assert ids(measure, compiled("<=", math.inf)) == [1, 2, 3]
    assert ids(measure, compiled(">", math.inf)) == []
    assert ids(measure, compiled(">=", math.inf)) == []
    assert ids(measure, compiled("=", math.inf)) == []
    assert ids(measure, compiled("<>", math.inf)) == [1, 2, 3]
    assert ids(measure, compiled(">", -math.inf)) == [1, 2, 3]
    assert ids(measure, compiled("<", -math.inf)) == []
    assert ids(measure, compiled("=", -math.inf)) == []
    assert ids(measure, compiled("<>", -math.inf)) == [1, 2, 3]

    # The fold carries no placeholder, and only the NULL row is NULL.
    assert compiled("=", math.inf).params == ()
    not_equal = MEASURE.to_sql(
        "MATCH (m:Measure) WHERE NOT (m.score = $p) RETURN m", {"p": math.inf}
    )
    assert ids(measure, not_equal) == [1, 2, 3]
    asked = MEASURE.to_sql(
        "MATCH (m:Measure) WHERE (m.score = $p) IS NULL RETURN m", {"p": math.inf}
    )
    assert ids(measure, asked) == [4]

    # NaN keeps the existing rule: = and ordering false, <> true, NULL on NULL.
    assert ids(measure, compiled("=", math.nan)) == []
    assert ids(measure, compiled("<", math.nan)) == []
    assert ids(measure, compiled("<>", math.nan)) == [1, 2, 3]


def test_the_int_float_value_snapshot(
    measure: psycopg.Connection[tuple[object, ...]],
) -> None:
    literal = MEASURE.to_sql("MATCH (m:Measure) WHERE m.score = 5.0 RETURN m")

    assert literal.sql == snapshot("where_int_float_literal.sql")
    assert literal.params == (5,)
    assert type(literal.params[0]) is int


# ---------------------------------------------------------------- float vs int/Decimal columns

_MIXED_COLUMNS = [
    pytest.param(BIG, "b", "score", "int", "rating", id="int-float"),
    pytest.param(METRIC, "m", "balance", "decimal.Decimal", "rating", id="decimal-float"),
]


@pytest.mark.parametrize(("schema", "variable", "other", "other_type", "float_key"), _MIXED_COLUMNS)
@pytest.mark.parametrize("swapped", [False, True], ids=["other-first", "float-first"])
@pytest.mark.parametrize("operator", _OPERATORS)
@pytest.mark.parametrize("negated", [False, True], ids=["plain", "not"])
def test_a_float_property_never_compares_with_an_int_or_decimal_property(
    schema: Schema,
    variable: str,
    other: str,
    other_type: str,
    float_key: str,
    swapped: bool,
    operator: str,
    negated: bool,
) -> None:
    first, second = (float_key, other) if swapped else (other, float_key)
    condition = f"{variable}.{first} {operator} {variable}.{second}"
    where = f"NOT ({condition})" if negated else condition
    query = f"MATCH ({variable}:{schema.nodes[0].label}) WHERE {where} RETURN {variable}"

    # No operator is compiled, in either order and under NOT: PostgreSQL's common type rounds the
    # pair through `double precision`, so there is no SQL that could answer exactly.
    with pytest.raises(UnsupportedCypherError) as caught:
        schema.to_sql(query)

    assert caught.value.reason == (
        f"cannot compare float property {float_key} with {other_type} property {other} exactly"
    )
    assert caught.value.hint == (
        "PostgreSQL compares the pair through double precision, which rounds values that need "
        "more than 53 bits; compare each property with a value, or store both in columns of one "
        "exact numeric type (e.g. numeric)"
    )
    # The span is the comparison itself, never the enclosing NOT or the whole WHERE.
    assert query[caught.value.span[0] : caught.value.span[1]] == condition


def test_the_refusal_names_the_cypher_properties_not_their_columns() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        RENAMED.to_sql("MATCH (r:Rename) WHERE r.price = r.weight RETURN r")

    assert caught.value.reason == (
        "cannot compare float property weight with int property price exactly"
    )
    assert "price_cents" not in str(caught.value)
    assert "weight_grams" not in str(caught.value)


def test_the_refused_common_type_comparison_would_leak(
    big: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The pair from the epic gate: 2**53 + 1 in the int column, 2**53.0 in the float one.
    # PostgreSQL compares the two in double precision, rounds the int up to 2**53 and calls them
    # equal, while Cypher says they differ.
    big.execute("INSERT INTO big VALUES (9, 9007199254740993, 9007199254740992.0)")
    leaked = big.execute("SELECT id FROM big WHERE score = rating ORDER BY id").fetchall()
    assert (9,) in leaked
    assert not _matches(2**53 + 1, "=", float(2**53))

    # `numeric` against `double precision` has the same common type and the same leak.
    numeric_leak = big.execute(
        "SELECT 9007199254740993::numeric = 9007199254740992::float8"
    ).fetchone()
    assert numeric_leak == (True,)


_PAIR_EXPECTED: dict[str, list[int]] = {
    "=": [1, 3],
    "<>": [2, 4, 8],
    "<": [2],
    "<=": [1, 2, 3],
    ">": [4],
    ">=": [1, 3, 4],
}
_PAIR_MIRRORS = {"=": "=", "<>": "<>", "<": ">", "<=": ">=", ">": "<", ">=": "<="}
_PAIR_COLUMN_CASES = [
    (f"p.i {operator} p.d", expected) for operator, expected in _PAIR_EXPECTED.items()
] + [
    (f"p.d {operator} p.i", _PAIR_EXPECTED[_PAIR_MIRRORS[operator]]) for operator in _PAIR_EXPECTED
]


@pytest.mark.parametrize(("condition", "expected"), _PAIR_COLUMN_CASES)
def test_an_int_property_compares_with_a_decimal_property_exactly(
    pair: psycopg.Connection[tuple[object, ...]], condition: str, expected: list[int]
) -> None:
    # Both types are exact above 2**53, so row 1 (2**53 + 1 on both sides) matches and row 2
    # (2**53 - 1 below 2**53) is never rounded into an equality.
    query = PAIR.to_sql(f"MATCH (p:Pair) WHERE {condition} RETURN p")

    assert 'n1."i"' in query.sql
    assert 'n1."d"' in query.sql
    assert query.params == ()
    assert ids(pair, query) == expected


def test_an_int_property_keeps_cyphers_nan_rule_against_a_decimal_property(
    pair: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Row 8 stores numeric NaN, which PostgreSQL sorts above every number; Cypher makes the
    # comparison false, so the guard keeps it out of `<` (the only mixed pair that compiles).
    below = PAIR.to_sql("MATCH (p:Pair) WHERE p.i < p.d RETURN p")
    assert "'NaN'::numeric" in below.sql
    assert ids(pair, below) == [2]

    unequal = PAIR.to_sql("MATCH (p:Pair) WHERE p.i <> p.d RETURN p")
    assert ids(pair, unequal) == [2, 4, 8]


# ---------------------------------------------------------------- string ordering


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


def test_string_ordering_is_by_code_point_whatever_the_collation(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    collation = non_c_collation(metric)
    if collation is not None:
        quoted = '"' + collation.replace('"', '""') + '"'
        metric.execute(f"ALTER TABLE metric ALTER COLUMN name TYPE text COLLATE {quoted}")

    # The column's own collation puts 'a' before 'B' (so it is not > 'B'); code points put
    # 'B' (66) before 'Z' (90) before 'a' (97) before 'b' (98).
    raw = metric.execute("SELECT id FROM metric WHERE name > 'B' ORDER BY id").fetchall()
    assert (1,) not in raw

    query = METRIC.to_sql("MATCH (m:Metric) WHERE m.name > 'B' RETURN m")
    assert 'COLLATE "C"' in query.sql
    assert query.params == ("B",)
    assert ids(metric, query) == [1, 3, 4]


# ---------------------------------------------------------------- NaN


@pytest.mark.parametrize(
    ("condition", "params", "expected"),
    [
        # Every NaN row is above every number to PostgreSQL; only 2.0 is above 1 in Cypher.
        ("m.x > 1", {}, [4, 6]),
        ("m.x >= 1", {}, [4, 5, 6, 7, 8, 9]),
        ("m.m > 1", {}, [4, 6]),
        ("m.m >= 1", {}, [4, 5, 6, 7, 8, 9]),
        # A NaN value folds: false (null on a NULL row), so it is neither equal nor ordered.
        ("m.x = $p", {"p": math.nan}, []),
        ("m.x > $p", {"p": math.nan}, []),
        # `<>` with NaN is true on every non-NULL value, NaN rows included.
        ("m.x <> $p", {"p": math.nan}, [1, 2, 3, 4, 5, 6, 7, 8, 9]),
        ("m.m = $p", {"p": Decimal("NaN")}, []),
        ("m.m <> $p", {"p": Decimal("NaN")}, [1, 2, 3, 4, 5, 6, 7, 8, 9]),
        # NOT inverts a false comparison, and a NULL comparison stays NULL.
        ("NOT (m.x > 1)", {}, [1, 2, 3, 5, 7, 8, 9]),
        ("NOT (m.x >= 1)", {}, [1, 2, 3]),
        ("NOT (m.m > 1)", {}, [1, 2, 3, 5, 7, 8, 9]),
        ("NOT (m.y >= 1)", {}, [1, 4, 5, 10]),
        # XOR keeps the null case null while inverting each boolean answer.
        ("m.x > 1 XOR m.y < 2", {}, [4, 8]),
    ],
)
def test_nan_rows_follow_cypher_not_postgresql(
    metric: psycopg.Connection[tuple[object, ...]],
    condition: str,
    params: dict[str, object],
    expected: list[int],
) -> None:
    query = METRIC.to_sql(f"MATCH (m:Metric) WHERE {condition} RETURN m", params)
    assert ids(metric, query) == expected


@pytest.mark.parametrize(
    ("operator", "expected"),
    [
        ("=", [8]),
        ("<>", [1, 2, 4, 5, 6, 7]),
        ("<", [7]),
        ("<=", [7, 8]),
        (">", [6]),
        (">=", [6, 8]),
    ],
)
def test_column_vs_column_keeps_nan_and_null_cyphers_way(
    metric: psycopg.Connection[tuple[object, ...]], operator: str, expected: list[int]
) -> None:
    # The same twelve (x, y) shapes are mirrored in the numeric pair (m, n).
    for left, right in (("x", "y"), ("m", "n")):
        query = METRIC.to_sql(f"MATCH (m:Metric) WHERE m.{left} {operator} m.{right} RETURN m")
        assert ids(metric, query) == expected, (left, right)

    float_query = METRIC.to_sql(f"MATCH (m:Metric) WHERE m.x {operator} m.y RETURN m")
    numeric_query = METRIC.to_sql(f"MATCH (m:Metric) WHERE m.m {operator} m.n RETURN m")
    assert "'NaN'::double precision" in float_query.sql
    assert "'NaN'::numeric" in numeric_query.sql


def test_a_null_parameter_keeps_the_comparison_null_under_not(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    guarded = METRIC.to_sql("MATCH (m:Metric) WHERE NOT (m.x > $p) RETURN m", {"p": None})
    assert guarded.params == ()
    assert ids(metric, guarded) == []


@pytest.mark.parametrize(("column", "nan"), [("x", math.nan), ("m", Decimal("NaN"))])
def test_a_nan_value_ordered_against_a_column_keeps_its_null_ness(
    metric: psycopg.Connection[tuple[object, ...]], column: str, nan: object
) -> None:
    # A NaN value folds like `=`: false on a value row and NULL on a NULL one, so `NOT` turns
    # only the non-NULL rows into matches -- the three NULL rows (10, 11, 12) stay out.
    negated = METRIC.to_sql(f"MATCH (m:Metric) WHERE NOT (m.{column} < $p) RETURN m", {"p": nan})
    assert negated.params == ()
    assert "IS NULL AND NULL" in negated.sql
    assert ids(metric, negated) == [1, 2, 3, 4, 5, 6, 7, 8, 9]

    # The same fold asked about its null-ness: NULL exactly on the NULL rows.
    asked = METRIC.to_sql(f"MATCH (m:Metric) WHERE (m.{column} < $p) IS NULL RETURN m", {"p": nan})
    assert ids(metric, asked) == [10, 11, 12]


# ---------------------------------------------------------------- unrepresentable literals


def test_a_string_postgresql_cannot_store_folds_or_is_refused(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    equal = METRIC.to_sql(r"MATCH (m:Metric) WHERE m.name = '\u0000' RETURN m")
    assert equal.params == ()
    assert ids(metric, equal) == []

    unequal = METRIC.to_sql(r"MATCH (m:Metric) WHERE m.name <> '\u0000' RETURN m")
    assert unequal.params == ()
    assert ids(metric, unequal) == [1, 2, 3, 4]

    # A surrogate has no UTF-8 encoding either: = and <> fold, ordering would be a wrong answer.
    surrogate = METRIC.to_sql(r"MATCH (m:Metric) WHERE m.name = '\ud800' RETURN m")
    assert surrogate.params == ()
    assert ids(metric, surrogate) == []

    query = r"MATCH (m:Metric) WHERE m.name < '\ud800' RETURN m"
    with pytest.raises(UnsupportedCypherError) as caught:
        METRIC.to_sql(query)
    assert caught.value.reason == "a string PostgreSQL cannot store cannot be ordered"
    assert caught.value.span == (query.index("'\\ud800'"), query.index("'\\ud800'") + 8)


# ---------------------------------------------------------------- limits and injection


def test_number_literals_outside_the_declared_range_are_syntax_errors() -> None:
    with pytest.raises(CypherSyntaxError) as integer:
        METRIC.to_sql("MATCH (m:Metric) WHERE m.score = 100000000000000000000 RETURN m")
    assert integer.value.reason == "integer literal is out of range"

    with pytest.raises(CypherSyntaxError) as floating:
        METRIC.to_sql("MATCH (m:Metric) WHERE m.rating = 1e400 RETURN m")
    assert floating.value.reason == "float literal is out of range"


def test_boolean_nesting_is_counted_by_max_nesting(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    def parenthesised(depth: int) -> str:
        return "MATCH (m:Metric) WHERE " + "(" * depth + "m.score = 7" + ")" * depth + " RETURN m"

    at_limit = Schema(nodes=[METRIC_NODE], limits=Limits(max_nesting=3))
    assert ids(metric, at_limit.to_sql(parenthesised(3))) == [1]

    with pytest.raises(LimitExceededError) as caught:
        at_limit.to_sql(parenthesised(4))
    assert "max_nesting (3)" in str(caught.value)

    # A flat `a AND b` is one level, so a low limit still accepts it.
    flat = Schema(nodes=[METRIC_NODE], limits=Limits(max_nesting=2))
    assert ids(
        metric, flat.to_sql("MATCH (m:Metric) WHERE m.score = 7 AND m.name = 'a' RETURN m")
    ) == [1]

    # 40 nested parentheses are far past the default limit.
    with pytest.raises(LimitExceededError) as deep:
        METRIC.to_sql(parenthesised(40))
    assert "max_nesting (32)" in str(deep.value)


def test_a_flat_xor_chain_is_one_level(
    truth: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 996 terms bind into one n-ary node; a left-nested tree used to make emission recurse.
    # `max_query_length` caps a query at 10 000 characters, so 997 terms is the worst case.
    even = " XOR ".join(["t.a"] * 996)
    assert len(f"MATCH (t:Truth) WHERE {even} RETURN t") <= 10_000
    query = TRUTH.to_sql(f"MATCH (t:Truth) WHERE {even} RETURN t")
    assert query.sql.count("<>") == 995
    # 996 copies of `a` pair off to FALSE; a NULL operand stays NULL: no row is true.
    assert ids(truth, query) == []

    odd = " XOR ".join(["t.a"] * 997)
    matched = TRUTH.to_sql(f"MATCH (t:Truth) WHERE {odd} RETURN t")
    # An odd number of copies is `a` itself, NULL rows included.
    assert ids(truth, matched) == [1, 2, 3]


def test_nested_xor_is_counted_by_max_nesting() -> None:
    tight = Schema(nodes=[TRUTH_NODE], limits=Limits(max_nesting=2))
    tight.to_sql("MATCH (t:Truth) WHERE t.a XOR (t.a XOR t.a) RETURN t")

    with pytest.raises(LimitExceededError) as caught:
        tight.to_sql("MATCH (t:Truth) WHERE t.a XOR (t.a XOR (t.a XOR t.a)) RETURN t")
    assert "max_nesting (2)" in str(caught.value)


@pytest.mark.parametrize("payload", ["x'; DROP TABLE metric; --", "50%", "a\\'b"])
def test_injection_payloads_never_reach_the_sql_text(
    metric: psycopg.Connection[tuple[object, ...]], payload: str
) -> None:
    query = METRIC.to_sql("MATCH (m:Metric) WHERE m.name = $p RETURN m", {"p": payload})
    assert payload not in query.sql
    assert query.params == (payload,)
    assert ids(metric, query) == []

    # The table survived the query, and a literal payload is bound the same way.
    literal = (
        "MATCH (m:Metric) WHERE m.name = '"
        + payload.replace("\\", "\\\\").replace("'", "\\'")
        + "' RETURN m"
    )
    compiled = METRIC.to_sql(literal)
    assert payload not in compiled.sql
    assert "= %s::text" in compiled.sql
    assert ids(metric, compiled) == []
    assert metric.execute("SELECT count(*) FROM metric").fetchone() == (12,)


def test_a_boolean_parameter_stays_a_parameter(
    metric: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = METRIC.to_sql("MATCH (m:Metric) WHERE m.active = $p RETURN m", {"p": True})
    assert query.sql.endswith('WHERE n1."active" = %s::boolean')
    assert query.params == (True,)
    assert ids(metric, query) == [1]

    # A boolean literal is a keyword, never a caller value.
    literal = METRIC.to_sql("MATCH (m:Metric) WHERE m.active = true RETURN m")
    assert literal.params == ()
    assert literal.sql.endswith('WHERE n1."active" = TRUE')
