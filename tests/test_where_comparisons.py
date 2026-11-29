"""Comparisons against declared types: one numeric domain, exact int/float, strings, literals.

A value compared with a property uses Cypher's single numeric domain: an integral float inside
int64 binds as that int so the `bigint` column stays index-friendly, any other number binds as its
exact value so an int64 is never rounded, and a float property never compares against an int or
`Decimal` property because PostgreSQL's common type would round through `double precision`.
String ordering is by code point whatever the collation, and a literal outside the declared range
folds instead of raising."""

from __future__ import annotations

import math
from decimal import Decimal

import psycopg
import pytest

from cypher2sql import (
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)
from tests._shop import (
    BIG,
    MEASURE,
    METRIC,
    PAIR,
    RENAMED,
    ids,
)

# Fixtures shared with `test_where`: the redundant aliases keep ruff from
# reading the imports as unused when a test parameter shadows them.
from tests._shop import big as big
from tests._shop import measure as measure
from tests._shop import metric as metric
from tests._shop import pair as pair
from tests.helpers import snapshot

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
