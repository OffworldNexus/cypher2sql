"""Exact teaching errors: reason, position, hint, and never a parameter value in the message.

The two messages the docs pin verbatim (the tutorial's unknown label and the API's missing
parameter) are asserted character for character; every other error pins its own exact text so a
change to the wording is a visible diff.
"""

from __future__ import annotations

import math
import re

import pytest

from cypher2sql import (
    CypherSemanticError,
    CypherSyntaxError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    ParameterError,
    QueryError,
    Schema,
    SchemaError,
    UnsupportedCypherError,
)
from cypher2sql._errors import (
    _MAX_SCHEMA_MESSAGE_BYTES,
    _MAX_SUGGESTION_BYTES,
    _pointer,
    did_you_mean,
)
from cypher2sql._template import Interpolation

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
        "ordering by a property is not supported yet (line 1, column 38)\n"
        "  MATCH (c:Customer) RETURN c ORDER BY c.name\n"
        "                                       ^^^^^^\n"
        "hint: the result is a key set: order by the variable RETURN names, e.g. ORDER BY o"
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


def test_an_unknown_label_with_no_near_miss_lists_the_declared_labels() -> None:
    error = error_of("MATCH (c:Xyzzy) RETURN c")

    assert type(error) is CypherSemanticError
    assert error.reason == "unknown label :Xyzzy"
    assert error.hint == "labels: :Customer, :Order"


def test_a_token_over_63_bytes_gets_the_size_clause() -> None:
    error = error_of(f"MATCH (c:{'a' * 64}) RETURN c")

    assert type(error) is CypherSemanticError
    assert error.reason == f"unknown label :{'a' * 60}\u2026"
    assert error.hint == "declared names are at most 63 bytes; this one is 64"
    assert len(error.hint.encode("utf-8")) <= 63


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
    assert error.hint == "pass a str with no NUL or surrogate"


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
    assert error.hint == "raise Limits(max_query_length=...) or send a shorter query"


def test_nesting_error_names_the_limit() -> None:
    text = "MATCH (c:Customer) WHERE (((c.name = 'x'))) RETURN c"
    schema = Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_nesting=2))

    error = error_of(text, schema=schema)

    assert type(error) is LimitExceededError
    assert error.reason == "nesting is deeper than max_nesting (2)"
    assert error.hint == "raise Limits(max_nesting=...) or simplify the parentheses"


LIMIT_LABEL = "z" * 5_000


@pytest.mark.parametrize(
    ("text", "schema"),
    [
        pytest.param(
            f"MATCH (c:{LIMIT_LABEL}) RETURN c",
            Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_query_length=10)),
            id="query-length",
        ),
        pytest.param(
            f"MATCH (c:{LIMIT_LABEL}) WHERE (((c.name = 'x'))) RETURN c",
            Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_nesting=2)),
            id="nesting",
        ),
        pytest.param(
            f"MATCH (c:{LIMIT_LABEL})-[:PLACED]->(o:Order) RETURN c",
            Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_pattern_size=1)),
            id="pattern-size",
        ),
    ],
)
def test_every_limit_hint_teaches_in_one_bounded_line(text: str, schema: Schema) -> None:
    error = error_of(text, schema=schema)

    assert type(error) is LimitExceededError
    assert len(str(error).splitlines()) == 4
    hint = error.hint
    assert hint is not None
    assert "\n" not in hint
    assert len(hint.encode("utf-8")) <= 200
    # A hint is static text naming the declaration, never the configured value or the query.
    assert LIMIT_LABEL not in hint
    assert "z" * 64 not in hint


# ---------------------------------------------------------------- bounded name echoes

# A name the caller can make arbitrarily long; every echo of it must stay inside the documented
# 63-byte budget, so a query can never make a message caller-sized.
HUGE = "z" * 5_000
OVER_LENGTH = "declared names are at most 63 bytes; this one is 5000"
LONG_PARAM_HINT = "pass it in params under the name the query shows (5000 bytes)"
PLACED = Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")
EDGED = Schema(nodes=[CUSTOMER, ORDER], edges=[PLACED])


class _TextTemplate:
    """A template-shaped object with no interpolations, so a `$name` stays in its text."""

    strings: tuple[str, ...]
    interpolations: tuple[Interpolation, ...]

    def __init__(self, *strings: str) -> None:
        self.strings = strings
        self.interpolations = ()


def assert_bounded(error: QueryError) -> None:
    """The reason and hint fit 120 chars; the echoed run is ≤63 UTF-8 bytes (60 chars + `…`)."""
    assert len(error.reason) <= 120
    assert HUGE not in error.reason
    assert "z" * 64 not in error.reason
    assert "\u2026" in error.reason
    hint = error.hint or ""
    assert len(hint) <= 120
    assert HUGE not in hint
    assert "z" * 64 not in hint


def test_a_long_unknown_label_echo_is_bounded() -> None:
    error = error_of(f"MATCH (c:{HUGE}) RETURN c")

    assert type(error) is CypherSemanticError
    assert error.hint == OVER_LENGTH
    assert_bounded(error)


def test_a_long_unknown_relationship_type_echo_is_bounded() -> None:
    error = error_of(f"MATCH (c:Customer)-[:{HUGE}]->(o:Order) RETURN c", schema=EDGED)

    assert type(error) is CypherSemanticError
    assert error.hint == OVER_LENGTH
    assert_bounded(error)


def test_a_long_unknown_property_echo_is_bounded() -> None:
    mapped = error_of(f"MATCH (c:Customer {{{HUGE}: 'FR'}}) RETURN c")
    filtered = error_of(f"MATCH (c:Customer) WHERE c.{HUGE} = 'FR' RETURN c")

    for error in (mapped, filtered):
        assert type(error) is CypherSemanticError
        assert error.hint == OVER_LENGTH
        assert_bounded(error)


def test_a_long_undeclared_variable_echo_is_bounded() -> None:
    returned = error_of(f"MATCH (c:Customer) RETURN {HUGE}")
    filtered = error_of(f"MATCH (c:Customer) WHERE {HUGE} IS NULL RETURN c")

    for error in (returned, filtered):
        assert type(error) is CypherSemanticError
        assert error.hint == "declare it in MATCH"
        assert_bounded(error)


def test_a_long_variable_in_an_unresolved_edge_reason_is_bounded() -> None:
    # `:PLACED` exists but cannot leave :Customer, so the left endpoint keeps both candidates and
    # the composed reason has to name the query's variable in the middle of a sentence.
    error = error_of(f"MATCH ({HUGE})-[:PLACED]->(c:Customer) RETURN c", schema=EDGED)

    assert type(error) is CypherSemanticError
    assert error.reason.startswith("relationship :PLACED does not connect ")
    assert_bounded(error)


def test_a_long_undeclared_parameter_echo_is_bounded() -> None:
    error = error_of(f"MATCH (c:Customer {{country: ${HUGE}}}) RETURN c")

    assert type(error) is ParameterError
    assert error.hint == LONG_PARAM_HINT
    assert_bounded(error)


def test_a_long_selector_parameter_name_is_bounded() -> None:
    error = error_of(f"MATCH (c:${HUGE}) RETURN c")

    assert type(error) is ParameterError
    assert error.hint == LONG_PARAM_HINT
    assert_bounded(error)


def test_a_long_parameter_name_in_template_text_gets_the_template_hint() -> None:
    source = _TextTemplate(f"MATCH (c:Customer {{country: ${HUGE}}}) RETURN c")

    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql(source)

    assert caught.value.hint == "use an interpolation under the name the query shows (5000 bytes)"
    assert_bounded(caught.value)


def test_a_long_token_in_a_syntax_error_is_bounded() -> None:
    inside_pattern = error_of(f"MATCH (c:Customer {HUGE} RETURN c")
    trailing = error_of(f"MATCH (c:Customer) RETURN c {HUGE}")

    for error in (inside_pattern, trailing):
        assert type(error) is CypherSyntaxError
        assert_bounded(error)


def test_a_control_character_before_the_span_cannot_forge_the_caret_line() -> None:
    error = error_of("MATCH (c:Customer {name: '\x1b'}) RETURN mystery")

    lines = str(error).splitlines()
    assert type(error) is CypherSemanticError
    assert "\x1b" not in str(error)
    assert "\\x1b" in str(error)
    start = lines[2].index("^")
    assert lines[1][start:] == "mystery"
    assert lines[2][start:] == "^" * len("mystery")


# ---------------------------------------------------------------- the 4 KiB position audit

#: A query-derived name is injected in every position that reaches a message. The static text
#: around it may vary, but the echo must be the 63-byte-bounded one: no 64-byte run, no
#: multi-line message, and a fixed ceiling independent of the injected name.
_AUDIT_BUDGET = 160
AUDIT_NAME = "z" * 4_096


def assert_position_audit(error: QueryError) -> None:
    assert error.reason
    assert "\n" not in error.reason
    assert AUDIT_NAME not in error.reason
    assert "z" * 64 not in error.reason
    assert len(error.reason) <= _AUDIT_BUDGET
    hint = error.hint or ""
    assert "\n" not in hint
    assert AUDIT_NAME not in hint
    assert "z" * 64 not in hint
    assert len(hint) <= _AUDIT_BUDGET


@pytest.mark.parametrize(
    ("query", "params", "schema"),
    [
        pytest.param(f"MATCH (c:{AUDIT_NAME}) RETURN c", None, SHOP, id="label"),
        pytest.param(
            f"MATCH (c:Customer)-[:{AUDIT_NAME}]->(o:Order) RETURN c",
            None,
            EDGED,
            id="relationship-type",
        ),
        pytest.param(
            f"MATCH (c:Customer {{{AUDIT_NAME}: 'FR'}}) RETURN c",
            None,
            SHOP,
            id="property-map",
        ),
        pytest.param(
            f"MATCH (c:Customer) WHERE c.{AUDIT_NAME} = 'FR' RETURN c",
            None,
            SHOP,
            id="property-where",
        ),
        pytest.param(f"MATCH (c:Customer) RETURN {AUDIT_NAME}", None, SHOP, id="variable"),
        pytest.param("MATCH (c:$kind) RETURN c", {"kind": AUDIT_NAME}, SHOP, id="selector-label"),
        pytest.param(
            "MATCH (c:Customer)-[:$rel]->(o:Order) RETURN c",
            {"rel": AUDIT_NAME},
            EDGED,
            id="selector-type",
        ),
        pytest.param(
            f"MATCH (c:Customer)-[{AUDIT_NAME}:PLACED]->(o:Order) "
            f"MATCH (o)-[{AUDIT_NAME}:PLACED]->(c) RETURN c",
            None,
            EDGED,
            id="relationship-name",
        ),
        pytest.param(
            f"MATCH (c:Customer) MATCH (c:{AUDIT_NAME}) RETURN c",
            None,
            SHOP,
            id="label-reuse-hint",
        ),
        pytest.param(
            f"MATCH (c:Customer)-[:PLACED*0..0]->(o:{AUDIT_NAME}) RETURN c",
            None,
            EDGED,
            id="zero-length-labels",
        ),
        pytest.param(
            f"MATCH (c:Customer) RETURN c LIMIT ${AUDIT_NAME}",
            {AUDIT_NAME: 1.5},
            SHOP,
            id="page-parameter",
        ),
        pytest.param(
            f"MATCH (c:Customer {{country: ${AUDIT_NAME}}}) RETURN c",
            None,
            SHOP,
            id="property-parameter",
        ),
    ],
)
def test_a_4kb_name_in_every_position_stays_inside_the_message_budget(
    query: str,
    params: dict[str, object] | None,
    schema: Schema,
) -> None:
    assert_position_audit(error_of(query, params, schema))


def test_a_declared_name_with_a_control_character_is_escaped_in_a_hint() -> None:
    hostile = Schema(nodes=[Node("bad\nlabel", table="t", key="id"), CUSTOMER])

    error = error_of("MATCH (c:Xyzzy) RETURN c", schema=hostile)

    assert type(error) is CypherSemanticError
    assert "\n" not in error.reason
    assert "\n" not in (error.hint or "")
    assert "bad\\nlabel" in error.reason or "bad\\nlabel" in (error.hint or "")


def test_a_declared_name_list_stays_inside_the_hint_budget() -> None:
    names = [f"L{index:02d}" + "x" * 58 for index in range(40)]
    schema = Schema(
        nodes=[Node(name, table=f"t{index}", key="id") for index, name in enumerate(names)]
    )

    error = error_of("MATCH (c:Nope) RETURN c", schema=schema)

    assert type(error) is CypherSemanticError
    assert error.hint is not None
    assert len(error.hint.encode("utf-8")) <= 63
    assert error.hint.endswith("\u2026")


# ---------------------------------------------------------------- the suggestion list's budget

# The two separators a suggestion list can use differ by two bytes, so a list one name-size away
# from the budget is where the ` or ` form used to escape it.
_LONG_A = "a" * 28 + "b"
_LONG_B = "a" * 29 + "b"


def listed_name_bytes(hint: str) -> int:
    """The UTF-8 size of the name list inside a `did you mean ...?` hint, separators included."""
    prefix = "did you mean "
    assert hint.startswith(prefix)
    assert hint.endswith("?")
    return len(hint[len(prefix) : -1].encode("utf-8"))


def test_the_or_join_is_used_at_exactly_the_byte_budget() -> None:
    # 30 + len(" or ") + 29 == 63: the longest list that may still read as a sentence.
    hint = did_you_mean("a" * 29, [_LONG_A, _LONG_B])

    assert hint == f"did you mean {_LONG_B} or {_LONG_A}?"
    assert listed_name_bytes(hint) == _MAX_SUGGESTION_BYTES


def test_two_bytes_over_the_budget_falls_back_to_the_comma_join() -> None:
    # 30 + len(" or ") + 30 == 64, while the comma join is exactly 62: the design's probe.
    names = ["a" * 30, _LONG_B]
    hint = did_you_mean("a" * 29, names)

    assert hint == f"did you mean {names[0]}, {names[1]}?"
    assert listed_name_bytes(hint) == 62


def test_a_near_equal_declared_pair_at_the_boundary_reads_as_a_sentence() -> None:
    node = Node("Boundary", table="boundary", key="id", properties={_LONG_A: str, _LONG_B: str})

    error = error_of(
        f"MATCH (n:Boundary {{{'a' * 29}: 'x'}}) RETURN n", schema=Schema(nodes=[node])
    )

    assert type(error) is CypherSemanticError
    assert error.hint == f"did you mean {_LONG_B} or {_LONG_A}?"
    assert listed_name_bytes(error.hint) == _MAX_SUGGESTION_BYTES


def test_a_near_equal_declared_pair_past_the_boundary_keeps_the_comma_join() -> None:
    long_c = "a" * 30
    node = Node("Boundary", table="boundary", key="id", properties={long_c: str, _LONG_B: str})

    error = error_of(
        f"MATCH (n:Boundary {{{'a' * 29}: 'x'}}) RETURN n", schema=Schema(nodes=[node])
    )

    assert type(error) is CypherSemanticError
    assert error.hint == f"did you mean {long_c}, {_LONG_B}?"
    assert listed_name_bytes(error.hint) == 62


# ---------------------------------------------------------------- bounded schema messages


def test_a_4kb_declared_label_is_one_bounded_schema_line() -> None:
    huge = "z" * 4_096

    with pytest.raises(SchemaError) as caught:
        Node(huge, table="t", key="id")

    message = str(caught.value)
    assert huge not in message
    assert "z" * 64 not in message
    assert "\u2026" in message
    assert "\n" not in message
    assert len(message) <= _MAX_SCHEMA_MESSAGE_BYTES


def test_a_control_character_in_a_declared_name_stays_one_schema_line() -> None:
    with pytest.raises(SchemaError) as caught:
        Node("bad\nlabel\x1b" + "z" * 64, table="t", key="id")

    message = str(caught.value)
    assert "\n" not in message
    assert "\x1b" not in message
    assert "bad\\nlabel\\x1b" in message
    assert len(message) <= _MAX_SCHEMA_MESSAGE_BYTES


def test_a_key_column_name_is_bounded_and_escaped_in_a_schema_error() -> None:
    huge = "k\n" * 2_048

    with pytest.raises(SchemaError) as caught:
        Node("Node", table="t", key=huge)

    message = str(caught.value)
    assert huge not in message
    assert "\n" not in message
    assert "k\\n" in message
    assert len(message) <= _MAX_SCHEMA_MESSAGE_BYTES


# ---------------------------------------------------------------- the shown line window

# A backslash only ever starts a whole escape: a window cut may never leave `\u20` behind.
_ESCAPED_LINE = re.compile(r"(?:[^\\]|\\[nrt]|\\x[0-9a-f]{2}|\\u[0-9a-f]{4})*")


@pytest.mark.parametrize(
    ("query", "start", "token"),
    [
        pytest.param("TOKEN" + "a" * 114, 0, "TOKEN", id="119-chars"),
        pytest.param("TOKEN" + "a" * 115, 0, "TOKEN", id="120-chars"),
        pytest.param("TOKEN" + "a" * 116, 0, "TOKEN", id="121-chars"),
        pytest.param("\x1b" * 40 + "TOKEN" + "a" * 500, 40, "TOKEN", id="escape-run"),
        pytest.param("\x1b" * 200, 200, "", id="empty-span-at-eol"),
    ],
)
def test_the_shown_line_stays_at_120_escaped_characters(query: str, start: int, token: str) -> None:
    line, offset, length = _pointer(query, start, start + len(token))

    assert line is not None
    assert len(line) <= 120
    assert _ESCAPED_LINE.fullmatch(line) is not None
    if token:
        assert line[offset : offset + length] == token
    else:
        assert offset == len(line)
        assert length == 1
