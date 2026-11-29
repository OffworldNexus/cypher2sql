"""Parameter typing, the query limits, and payloads that must never reach the SQL text.

A `$param` must fit the declared property type before PostgreSQL sees it: a misfit raises with the
property's type and never the value. The same care covers the limits Cypher's compiler enforces
(nesting, pattern size) and injection payloads in string literals, `$param` text and property
names, which stay parameters or names looked up in the schema."""

from __future__ import annotations

from datetime import UTC, date, datetime
from decimal import Decimal
from uuid import UUID

import psycopg
import pytest

from cypher2sql import (
    CypherSyntaxError,
    LimitExceededError,
    Limits,
    ParameterError,
    Schema,
)
from tests._shop import (
    METRIC,
    METRIC_NODE,
    TRUTH,
    TRUTH_NODE,
    ids,
)

# Fixtures shared with `test_where`: the redundant aliases keep ruff from
# reading the imports as unused when a test parameter shadows them.
from tests._shop import metric as metric
from tests._shop import truth as truth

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
