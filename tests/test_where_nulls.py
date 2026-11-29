"""Three-valued logic: NULL operands, `IS NULL`, booleans, and Cypher's NaN rule.

A comparison with a missing value is never true, `<>` with a missing value is never true either,
and `IS NULL` asks the question itself. NaN has no ordering and no equality, so `NaN = NaN` is
false and `NaN <> NaN` is true; the emitted SQL keeps that answer through explicit guards instead
of PostgreSQL's total order."""

from __future__ import annotations

import math
from datetime import UTC, datetime
from decimal import Decimal

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    ParameterError,
)
from tests._shop import (
    METRIC,
    SHOP,
    TRUTH,
    ids,
    keys,
)

# Fixtures shared with `test_where`: the redundant aliases keep ruff from
# reading the imports as unused when a test parameter shadows them.
from tests._shop import metric as metric
from tests._shop import shop as shop
from tests._shop import truth as truth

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
