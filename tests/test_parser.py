"""Lexer and parser behaviour: tokens, spans, comments, literals, precedence and the limits.

These are pure tests: no schema, no database. The parser is the only stage that touches text, so
this is where string escapes, backticked names, n-ary boolean chains and the recursion bound are
pinned down.
"""

from __future__ import annotations

import sys

import pytest

from cypher2sql import Cypher2SQLError, LimitExceededError, Node, Schema
from cypher2sql._ast import (
    And,
    Cmp,
    Comparison,
    Create,
    Direction,
    HasLabel,
    IsNull,
    Lit,
    Match,
    NodePat,
    Not,
    Or,
    Param,
    Query,
    RelPat,
    Return,
    SortDirection,
    Where,
    Xor,
)
from cypher2sql._errors import CypherSyntaxError, UnsupportedCypherError
from cypher2sql._lexer import TokenKind, tokenize
from cypher2sql._limits import Limits
from cypher2sql._parser import parse


def parse_query(text: str, limits: Limits | None = None) -> Query:
    settings = Limits() if limits is None else limits
    return parse(tokenize(text, settings), text, settings)


def match_of(text: str, limits: Limits | None = None) -> Match:
    clause = parse_query(text, limits).clauses[0]
    assert isinstance(clause, Match)
    return clause


def node_of(text: str, limits: Limits | None = None) -> NodePat:
    element = match_of(text, limits).paths[0].elements[0]
    assert isinstance(element, NodePat)
    return element


def where_of(text: str, limits: Limits | None = None) -> Where:
    where = match_of(text, limits).where
    assert where is not None
    return where


def literal_values(node: NodePat) -> list[object]:
    values: list[object] = []
    for entry in node.props:
        assert isinstance(entry.value, Lit)
        values.append(entry.value.value)
    return values


# ---------------------------------------------------------------- lexer


def test_keyword_case_is_irrelevant_but_names_keep_theirs() -> None:
    tokens = tokenize("match (c:Customer) return c", Limits())

    assert [token.kind for token in tokens[:3]] == [
        TokenKind.KEYWORD,
        TokenKind.LPAREN,
        TokenKind.IDENT,
    ]
    assert (
        "".join(token.text for token in tokens if token.kind is TokenKind.KEYWORD) == "matchreturn"
    )


def test_token_spans_are_half_open_offsets() -> None:
    text = "MATCH (c:Customer {country: 'FR'}) RETURN c"
    tokens = tokenize(text, Limits())
    label = next(token for token in tokens if token.text == "Customer")
    string = next(token for token in tokens if token.kind is TokenKind.STRING)

    assert label.span == (text.index("Customer"), text.index("Customer") + len("Customer"))
    assert string.span == (text.index("'FR'"), text.index("'FR'") + len("'FR'"))
    assert string.value == "FR"
    assert text[string.span[0] : string.span[1]] == "'FR'"


def test_line_and_block_comments_are_skipped() -> None:
    node = node_of(
        "MATCH // what the customer is\n(c:Customer /* the label */ {country: 'FR'}) RETURN c"
    )

    assert node.var is not None
    assert node.var.text == "c"
    assert literal_values(node) == ["FR"]


def test_comment_markers_inside_a_string_are_text() -> None:
    node = node_of("MATCH (c:Customer {name: 'http://x/*y*/'}) RETURN c")

    assert literal_values(node) == ["http://x/*y*/"]


def test_backticked_names_unescape_doubled_backticks() -> None:
    node = node_of("MATCH (`c`:Customer {`we``ird`: 'x'}) RETURN `c`")

    assert node.var is not None
    assert node.var.text == "c"
    assert [entry.key.text for entry in node.props] == ["we`ird"]
    returned = parse_query("MATCH (`c`:Customer) RETURN `c`").clauses[1]
    assert isinstance(returned, Return)
    assert returned.var.text == "c"


def test_string_escapes_are_decoded_by_the_lexer() -> None:
    node = node_of(r'MATCH (c:Customer {name: "it\'s", country: "a\nb\u00e9"}) RETURN c')

    assert literal_values(node) == ["it's", "a\nbé"]


def test_numbers_booleans_and_nullness_are_literals() -> None:
    numbers = node_of("MATCH (c:Customer {name: 42, country: 1.5}) RETURN c")
    booleans = node_of("MATCH (c:Customer {name: true, country: false}) RETURN c")
    nothing = node_of("MATCH (c:Customer {country: null}) RETURN c")
    negative = node_of("MATCH (c:Customer {name: -7, country: -2.5}) RETURN c")

    assert literal_values(numbers) == [42, 1.5]
    assert literal_values(booleans) == [True, False]
    assert literal_values(nothing) == [None]
    assert literal_values(negative) == [-7, -2.5]
    assert [type(value) for value in literal_values(numbers)] == [int, float]


def test_parameters_carry_their_name_not_their_dollar() -> None:
    node = node_of("MATCH (c:Customer {country: $country}) RETURN c")
    backticked = node_of("MATCH (c:Customer {country: $`the country`}) RETURN c")

    (first,) = node.props
    (second,) = backticked.props
    assert isinstance(first.value, Param)
    assert first.value.name == "country"
    assert isinstance(second.value, Param)
    assert second.value.name == "the country"


# ---------------------------------------------------------------- parser


def test_match_accepts_zero_or_one_label_and_optional_parts() -> None:
    assert node_of("MATCH (c) RETURN c").labels == ()
    assert node_of("MATCH (:Customer) RETURN c").var is None
    assert node_of("MATCH (c:Customer) RETURN c").props == ()
    assert node_of("MATCH () RETURN c").var is None


def test_paths_are_comma_separated_and_return_may_say_distinct() -> None:
    match = match_of("MATCH (a:Customer), (b:Order) RETURN DISTINCT a")
    returned = parse_query("MATCH (a:Customer), (b:Order) RETURN DISTINCT a").clauses[1]

    assert len(match.paths) == 2
    assert isinstance(returned, Return)
    assert returned.distinct
    elements = [element for path in match.paths for element in path.elements]
    assert [element.var.text if element.var is not None else None for element in elements] == [
        "a",
        "b",
    ]


def test_and_or_xor_chains_are_flat_n_ary_nodes() -> None:
    and_expr = where_of("MATCH (c:Customer) WHERE a AND b AND c RETURN c").expr
    or_expr = where_of("MATCH (c:Customer) WHERE a OR b OR c RETURN c").expr
    xor_expr = where_of("MATCH (c:Customer) WHERE a XOR b XOR c RETURN c").expr

    assert isinstance(and_expr, And)
    assert len(and_expr.items) == 3
    assert isinstance(or_expr, Or)
    assert len(or_expr.items) == 3
    assert isinstance(xor_expr, Xor)
    assert len(xor_expr.items) == 3


def test_not_parentheses_comparisons_is_null_and_labels() -> None:
    expr = where_of(
        "MATCH (c:Customer) WHERE NOT ((c.name <= 'x' OR c.name <> 'y')) "
        "AND c.country IS NOT NULL AND c:Customer RETURN c"
    ).expr

    assert isinstance(expr, And)
    assert len(expr.items) == 3
    first, second, third = expr.items
    assert isinstance(first, Not)
    assert isinstance(first.operand, Or)
    comparisons = [item for item in first.operand.items if isinstance(item, Cmp)]
    assert [comparison.op for comparison in comparisons] == [Comparison.LE, Comparison.NE]
    assert isinstance(second, IsNull)
    assert second.negated
    assert isinstance(third, HasLabel)
    assert third.label.text == "Customer"


def test_arithmetic_is_unsupported() -> None:
    with pytest.raises(UnsupportedCypherError, match="arithmetic is not supported yet"):
        parse_query("MATCH (c:Customer) WHERE c.name + 'x' = 'y' RETURN c")


def test_in_needs_a_list_literal_or_a_parameter() -> None:
    with pytest.raises(
        CypherSyntaxError, match=r"expected a list literal or a \$parameter after IN"
    ):
        parse_query("MATCH (c:Customer) WHERE c.name IN 'xy' RETURN c")


def test_clauses_after_return_are_unsupported_with_their_span() -> None:
    text = "MATCH (c:Customer) RETURN c UNION MATCH (d:Customer) RETURN d"

    with pytest.raises(UnsupportedCypherError, match="UNION is not supported yet") as caught:
        parse_query(text)

    assert caught.value.span == (text.index("UNION"), text.index("UNION") + 5)


def test_return_parses_order_skip_and_limit() -> None:
    text = "MATCH (c:Customer) RETURN DISTINCT c ORDER BY c DESC SKIP $skip LIMIT 10"
    returned = parse_query(text).clauses[1]

    assert isinstance(returned, Return)
    assert returned.distinct
    assert returned.order is not None
    assert returned.order.var.text == "c"
    assert returned.order.direction is SortDirection.DESC
    assert returned.skip is not None
    assert isinstance(returned.skip.value, Param)
    assert returned.skip.value.name == "skip"
    assert returned.limit is not None
    assert isinstance(returned.limit.value, Lit)
    assert returned.limit.value.value == 10


def test_ordering_by_something_other_than_the_variable_is_refused_at_parse() -> None:
    with pytest.raises(UnsupportedCypherError, match="ordering by a property"):
        parse_query("MATCH (c:Customer) RETURN c ORDER BY c.name")

    with pytest.raises(UnsupportedCypherError, match="ordering by an expression"):
        parse_query("MATCH (c:Customer) RETURN c ORDER BY c + 1")


def test_page_operands_and_their_placement_are_checked() -> None:
    with pytest.raises(CypherSyntaxError, match="LIMIT must be an integer literal"):
        parse_query("MATCH (c:Customer) RETURN c LIMIT 1.5")

    with pytest.raises(CypherSyntaxError, match="SKIP must follow RETURN"):
        parse_query("MATCH (c:Customer) SKIP 1 RETURN c")


def test_a_relationship_pattern_parses_its_direction_and_type() -> None:
    path = match_of("MATCH (c:Customer)-[r:PLACED]->(o:Order) RETURN c").paths[0]
    relationship = path.elements[1]

    assert isinstance(relationship, RelPat)
    assert relationship.var is not None
    assert relationship.var.text == "r"
    assert [edge.text for edge in relationship.types] == ["PLACED"]
    assert relationship.direction is Direction.OUT
    assert isinstance(path.elements[2], NodePat)


def test_undirected_incoming_and_anonymous_relationships_parse() -> None:
    undirected = match_of("MATCH (c:Customer)--(o:Order) RETURN c").paths[0].elements[1]
    incoming = match_of("MATCH (c:Customer)<-[:PLACED]-(o:Order) RETURN c").paths[0].elements[1]
    untyped = match_of("MATCH (c:Customer)-->(o:Order) RETURN c").paths[0].elements[1]

    assert isinstance(undirected, RelPat)
    assert isinstance(incoming, RelPat)
    assert isinstance(untyped, RelPat)
    assert undirected.direction is Direction.BOTH
    assert undirected.types == ()
    assert incoming.direction is Direction.IN
    assert incoming.types[0].text == "PLACED"
    assert untyped.direction is Direction.OUT


def test_unsupported_relationship_forms_point_at_the_offending_token() -> None:
    with pytest.raises(UnsupportedCypherError, match="a relationship with several types"):
        parse_query("MATCH (c:Customer)-[:PLACED|WROTE]->(o:Order) RETURN c")
    with pytest.raises(CypherSyntaxError, match="a relationship cannot point both ways"):
        parse_query("MATCH (c:Customer)<-[:PLACED]->(o:Order) RETURN c")


def test_a_bounded_length_is_parsed_into_hop_bounds() -> None:
    path = match_of("MATCH (c:Customer)-[:PLACED*1..2]->(o:Order) RETURN c").paths[0]
    relationship = path.elements[1]

    assert isinstance(relationship, RelPat)
    assert relationship.length is not None
    assert (relationship.length.min, relationship.length.max) == (1, 2)
    assert relationship.length.span == (27, 32)


def test_create_is_parsed_into_its_own_clause() -> None:
    query = parse_query("CREATE (c:Customer {name: 'Ada'}), (o:Order)")
    clause = query.clauses[0]

    assert isinstance(clause, Create)
    assert len(clause.paths) == 2
    first = clause.paths[0].elements[0]
    assert isinstance(first, NodePat)
    assert literal_values(first) == ["Ada"]
    assert isinstance(parse_query("CREATE (c:Customer) RETURN c").clauses[0], Create)


# ---------------------------------------------------------------- syntax errors


def test_missing_parenthesis_names_the_token_it_found() -> None:
    with pytest.raises(CypherSyntaxError) as caught:
        parse_query("MATCH (c:Customer RETURN c")

    assert caught.value.reason == "expected ')', found 'RETURN'"
    assert caught.value.span == (18, 24)


def test_a_query_without_a_return_is_rejected_unless_it_writes() -> None:
    with pytest.raises(CypherSyntaxError, match="a query must end with RETURN"):
        parse_query("MATCH (c:Customer)")
    with pytest.raises(CypherSyntaxError, match="a query must end with RETURN"):
        parse_query("")


def test_trailing_characters_are_a_syntax_error() -> None:
    with pytest.raises(CypherSyntaxError, match="unexpected character ';'") as caught:
        parse_query("MATCH (c:Customer) RETURN c;")

    assert caught.value.column == len("MATCH (c:Customer) RETURN c") + 1


def test_unterminated_and_badly_escaped_strings_are_syntax_errors() -> None:
    with pytest.raises(CypherSyntaxError, match="unterminated string"):
        parse_query("MATCH (c:Customer {name: 'x}) RETURN c")
    with pytest.raises(CypherSyntaxError, match=r"unknown escape sequence '\\q'"):
        parse_query(r"MATCH (c:Customer {name: 'a\qb'}) RETURN c")


def test_a_trailing_property_comma_is_rejected() -> None:
    with pytest.raises(CypherSyntaxError, match="expected a property name, found '}'"):
        parse_query("MATCH (c:Customer {name: 'x',}) RETURN c")


def test_returning_a_property_spans_the_access_and_hints_the_variable() -> None:
    text = "MATCH (c:Customer) RETURN c.name"

    with pytest.raises(UnsupportedCypherError) as caught:
        parse_query(text)

    assert caught.value.reason == "returning a property is not supported yet"
    assert caught.value.span == (text.index("c.name"), len(text))
    assert caught.value.hint == "return the node variable; its key columns are selected for you"


def test_returning_several_values_is_unsupported() -> None:
    with pytest.raises(UnsupportedCypherError, match="returning several values is not supported"):
        parse_query("MATCH (c:Customer) RETURN c, c")


@pytest.mark.parametrize(
    ("text", "reason", "written", "hint"),
    [
        (
            "MATCH (p:Product) RETURN count(*)",
            "aggregation is not supported yet",
            "count(",
            "return the variable; its key columns are selected for you",
        ),
        (
            "MATCH (p:Product) RETURN size(p.sku)",
            "a function call is not supported yet",
            "size(",
            "return the variable; its key columns are selected for you",
        ),
        (
            "MATCH (p:Product) RETURN p[0]",
            "list indexing is not supported yet",
            "p[",
            "return the variable; its key columns are selected for you",
        ),
        (
            "MATCH (p:Product) RETURN [x IN [1, 2] WHERE x > 1]",
            "returning a list or a comprehension is not supported yet",
            "[",
            "ask the question with a pattern predicate or EXISTS { MATCH ... } in WHERE; "
            "then return the variable",
        ),
    ],
)
def test_a_returned_value_that_is_not_a_variable_is_unsupported_with_a_teaching_hint(
    text: str, reason: str, written: str, hint: str
) -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        parse_query(text)

    assert caught.value.reason == reason
    assert caught.value.span == (text.index(written), text.index(written) + len(written))
    assert caught.value.hint == hint


# ---------------------------------------------------------------- limits


@pytest.mark.parametrize("digits", [sys.get_int_max_str_digits(), sys.get_int_max_str_digits() + 1])
@pytest.mark.parametrize("sign", ["", "-"])
def test_an_integer_at_or_over_pythons_digit_limit_is_a_range_error(digits: int, sign: str) -> None:
    schema = Schema(nodes=[Node("Customer", table="customer", key="id", properties={"name": str})])
    literal = sign + "9" * digits

    with pytest.raises(Cypher2SQLError, match="integer literal is out of range") as caught:
        schema.to_sql(f"MATCH (c:Customer {{name: {literal}}}) RETURN c")

    assert isinstance(caught.value, CypherSyntaxError)


def test_an_out_of_range_integer_literal_is_a_syntax_error() -> None:
    for text in (
        "MATCH (c:Customer {name: 9223372036854775808}) RETURN c",
        "MATCH (c:Customer {name: -9223372036854775809}) RETURN c",
    ):
        with pytest.raises(CypherSyntaxError, match="integer literal is out of range"):
            parse_query(text)

    parse_query("MATCH (c:Customer {name: 9223372036854775807}) RETURN c")
    parse_query("MATCH (c:Customer {name: -9223372036854775808}) RETURN c")


def test_query_length_passes_at_the_limit_and_fails_one_over() -> None:
    text = "MATCH (c:Customer) RETURN c"
    parse_query(text, Limits(max_query_length=len(text)))

    with pytest.raises(LimitExceededError, match="max_query_length is 26") as caught:
        parse_query(text, Limits(max_query_length=len(text) - 1))

    assert caught.value.column == len(text)


def test_parenthesis_depth_passes_at_the_limit_and_fails_one_over() -> None:
    def nested(depth: int) -> str:
        return (
            "MATCH (c:Customer) WHERE "
            + "(" * depth
            + "c.country = 'FR'"
            + ")" * depth
            + " RETURN c"
        )

    parse_query(nested(3), Limits(max_nesting=3))
    with pytest.raises(LimitExceededError, match=r"max_nesting \(3\)"):
        parse_query(nested(4), Limits(max_nesting=3))


def test_not_depth_passes_at_the_limit_and_fails_one_over() -> None:
    def negated(count: int) -> str:
        return "MATCH (c:Customer) WHERE " + "NOT " * count + "c.country = 'FR' RETURN c"

    parse_query(negated(3), Limits(max_nesting=4))
    with pytest.raises(LimitExceededError, match=r"max_nesting \(4\)"):
        parse_query(negated(4), Limits(max_nesting=4))


def test_mixed_operator_nesting_is_counted_too() -> None:
    flat = "MATCH (c:Customer) WHERE c.country = 'FR' RETURN c"
    chained = "MATCH (c:Customer) WHERE c.country = 'FR' AND c.name = 'Ada' RETURN c"

    parse_query(flat, Limits(max_nesting=1))
    with pytest.raises(LimitExceededError, match=r"max_nesting \(1\)"):
        parse_query(chained, Limits(max_nesting=1))


def test_long_boolean_chains_loop_instead_of_recursing() -> None:
    conditions = " AND ".join(f"c.name = 'n{i}'" for i in range(500))
    expr = where_of(f"MATCH (c:Customer) WHERE {conditions} RETURN c").expr

    assert isinstance(expr, And)
    assert len(expr.items) == 500


def test_a_deep_not_chain_raises_the_limit_not_a_recursion_error() -> None:
    text = "MATCH (c:Customer) WHERE " + "NOT " * 2_000 + "c.country = 'FR' RETURN c"

    with pytest.raises(LimitExceededError, match="max_nesting"):
        parse_query(text)


# ---------------------------------------------------------------- through the schema


def test_a_parsed_create_is_rejected_by_the_binder() -> None:
    schema = Schema(nodes=[Node("Customer", table="customer", key="id")])

    with pytest.raises(UnsupportedCypherError, match="CREATE is not supported yet"):
        schema.to_sql("CREATE (c:Customer)")


def test_pattern_size_passes_at_the_limit_and_fails_one_over() -> None:
    nodes = [Node("Customer", table="customer", key="id"), Node("Order", table="order", key="id")]
    text = "MATCH (c:Customer), (o:Order) RETURN c"

    at_limit = Schema(nodes=nodes, limits=Limits(max_pattern_size=2))
    assert at_limit.to_sql(text).columns == ("id",)

    over_limit = Schema(nodes=nodes, limits=Limits(max_pattern_size=1))
    with pytest.raises(LimitExceededError, match="max_pattern_size is 1"):
        over_limit.to_sql(text)


def test_compiling_the_same_query_twice_is_byte_identical() -> None:
    schema = Schema(
        nodes=[Node("Customer", table="customer", key="id", properties={"country": str})]
    )
    text = "MATCH (c:Customer {country: 'FR'}) RETURN c"

    first = schema.to_sql(text)
    second = schema.to_sql(text)

    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )
