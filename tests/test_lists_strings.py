"""`IN`, `STARTS WITH`, `ENDS WITH`, `CONTAINS` and `=~` end to end on real PostgreSQL.

Every test creates the `item` table, inserts rows that must *not* match (the NULL name, the
other case, a substring in the middle, a value of another type), compiles through
`Schema.to_sql`, executes the emitted SQL and asserts the exact primary-key set. Expected answers
are Cypher's: `null IN [...]` is null, an empty list matches nothing, `%`/`_`/a backslash are
data rather than patterns, and `=~` must match the whole string.

The `IN $skus` and `CONTAINS` predicates are pinned as SQL snapshots, values are proven absent
from the SQL text (they travel only in `params`), and a repeat compile is proven byte-identical.

Known duplication, recorded rather than refactored here: the `snapshot` helper repeats the one
in several other test modules (folding it into `conftest.py` is a separate change), and
`test_in_a_list_parameter` and `test_compilation_is_deterministic` spell out the same `IN $skus`
query.
"""

from __future__ import annotations

from pathlib import Path
from typing import cast

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    CypherSyntaxError,
    Node,
    ParameterError,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"

ITEM = Node(
    "Item",
    table="item",
    key="id",
    properties={"name": str, "sku": str, "qty": int},
)
CATALOGUE = Schema(nodes=[ITEM])

# Rows 3 and 6 have a NULL sku or name, row 4 is the other case, row 5 is the empty string, and
# rows 7-10 put `%`, `_`, a backslash and an accented letter in a value, so a LIKE-shaped
# implementation (or one that ignored case or anchoring) returns extra keys here.
CATALOGUE_DDL = r"""
CREATE TABLE item (id int PRIMARY KEY, name text, sku text, qty bigint);
INSERT INTO item VALUES
    (1,  'MUG',        'MUG-1',    2),
    (2,  'LAMP',       'LAMP-1',   3),
    (3,  'BOOK',       NULL,       4),
    (4,  'mug',        'mug-2',    5),
    (5,  '',           '',         6),
    (6,  NULL,         'A%B_C\D',  7),
    (7,  '50% off',    'MUG-1',    8),
    (8,  'under_score', 'x',       9),
    (9,  'back\slash', 'y',       10),
    (10, 'héllo',      'z',       11),
    (11, 'ab',         'q',       12),
    (12, 'ALAN',       'book-3',  13);
"""


@pytest.fixture
def catalogue(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Every row a predicate test needs to exclude, loaded once per test."""
    db.execute(CATALOGUE_DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


def ids(connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[int]:
    return [cast(int, key[0]) for key in keys(connection, query)]


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- IN


def test_in_a_literal_list(catalogue: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN ['MUG-1', 'LAMP-1'] RETURN i")

    assert query.params == (["MUG-1", "LAMP-1"],)
    # Rows 1, 2 and 7 carry those skus; row 3 has a NULL sku and row 4 the other case.
    assert ids(catalogue, query) == [1, 2, 7]


def test_in_a_list_parameter(catalogue: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.sku IN $skus RETURN i", {"skus": ["MUG-1", "LAMP-1"]}
    )

    assert query.sql == snapshot("list_in.sql")
    assert query.params == (["MUG-1", "LAMP-1"],)
    assert ids(catalogue, query) == [1, 2, 7]


def test_in_an_empty_list_matches_nothing(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    literal = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN [] RETURN i")
    parameter = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN $skus RETURN i", {"skus": []})

    # Never "everything": an empty list is FALSE for every row, NULL sku included.
    assert literal.params == parameter.params == ()
    assert "FALSE" in literal.sql
    assert ids(catalogue, literal) == ids(catalogue, parameter) == []


def test_in_list_with_a_null_element(catalogue: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.sku IN $skus RETURN i", {"skus": ["MUG-1", None]}
    )

    # A NULL element never matches a row, and a NULL sku stays NULL (so row 3 is not kept).
    assert ids(catalogue, query) == [1, 7]


def test_in_no_match_with_a_null_element_is_null(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.sku IN $skus RETURN i", {"skus": ["nope", None]}
    )
    negated = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE NOT i.sku IN $skus RETURN i", {"skus": ["nope", None]}
    )

    # No element matched, so the answer is NULL (even for a NULL sku), and NOT keeps NULL.
    assert ids(catalogue, query) == []
    assert ids(catalogue, negated) == []


def test_in_a_list_of_another_type_never_matches(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.qty IN ['2'] RETURN i")

    # Row 1's qty is the integer 2, which a string can never equal.
    assert ids(catalogue, query) == []


def test_in_folds_the_numeric_domain(catalogue: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.qty IN [2.0, 3.5] RETURN i")

    # 2.0 is the integer 2; 3.5 can never equal a bigint column.
    assert query.params == ([2],)
    assert ids(catalogue, query) == [1]


def test_in_is_case_sensitive(catalogue: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name IN ['mug'] RETURN i")

    assert ids(catalogue, query) == [4]


@pytest.mark.parametrize(
    ("value", "expected"),
    [
        (["50% off"], [7]),
        (["under_score"], [8]),
        ([r"back\slash"], [9]),
        (["héllo"], [10]),
    ],
)
def test_in_treats_pattern_characters_as_data(
    catalogue: psycopg.Connection[tuple[object, ...]], value: list[str], expected: list[int]
) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name IN $values RETURN i", {"values": value})

    assert ids(catalogue, query) == expected


def test_in_a_wrong_type_list_parameter_is_a_parameter_error() -> None:
    for values in ("MUG-1", 5, ["MUG-1", 1]):
        with pytest.raises(ParameterError) as raised:
            CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN $skus RETURN i", {"skus": values})

        assert raised.value.reason == "parameter $skus is not a list of str"
        assert "MUG-1" not in str(raised.value)


def test_in_a_list_parameter_of_another_type_names_the_parameter_and_type() -> None:
    with pytest.raises(ParameterError) as raised:
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.qty IN $scores RETURN i", {"scores": [1, "2"]})

    assert raised.value.reason == "parameter $scores is not a list of int"
    assert raised.value.hint == "each element must be int or null"
    assert "2" not in raised.value.reason


def test_in_a_missing_list_parameter_names_it() -> None:
    with pytest.raises(ParameterError, match=r"missing parameter \$skus"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN $skus RETURN i")


def test_in_of_two_values_is_decided_in_python(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE 'MUG-1' IN ['MUG-1', 'x'] RETURN i")
    missing = CATALOGUE.to_sql("MATCH (i:Item) WHERE 'nope' IN ['MUG-1'] RETURN i")

    assert query.params == ()
    assert ids(catalogue, query) == [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    assert "FALSE" in missing.sql
    assert ids(catalogue, missing) == []


def test_in_needs_a_list_or_a_parameter() -> None:
    with pytest.raises(
        CypherSyntaxError, match="expected a list literal or a \\$parameter after IN"
    ):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN 'MUG-1' RETURN i")


# ------------------------------------------------------- STARTS WITH / ENDS WITH / CONTAINS


@pytest.mark.parametrize(
    ("predicate", "expected"),
    [
        ("i.name STARTS WITH 'MUG'", [1]),
        ("i.name STARTS WITH 'mug'", [4]),
        ("i.name STARTS WITH 'UG'", []),
        ("i.name ENDS WITH 'UG'", [1]),
        ("i.name ENDS WITH 'ug'", [4]),
        ("i.name ENDS WITH 'AM'", []),
        ("i.name CONTAINS 'AM'", [2]),
        ("i.name STARTS WITH 'AM'", []),
    ],
)
def test_string_predicates_are_case_sensitive_and_prefix_aware(
    catalogue: psycopg.Connection[tuple[object, ...]], predicate: str, expected: list[int]
) -> None:
    query = CATALOGUE.to_sql(f"MATCH (i:Item) WHERE {predicate} RETURN i")

    assert ids(catalogue, query) == expected


@pytest.mark.parametrize(
    ("predicate", "expected"),
    [
        ("i.name CONTAINS '%'", [7]),
        ("i.name CONTAINS '_'", [8]),
        (r"i.name CONTAINS '\\'", [9]),
        ("i.name STARTS WITH 'hé'", [10]),
        ("i.name ENDS WITH 'llo'", [10]),
        ("i.name CONTAINS 'éll'", [10]),
    ],
)
def test_string_predicates_treat_pattern_characters_as_data(
    catalogue: psycopg.Connection[tuple[object, ...]], predicate: str, expected: list[int]
) -> None:
    query = CATALOGUE.to_sql(f"MATCH (i:Item) WHERE {predicate} RETURN i")

    assert ids(catalogue, query) == expected


def test_contains_snapshot(catalogue: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name CONTAINS $part RETURN i", {"part": "AM"})

    assert query.sql == snapshot("list_contains.sql")
    assert query.params == ("AM",)
    assert ids(catalogue, query) == [2]


def test_the_empty_needle_matches_every_non_null_string(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    expected = [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12]

    for predicate in ("i.name STARTS WITH ''", "i.name ENDS WITH ''", "i.name CONTAINS ''"):
        query = CATALOGUE.to_sql(f"MATCH (i:Item) WHERE {predicate} RETURN i")
        assert ids(catalogue, query) == expected


def test_a_null_operand_keeps_the_answer_null(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    for predicate in ("i.name STARTS WITH null", "i.name ENDS WITH null", "i.name CONTAINS null"):
        query = CATALOGUE.to_sql(f"MATCH (i:Item) WHERE {predicate} RETURN i")
        negated = CATALOGUE.to_sql(f"MATCH (i:Item) WHERE NOT {predicate} RETURN i")

        assert ids(catalogue, query) == []
        # NULL stays NULL through NOT, so the negation keeps no row either.
        assert ids(catalogue, negated) == []


def test_the_null_column_is_absent_and_or_null_keeps_it(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name CONTAINS '' RETURN i")
    with_null = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.name CONTAINS '' OR i.name IS NULL RETURN i", {}
    )

    assert 6 not in ids(catalogue, query)
    assert 6 in ids(catalogue, with_null)


def test_a_non_string_needle_is_null_unless_it_is_a_parameter() -> None:
    literal = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name STARTS WITH 5 RETURN i")

    assert "NULL" in literal.sql
    assert literal.params == ()

    with pytest.raises(ParameterError) as raised:
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name STARTS WITH $text RETURN i", {"text": 5})

    assert raised.value.reason == "parameter $text is not a valid str"
    assert "5" not in raised.value.reason


def test_a_string_postgresql_cannot_store_is_a_parameter_error() -> None:
    with pytest.raises(ParameterError, match=r"parameter \$text is not a valid str"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name CONTAINS $text RETURN i", {"text": "a\x00b"})


def test_string_predicates_need_a_property_on_the_left() -> None:
    with pytest.raises(UnsupportedCypherError, match="a string predicate compares a property"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE 'x' STARTS WITH i.name RETURN i")


@pytest.mark.parametrize(
    ("query", "reason"),
    [
        (
            "MATCH (i:Item) WHERE (i.sku IN ['MUG-1']) = true RETURN i",
            "IN is a condition, not a value",
        ),
        (
            "MATCH (i:Item) WHERE (i.name STARTS WITH 'M') = true RETURN i",
            "STARTS WITH is a condition, not a value",
        ),
        (
            "MATCH (i:Item) WHERE (i.name =~ 'M') = true RETURN i",
            "=~ is a condition, not a value",
        ),
    ],
)
def test_a_predicate_used_as_a_value_is_a_teaching_error(query: str, reason: str) -> None:
    with pytest.raises(CypherSemanticError) as raised:
        CATALOGUE.to_sql(query)

    assert raised.value.reason == reason


# ---------------------------------------------------------------- =~


@pytest.mark.parametrize(
    ("pattern", "expected"),
    [
        ("ab", [11]),
        ("a", []),
        ("a.*", [11]),
        (".*b", [11]),
        ("MUG|LAMP", [1, 2]),
        ("MU.", [1]),
        ("^M", []),
        ("h.llo", [10]),
        (".*%.*", [7]),
        (".*_.*", [8]),
    ],
)
def test_regex_matches_the_whole_string(
    catalogue: psycopg.Connection[tuple[object, ...]], pattern: str, expected: list[int]
) -> None:
    query = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": pattern}
    )

    assert ids(catalogue, query) == expected


def test_regex_anchors_are_built_in_sql(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ 'ab' RETURN i")

    assert query.sql == (
        'SELECT n1."id"\nFROM "item" AS n1\n'
        "WHERE (n1.\"name\" COLLATE \"C\") ~ ('^(?:' || %s::text || ')$')"
    )
    assert query.params == ("ab",)
    assert ids(catalogue, query) == [11]


def test_regex_with_unbalanced_parentheses_is_refused_at_bind(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `a)|(?:b` used to close the emitter's `(?: … )` wrapper and silently match any string
    # containing `a`, turning the whole-string anchors into a fail-open alternation.
    attack = "a)|(?:b"
    matched = catalogue.execute(
        "SELECT %s::text ~ ('^(?:' || %s::text || ')$')", ("ab", attack)
    ).fetchone()
    assert matched == (True,)

    with pytest.raises(ParameterError) as parameter:
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": attack})

    assert parameter.value.reason == "parameter $pattern has unbalanced parentheses"
    assert parameter.value.hint == "escape parentheses or use a character class"
    assert attack not in str(parameter.value)

    with pytest.raises(CypherSemanticError) as literal:
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ 'a)|(?:b' RETURN i")

    assert literal.value.reason == "the regular expression has unbalanced parentheses"
    assert literal.value.hint == "escape parentheses or use a character class"


@pytest.mark.parametrize("pattern", ["a(b", "a)b"])
def test_regex_parentheses_must_balance_in_both_directions(pattern: str) -> None:
    with pytest.raises(ParameterError, match=r"unbalanced parentheses"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": pattern})


def test_regex_ignores_parentheses_in_a_class_and_after_a_backslash() -> None:
    # `\(` and `\)` are literal parentheses and `[()]` is a character class, so neither can
    # close the wrapper: both patterns must compile and stay bound.
    for pattern in (r"a\)", r"[()]", r"\(a\)"):
        query = CATALOGUE.to_sql(
            "MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": pattern}
        )
        assert query.params == (pattern,)


def test_regex_leading_inline_flags_are_refused_at_bind(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    # PostgreSQL applies `(?i)` only at the very start of a pattern, outside the anchored
    # wrapper; hoisting it would put caller text in the SQL, so it is a teaching error instead.
    with pytest.raises(ParameterError) as parameter:
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": "(?i)MUG"})

    assert parameter.value.reason == "parameter $pattern starts with a (?i) group"
    assert parameter.value.hint == (
        "write the pattern without the flag, matching each case explicitly (e.g. 'ABC|abc')"
    )

    with pytest.raises(CypherSemanticError, match=r"starts with a \(\?i\) group"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ '(?i)MUG' RETURN i")


def test_regex_quote_escape_is_a_driver_error_not_a_match(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    # POSIX ARE has no `\Q…\E`: PostgreSQL rejects the pattern when the SQL runs, and the
    # driver's message never carries the pattern value.
    query = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": r"\Qab\E"}
    )

    with pytest.raises(psycopg.errors.InvalidRegularExpression) as raised:
        catalogue.execute(query.sql, query.params)

    assert "Qab" not in str(raised.value)


def test_negated_regex_emits_postgresql_bang_tilde(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CATALOGUE.to_sql("MATCH (i:Item) WHERE NOT i.name =~ 'MUG' RETURN i")

    assert " !~ " in query.sql
    assert ids(catalogue, query) == [2, 3, 4, 5, 7, 8, 9, 10, 11, 12]


@pytest.mark.parametrize(
    "pattern",
    ["a\x00b", "\ud800"],
)
def test_a_pattern_postgresql_cannot_store_is_a_parameter_error(pattern: str) -> None:
    with pytest.raises(ParameterError, match=r"parameter \$pattern is not a valid str"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": pattern})


def test_a_null_pattern_or_column_is_null(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    null_pattern = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": None}
    )
    null_column = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ '.*' RETURN i")

    assert ids(catalogue, null_pattern) == []
    # `.*` matches every string, never a NULL column.
    assert 6 not in ids(catalogue, null_column)


def test_a_non_string_pattern_is_null_or_a_parameter_error() -> None:
    literal = CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ 5 RETURN i")

    assert "NULL" in literal.sql
    assert literal.params == ()

    with pytest.raises(ParameterError, match=r"parameter \$pattern is not a valid str"):
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ $pattern RETURN i", {"pattern": 5})


# ---------------------------------------------------------------- security and determinism


def test_values_never_reach_the_sql_text() -> None:
    payloads = ["' OR 1=1 --", "x') OR ('1'='1", "'; DROP TABLE item; --"]
    queries = [
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.sku IN $values RETURN i", {"values": payloads}),
        CATALOGUE.to_sql(
            "MATCH (i:Item) WHERE i.name CONTAINS $value RETURN i", {"value": payloads[0]}
        ),
        CATALOGUE.to_sql("MATCH (i:Item) WHERE i.name =~ $value RETURN i", {"value": payloads[2]}),
    ]

    for query, params in zip(queries, (payloads, payloads[0], payloads[2]), strict=True):
        for payload in payloads:
            assert payload not in query.sql
        assert query.params == (params,)
        assert query.sql.count("%s") == len(query.params)


def test_compilation_is_deterministic() -> None:
    first = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.sku IN $skus AND i.name CONTAINS $part RETURN i",
        {"skus": ["MUG-1", "LAMP-1"], "part": "AM"},
    )
    second = CATALOGUE.to_sql(
        "MATCH (i:Item) WHERE i.sku IN $skus AND i.name CONTAINS $part RETURN i",
        {"skus": ["MUG-1", "LAMP-1"], "part": "AM"},
    )

    assert (first.sql, first.params) == (second.sql, second.params)
