"""Hops past the join budget: the recursive walk, its depth counter and its trail.

An open-ended `*`/`*a..` (resolved by `Limits.open_path_length`) and a bound whose hops exceed the
join budget compile to one `WITH RECURSIVE` walk instead: the depth counter terminates on cyclic
data, and the trail array keeps a walk from reading an edge row the path already read. A walk
whose second hop cannot leave the node it arrives at is planned as its one join, never recursed
into a step that would compare the wrong key types. The graphs are real PostgreSQL tables, every
test asserts the exact primary-key set, and one walk is pinned as an SQL snapshot.

The randomized differential lives in `tests._walk_matrix`: 220 generated schemas, row sets and
queries, compared against an independent enumeration of the same rows, plus four fixed cases where
one key travels through an edge column declared as another type. `test_var_length_walk.py`
owns the fixtures and assertions; that module only generates the cases.
"""

from __future__ import annotations

from collections.abc import Iterator, Mapping
from typing import Any, cast

import psycopg
import pytest

from cypher2sql import (
    Edge,
    Limits,
    Node,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)
from tests import ddl
from tests._shop import SHOP as SHOP_SCHEMA
from tests._shop import shop as shop
from tests._var_length import (
    CUSTOMER,
    NODE,
    ORDER,
    PRODUCT,
    RECURSIVE,
    STEP,
    TIGHT,
    WISHLIST,
    keys,
    load_composed,
)
from tests._var_length import chain as chain
from tests._walk_matrix import (
    CASES,
    COLLATION,
    HOISTED_ANCHOR,
    HOISTED_CASES,
    HOISTED_WALK,
    MIXED_CASES,
    PLAN_DDL,
    PLAN_SCHEMA,
    Case,
    apply_statements,
)
from tests.conftest import PostgresCluster, fresh_database
from tests.helpers import plan_nodes, snapshot

# ---------------------------------------------------------------- the recursive tier


def test_an_open_ended_walk_returns_the_reachable_keys(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    forwards = RECURSIVE.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b")
    backwards = RECURSIVE.to_sql("MATCH (a:Node {id: 4})<-[:NEXT*]-(b:Node) RETURN b")

    assert "WITH RECURSIVE" in forwards.sql
    # One direction only: no arrival state and no dead `NOT at_target` join disjunct.
    assert "at_target" not in forwards.sql
    assert "at_target" not in backwards.sql
    assert forwards.params == (1,)
    assert keys(chain, forwards) == [(2,), (3,), (4,)]
    assert keys(chain, backwards) == [(1,), (2,), (3,)]


def test_an_undirected_walk_keeps_the_arrival_state(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = RECURSIVE.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]-(b:Node) RETURN b")

    # Either end of a row may be the next node, so the walk must carry where it arrived.
    assert "at_target" in query.sql
    assert keys(chain, query) == [(2,), (3,), (4,)]


def test_open_path_length_truncates_silently(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The chain reaches node 4 in three hops; a configured bound of two stops the walk there
    # without an error, because a rewrite would change the answer.
    schema = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(open_path_length=2),
    )
    query = schema.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b")

    assert "depth BETWEEN 1 AND 2" in query.sql
    assert "depth < 2" in query.sql
    assert keys(chain, query) == [(2,), (3,)]


def test_a_recursive_walk_terminates_on_a_two_way_cycle(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(
        """
        CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
        INSERT INTO node VALUES (1, 2), (2, 1), (3, 3);
        """
    )
    forced = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(open_path_length=4, max_pattern_size=3),
    )
    open_ended = RECURSIVE.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b")
    exact = forced.to_sql("MATCH (a:Node {id: 1})-[:NEXT*3..3]->(b:Node) RETURN b")
    self_loop = forced.to_sql("MATCH (a:Node {id: 3})-[:NEXT*3..3]->(b:Node) RETURN b")

    # 1 -> 2 -> 1 reads two different rows; a third hop would read 1 -> 2 again.
    assert keys(db, open_ended) == [(1,), (2,)]
    assert "WITH RECURSIVE" in exact.sql
    assert keys(db, exact) == []
    # Node 3's only NEXT row points at itself: a three-hop walk would read it three times.
    assert keys(db, self_loop) == []


def test_a_recursive_walk_terminates_on_a_manager_cycle(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    employee = Node("Employee", table="employee", key="id", properties={"id": int})
    staff = Schema(
        nodes=[employee],
        edges=[Edge("MANAGES", employee, employee, source_columns="manager_id")],
        limits=Limits(open_path_length=4),
    )
    db.execute(
        """
        CREATE TABLE employee (id int PRIMARY KEY, manager_id int REFERENCES employee);
        INSERT INTO employee VALUES (1, 3), (2, 1), (3, 2), (4, NULL), (5, 4);
        """
    )
    query = staff.to_sql("MATCH (a:Employee {id: 1})-[:MANAGES*]->(b:Employee) RETURN b")
    exact = staff.to_sql("MATCH (a:Employee {id: 1})-[:MANAGES*2..2]->(b:Employee) RETURN b")

    # 1 manages 2 manages 3 manages 1: the cycle closes after three different rows.
    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [(1,), (2,), (3,)]
    assert keys(db, exact) == [(3,)]


def test_a_recursive_walk_never_reads_a_row_the_path_already_read(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Node 7's only NEXT row is 7 -> 7; the declared hop reads it, so the walk may not.
    query = RECURSIVE.to_sql("MATCH (a:Node {id: 7})-[:NEXT]->(b:Node)-[:NEXT*]-(c:Node) RETURN c")

    assert "ARRAY[ROW(e1." in query.sql
    assert keys(chain, query) == []


def test_a_recursive_walk_alternates_across_two_labels(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    left = Node("A", table="a", key="id", properties={"id": int})
    right = Node("B", table="b", key="id", properties={"id": int})
    schema = Schema(
        nodes=[left, right],
        edges=[Edge("GO", left, right, source_columns="a_id")],
        limits=Limits(open_path_length=4, max_pattern_size=3),
    )
    db.execute(
        """
        CREATE TABLE a (id int PRIMARY KEY);
        CREATE TABLE b (id int PRIMARY KEY, a_id int REFERENCES a);
        INSERT INTO a VALUES (1), (2);
        INSERT INTO b VALUES (10, 1), (11, 2);
        """
    )
    query = schema.to_sql("MATCH (a:A)-[:GO*]-(b:B) RETURN b")

    # The only edge joins :A to :B, so a second hop lands back on :A: one hop reaches each :B.
    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [(10,), (11,)]


def test_zero_hops_composes_with_a_recursive_walk(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    tight = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=3),
    )
    query = tight.to_sql("MATCH (a:Node {id: 1})-[:NEXT*0..2]->(b:Node) RETURN b")

    # `*0..2` allows the zero-hop alternative, and the walk keeps it as a depth-0 state row, so
    # one endpoint set holds both "the start itself" and its hops and the answer is the chain.
    assert "WITH RECURSIVE" in query.sql
    assert "depth BETWEEN 0 AND 2" in query.sql
    assert keys(chain, query) == [(1,), (2,), (3,)]


#: A text key the schema never declares as a property, reached through an edge column it does
#: declare as text: only the edge side would pin, so the zero-hop row must take its pins from
#: the same flags the base branch does.
ZERO_HOP_DOC = Node("Doc", table="doc", key="slug", properties={"kind": str})
ZERO_HOP_SCHEMA = Schema(
    nodes=[ZERO_HOP_DOC],
    edges=[
        Edge(
            "LINK",
            ZERO_HOP_DOC,
            ZERO_HOP_DOC,
            source_columns="parent",
            properties={"parent": str},
        )
    ],
    limits=Limits(open_path_length=2),
)


def test_a_hoisted_zero_hop_row_pins_its_text_key(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The depth-0 row pins the same end the base branch pins, not just declared text keys.

    `slug` is a text key the schema never declares as a property, while the edge's `parent`
    column is declared `str`: the base branch pins its source end. The depth-0 row must take that
    flag from the base branch's own source, or it unions an unpinned anchor column against
    `(e1."parent" COLLATE "C")` and only PostgreSQL's collation resolution keeps them comparable.
    The rows have no keys that differ only by case, so the answer is the same either way.
    """
    ddl.create_case_insensitive_collation(db, "zero_ci")
    db.execute(
        """
        CREATE TABLE doc (slug text COLLATE zero_ci, kind text, parent text);
        INSERT INTO doc VALUES ('a', 'root', NULL), ('b', 'other', 'a'), ('c', 'other', 'b');
        """
    )
    query = ZERO_HOP_SCHEMA.to_sql("MATCH (a:Doc {kind: 'root'})-[:LINK*0..]->(b:Doc) RETURN b")

    assert HOISTED_ANCHOR in query.sql, "the zero-hop walk is hoisted"
    zero = [line for line in query.sql.splitlines() if line.lstrip().startswith("SELECT 0,")]
    assert len(zero) == 1, "one depth-0 state row"
    assert zero[0].lstrip().startswith('SELECT 0, (a1."k1" COLLATE "C"),'), (
        "the depth-0 source end is pinned exactly as the base branch's is"
    )
    assert keys(db, query) == [("a",), ("b",), ("c",)]


def test_an_inferred_path_and_a_recursive_walk_compose(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    load_composed(db)
    schema = Schema(
        nodes=[CUSTOMER, PRODUCT, ORDER, WISHLIST],
        edges=[
            Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
            Edge(
                "CONTAINS",
                ORDER,
                PRODUCT,
                source_columns="order_id",
                target_columns="product_sku",
                table="order_line",
            ),
            Edge("COVETS", CUSTOMER, WISHLIST, source_columns="customer_id"),
            Edge(
                "OFFERS",
                WISHLIST,
                PRODUCT,
                source_columns="wishlist_id",
                target_columns="product_sku",
                table="wishlist_line",
            ),
            Edge(
                "LINK",
                PRODUCT,
                PRODUCT,
                source_columns="from_sku",
                target_columns="to_sku",
                table="product_link",
            ),
        ],
        limits=Limits(open_path_length=3),
    )
    query = schema.to_sql("MATCH (c:Customer)--(p:Product)-[:LINK*]->(q:Product) RETURN c")

    # Customer--Product still has two shortest paths (orders, wishlists), ORed as EXISTS; the
    # LINK walk is one `WITH RECURSIVE` in the same group. Customer 3 reaches only ERASER.
    assert query.sql.count("EXISTS (") >= 3
    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [(1,), (2,)]


def test_a_join_tier_walk_and_a_recursive_walk_compose(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = TIGHT.to_sql(
        "MATCH (a:Node {id: 1})-[:LINK*1..1]->(b:Node)-[:NEXT*1..4]-(c:Node) RETURN c"
    )

    # `*1..1` is one join; `*1..4` is 16 joins, past the budget, so it is recursive.
    assert "WITH RECURSIVE" in query.sql
    assert keys(chain, query) == [(1,), (3,), (4,)]


@pytest.mark.parametrize(
    "text",
    [
        "MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node) RETURN b",
        "MATCH (a:Node {id: 1})-[:NEXT*1..2]-(b:Node) RETURN b",
        "MATCH (a:Node {id: 4})<-[:NEXT*1..2]-(b:Node) RETURN b",
    ],
)
def test_a_recursive_walk_matches_the_join_tier(
    chain: psycopg.Connection[tuple[object, ...]], text: str
) -> None:
    join = STEP.to_sql(text)
    tight = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=3),
    ).to_sql(text)

    assert "WITH RECURSIVE" not in join.sql
    assert "WITH RECURSIVE" in tight.sql
    assert keys(chain, join) == keys(chain, tight)


def test_two_recursive_walks_of_one_edge_are_refused() -> None:
    text = "MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node)-[:NEXT*]->(c:Node) RETURN c"

    with pytest.raises(UnsupportedCypherError, match="a path with two variable-length") as caught:
        RECURSIVE.to_sql(text)

    assert "[:NEXT]" in caught.value.reason
    assert caught.value.hint == (
        "use one variable-length relationship per path; the two walks cannot share one "
        "uniqueness check"
    )
    # The second walk creates the conflict, so the caret names it.
    second = text.index("*", text.index("*") + 1)
    assert caught.value.span == (second, second + 1)


def test_a_recursive_walk_is_a_stable_snapshot(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = RECURSIVE.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b")

    assert query.sql == snapshot("var_length_recursive.sql")
    assert query.params == (1,)
    assert query.columns == ("id",)
    assert keys(chain, query) == [(2,), (3,), (4,)]


def test_the_same_recursive_query_compiles_byte_identically() -> None:
    text = "MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b"
    first = RECURSIVE.to_sql(text)
    second = RECURSIVE.to_sql(text)

    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )


def test_a_recursive_depth_never_reaches_the_sql_text(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = RECURSIVE.to_sql("MATCH (a:Node {id: $id})-[:NEXT*]->(b:Node) RETURN b", {"id": 1})

    assert "WITH RECURSIVE" in query.sql
    assert "*" not in query.sql
    assert "depth BETWEEN 1 AND 3" in query.sql
    assert query.params == (1,)
    assert keys(chain, query) == [(2,), (3,), (4,)]


# ---------------------------------------------------------------- a walk with no step to make


# The join table's two ends have different primary-key types (`int` and `text`), so a recursive
# step that joined the wrong end of the row would be an SQL type error, not a wrong answer.
LINE_ORDER = Node("Order", table="orders", key="id", properties={"id": int})
LINE_PRODUCT = Node("Product", table="products", key="sku", properties={"sku": str})
LINES_SCHEMA = Schema(
    nodes=[LINE_ORDER, LINE_PRODUCT],
    edges=[
        Edge(
            "CONTAINS",
            LINE_ORDER,
            LINE_PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
            key=("order_id", "product_sku"),
        )
    ],
    limits=Limits(open_path_length=4),
)


@pytest.fixture
def lines(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Orders 1-3 have lines and order 4 has none; `mug` is the only product on two orders."""
    db.execute(
        """
        CREATE TABLE orders (id int PRIMARY KEY);
        CREATE TABLE products (sku text PRIMARY KEY);
        CREATE TABLE order_line (
            order_id int REFERENCES orders,
            product_sku text REFERENCES products,
            PRIMARY KEY (order_id, product_sku)
        );
        INSERT INTO orders VALUES (1), (2), (3), (4);
        INSERT INTO products VALUES ('lamp'), ('mug'), ('book');
        INSERT INTO order_line VALUES (1, 'lamp'), (1, 'mug'), (2, 'mug'), (3, 'book');
        """
    )
    return db


def test_a_walk_with_no_second_hop_reads_one_join(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = LINES_SCHEMA.to_sql("MATCH (o:Order)-[:CONTAINS*]->(p:Product) RETURN o")

    # `:CONTAINS` leaves `:Order` for `:Product`, and nothing leaves `:Product`, so one hop is
    # the only walkable depth: the walk is its base join, never a recursive term with a step that
    # would compare an order id with a product sku.
    assert "WITH RECURSIVE" not in query.sql
    assert "depth BETWEEN" not in query.sql
    assert "reach1" not in query.sql
    assert keys(lines, query) == [(1,), (2,), (3,)]


def test_the_single_hop_walk_matches_its_join_tier_twin(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    walk = LINES_SCHEMA.to_sql("MATCH (o:Order)-[:CONTAINS*]->(p:Product) RETURN o")
    join = LINES_SCHEMA.to_sql("MATCH (o:Order)-[:CONTAINS*1..2]->(p:Product) RETURN o")

    # `*1..2` fits the join budget, and that tier already drops a length that cannot connect.
    assert "WITH RECURSIVE" not in join.sql
    assert keys(lines, join) == [(1,), (2,), (3,)]
    assert keys(lines, walk) == keys(lines, join)


def test_the_single_hop_walk_holds_outside_and_inside_a_nested_exists(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    predicate = LINES_SCHEMA.to_sql("MATCH (o:Order) WHERE (o)-[:CONTAINS*]->(:Product) RETURN o")
    outside = LINES_SCHEMA.to_sql(
        "MATCH (o:Order) WHERE EXISTS { MATCH (o)-[:CONTAINS*]->(p:Product) } RETURN o"
    )
    inside = LINES_SCHEMA.to_sql(
        "MATCH (o:Order) WHERE EXISTS { MATCH (p:Product) "
        "WHERE EXISTS { MATCH (o)-[:CONTAINS*]->(p) } } RETURN o"
    )

    assert all("WITH RECURSIVE" not in query.sql for query in (predicate, outside, inside))
    assert predicate.sql.count("EXISTS (") == 2
    assert inside.sql.count("EXISTS (") == 3
    assert keys(lines, predicate) == [(1,), (2,), (3,)]
    assert keys(lines, outside) == [(1,), (2,), (3,)]
    assert keys(lines, inside) == [(1,), (2,), (3,)]


def test_zero_hops_are_never_offered_across_two_node_types(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = LINES_SCHEMA.to_sql("MATCH (o:Order)-[:CONTAINS*0..]->(p:Product) RETURN o")

    # An order and a product are never one row, so `*0..` adds no identity alternative: the
    # query is the one-hop walk, and order 4 (no lines) is still excluded.
    assert 'n1."id" = n2."id"' not in query.sql
    assert "WITH RECURSIVE" not in query.sql
    assert keys(lines, query) == [(1,), (2,), (3,)]


def test_a_walk_with_a_second_hop_still_recurses(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = LINES_SCHEMA.to_sql("MATCH (o:Order {id: 1})-[:CONTAINS*]-(p:Product) RETURN p")

    # Undirected, a second hop leaves the product again, so the recursive term stays; each step
    # joins the row end it arrived at, so both comparisons keep their own key type: the integer
    # side bare, the text side pinned to code points.
    assert "WITH RECURSIVE" in query.sql
    assert 'e1."order_id" = reach1.src1' in query.sql
    assert '(e1."product_sku" COLLATE "C") = (reach1.dst1 COLLATE "C")' in query.sql
    assert keys(lines, query) == [("lamp",), ("mug",)]


def test_a_single_hop_walk_is_a_stable_snapshot(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = LINES_SCHEMA.to_sql("MATCH (o:Order)-[:CONTAINS*]->(p:Product) RETURN o")

    assert query.sql == snapshot("var_length_single_hop.sql")
    assert query.params == ()
    assert keys(lines, query) == [(1,), (2,), (3,)]


# ---------------------------------------------------------------- one walk per query


def test_a_depth_three_walk_is_one_materialized_cte_semi_joined_once(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The statement computes the walk once and matches the target against that one set.

    The hoisted shape is `WITH RECURSIVE`, one non-recursive `AS NOT MATERIALIZED` anchor entry,
    one recursive `AS MATERIALIZED` walk, then the outer `SELECT` with a single `WHERE EXISTS`
    over the walk's endpoint set. A per-candidate re-run — the defect this fixes — would have the
    recursive CTE read the target's alias, so it could only be evaluated inside a subquery per
    row; `Actual Loops` proves PostgreSQL runs it exactly once over 600 candidate rows.
    """
    apply_statements(db, PLAN_DDL)
    # `open_path_length` is 3 here, so `*` is a depth-1..3 walk rather than nine joins.
    query = PLAN_SCHEMA.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b")
    assert query.sql.count("WITH RECURSIVE") == 1
    assert query.sql.count(HOISTED_WALK) == 1, "one recursive CTE body, materialized"
    assert query.sql.count(HOISTED_ANCHOR) == 1, "one anchor entry"
    head, _, tail = query.sql.partition('SELECT n2."id"')
    assert head
    assert "n2." not in head, "the walk must not read the target it is matched against"
    assert tail.count("n2.") == 1, "the target is compared with the endpoint set exactly once"

    row = db.execute(
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + query.sql, query.params
    ).fetchone()
    assert row is not None
    document = cast(list[Mapping[str, Any]], row[0])[0]
    unions = [
        node for node in plan_nodes(document["Plan"]) if node["Node Type"] == "Recursive Union"
    ]
    assert len(unions) == 1, "one walk, one recursive union"
    assert unions[0]["Actual Loops"] == 1, "the walk is evaluated once, not once per candidate"

    assert keys(db, query) == [(2,), (3,), (4,)]


def _recursive_unions(
    db: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[Mapping[str, Any], bool]]:
    """Each `Recursive Union` in the query's plan, and whether a subplan encloses it.

    `EXPLAIN` marks the node that opens an `EXISTS` body with a `SubPlan` parent relationship, so an
    enclosed union is the correlated shape PostgreSQL runs once per candidate row; a statement-level
    hoisted walk has no such ancestor and reports one loop.
    """
    row = db.execute(
        "EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) " + query.sql, query.params
    ).fetchone()
    assert row is not None
    document = cast(list[Mapping[str, Any]], row[0])[0]
    found: list[tuple[Mapping[str, Any], bool]] = []

    def walk(node: Mapping[str, Any], enclosed: bool) -> None:
        if node["Node Type"] == "Recursive Union":
            found.append((node, enclosed))
        # A CTE of its own is a `InitPlan`/`CTE …` entry; an `EXISTS` body is a `SubPlan`.
        inside = enclosed or node.get("Parent Relationship") == "SubPlan"
        for child in node.get("Plans", ()):
            walk(child, inside)

    walk(document["Plan"], False)
    return found


def test_a_hoisted_walk_runs_once_and_an_inline_one_per_candidate(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The two fixed shapes behind the plan-IR `WalkSource`/`WalkIn` split.

    A walk whose right end is the returned node hoists to the statement's `WITH RECURSIVE`: its
    anchor is a `AS NOT MATERIALIZED` entry, and the recursive union runs once (`Actual Loops` =
    1) with no enclosing `EXISTS`. Returning the walk's own left end leaves it inline instead: no
    anchor entry, and the union sits under a subplan and runs once per candidate row. The anchor
    is the one SQL-text marker; the shape is the server's plan, never a re-derivation of our SQL.
    """
    apply_statements(db, PLAN_DDL)
    hoisted = PLAN_SCHEMA.to_sql("MATCH (a:Node {id: 1})-[:NEXT*]->(b:Node) RETURN b")
    inline = PLAN_SCHEMA.to_sql("MATCH (p:Node)-[:NEXT*]->(q:Node) RETURN p")
    assert HOISTED_ANCHOR in hoisted.sql
    assert HOISTED_ANCHOR not in inline.sql
    assert keys(db, hoisted) == [(2,), (3,), (4,)]

    hoisted_unions = _recursive_unions(db, hoisted)
    assert len(hoisted_unions) == 1, "one walk, one recursive union"
    assert hoisted_unions[0][0]["Actual Loops"] == 1, "a hoisted walk runs once"
    assert not hoisted_unions[0][1], "a hoisted walk has no enclosing EXISTS"

    inline_unions = _recursive_unions(db, inline)
    assert len(inline_unions) == 1, "one walk, one recursive union"
    assert inline_unions[0][0]["Actual Loops"] > 1, "an inline walk runs once per candidate row"
    assert inline_unions[0][1], "an inline walk sits inside the EXISTS testing each candidate"


def test_a_walk_whose_start_is_bound_by_another_path_is_not_hoisted(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The DX counterexample: a separately bound start and the walk asked in a `WHERE`.

    A pattern predicate's body is planned where the predicate is written, inside the `EXISTS`
    that tests each candidate `Product`, so there is no statement-level row scope to hoist the
    walk to and it stays correlated. The point is that the rows are right either way: only the
    products a French customer reaches in one to three declared edges come back.
    """
    query = SHOP_SCHEMA.to_sql(
        "MATCH (c:Customer {country: 'FR'}), (p:Product) WHERE (c)-[*1..3]->(p) RETURN p"
    )

    assert "WITH RECURSIVE" in query.sql
    assert HOISTED_ANCHOR not in query.sql, "a predicate's walk has no anchor entry to read"
    unions = _recursive_unions(shop, query)
    assert len(unions) == 1, "one walk, one recursive union"
    assert unions[0][0]["Actual Loops"] > 1, "a predicate's walk runs per candidate row"
    assert unions[0][1], "a predicate's walk sits inside the EXISTS testing each candidate"
    assert keys(shop, query) == [("LAMP",), ("MUG",)]


# ---------------------------------------------------------------- randomized differential


def test_the_differential_covers_every_documented_hazard() -> None:
    """The matrix is only a proof if it actually contains each hazard #50 names."""
    assert len(CASES) >= 200
    traits = [trait for case in CASES for trait in case.traits]
    for trait, least in (
        ("typed", 40),
        ("untyped", 90),
        ("both", 40),
        ("backward", 40),
        ("zero", 15),
        # Every case builds the cycle edge and its self-loop, so neither can be a sample.
        ("cycle", len(CASES)),
        ("self-loop", len(CASES)),
        ("join", 60),
        ("foreign-key", 60),
        ("collation", 70),
        ("text-key", 12),
        ("target-first", 70),
        ("answered", 60),
        ("hoisted", HOISTED_CASES),
    ):
        assert traits.count(trait) >= least, f"too few {trait!r} cases"


def test_the_matrix_reaches_a_typed_walk_in_both_tiers() -> None:
    """A typed bound is a recursive CTE when it must be and a join chain when it need not be."""
    typed = [case for case in CASES if "typed" in case.traits]
    recursive = [case for case in typed if "recursive" in case.traits]
    joins = [case for case in typed if "recursive" not in case.traits]

    assert len(recursive) >= 25, "no randomized typed walk reaches the recursive CTE tier"
    assert len(joins) >= 50, "no randomized typed walk is planned as joins"
    # The same three-hop bound is compiled both ways: the tier follows the label walk, not the
    # text of the bound.
    three_hop = [case for case in typed if ":1..3:" in case.note]
    assert any("recursive" in case.traits for case in three_hop)
    assert any("recursive" not in case.traits for case in three_hop)
    # Both caps are drawn, so a bound above 2 is only ever compiled where it is allowed.
    assert {trait for case in CASES for trait in case.traits if trait.startswith("path-")} == {
        "path-2",
        "path-4",
    }


@pytest.fixture(scope="module")
def differential(
    pg_cluster: PostgresCluster,
) -> Iterator[psycopg.Connection[tuple[object, ...]]]:
    """One database for the whole matrix; every case drops and recreates its own tables."""
    with fresh_database(pg_cluster, prefix="diff_") as conn:
        ddl.create_case_insensitive_collation(conn, COLLATION)
        yield conn


@pytest.mark.parametrize("case", CASES, ids=[case.note for case in CASES])
def test_a_randomized_walk_matches_its_trail_enumeration(
    differential: psycopg.Connection[tuple[object, ...]], case: Case
) -> None:
    """The emitted query's exact key set equals the brute-force enumeration of the same rows."""
    apply_statements(differential, case.statements)
    query = case.schema.to_sql(case.cypher, case.params)
    rows = differential.execute(query.sql, query.params).fetchall()
    assert sorted(rows) == list(case.expected), f"{case.note}: {case.cypher}"


# ---------------------------------------------------------------- mixed declarations


def test_the_mixed_cases_cover_both_directions_and_both_declarations() -> None:
    """Every mixed declaration is walked both ways, and none of them casts the frontier back.

    The two declarations are the two ways a column can disagree with the key it carries, and each
    is walked in both directions so no orientation can keep the cast the other loses. Disabling
    every cast would make this test green and every exactly-typed walk slower than the chain's, so
    `test_an_exactly_typed_walk_still_casts_its_frontier_component` pins the other side.
    """
    notes = {case.note for case in MIXED_CASES}
    assert notes == {
        "mixed:forward:text-producer",
        "mixed:backward:text-producer",
        "mixed:forward:int-producer",
        "mixed:backward:int-producer",
    }
    assert all(case.traits & {"forward", "backward"} for case in MIXED_CASES)
    for case in MIXED_CASES:
        sql = case.schema.to_sql(case.cypher, case.params).sql
        assert '((reach1.current::text[])[1] COLLATE "C")' in sql, case.note
        assert '((reach1.current::text[])[2] COLLATE "C")' in sql, case.note
        assert "(reach1.current::text[])[2]::" not in sql, case.note


@pytest.mark.parametrize("case", MIXED_CASES, ids=[case.note for case in MIXED_CASES])
def test_a_mixed_declaration_walk_matches_its_code_point_enumeration(
    differential: psycopg.Connection[tuple[object, ...]], case: Case
) -> None:
    """A key carried through a column of another type stays the text that column rendered.

    The reference enumerates the same rows by code point, so a frontier component `'01'` a `text`
    column produced is not the node an integer column renders as `'1'`: the step out of the
    intermediate label returns only the keys that enumeration reaches.
    """
    apply_statements(differential, case.statements)
    query = case.schema.to_sql(case.cypher, case.params)
    rows = differential.execute(query.sql, query.params).fetchall()
    assert sorted(rows) == list(case.expected), f"{case.note}: {case.cypher}"
