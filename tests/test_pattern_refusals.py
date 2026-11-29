"""What a pattern predicate and an `EXISTS` body refuse, charge and print.

The row sets they must return are pinned in `test_pattern_predicates`; this module pins the other
half of the contract: the exact reason and hint of every refusal (a pattern that introduces a
variable, a wrong label, a value in a condition's position, a clause an `EXISTS` body cannot hold),
the elements they are charged against `max_pattern_size`, the payloads that never reach the SQL
text, and the deterministic snapshot of the tutorial's `EXISTS` query.
"""

from __future__ import annotations

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    CypherSyntaxError,
    LimitExceededError,
    Limits,
    UnsupportedCypherError,
)
from tests._pattern_shop import (
    SHOP,
    keys,
    shop,
)
from tests._pattern_shop import db as db
from tests.helpers import snapshot

# ---------------------------------------------------------------- refusals with hints


def test_an_unrelated_pattern_predicate_names_the_foreign_keys() -> None:
    text = "MATCH (c:Customer) MATCH (p:Product) WHERE (c)-[:CONTAINS]->(p) RETURN c"

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(text)

    error = caught.value
    assert error.reason == "relationship :CONTAINS does not connect :Customer and :Product"
    assert error.hint == ':Order joins :Product on "order_line"."order_id"'
    assert text[error.span[0] : error.span[1]] == "-[:CONTAINS]->"


def test_a_pattern_predicate_may_not_introduce_a_variable() -> None:
    text = "MATCH (c:Customer) WHERE (x)-[:PLACED]->() RETURN c"

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(text)

    error = caught.value
    assert error.reason == "unknown variable x"
    assert error.hint == (
        "a pattern predicate names variables already bound; "
        "use EXISTS { MATCH ... } to introduce one"
    )
    assert text[error.span[0] : error.span[1]] == "x"


def test_a_wrong_label_in_a_pattern_predicate_is_refused_with_the_edge() -> None:
    text = "MATCH (c:Customer) WHERE (c)-[:PLACED]->(:Product) RETURN c"

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == ("relationship :PLACED does not connect :Customer and :Product")
    assert caught.value.hint == ':Customer joins :Order on "order"."customer_id"'


def test_an_untyped_pattern_predicate_names_the_types_it_cannot_choose_between() -> None:
    # A typed relationship pins both of its ends; an untyped one pins neither, and from
    # `:Customer` two types are reachable, so the schema cannot choose.
    text = "MATCH (c:Customer) WHERE (c)-[]->() RETURN c"

    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == (
        "cannot tell which node type the pattern is: :Customer or :Order or :Cancelled"
    )
    assert caught.value.hint == "add a label"


@pytest.mark.parametrize(
    ("text", "reason", "hint"),
    [
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
            "RETURN count(*) } RETURN c",
            "a function call is not supported yet",
            "drop RETURN and return an outer variable, "
            "or move that MATCH out of EXISTS if you need it",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
            "WHERE count(*) > 0 } RETURN c",
            "a function call is not supported yet",
            "filter with comparisons, AND/OR/NOT, IS [NOT] NULL and pattern predicates; "
            "function calls and aggregates are not supported",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
            "WITH o RETURN 1 } RETURN c",
            "WITH inside EXISTS is not supported yet",
            "filter with WHERE; a subquery has no variable scope of its own to project",
        ),
        (
            "MATCH (c:Customer) WITH EXISTS { MATCH (c)-[:PLACED]->() } AS has RETURN c",
            "a pattern expression in WITH is not supported yet",
            "EXISTS is a condition; write it in WHERE, and list only whole variables in WITH",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) RETURN o } RETURN c",
            "only a literal may be returned inside EXISTS",
            "drop RETURN and return an outer variable, "
            "or move that MATCH out of EXISTS if you need it",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) RETURN 1 + 1 } "
            "RETURN c",
            "only a literal may be returned inside EXISTS",
            "drop RETURN and return an outer variable, "
            "or move that MATCH out of EXISTS if you need it",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) RETURN NOT true } "
            "RETURN c",
            "only a literal may be returned inside EXISTS",
            "drop RETURN and return an outer variable, "
            "or move that MATCH out of EXISTS if you need it",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) RETURN [1, 2] } "
            "RETURN c",
            "only a literal may be returned inside EXISTS",
            "drop RETURN and return an outer variable, "
            "or move that MATCH out of EXISTS if you need it",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { OPTIONAL MATCH (c)-[:PLACED]->(o:Order) } RETURN c",
            "OPTIONAL MATCH inside EXISTS is not supported yet",
            "a subquery asks whether a row exists; an optional side cannot change that",
        ),
    ],
)
def test_exists_refuses_what_it_cannot_say(text: str, reason: str, hint: str | None) -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == reason
    assert caught.value.hint == hint


def test_a_return_inside_exists_must_be_the_last_clause() -> None:
    text = (
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->() RETURN 1 "
        "MATCH (c)-[:CANCELLED]->() } RETURN c"
    )

    with pytest.raises(CypherSyntaxError) as caught:
        SHOP.to_sql(text)

    error = caught.value
    assert error.reason == "RETURN must be the last clause of an EXISTS body"
    assert error.hint == (
        "move RETURN to the end of the EXISTS body, or drop it: it changes no answer"
    )
    assert text[error.span[0] : error.span[1]] == "MATCH"


_PATTERN_VALUE_HINT = (
    "use it as a condition; when a variable it names may be missing, "
    "test that variable with IS NULL"
)
_EXISTS_VALUE_HINT = "EXISTS is false, never NULL, when no row matches; use it as a condition"


@pytest.mark.parametrize(
    ("text", "reason", "hint", "shown"),
    [
        (
            "MATCH (c:Customer) WHERE (c)-[:PLACED]->() IS NULL RETURN c",
            "a pattern predicate is a condition, not a value",
            _PATTERN_VALUE_HINT,
            "(c)-[:PLACED]->()",
        ),
        (
            "MATCH (c:Customer) WHERE (c)-[:PLACED]->() IS NOT NULL RETURN c",
            "a pattern predicate is a condition, not a value",
            _PATTERN_VALUE_HINT,
            "(c)-[:PLACED]->()",
        ),
        (
            "MATCH (c:Customer) WHERE NOT (c)-[:PLACED]->() IS NULL RETURN c",
            "a pattern predicate is a condition, not a value",
            _PATTERN_VALUE_HINT,
            "(c)-[:PLACED]->()",
        ),
        (
            "MATCH (c:Customer) WHERE (c)-[:PLACED]->() = true RETURN c",
            "a pattern predicate is a condition, not a value",
            _PATTERN_VALUE_HINT,
            "(c)-[:PLACED]->()",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->() } IS NULL RETURN c",
            "EXISTS is a condition, not a value",
            _EXISTS_VALUE_HINT,
            "EXISTS { MATCH (c)-[:PLACED]->() }",
        ),
        (
            "MATCH (c:Customer) WHERE NOT EXISTS { MATCH (c)-[:PLACED]->() } IS NULL RETURN c",
            "EXISTS is a condition, not a value",
            _EXISTS_VALUE_HINT,
            "EXISTS { MATCH (c)-[:PLACED]->() }",
        ),
        (
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->() } = true RETURN c",
            "EXISTS is a condition, not a value",
            _EXISTS_VALUE_HINT,
            "EXISTS { MATCH (c)-[:PLACED]->() }",
        ),
    ],
)
def test_a_condition_in_a_value_position_is_refused(
    text: str, reason: str, hint: str, shown: str
) -> None:
    # A condition asks a question; only a real value can be tested for NULL or compared. The
    # refusal names the construct instead of crashing on an internal assertion.
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(text)

    error = caught.value
    assert error.reason == reason
    assert error.hint == hint
    assert text[error.span[0] : error.span[1]] == shown


def test_a_composite_condition_is_still_refused_in_a_value_position() -> None:
    # The operand positions are conditions; a pattern predicate itself remains a condition, not
    # a value, even when a comparison wraps it.
    for text in (
        "MATCH (c:Customer) WHERE ((c)-[:PLACED]->()) <> FALSE RETURN c",
        "MATCH (c:Customer) WHERE ((c)-[:PLACED]->()) IS NULL RETURN c",
    ):
        with pytest.raises(CypherSemanticError):
            SHOP.to_sql(text)


def test_a_name_inside_exists_is_a_semantic_error_with_the_declared_names() -> None:
    with pytest.raises(CypherSemanticError) as label:
        SHOP.to_sql("MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:WTidget) } RETURN c")

    assert label.value.reason == "unknown label :WTidget"
    assert label.value.hint == "labels: :Customer, :Order, :Product, :Shipment, :Cancelled"

    with pytest.raises(CypherSemanticError) as relationship:
        SHOP.to_sql("MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:SHIPED]->() } RETURN c")

    assert relationship.value.reason == "unknown relationship :SHIPED"
    assert relationship.value.hint == "did you mean :SHIPPED?"


# ---------------------------------------------------------------- limits


def test_an_exists_body_is_charged_against_the_pattern_budget() -> None:
    text = "MATCH (c:Customer) WHERE (c)-[:PLACED]->(:Order) RETURN c"

    # The base `(c)` plus the predicate's node, relationship and node: four elements.
    with pytest.raises(LimitExceededError) as caught:
        shop(Limits(max_pattern_size=3)).to_sql(text)

    assert caught.value.reason == "pattern has 4 elements; max_pattern_size is 3"
    assert caught.value.span == (text.index("(c)-[:PLACED]->(:Order)"), text.index(" RETURN c"))

    # Each `MATCH` of a nested body is charged where it is bound, once.
    nested = (
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE EXISTS { MATCH (o)-[:CONTAINS]->(p:Product) WHERE p.sku = 'p1' } } RETURN c"
    )
    with pytest.raises(LimitExceededError) as nested_caught:
        shop(Limits(max_pattern_size=6)).to_sql(nested)

    assert nested_caught.value.reason == "pattern has 7 elements; max_pattern_size is 6"
    assert shop(Limits(max_pattern_size=7)).to_sql(nested).sql


# ---------------------------------------------------------------- adversarial


def test_values_inside_an_exists_body_are_bound_parameters(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "' OR TRUE --"
    query = SHOP.to_sql(
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "MATCH (o)-[:CONTAINS]->(p:Product) WHERE p.sku = $sku } RETURN c",
        {"sku": payload},
    )

    assert query.params == (payload,)
    assert payload not in query.sql
    assert keys(db, query) == []


def test_an_injected_property_name_is_a_teaching_error_not_sql() -> None:
    # A property name is a lookup key: an unknown one is answered with the declared names, and
    # SQL punctuation in that position is a syntax error before any SQL exists.
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql(
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
            "WHERE o.totl = 3 } RETURN c"
        )

    assert caught.value.reason == "unknown property totl on :Order"
    assert caught.value.hint == "did you mean total?"

    with pytest.raises(CypherSyntaxError) as syntax:
        SHOP.to_sql(
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
            "WHERE o.total; DROP TABLE product; -- = 3 } RETURN c"
        )

    assert syntax.value.reason == "unexpected character ';'"


def test_absurdly_nested_exists_is_refused_by_the_nesting_limit() -> None:
    body = "EXISTS { MATCH (c)-[:PLACED]->(o:Order) }"
    for _ in range(40):
        body = f"EXISTS {{ MATCH (c)-[:PLACED]->(o:Order) WHERE {body} }}"

    with pytest.raises(LimitExceededError) as caught:
        SHOP.to_sql(f"MATCH (c:Customer) WHERE {body} RETURN c")

    assert "max_nesting" in caught.value.reason


# ---------------------------------------------------------------- snapshot and determinism


def test_a_comparison_brackets_a_case_expression_operand() -> None:
    """A guard-carrying `CASE … END` is bare as a conjunct, bracketed as a comparison side.

    The binder refuses every query that would put one in a comparison today, so this pins the
    emitter's own contract: a plan built by a later stage must still read as one operand.
    """
    from cypher2sql._emit import emit
    from cypher2sql._ir import ConstValue, Op
    from cypher2sql._plan import Bool, CaseNull, Cmp, ColRef, Projection, Select

    case = CaseNull(Bool(ConstValue.TRUE), Bool(ConstValue.FALSE))
    columns = (Projection("id", ColRef("n1", "id")),)

    compared = emit(
        Select(columns, "customer", "n1", (Cmp(Op.NE, case, Bool(ConstValue.TRUE)),)), ()
    )
    conjunct = emit(Select(columns, "customer", "n1", (case,)), ())

    assert compared.sql.endswith("WHERE (CASE WHEN TRUE THEN NULL ELSE FALSE END) <> TRUE")
    assert conjunct.sql.endswith("WHERE CASE WHEN TRUE THEN NULL ELSE FALSE END")


def test_the_exists_snapshot_is_deterministic(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE o.total > 200 } RETURN c"
    )

    first = SHOP.to_sql(text)
    second = SHOP.to_sql(text)

    assert first.sql == second.sql == snapshot("pattern_exists_total.sql")
    assert first.params == second.params == (200,)
    assert keys(db, first) == [(2,)]


def test_a_pattern_predicate_and_a_bare_exists_compile_alike() -> None:
    predicate = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:PLACED]->() RETURN c")
    subquery = SHOP.to_sql("MATCH (c:Customer) WHERE EXISTS { (c)-[:PLACED]->() } RETURN c")

    assert predicate.sql == subquery.sql
    assert predicate.params == subquery.params == ()
