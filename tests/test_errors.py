"""Exact teaching errors: reason, position, hint, and never a parameter value in the message.

The two messages the docs pin verbatim (the tutorial's unknown label and the API's missing
parameter) are asserted character for character; every other error pins its own exact text so a
change to the wording is a visible diff.
"""

from __future__ import annotations

import math

import pytest

from cypher2sql import (
    CypherSemanticError,
    CypherSyntaxError,
    LimitExceededError,
    Limits,
    Node,
    ParameterError,
    QueryError,
    Schema,
    UnsupportedCypherError,
)

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
ORDER = Node("Order", table="order", key="id")
SHOP = Schema(nodes=[CUSTOMER, ORDER])
RATED = Node("Rated", table="rated", key="id", properties={"score": float})
RATED_SHOP = Schema(nodes=[RATED])


def error_of(
    text: str,
    params: dict[str, object] | None = None,
    schema: Schema = SHOP,
) -> QueryError:
    with pytest.raises(QueryError) as caught:
        schema.to_sql(text, params)
    return caught.value


# ---------------------------------------------------------------- the documented messages


def test_unknown_label_message_is_the_tutorial_one() -> None:
    error = error_of("MATCH (c:Custmer) RETURN c")

    assert type(error) is CypherSemanticError
    assert str(error) == (
        "unknown label :Custmer (line 1, column 10)\n"
        "  MATCH (c:Custmer) RETURN c\n"
        "           ^^^^^^^\n"
        "hint: did you mean :Customer?"
    )
    assert (error.reason, error.line, error.column, error.span, error.hint) == (
        "unknown label :Custmer",
        1,
        10,
        (9, 16),
        "did you mean :Customer?",
    )


def test_missing_parameter_message_is_the_api_one() -> None:
    error = error_of("MATCH (c:Customer {country: $country}) RETURN c")

    assert type(error) is ParameterError
    assert str(error) == (
        "missing parameter $country (line 1, column 29)\n"
        "  MATCH (c:Customer {country: $country}) RETURN c\n"
        "                              ^^^^^^^^\n"
        'hint: pass it in params: to_sql(cypher, {"country": ...})'
    )


# ---------------------------------------------------------------- syntax and semantics


def test_a_syntax_error_points_at_the_token_it_found() -> None:
    error = error_of("MATCH (c:Customer RETURN c")

    assert type(error) is CypherSyntaxError
    assert str(error) == (
        "expected ')', found 'RETURN' (line 1, column 19)\n"
        "  MATCH (c:Customer RETURN c\n"
        "                    ^^^^^^"
    )


def test_unknown_property_suggests_a_declared_property() -> None:
    error = error_of("MATCH (c:Customer {countri: 'FR'}) RETURN c")

    assert type(error) is CypherSemanticError
    assert str(error) == (
        "unknown property countri on :Customer (line 1, column 20)\n"
        "  MATCH (c:Customer {countri: 'FR'}) RETURN c\n"
        "                     ^^^^^^^\n"
        "hint: did you mean country?"
    )


def test_a_key_column_property_gets_the_documented_hint() -> None:
    error = error_of("MATCH (c:Customer {id: 1}) RETURN c")

    assert type(error) is CypherSemanticError
    assert str(error) == (
        "unknown property id on :Customer (line 1, column 20)\n"
        "  MATCH (c:Customer {id: 1}) RETURN c\n"
        "                     ^^\n"
        "hint: `id` is the primary key of Customer; add it to properties"
    )


def test_unknown_variable_names_the_variable() -> None:
    error = error_of("MATCH (c:Customer) RETURN x")

    assert type(error) is CypherSemanticError
    assert str(error) == (
        "unknown variable x (line 1, column 27)\n"
        "  MATCH (c:Customer) RETURN x\n"
        "                            ^\n"
        "hint: declare it in MATCH"
    )


def test_an_unsupported_clause_carries_its_own_span() -> None:
    error = error_of("MATCH (c:Customer) RETURN c ORDER BY c.name")

    assert type(error) is UnsupportedCypherError
    assert str(error) == (
        "ORDER BY is not supported yet (line 1, column 29)\n"
        "  MATCH (c:Customer) RETURN c ORDER BY c.name\n"
        "                              ^^^^^"
    )


def test_where_optional_and_extra_patterns_are_unsupported() -> None:
    assert str(error_of("MATCH (c:Customer) WHERE c.country = 'FR' RETURN c")).startswith(
        "WHERE is not supported yet (line 1, column 20)"
    )
    assert str(error_of("MATCH (c:Customer) OPTIONAL MATCH (d:Order) RETURN c")).startswith(
        "OPTIONAL MATCH is not supported yet (line 1, column 20)"
    )
    assert str(error_of("MATCH (c:Customer), (o:Order) RETURN c")).startswith(
        "MATCH with more than one node pattern is not supported yet"
    )
    assert str(error_of("MATCH (c:Customer) MATCH (o:Order) RETURN c")).startswith(
        "multiple MATCH clauses are not supported yet"
    )


def test_creating_nodes_is_valid_cypher_the_binder_rejects() -> None:
    error = error_of("CREATE (c:Customer {name: 'Ada'})")

    assert type(error) is UnsupportedCypherError
    assert str(error).startswith("CREATE is not supported yet (line 1, column 1)")


def test_two_labels_on_one_node_are_a_semantic_error() -> None:
    error = error_of("MATCH (c:Customer:Order) RETURN c")

    assert type(error) is CypherSemanticError
    assert error.reason == "c has more than one label"
    assert error.hint == "give each node one label"


def test_an_unlabeled_node_is_inferred_only_when_unambiguous() -> None:
    error = error_of("MATCH (c) RETURN c")

    assert type(error) is CypherSemanticError
    assert error.reason == "cannot tell which node type c is: :Customer or :Order"
    assert error.hint == "add a label"

    single = Schema(nodes=[CUSTOMER])
    query = single.to_sql("MATCH (c) RETURN c")
    assert query.columns == ("id",)


def test_a_weak_suggestion_is_not_invented() -> None:
    assert error_of("MATCH (c:Xyzzy) RETURN c").hint is None


def test_a_token_over_63_bytes_gets_no_suggestion() -> None:
    error = error_of(f"MATCH (c:{'a' * 64}) RETURN c")

    assert type(error) is CypherSemanticError
    assert error.hint is None


# ---------------------------------------------------------------- parameters


def test_a_misfit_parameter_names_its_type_never_its_value() -> None:
    error = error_of("MATCH (c:Customer {country: $country}) RETURN c", {"country": b"SECRET"})

    assert type(error) is ParameterError
    assert error.reason == "parameter $country is not a valid str"
    assert "SECRET" not in str(error)
    assert error.span == (28, 36)


def test_a_nan_parameter_folds_to_the_cypher_result() -> None:
    query = RATED_SHOP.to_sql("MATCH (n:Rated {score: $score}) RETURN n", {"score": math.nan})

    assert query.params == ()
    assert query.sql.endswith('WHERE (n1."score" IS NULL AND NULL)')


def test_an_out_of_range_parameter_names_its_declared_type() -> None:
    error = error_of(
        "MATCH (n:Rated {score: $score}) RETURN n", {"score": 2**70}, schema=RATED_SHOP
    )

    assert type(error) is ParameterError
    assert error.reason == "parameter $score is not a valid float"
    assert str(2**70) not in str(error)


def test_a_parameter_with_a_nul_is_rejected_without_echoing_it() -> None:
    error = error_of("MATCH (c:Customer {country: $country}) RETURN c", {"country": "a\x00b"})

    assert type(error) is ParameterError
    assert "\x00" not in str(error)
    assert error.hint is None


def test_a_non_mapping_params_is_a_clear_type_error() -> None:
    for params in (5, "FR"):
        with pytest.raises(
            TypeError, match="params must be a mapping of parameter names to values"
        ) as caught:
            SHOP.to_sql("MATCH (c:Customer {country: 'FR'}) RETURN c", params)  # type: ignore[arg-type]  # deliberately wrong caller type
        assert "missing parameter" not in str(caught.value)


def test_a_control_character_in_a_name_stays_on_one_line() -> None:
    error = error_of("MATCH (c:`bad\nname`) RETURN c")

    assert type(error) is CypherSemanticError
    assert "\n" not in error.reason
    assert error.reason == "unknown label :bad\\nname"
    assert str(error).splitlines()[0] == "unknown label :bad\\nname (line 1, column 10)"


def test_no_error_ever_contains_a_parameter_value() -> None:
    needle = "SECRET'; DROP TABLE customer; --"
    cases: list[tuple[str, dict[str, object] | None]] = [
        ("MATCH (c:Custmer) RETURN c", {"name": needle}),
        ("MATCH (c:Customer {name: $name}) RETURN c", {"name": 5}),
        ("MATCH (c:Customer) RETURN x", {"name": needle}),
        ("MATCH (c:Customer {name: $name}) WHERE x RETURN c", {"name": needle}),
    ]
    for text, params in cases:
        assert "SECRET" not in str(error_of(text, params))


# ---------------------------------------------------------------- adversarial names


@pytest.mark.parametrize("payload", ["O'Brien", "a;b", "a--b", "50%"])
def test_payloads_in_literals_and_parameters_stay_in_params(payload: str) -> None:
    parameterized = SHOP.to_sql("MATCH (c:Customer {name: $name}) RETURN c", {"name": payload})
    literal = SHOP.to_sql(f'MATCH (c:Customer {{name: "{payload}"}}) RETURN c')

    for query in (parameterized, literal):
        assert query.params == (payload,)
        assert payload not in query.sql
        assert query.sql.count("%") == query.sql.count("%s") == 1


def test_backticked_unknown_names_never_reach_sql() -> None:
    label = error_of("MATCH (c:`Cust mer`) RETURN c")
    prop = error_of("MATCH (c:Customer {`country\"; DROP TABLE customer; --`: 'FR'}) RETURN c")

    assert type(label) is CypherSemanticError
    assert label.reason == "unknown label :Cust mer"
    assert type(prop) is CypherSemanticError
    assert "SELECT" not in str(label)
    assert "SELECT" not in str(prop)


# ---------------------------------------------------------------- limits


def test_query_length_error_names_both_counts() -> None:
    text = "MATCH (c:Customer) RETURN c"

    error = error_of(
        text, schema=Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_query_length=10))
    )

    assert type(error) is LimitExceededError
    assert error.reason == "query is 27 characters; max_query_length is 10"


def test_nesting_error_names_the_limit() -> None:
    text = "MATCH (c:Customer) WHERE (((c.name = 'x'))) RETURN c"
    schema = Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_nesting=2))

    error = error_of(text, schema=schema)

    assert type(error) is LimitExceededError
    assert error.reason == "nesting is deeper than max_nesting (2)"
