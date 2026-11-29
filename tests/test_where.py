"""`WHERE` end to end: the tutorial queries, label predicates and predicate placement.

Every test creates real tables, inserts rows that must *not* match, compiles through
`Schema.to_sql`, executes the emitted SQL on real PostgreSQL and asserts the exact primary-key
set. Expected answers are Cypher's, not PostgreSQL's: a comparison with a missing value is never
true. The shared schemas, DDL, fixtures and helpers live in `_shop`."""

from __future__ import annotations

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    UnsupportedCypherError,
)
from tests._shop import (
    METRIC,
    SHOP,
    ids,
    keys,
)

# Fixtures shared with the other WHERE suites: the redundant aliases keep ruff from reading the
# imports as unused when a test parameter shadows them.
from tests._shop import metric as metric
from tests._shop import shop as shop
from tests.helpers import snapshot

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
