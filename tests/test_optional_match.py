"""Several `MATCH` clauses and `OPTIONAL MATCH` end to end, on real PostgreSQL.

Every test creates the tables, inserts rows that must *not* match (a customer with no order, a
row in the other direction of a self-edge, a row of another label), compiles through
`Schema.to_sql`, executes the emitted SQL and asserts the exact primary-key set. The tutorial's
two-clause query is pinned as a SQL snapshot, and compiling it twice must be byte-identical.
"""

from __future__ import annotations

from pathlib import Path

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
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

CUSTOMER = Node(
    "Customer",
    table="customer",
    key="id",
    properties={"name": str, "country": str, "referrer_id": int},
)
ORDER = Node(
    "Order",
    table="order",
    key="id",
    properties={"id": int, "customer_id": int, "total": int, "reference": str},
)
PRODUCT = Node("Product", table="product", key="sku", properties={"sku": str})
CANCELLED = Node("Cancelled", table="cancelled_order", key="id", properties={"customer_id": int})


def shop_edges() -> list[Edge]:
    """The shop's declared edges, fresh so every `Schema` owns its own copy."""
    return [
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
        # A self-reference: `(a)-[:REFERRED]->(r)` means r names a as its referrer.
        Edge("REFERRED", CUSTOMER, CUSTOMER, source_columns="referrer_id"),
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        ),
        Edge("CANCELLED", CUSTOMER, CANCELLED, source_columns="customer_id"),
    ]


SHOP = Schema(nodes=[CUSTOMER, ORDER, PRODUCT, CANCELLED], edges=shop_edges())


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The shop graph: customers 3 and 4 have no order, 2 is referred by 1, 4 by 2."""
    db.execute(
        "CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL, "
        "country text, referrer_id int REFERENCES customer)"
    )
    db.execute(
        'CREATE TABLE "order" (id int PRIMARY KEY, customer_id int NOT NULL '
        "REFERENCES customer, total int, reference text)"
    )
    db.execute("CREATE TABLE product (sku text PRIMARY KEY)")
    db.execute(
        'CREATE TABLE order_line (order_id int REFERENCES "order", '
        "product_sku text REFERENCES product, PRIMARY KEY (order_id, product_sku))"
    )
    db.execute(
        "CREATE TABLE cancelled_order (id int PRIMARY KEY, "
        "customer_id int NOT NULL REFERENCES customer)"
    )
    db.execute(
        "INSERT INTO customer VALUES "
        "(1, 'Ada', 'FR', NULL), (2, 'Grace', 'US', 1), (3, 'Alan', NULL, NULL), "
        "(4, 'Hopper', 'FR', 2)"
    )
    db.execute(
        'INSERT INTO "order" VALUES '
        "(10, 1, 5, 'first'), (11, 2, 7, 'second'), (12, 2, 9, 'third')"
    )
    db.execute("INSERT INTO product VALUES ('MUG'), ('BOOK')")
    db.execute("INSERT INTO order_line VALUES (10, 'MUG'), (11, 'BOOK')")
    db.execute("INSERT INTO cancelled_order VALUES (20, 1)")
    return db


def keys(shop: psycopg.Connection[tuple[object, ...]], query: SQLQuery) -> list[tuple[object, ...]]:
    """Run one compiled query and return its keys sorted, the exact set a rewrite must match."""
    return sorted(shop.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- acceptance: one optional clause


def test_a_where_inside_optional_filters_the_expansion_not_the_left_side(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    optional = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) WHERE b.total = 5 RETURN a"
    )
    matched = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WHERE b.total = 5 MATCH (b:Order) RETURN a"
    )

    # Nothing outside the group reads it, so the expansion is pruned: the group could only
    # multiply rows, never filter them, and no part of its predicate reaches the SQL or params.
    assert optional.sql == SHOP.to_sql("MATCH (a:Customer) RETURN a").sql
    assert optional.params == ()
    assert keys(shop, optional) == [(1,), (2,), (3,), (4,)]

    # Readable again, the predicate stays inside the group and only Ada's order 10 totals 5.
    assert 'AND n2."total" = %s::bigint' in matched.sql
    assert matched.params == (5,)
    assert keys(shop, matched) == [(1,)]


def test_a_later_match_filters_rows_the_optional_match_kept(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    linked = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (a)-[:PLACED]->(c:Order) RETURN a"
    )
    bare = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) MATCH (b:Order) RETURN a"
    )
    filtered = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (b:Order) WHERE b.total = 5 RETURN a"
    )

    # Customers 1 and 2 have an order; 3 and 4 do not, so the later MATCH removes them. A bare
    # `(b)` is a node pattern: it requires the optional variable to be present too.
    assert keys(shop, linked) == [(1,), (2,)]
    assert keys(shop, bare) == [(1,), (2,)]
    assert keys(shop, filtered) == [(1,)]


def test_a_mandatory_relationship_hangs_off_an_optional_variable(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (b)-[:CONTAINS]->(p:Product) RETURN a"
    )

    query = SHOP.to_sql(text)

    # The later clause makes `b` present (NULL is not a node) and checks the relationship
    # against the key the optional group exposes, instead of re-parsing or crossing scopes.
    assert 'o1."found" IS NOT NULL' in query.sql
    assert 'o1."n2:id"' in query.sql
    # Order 10 has a line, order 11 has one, order 12 has none: both customers reach a product.
    assert keys(shop, query) == [(1,), (2,)]

    # A mandatory relationship between two optional variables is anchored on its own row.
    both_optional = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(o:Order) "
        "OPTIONAL MATCH (o)-[:CONTAINS]->(p:Product) MATCH (o)-[:CONTAINS]->(p) RETURN a"
    )
    assert 'o2."n3:sku"' in both_optional.sql
    assert keys(shop, both_optional) == [(1,), (2,)]

    # An end-row edge between two optional variables is stored in a row an earlier scope already
    # read: the later clause's scope has no row of its own and checks the exposed columns.
    orphan = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:REFERRED]->(r:Customer) "
        "OPTIONAL MATCH (a)-[:REFERRED]->(r2:Customer) MATCH (r)-[:REFERRED]->(r2) RETURN a"
    )
    assert '  SELECT TRUE AS "found"\n  WHERE o2."n3:referrer_id" = o1."n2:id"\n' in orphan.sql
    assert keys(shop, orphan) == []


def test_returning_an_optional_target_is_refused_with_the_documented_error() -> None:
    text = "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) RETURN b"

    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)

    error = caught.value
    assert error.reason == "cannot return a variable an OPTIONAL MATCH may leave unbound"
    assert error.hint == (
        "a null row is not a key set; return the variable the optional side hangs off, "
        "so every returned row has its keys"
    )
    start = text.index("RETURN b") + len("RETURN ")
    assert error.span == (start, start + 1)


def test_returning_an_optional_variable_is_refused_even_when_made_present() -> None:
    # The target's own row is the outer FROM, so a variable an `OPTIONAL MATCH` introduced is
    # refused as a target even when a later mandatory `MATCH` requires it to be present.
    text = "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) MATCH (b:Order) RETURN b"

    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == "cannot return a variable an OPTIONAL MATCH may leave unbound"


def test_a_where_after_a_later_match_keeps_null_rows(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    is_null = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (a:Customer) WHERE b IS NULL RETURN a"
    )
    property_is_null = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (a:Customer) WHERE b.total IS NULL RETURN a"
    )
    compared = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (a:Customer) WHERE b.total = 5 RETURN a"
    )

    # A comparison with NULL is never true; IS NULL keeps exactly the customers with no order.
    assert keys(shop, is_null) == [(3,), (4,)]
    assert keys(shop, property_is_null) == [(3,), (4,)]
    assert keys(shop, compared) == [(1,)]


# ---------------------------------------------------------------- negative rows


def test_optional_direction_mismatch_keeps_required_rows_and_invents_none(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    forward = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:REFERRED]->(r:Customer) RETURN a"
    )
    reverse = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)<-[:REFERRED]-(r:Customer) RETURN a"
    )
    forward_matched = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:REFERRED]->(r:Customer) "
        "MATCH (r:Customer) RETURN a"
    )
    reverse_matched = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)<-[:REFERRED]-(r:Customer) "
        "MATCH (r:Customer) RETURN a"
    )

    # Optional alone keeps every customer, matched or not.
    assert keys(shop, forward) == [(1,), (2,), (3,), (4,)]
    assert keys(shop, reverse) == [(1,), (2,), (3,), (4,)]
    # 1 referred 2, 2 referred 4: each direction sees its own rows and never the other's.
    assert keys(shop, forward_matched) == [(1,), (2,)]
    assert keys(shop, reverse_matched) == [(2,), (4,)]


def test_optional_label_mismatch_keeps_required_rows_and_invents_none(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    optional = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:CANCELLED]->(c:Cancelled) RETURN a"
    )
    matched = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:CANCELLED]->(c:Cancelled) "
        "MATCH (c:Cancelled) RETURN a"
    )

    # Only customer 1 has a row under the Cancelled label; the label's rows never invent a
    # customer and their absence never drops one.
    assert keys(shop, optional) == [(1,), (2,), (3,), (4,)]
    assert keys(shop, matched) == [(1,)]

    # A node label the edge cannot reach is a schema contradiction, not a silently empty side.
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Customer) RETURN a")
    assert caught.value.reason == "relationship :PLACED does not connect :Customer and :Customer"


def test_two_occurrences_of_one_edge_in_an_optional_group_never_share_a_row(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order), "
        "(a)-[:PLACED]->(b2:Order) MATCH (b:Order) RETURN a"
    )

    query = SHOP.to_sql(text)

    # One order row may not serve both occurrences, so only a customer with two orders (Grace,
    # orders 11 and 12) keeps the group; Ada's single order leaves it unmatched.
    assert '(n2."id") <> (n3."id")' in query.sql
    assert keys(shop, query) == [(2,)]


def test_a_second_optional_group_hangs_off_the_first(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    null_first = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "OPTIONAL MATCH (b)-[:CONTAINS]->(p:Product) "
        "MATCH (a:Customer) WHERE b IS NULL RETURN a"
    )
    products = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "OPTIONAL MATCH (b)-[:CONTAINS]->(p:Product) MATCH (p:Product) RETURN a"
    )

    # When the first group is missing the second is missing too; the required customer stays.
    assert keys(shop, null_first) == [(3,), (4,)]
    # Orders 10 and 11 carry a line; order 12 has none, so only customers 1 and 2 reach a product.
    assert keys(shop, products) == [(1,), (2,)]


def test_a_dead_optional_group_never_reaches_the_plan(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    plain = SHOP.to_sql("MATCH (a:Customer) RETURN a")

    dead = SHOP.to_sql("MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) RETURN a")
    # A group only another optional group reads is dead too: neither can change the key set.
    chained = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "OPTIONAL MATCH (b)-[:CONTAINS]->(p:Product) RETURN a"
    )

    for query in (dead, chained):
        assert query.sql == plain.sql
        assert "LATERAL" not in query.sql
        assert keys(shop, query) == [(1,), (2,), (3,), (4,)]


def test_distinct_only_when_a_surviving_group_can_multiply_rows(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    pinned = SHOP.to_sql(
        "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) WHERE o.id = 12 "
        "MATCH (c) WHERE o IS NULL RETURN c"
    )
    multiplying = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) MATCH (b:Order) RETURN a"
    )

    # `o IS NULL` keeps at most the group's one null row per customer: no keys can repeat.
    assert "DISTINCT" not in pinned.sql
    assert keys(shop, pinned) == [(1,), (3,), (4,)]
    # A present optional group may match several orders for one customer.
    assert "DISTINCT" in multiplying.sql
    assert keys(shop, multiplying) == [(1,), (2,)]


def test_an_optional_relationship_is_null_exactly_when_its_group_missed(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    is_null = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[r:PLACED]->(b:Order) "
        "MATCH (a) WHERE r IS NULL RETURN a"
    )
    is_not_null = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[r:PLACED]->(b:Order) "
        "MATCH (a) WHERE r IS NOT NULL RETURN a"
    )
    both_null = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[r:PLACED]->(b:Order) "
        "MATCH (a) WHERE r IS NULL AND b IS NULL RETURN a"
    )

    # The relationship is in the same group as the order, so it is missing exactly with it:
    # customers 3 and 4 placed no order, and a relationship never outlives its own row.
    assert 'o1."found" IS NULL' in is_null.sql
    assert keys(shop, is_null) == [(3,), (4,)]
    # Grace placed orders 11 and 12, so the surviving group is not one row: keys are distinct.
    assert 'o1."found" IS NOT NULL' in is_not_null.sql
    assert "DISTINCT" in is_not_null.sql
    assert keys(shop, is_not_null) == [(1,), (2,)]
    assert keys(shop, both_null) == [(3,), (4,)]


@pytest.mark.parametrize("label", ["Order", "Customer"])
def test_a_label_predicate_on_an_optional_variable_is_null_only_when_it_missed(
    shop: psycopg.Connection[tuple[object, ...]], label: str
) -> None:
    # `b:Order` is TRUE when the optional row matched, FALSE when it matched with another label
    # (b is an Order, so `b:Customer` is false there) and NULL when it did not; `IS [NOT] NULL`
    # therefore reads the scope's presence, whichever label is named.
    is_null = SHOP.to_sql(
        f"MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        f"MATCH (a) WHERE b:{label} IS NULL RETURN a"
    )
    is_not_null = SHOP.to_sql(
        f"MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        f"MATCH (a) WHERE b:{label} IS NOT NULL RETURN a"
    )

    # It is never a constant: the group survives and its presence decides.
    assert 'o1."found" IS NULL' in is_null.sql
    assert "WHERE FALSE" not in is_null.sql
    assert keys(shop, is_null) == [(3,), (4,)]
    assert 'o1."found" IS NOT NULL' in is_not_null.sql
    assert "DISTINCT" in is_not_null.sql
    assert keys(shop, is_not_null) == [(1,), (2,)]


def test_a_mandatory_lateral_unit_cannot_duplicate_a_key(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:CANCELLED]->(x:Cancelled) "
        "MATCH (a)-[:PLACED]->(c:Order) WHERE x IS NULL RETURN a"
    )

    query = SHOP.to_sql(text)

    # The later clause is a required lateral scope: Grace's two orders make it match twice, so
    # the key set needs `DISTINCT` even though the only optional group is pinned to its null row.
    assert 'AND o1."found" IS NULL\n) AS o2 ON TRUE\nWHERE o2."found"' in query.sql
    assert "SELECT DISTINCT" in query.sql
    assert keys(shop, query) == [(2,)]


def test_two_optional_groups_cross_multiply_without_duplicating_keys(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "OPTIONAL MATCH (a)-[:PLACED]->(c:Order) MATCH (a) "
        "WHERE b.total IS NOT NULL AND c.total IS NOT NULL RETURN a"
    )

    query = SHOP.to_sql(text)

    # Two live groups cross-multiply: Grace's two orders give four rows, one distinct key.
    assert query.sql.count("LEFT JOIN LATERAL") == 2
    assert "SELECT DISTINCT" in query.sql
    assert keys(shop, query) == [(1,), (2,)]


def test_several_match_clauses_merge_into_one_pattern(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (a:Customer) MATCH (a)-[:REFERRED]->(r:Customer) RETURN a")

    assert keys(shop, query) == [(1,), (2,)]


# ---------------------------------------------------------------- scopes after an OPTIONAL MATCH

OPEN = Schema(
    nodes=[CUSTOMER, ORDER, PRODUCT, CANCELLED],
    edges=shop_edges(),
    limits=Limits(open_path_length=3),
)


@pytest.mark.parametrize(
    "text",
    [
        # A bounded typed expansion, an untyped one, and one whose lengths are two alternatives.
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (b)-[:CONTAINS*1..1]->(p:Product) RETURN a",
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (b)-[*1..1]->(p:Product) RETURN a",
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "MATCH (b)-[:CONTAINS*1..2]->(p:Product) RETURN a",
        # The path hangs off the first optional group inside a second one, made present later.
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "OPTIONAL MATCH (b)-[:CONTAINS*1..1]->(p) MATCH (p) RETURN a",
    ],
)
def test_a_variable_length_path_off_an_optional_variable_is_never_dropped(
    shop: psycopg.Connection[tuple[object, ...]], text: str
) -> None:
    query = SHOP.to_sql(text)

    # Orders 10 and 11 each carry a line, so customers 1 and 2 reach a product.
    assert keys(shop, query) == [(1,), (2,)]
    # Without any line the required path holds for nobody: it must not vanish from the SQL.
    shop.execute("DELETE FROM order_line")
    assert keys(shop, query) == []


def test_a_recursive_walk_off_an_optional_variable_is_never_dropped(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    onward = OPEN.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)<-[:REFERRED]-(b:Customer) "
        "MATCH (b)<-[:REFERRED*1..]-(c:Customer) RETURN a"
    )
    back = OPEN.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)<-[:REFERRED]-(b:Customer) "
        "MATCH (b)-[:REFERRED*1..]->(a) RETURN a"
    )

    # 1 referred 2 and 2 referred 4: only 4's referrer (2) was itself referred, by 1.
    assert "WITH RECURSIVE" in onward.sql
    assert keys(shop, onward) == [(4,)]
    # Walking from the optional referrer back to `a` is the one hop that made it the referrer.
    assert keys(shop, back) == [(2,), (4,)]


def test_a_later_match_may_link_an_optional_variable_back_to_an_earlier_one(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer)-[:PLACED]->(x:Order) OPTIONAL MATCH (x)-[:CONTAINS]->(p:Product) "
        "MATCH (x)-[:CONTAINS]->(p) RETURN a"
    )

    query = SHOP.to_sql(text)

    # The later clause is a scope of its own after both: it reads `x` and `p` through their
    # exposed keys, so no scope ever names one that comes after it.
    assert 'r2."order_id" = o1."n2:id"' in query.sql
    assert keys(shop, query) == [(1,), (2,)]


def test_the_return_target_may_be_declared_after_an_optional_match(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(o:Order) "
        "MATCH (a)-[:REFERRED]->(c:Customer) WHERE o IS NOT NULL RETURN c"
    )

    # Customers 1 and 2 placed orders; they referred 2 and 4.
    assert keys(shop, SHOP.to_sql(text)) == [(2,), (4,)]


def test_an_empty_interval_in_an_optional_match_leaves_its_null_row(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    missing = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED*2..1]->(b:Order) "
        "MATCH (a) WHERE b IS NULL RETURN a"
    )
    present = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED*2..1]->(b:Order) MATCH (b) RETURN a"
    )

    # `*2..1` matches nothing: the optional side is always its null row, never every order.
    assert keys(shop, missing) == [(1,), (2,), (3,), (4,)]
    assert keys(shop, present) == []


P = Node("P", table="p", key="id")
Q = Node("Q", table="q", key="id")
PQ = Schema(
    nodes=[P, Q],
    edges=[
        Edge("E", P, Q, source_columns="p_id", target_columns="q_id", table="e"),
        Edge("R", Q, Q, source_columns="src", target_columns="dst", table="r"),
    ],
)


def test_each_scope_reads_its_own_variable_length_trails(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute("CREATE TABLE p (id int PRIMARY KEY)")
    db.execute("CREATE TABLE q (id int PRIMARY KEY)")
    db.execute("CREATE TABLE e (p_id int, q_id int, PRIMARY KEY (p_id, q_id))")
    db.execute("CREATE TABLE r (src int, dst int, PRIMARY KEY (src, dst))")
    db.execute("INSERT INTO p VALUES (1), (2), (3)")
    db.execute("INSERT INTO q VALUES (1), (2), (3), (4)")
    # p1 and p2 reach a two-hop R chain; p3's q4 has no R edge at all.
    db.execute("INSERT INTO e VALUES (1, 1), (2, 2), (3, 4)")
    db.execute("INSERT INTO r VALUES (1, 2), (2, 3), (3, 4)")
    text = (
        "MATCH (p:P)-[:E]->(q:Q)-[:R]->(z:Q)-[:R*1..2]->(q2:Q) "
        "OPTIONAL MATCH (p)-[:E]->(q3:Q)-[:R]->(z3:Q)-[:R*1..2]->(q4:Q) MATCH (q4) RETURN p"
    )

    query = PQ.to_sql(text)

    # Each scope compares its walk with its own path's rows only.
    assert sorted(db.execute(query.sql, query.params).fetchall()) == [(1,), (2,)]


def test_two_mandatory_clauses_keep_both_of_their_expansions(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer)-[:REFERRED*1..2]->(b:Customer) "
        "MATCH (b)-[:REFERRED*1..2]->(c:Customer) RETURN a"
    )

    # 1 → 2 → 4: only Ada starts a chain whose middle refers someone else.
    assert keys(shop, SHOP.to_sql(text)) == [(1,)]


def test_relationship_uniqueness_holds_within_one_clause_only(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    two_clauses = SHOP.to_sql(
        "MATCH (a:Customer)-[:PLACED]->(b:Order) MATCH (a)-[:PLACED]->(c:Order) RETURN a"
    )
    one_clause = SHOP.to_sql(
        "MATCH (a:Customer)-[:PLACED]->(b:Order), (a)-[:PLACED]->(c:Order) RETURN a"
    )

    # A later MATCH may bind the relationship an earlier one bound: Ada's single order counts.
    assert keys(shop, two_clauses) == [(1,), (2,)]
    # Two paths of one clause may not: only Grace has two orders.
    assert keys(shop, one_clause) == [(2,)]


def test_reusing_a_relationship_variable_in_a_later_clause_is_refused() -> None:
    text = "MATCH (a:Customer)-[r:PLACED]->(b:Order) MATCH (a)-[r:PLACED]->(c:Order) RETURN a"

    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == "relationship variable r is already bound in an earlier clause"
    assert caught.value.hint == (
        "give the second occurrence a new variable — cypher2sql does not compile the equality "
        "a reused relationship variable implies"
    )
    start = text.index("[r", 30) + 1
    assert caught.value.span == (start, start + 1)


def test_reusing_a_relationship_variable_in_one_clause_names_the_clause() -> None:
    text = "MATCH (a:Customer)-[r:PLACED]->(b:Order), (a)-[r:PLACED]->(c:Order) RETURN a"

    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text)

    assert caught.value.reason == "relationship variable r is already bound in this clause"
    assert caught.value.hint == (
        "give the second occurrence a new variable — cypher2sql does not compile the equality "
        "a reused relationship variable implies"
    )


@pytest.mark.parametrize("schema", [SHOP, OPEN])
def test_a_variable_length_optional_relationship_is_null_exactly_when_its_group_missed(
    shop: psycopg.Connection[tuple[object, ...]], schema: Schema
) -> None:
    length = "*1..2" if schema is SHOP else "*1.."
    is_not_null = schema.to_sql(
        f"MATCH (a:Customer) OPTIONAL MATCH (a)-[r:REFERRED{length}]->(c:Customer) "
        "MATCH (a) WHERE r IS NOT NULL RETURN a"
    )
    is_null = schema.to_sql(
        f"MATCH (a:Customer) OPTIONAL MATCH (a)-[r:REFERRED{length}]->(c:Customer) "
        "MATCH (a) WHERE r IS NULL RETURN a"
    )

    # Ada and Grace referred someone; Alan and Hopper did not, so their paths are missing.
    assert keys(shop, is_not_null) == [(1,), (2,)]
    assert keys(shop, is_null) == [(3,), (4,)]


def test_an_optional_relationship_between_bound_variables_reads_no_row_of_its_own(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (a:Customer), (o:Order) OPTIONAL MATCH (a)-[r:PLACED]->(o) "
        "MATCH (a) WHERE r IS NOT NULL RETURN a"
    )

    query = SHOP.to_sql(text)

    # The edge lives in the order row an earlier scope read: the optional scope has no `FROM`.
    assert '  SELECT TRUE AS "found"\n  WHERE o1."n2:customer_id" = n1."id"\n' in query.sql
    assert keys(shop, query) == [(1,), (2,)]


LONG = "x" * 61
WIDE = Node("Wide", table="wide", key="id", properties={LONG: int, "c1": int})
WIDE_SCHEMA = Schema(
    nodes=[CUSTOMER, WIDE],
    edges=[Edge("OWNS", CUSTOMER, WIDE, source_columns="customer_id")],
)


def test_a_projected_name_over_the_identifier_limit_cannot_collide(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute("CREATE TABLE customer (id int PRIMARY KEY)")
    db.execute(f'CREATE TABLE wide (id int PRIMARY KEY, customer_id int, "{LONG}" int, c1 int)')
    db.execute("INSERT INTO customer VALUES (1), (2), (3)")
    # Customer 2's thing matches only the long column, 3's only `c1`.
    db.execute("INSERT INTO wide VALUES (10, 1, 1, 2), (20, 2, 1, 9), (30, 3, 9, 2)")
    text = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:OWNS]->(w:Wide) "
        f"MATCH (a) WHERE w.{LONG} = 1 AND w.c1 = 2 RETURN a"
    )

    query = WIDE_SCHEMA.to_sql(text)

    # `n2:c1` is the real column; the long one is shortened to a name no column can produce.
    assert 'AS "n2:c1"' in query.sql
    assert 'AS "n2#' in query.sql
    assert sorted(db.execute(query.sql, query.params).fetchall()) == [(1,)]


# ---------------------------------------------------------------- snapshot and adversarial


def test_the_two_clause_snapshot_is_deterministic(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = (
        "MATCH (c:Customer) OPTIONAL MATCH (c)-[:PLACED]->(o:Order) WHERE o.id = 12 "
        "MATCH (c) WHERE o IS NULL RETURN c"
    )

    first = SHOP.to_sql(text)
    second = SHOP.to_sql(text)

    assert first.sql == snapshot("tutorial_optional_not_order.sql")
    assert (first.sql, first.params) == (second.sql, second.params)
    assert first.params == (12,)
    # Order 12 belongs to Grace; Ada, Alan and Hopper did not place it and come back.
    assert keys(shop, first) == [(1,), (3,), (4,)]


def test_optional_pattern_adversarial_inputs(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "x'); DROP TABLE customer; --"
    injected = SHOP.to_sql(
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
        "WHERE b.reference = $reference MATCH (b:Order) RETURN a",
        {"reference": payload},
    )
    assert payload not in injected.sql
    assert injected.params == (payload,)
    assert 'n2."reference" COLLATE "C" = %s::text' in injected.sql
    # No order has that reference, so the required `MATCH (b)` keeps nothing.
    assert keys(shop, injected) == []
    assert shop.execute("SELECT count(*) FROM customer").fetchone() == (4,)

    with pytest.raises(CypherSemanticError):
        SHOP.to_sql("MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Xyzzy) RETURN a")

    deep = (
        "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) WHERE "
        + "NOT " * 40
        + "b.total = 5 RETURN a"
    )
    with pytest.raises(LimitExceededError):
        SHOP.to_sql(deep)

    # `max_pattern_size` is the whole query: the second optional clause pushes it over.
    tight = Schema(
        nodes=[CUSTOMER, ORDER, PRODUCT, CANCELLED],
        edges=shop_edges(),
        limits=Limits(max_pattern_size=4),
    )
    with pytest.raises(LimitExceededError) as caught:
        tight.to_sql(
            "MATCH (a:Customer) OPTIONAL MATCH (a)-[:PLACED]->(b:Order) "
            "OPTIONAL MATCH (a)-[:REFERRED]->(r:Customer) RETURN a"
        )
    assert "pattern has 7 elements; max_pattern_size is 4" in caught.value.reason
