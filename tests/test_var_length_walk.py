"""Hops past the join budget: the recursive walk, its depth counter and its trail.

An open-ended `*`/`*a..` (resolved by `Limits.open_path_length`) and a bound whose hops exceed the
join budget compile to one `WITH RECURSIVE` walk instead: the depth counter terminates on cyclic
data, and the trail array keeps a walk from reading an edge row the path already read. A walk
whose second hop cannot leave the node it arrives at is planned as its one join, never recursed
into a step that would compare the wrong key types. The graphs are real PostgreSQL tables, every
test asserts the exact primary-key set, and one walk is pinned as an SQL snapshot.
"""

from __future__ import annotations

import psycopg
import pytest

from cypher2sql import (
    Edge,
    Limits,
    Node,
    Schema,
    UnsupportedCypherError,
)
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
from tests.helpers import snapshot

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

    assert "WITH RECURSIVE" in query.sql
    assert 'n1."id" = n2."id"' in query.sql
    assert keys(chain, query) == [(1,), (2,), (3,)]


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
