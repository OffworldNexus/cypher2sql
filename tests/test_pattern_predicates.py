"""Pattern predicates and `EXISTS { ... }` end to end, on real PostgreSQL.

Every test creates the shop tables, inserts rows that must *not* match (a customer whose only
edge is a cancelled order, a customer with no edge at all, the wrong direction of a self-edge,
an order with no products) and asserts the exact primary-key set the emitted SQL returns.

The point of the feature is that asking whether a pattern exists never joins: each predicate is
one correlated `EXISTS` (or `NOT EXISTS`), so no row the pattern does not match can leak in. The
tutorial's `EXISTS { }` query is pinned as a SQL snapshot, and compiling twice must be identical.
"""

from __future__ import annotations

from pathlib import Path

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    CypherSyntaxError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"


def shop(limits: Limits | None = None) -> Schema:
    """The shop schema, built fresh so every `Schema` owns its own copy of the edges."""
    customer = Node(
        "Customer",
        table="customer",
        key="id",
        properties={"name": str, "country": str, "referrer_id": int},
    )
    order = Node(
        "Order",
        table="order",
        key="id",
        properties={"id": int, "customer_id": int, "total": int},
    )
    product = Node("Product", table="product", key="sku", properties={"sku": str})
    shipment = Node("Shipment", table="shipment", key="id", properties={"id": int, "order_id": int})
    cancelled = Node(
        "Cancelled", table="cancelled_order", key="id", properties={"id": int, "customer_id": int}
    )
    edges = [
        Edge("PLACED", customer, order, source_columns="customer_id"),
        # A self-reference: `(c)-[:REFERRED]->(r)` means r names c as its referrer.
        Edge("REFERRED", customer, customer, source_columns="referrer_id"),
        Edge(
            "CONTAINS",
            order,
            product,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        ),
        Edge("SHIPPED", order, shipment, source_columns="order_id"),
        Edge("CANCELLED", customer, cancelled, source_columns="customer_id"),
    ]
    return Schema(
        nodes=[customer, order, product, shipment, cancelled],
        edges=edges,
        **({"limits": limits} if limits is not None else {}),
    )


SHOP = shop()


@pytest.fixture
def db(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The shop graph: customers 1 and 2 ordered, 3-6 did not; 4's only edge is a cancellation.

    `REFERRED` runs 1 -> 2, 2 -> 4, 3 -> 5, so 1 and 2 each refer someone and 2 and 4 each have
    a referrer. Customer 6 has no edge at all. Order 10 is the only shipped order; order 13 is the
    only order with no products, so it is the row a negated pattern predicate keeps.
    """
    db.execute(
        "CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL, "
        "country text, referrer_id int REFERENCES customer)"
    )
    db.execute(
        'CREATE TABLE "order" (id int PRIMARY KEY, customer_id int NOT NULL '
        "REFERENCES customer, total int)"
    )
    db.execute("CREATE TABLE product (sku text PRIMARY KEY)")
    db.execute(
        'CREATE TABLE order_line (order_id int REFERENCES "order", '
        "product_sku text REFERENCES product, PRIMARY KEY (order_id, product_sku))"
    )
    db.execute(
        'CREATE TABLE shipment (id int PRIMARY KEY, order_id int NOT NULL REFERENCES "order")'
    )
    db.execute(
        "CREATE TABLE cancelled_order (id int PRIMARY KEY, "
        "customer_id int NOT NULL REFERENCES customer)"
    )
    db.execute(
        "INSERT INTO customer VALUES "
        "(1, 'Ada', 'FR', NULL), (2, 'Grace', 'US', 1), (3, 'Alan', NULL, NULL), "
        "(4, 'Hopper', 'FR', 2), (5, 'Edsger', 'US', 3), (6, 'Barbara', 'DE', NULL)"
    )
    db.execute('INSERT INTO "order" VALUES (10, 1, 100), (11, 1, 5), (12, 2, 250), (13, 2, 7)')
    db.execute("INSERT INTO product VALUES ('p1'), ('p2'), ('p3')")
    db.execute("INSERT INTO order_line VALUES (10, 'p1'), (10, 'p2'), (11, 'p3'), (12, 'p1')")
    db.execute("INSERT INTO shipment VALUES (100, 10)")
    db.execute("INSERT INTO cancelled_order VALUES (1000, 4)")
    return db


def keys(db: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[tuple[object, ...]]:
    """Run one compiled query and return its keys sorted, the exact set a rewrite must match."""
    return sorted(db.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- existence and negation


def test_a_pattern_predicate_keeps_exactly_the_nodes_with_one_match(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:PLACED]->() RETURN c")

    # Customers 1 and 2 ordered; 4's only edge is a cancellation, so it is not a placement.
    assert keys(db, query) == [(1,), (2,)]
    # One correlated `EXISTS`, no join of the order table into the outer `FROM`.
    assert "WHERE EXISTS (" in query.sql
    assert "\nJOIN" not in query.sql
    assert query.columns == ("id",)
    assert query.params == ()


def test_negation_is_not_exists_and_true_for_a_node_with_no_edge(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer) WHERE NOT (c)-[:PLACED]->() RETURN c")

    # NULL is not a third answer: a customer with nothing to match keeps the row.
    assert "WHERE NOT EXISTS (" in query.sql
    assert keys(db, query) == [(3,), (4,), (5,), (6,)]

    # Undirected is the same predicate here (every PLACED row points Customer -> Order), and a
    # node with no incident edge at all (6) is returned by both.
    undirected = SHOP.to_sql("MATCH (c:Customer) WHERE NOT (c)-[:PLACED]-(:Order) RETURN c")
    assert keys(db, undirected) == [(3,), (4,), (5,), (6,)]


def test_a_negated_predicate_of_another_type_excludes_the_wrong_type_row(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Customer 4's only edge is a CANCELLED one: it is excluded from the placement predicate and
    # kept by the negation of the cancellation it does have.
    cancelled = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:CANCELLED]->() RETURN c")
    not_cancelled = SHOP.to_sql("MATCH (c:Customer) WHERE NOT (c)-[:CANCELLED]->() RETURN c")

    assert keys(db, cancelled) == [(4,)]
    assert keys(db, not_cancelled) == [(1,), (2,), (3,), (5,), (6,)]


# ---------------------------------------------------------------- conjunctions and direction


def test_predicates_conjoin_and_disjoin_without_leaking_rows(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    both = SHOP.to_sql(
        "MATCH (c:Customer) WHERE (c)-[:PLACED]->(:Order) AND (c)-[:REFERRED]->(:Customer) RETURN c"
    )
    disjoint = SHOP.to_sql(
        "MATCH (c:Customer) WHERE (c)-[:PLACED]->(:Order) AND (c)-[:CANCELLED]->() RETURN c"
    )
    either = SHOP.to_sql(
        "MATCH (c:Customer) WHERE (c)-[:PLACED]->() OR (c)-[:CANCELLED]->() RETURN c"
    )

    # 1 and 2 placed an order and refer someone; 3 refers someone but never ordered; 4 neither.
    assert keys(db, both) == [(1,), (2,)]
    assert keys(db, disjoint) == []
    assert keys(db, either) == [(1,), (2,), (4,)]
    assert both.sql.count("EXISTS (") == 2


def test_direction_is_part_of_the_predicate(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    forward = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:REFERRED]->() RETURN c")
    backward = SHOP.to_sql("MATCH (c:Customer) WHERE (c)<-[:REFERRED]-() RETURN c")
    undirected = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:REFERRED]-() RETURN c")

    # 1 and 2 refer someone, 2 and 4 have a referrer, and 6 has neither: a row that only matches
    # the other direction must never satisfy this one.
    assert keys(db, forward) == [(1,), (2,), (3,)]
    assert keys(db, backward) == [(2,), (4,), (5,)]
    assert keys(db, undirected) == [(1,), (2,), (3,), (4,), (5,)]


# ---------------------------------------------------------------- bounded expansions


def test_a_bounded_expansion_composes_inside_a_predicate(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    one_to_two = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:REFERRED*1..2]->() RETURN c")
    exactly_two = SHOP.to_sql("MATCH (c:Customer) WHERE (c)-[:REFERRED*2..2]->() RETURN c")
    backwards = SHOP.to_sql("MATCH (c:Customer) WHERE (c)<-[:REFERRED*1..2]-() RETURN c")

    # 1 reaches 2 in one hop and 4 in two; 2 reaches 4; 3 reaches 5. A two-hop predicate keeps
    # only 1, and following the chain backwards keeps only the customers that have a referrer.
    assert keys(db, one_to_two) == [(1,), (2,), (3,)]
    assert keys(db, exactly_two) == [(1,)]
    assert keys(db, backwards) == [(2,), (4,), (5,)]
    assert "\nJOIN" not in one_to_two.sql


# ---------------------------------------------------------------- EXISTS subqueries


def test_an_exists_body_filters_its_own_rows(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    big = SHOP.to_sql(
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE o.total > 200 } RETURN c"
    )
    none = SHOP.to_sql(
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE o.total > 1000 } RETURN c"
    )

    # Only order 12 totals more than 200; customer 1's 100 and 5 must not match.
    assert keys(db, big) == [(2,)]
    assert big.params == (200,)
    assert keys(db, none) == []


def test_an_exists_body_may_have_several_match_clauses(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    def with_sku(sku: str) -> list[tuple[object, ...]]:
        query = SHOP.to_sql(
            "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
            "MATCH (o)-[:CONTAINS]->(p:Product) WHERE p.sku = $sku } RETURN c",
            {"sku": sku},
        )
        assert query.params == (sku,)
        return keys(db, query)

    # p1 sits on orders 10 and 12 (customers 1 and 2); p2 only on 10; order 13 has no lines.
    assert with_sku("p1") == [(1,), (2,)]
    assert with_sku("p2") == [(1,)]
    assert with_sku("p3") == [(1,)]
    assert with_sku("nope") == []


def test_nested_exists_correlates_through_both_levels(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    nested = SHOP.to_sql(
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE EXISTS { MATCH (o)-[:CONTAINS]->(p:Product) WHERE p.sku = $sku } } RETURN c",
        {"sku": "p2"},
    )
    shipped = SHOP.to_sql(
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE EXISTS { MATCH (o)-[:SHIPPED]->(s:Shipment) } } RETURN c"
    )

    # p2 is only on order 10, and order 10 is the only shipped one: customer 2, whose orders
    # contain p1 only, must not match either nesting.
    assert keys(db, nested) == [(1,)]
    assert keys(db, shipped) == [(1,)]
    assert nested.sql.count("EXISTS (") >= 2


def test_three_nested_exists_levels_correlate_with_a_bounded_predicate_inside(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Level 1: a customer with an order `o`. Level 2: `o` contains a product `p`. Level 3: `p`
    # also sits on another order of a customer who reaches Grace within two `REFERRED` hops.
    # Only Ada's order 10 shares p1 with Grace's order 12, so Grace is the only customer whose
    # own product turns up on someone else's order that is placed by a customer above her in the
    # referral chain (Ada refers Grace): the answer is Grace alone, not Ada.
    query = SHOP.to_sql(
        "MATCH (c:Customer) WHERE EXISTS { MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE EXISTS { MATCH (o)-[:CONTAINS]->(p:Product) "
        "WHERE EXISTS { MATCH (p)<-[:CONTAINS]-(x:Order)<-[:PLACED]-(referrer:Customer) "
        "WHERE x.id <> o.id AND (referrer)-[:REFERRED*1..2]->(:Customer {name: 'Grace'}) } } } "
        "RETURN c"
    )

    assert query.params == ("Grace",)
    assert "Grace" not in query.sql
    assert keys(db, query) == [(2,)]
    # Three nested subquery levels; the `*1..2` at the innermost adds its own hop `EXISTS`.
    assert query.sql.count("EXISTS (") >= 3


def test_a_predicate_may_name_a_variable_a_later_clause_bound(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The order row is its own group, so the predicate has to be planned inside that group's
    # `EXISTS`: at the outer level the order alias is not in scope and the SQL is invalid. The
    # first query's `MATCH (o:Order)` is a cartesian product with the target, so every customer
    # matches; the second ties the order to the customer through the predicate.
    contains = SHOP.to_sql(
        "MATCH (c:Customer) MATCH (o:Order) WHERE (o)-[:CONTAINS]->(:Product) RETURN c"
    )
    placed = SHOP.to_sql("MATCH (c:Customer) MATCH (o:Order) WHERE (c)-[:PLACED]->(o) RETURN c")

    assert contains.sql.index('FROM "order" AS n2') < contains.sql.index('FROM "product" AS n3')
    assert keys(db, contains) == [(1,), (2,), (3,), (4,), (5,), (6,)]
    assert keys(db, placed) == [(1,), (2,)]


# ---------------------------------------------------------------- operands and composition


def test_a_condition_composed_before_a_comparison_stays_one_operand(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Cypher lets a condition be compared with a boolean: the OR is parenthesised as the left
    # operand, and each `EXISTS` inside it keeps its own brackets.
    both = SHOP.to_sql(
        "MATCH (c:Customer) WHERE ((c)-[:PLACED]->() OR (c)-[:CANCELLED]->()) <> FALSE RETURN c"
    )
    missing = SHOP.to_sql(
        "MATCH (c:Customer) WHERE ((c)-[:PLACED]->() OR (c)-[:CANCELLED]->()) IS NULL RETURN c"
    )

    assert keys(db, both) == [(1,), (2,), (4,)]
    # `EXISTS` is two-valued, so the composite is never NULL: the row set is empty, and the SQL
    # ran rather than failing to parse.
    assert keys(db, missing) == []
    assert ") <> FALSE" in both.sql
    assert ") IS NULL" in missing.sql


def test_a_negated_bounded_predicate_composes_inside_a_comparison(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A bounded predicate's alternatives are one OR-of-`EXISTS` block; the `NOT` over it must
    # stay one operand of `<>` rather than having its first `EXISTS` read as the comparison's.
    query = SHOP.to_sql("MATCH (c:Customer) WHERE (NOT (c)-[:REFERRED*1..2]->()) <> FALSE RETURN c")

    assert keys(db, query) == [(4,), (5,), (6,)]
    assert query.sql.count("EXISTS (") == 2
    assert ") <> FALSE" in query.sql


def test_a_composite_condition_is_still_refused_in_a_value_position() -> None:
    # The operand positions above are conditions; a pattern predicate itself remains a
    # condition, not a value, even when a comparison wraps it.
    for text in (
        "MATCH (c:Customer) WHERE ((c)-[:PLACED]->()) <> FALSE RETURN c",
        "MATCH (c:Customer) WHERE ((c)-[:PLACED]->()) IS NULL RETURN c",
    ):
        with pytest.raises(CypherSemanticError):
            SHOP.to_sql(text)


def test_an_unrelated_pattern_predicate_keeps_the_inferred_path_inline(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `(c)--(p:Product)` infers one two-hop path (PLACED then CONTAINS) and inlines it as joins.
    # A constraint-only pattern beside it is bound later as its own `EXISTS`; it must not flip
    # the path into a row-nested `EXISTS` plan, which would make the same path read differently
    # for every customer row.
    bare = SHOP.to_sql("MATCH (c:Customer)--(p:Product) RETURN c")
    unrelated = SHOP.to_sql("MATCH (c:Customer)--(p:Product) WHERE (c)-[:REFERRED]->() RETURN c")

    assert unrelated.sql.count("EXISTS (") == bare.sql.count("EXISTS (") + 1
    assert 'FROM "order" AS n2' in unrelated.sql
    assert 'JOIN "order_line"' in unrelated.sql
    assert keys(db, bare) == [(1,), (2,)]
    assert keys(db, unrelated) == [(1,), (2,)]


# ---------------------------------------------------------------- optional semantics


def test_a_predicate_over_an_optional_variable_is_null_not_false(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    def after_with(predicate: str) -> SQLQuery:
        return SHOP.to_sql(
            "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
            f"WITH c, o WHERE {predicate} RETURN c"
        )

    negated = after_with("NOT (o)-[:CONTAINS]->(:Product)")
    positive = after_with("(o)-[:CONTAINS]->(:Product)")
    either = after_with("(o)-[:CONTAINS]->(:Product) OR o IS NULL")

    # A customer the optional side missed has a NULL `o`, so the predicate is NULL and the row
    # is dropped — never kept by `NOT`. Customer 2 survives the negation only through order 13,
    # which is a real order with no products at all.
    assert "CASE WHEN" in negated.sql
    assert keys(db, negated) == [(2,)]
    assert keys(db, positive) == [(1,), (2,)]
    assert keys(db, either) == [(1,), (2,), (3,), (4,), (5,), (6,)]


def test_a_negated_optional_predicate_compared_with_false_keeps_null_as_null(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    def after_with(predicate: str) -> SQLQuery:
        return SHOP.to_sql(
            "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
            f"WITH c, o WHERE {predicate} RETURN c"
        )

    compared = after_with("(NOT (o)-[:CONTAINS]->(:Product)) <> FALSE")
    null = after_with("(NOT (o)-[:CONTAINS]->(:Product)) IS NULL")

    # The CASE guard survives the comparison: customer 2 is kept through order 13, which has no
    # products, while a missing optional order makes the whole comparison NULL and drops 3-6
    # from the first query (and keeps exactly them in the second).
    assert "CASE WHEN" in compared.sql
    assert ") <> FALSE" in compared.sql
    assert keys(db, compared) == [(2,)]
    assert keys(db, null) == [(3,), (4,), (5,), (6,)]


def test_an_exists_in_an_optional_where_filters_only_that_expansion(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    inside = SHOP.to_sql(
        "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
        "WHERE EXISTS { MATCH (o)-[:SHIPPED]->() } RETURN c"
    )
    after_with = SHOP.to_sql(
        "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
        "WITH c, o WHERE EXISTS { MATCH (o)-[:SHIPPED]->() } RETURN c"
    )
    predicate_after_with = SHOP.to_sql(
        "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) "
        "WITH c, o WHERE (o)-[:SHIPPED]->() RETURN c"
    )

    # Inside `OPTIONAL MATCH`, the `WHERE` filters the expansion and nothing outside reads it, so
    # every customer survives. After `WITH` the predicate decides the row: `EXISTS` is two-valued
    # and false for a missing order, while the pattern predicate is NULL — and NULL drops the row
    # too, through a different expression.
    assert keys(db, inside) == [(1,), (2,), (3,), (4,), (5,), (6,)]
    assert keys(db, after_with) == [(1,)]
    assert keys(db, predicate_after_with) == [(1,)]
    assert "CASE WHEN" not in after_with.sql
    assert "CASE WHEN" in predicate_after_with.sql
    # Two-valued `EXISTS` has to require the optional row; the guarded predicate returns NULL
    # before its body is reached, so repeating the presence test inside that body is dead.
    assert 'o1."found" IS NOT NULL' in after_with.sql
    assert 'o1."found" IS NOT NULL' not in predicate_after_with.sql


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


def test_the_spelling_the_refusal_teaches_returns_the_exact_rows(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `IS NULL` over a predicate has no answer, but the negation the hint points at does: `NOT`
    # over a pattern predicate or an `EXISTS` is true for a node with no match, never NULL.
    predicate = SHOP.to_sql("MATCH (c:Customer) WHERE NOT (c)-[:PLACED]->() RETURN c")
    subquery = SHOP.to_sql(
        "MATCH (c:Customer) WHERE NOT EXISTS { MATCH (c)-[:PLACED]->() } RETURN c"
    )

    assert keys(db, predicate) == keys(db, subquery) == [(3,), (4,), (5,), (6,)]
    assert predicate.sql == subquery.sql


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
