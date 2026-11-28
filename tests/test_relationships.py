"""Relationship patterns end to end: directions, inferred paths, uniqueness and limits.

Every test creates real tables, inserts rows that must *not* match, compiles through
`Schema.to_sql` and executes the emitted SQL, asserting the exact set of primary keys. The three
tutorial queries are pinned as SQL snapshots so readability and determinism stay visible.
"""

from __future__ import annotations

import sys
import time
from pathlib import Path

import psycopg
import pytest

from cypher2sql import (
    Column,
    CypherSemanticError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)
from cypher2sql._infer import _count_text, _path_limit_hint

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
PRODUCT = Node(
    "Product",
    table="product",
    key="sku",
    properties={"sku": str, "price": Column("price_cents", int)},
)
ORDER = Node("Order", table="order", key="id")
REVIEW = Node(
    "Review",
    table="review",
    key=("customer_id", "product_sku"),
    properties={"stars": int, "note": str},
)
GHOST = Node("Ghost", table="ghost", key="id")
EMPLOYEE = Node("Employee", table="employee", key="id")
WISHLIST = Node("Wishlist", table="wishlist", key="id")


def shop_edges() -> list[Edge]:
    """The tutorial's declared edges, fresh so each schema can own them."""
    return [
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
            properties={"quantity": int},
        ),
        Edge("WROTE", CUSTOMER, REVIEW, source_columns="customer_id"),
    ]


SHOP = Schema(
    nodes=[CUSTOMER, PRODUCT, ORDER, REVIEW, GHOST],
    edges=shop_edges(),
)

STAFF = Schema(
    nodes=[EMPLOYEE],
    edges=[
        Edge("MANAGES", EMPLOYEE, EMPLOYEE, source_columns="manager_id"),
        Edge("MENTORS", EMPLOYEE, EMPLOYEE, source_columns="mentor_id"),
    ],
)


# Two shortest paths of length two relate Customer and Product: through order_line and through
# wishlist_line. The first path is declared first, so it is the first OR branch.
def catalogue_edges() -> list[Edge]:
    """The two equal-length paths from Customer to Product, in declaration order."""
    return [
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
    ]


CATALOGUE = Schema(
    nodes=[CUSTOMER, PRODUCT, ORDER, WISHLIST],
    edges=catalogue_edges(),
)

# A self-type join table (both orientations possible) and a self-type foreign key (carrier is the
# target's own row): the two shapes that need an undirected OR and a correlated alias.
PERSON = Node("Person", table="person", key="id")
FRIENDSHIP = Schema(
    nodes=[PERSON],
    edges=[
        Edge(
            "FRIEND",
            PERSON,
            PERSON,
            source_columns="a_id",
            target_columns="b_id",
            table="friendship",
            properties={"since": int},
        ),
        Edge("KNOWS", PERSON, PERSON, source_columns="knows_id"),
    ],
)

# A join table with its own key can hold two rows for the same endpoint pair, so a relationship
# property must be read from the matching row, never from either node's table.
ADDED = Edge(
    "ADDED",
    ORDER,
    PRODUCT,
    source_columns="order_id",
    target_columns="product_sku",
    table="basket_line",
    properties={"quantity": int},
    key="line_id",
)
BASKET = Schema(nodes=[ORDER, PRODUCT], edges=[ADDED])

# A foreign key lives in one end's row; the no-edge hint must name that FK column, never the key
# it points at, whether the FK is declared on the source side or the target side.
A_NODE = Node("A", table="a", key="id")
B_NODE = Node("B", table="b", key="id", properties={"a_id": int, "owner_id": int})
C_NODE = Node("C", table="c", key="id")
TARGET_FK = Schema(
    nodes=[A_NODE, B_NODE, C_NODE],
    edges=[Edge("AB", A_NODE, B_NODE, source_columns="a_id")],
)
SOURCE_FK = Schema(
    nodes=[A_NODE, B_NODE, C_NODE],
    edges=[Edge("OWNS", B_NODE, A_NODE, target_columns="owner_id")],
)

PERSON_DDL = """
CREATE TABLE person (id int PRIMARY KEY, knows_id int REFERENCES person);
CREATE TABLE friendship (
    a_id int REFERENCES person,
    b_id int REFERENCES person,
    since int NOT NULL,
    PRIMARY KEY (a_id, b_id)
);
INSERT INTO person VALUES (1, NULL), (2, 1), (3, 2), (4, NULL);
INSERT INTO friendship VALUES (1, 2, 2000), (2, 3, 2001), (1, 3, 2002);
"""

BASKET_DDL = """
CREATE TABLE product (sku text PRIMARY KEY, price_cents int NOT NULL);
CREATE TABLE "order" (id int PRIMARY KEY);
CREATE TABLE basket_line (
    line_id int PRIMARY KEY,
    order_id int REFERENCES "order",
    product_sku text REFERENCES product,
    quantity int NOT NULL
);
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500);
INSERT INTO "order" VALUES (10), (11);
INSERT INTO basket_line VALUES (1, 10, 'MUG', 2), (2, 10, 'MUG', 5), (3, 11, 'LAMP', 4);
"""

DDL = """
CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL, country text);
CREATE TABLE product (sku text PRIMARY KEY, price_cents int NOT NULL);
CREATE TABLE "order" (id int PRIMARY KEY, customer_id int REFERENCES customer);
CREATE TABLE order_line (
    order_id int REFERENCES "order",
    product_sku text REFERENCES product,
    quantity int NOT NULL,
    PRIMARY KEY (order_id, product_sku)
);
CREATE TABLE review (
    customer_id int REFERENCES customer,
    product_sku text REFERENCES product,
    stars int NOT NULL,
    note text,
    PRIMARY KEY (customer_id, product_sku)
);
CREATE TABLE employee (id int PRIMARY KEY, manager_id int REFERENCES employee,
                       mentor_id int REFERENCES employee);
CREATE TABLE ghost (id int PRIMARY KEY);
INSERT INTO customer VALUES (1, 'Ada', 'FR'), (2, 'Grace', 'US'), (3, 'Alan', NULL),
                            (4, 'Zoe', 'FR');
INSERT INTO product VALUES ('MUG', 900), ('LAMP', 4500), ('BOOK', 1500);
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, NULL);
INSERT INTO order_line VALUES (10, 'MUG', 2), (10, 'LAMP', 1), (11, 'MUG', 1), (12, 'BOOK', 3);
INSERT INTO review VALUES (1, 'LAMP', 5, 'gift'), (2, 'MUG', 2, 'plain'), (3, 'BOOK', 4, 'gift');
INSERT INTO employee VALUES (1, NULL, NULL), (2, 1, 1), (3, NULL, NULL), (4, 3, NULL),
                            (5, NULL, NULL);
INSERT INTO ghost VALUES (1);
"""


@pytest.fixture
def shop(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """The tutorial's shop database plus the edge-case rows, loaded once per test."""
    db.execute(DDL)
    return db


CATALOGUE_DDL = """
CREATE TABLE customer (id int PRIMARY KEY, name text NOT NULL);
CREATE TABLE product (sku text PRIMARY KEY);
CREATE TABLE "order" (id int PRIMARY KEY, customer_id int REFERENCES customer);
CREATE TABLE order_line (
    order_id int REFERENCES "order",
    product_sku text REFERENCES product,
    PRIMARY KEY (order_id, product_sku)
);
CREATE TABLE wishlist (id int PRIMARY KEY, customer_id int REFERENCES customer);
CREATE TABLE wishlist_line (
    wishlist_id int REFERENCES wishlist,
    product_sku text REFERENCES product,
    PRIMARY KEY (wishlist_id, product_sku)
);
INSERT INTO customer VALUES (1, 'Ada'), (2, 'Grace'), (3, 'Zoe');
INSERT INTO product VALUES ('MUG'), ('BOOK'), ('LAMP'), ('PEN'), ('ERASER');
INSERT INTO "order" VALUES (10, 1), (11, NULL);
INSERT INTO order_line VALUES (10, 'MUG'), (11, 'PEN');
INSERT INTO wishlist VALUES (20, 2), (21, 3), (22, NULL);
INSERT INTO wishlist_line VALUES (20, 'BOOK'), (21, 'LAMP'), (22, 'ERASER');
"""


@pytest.fixture
def catalogue(
    db: psycopg.Connection[tuple[object, ...]],
) -> psycopg.Connection[tuple[object, ...]]:
    """Two equal-length paths between Customer and Product, with rows only one path reaches."""
    db.execute(CATALOGUE_DDL)
    return db


@pytest.fixture
def people(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """Self-type edges: a friendship join table and a knowing foreign key."""
    db.execute(PERSON_DDL)
    return db


@pytest.fixture
def basket(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """A keyed join table with two rows for one pair and one row for another."""
    db.execute(BASKET_DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- the documented queries


def test_the_schema_finds_the_two_hop_path(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (c:Customer {country: 'FR'})--(p:Product {sku: 'MUG'}) RETURN p")

    assert query.sql == snapshot("tutorial_schema_path.sql")
    # Target predicates are written first, so 'MUG' is the first parameter even though 'FR' is
    # the first literal in the query.
    assert query.params == ("MUG", "FR")
    assert query.columns == ("sku",)
    assert keys(shop, query) == [("MUG",)]


def test_follow_foreign_keys(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(:Order)-[:CONTAINS]->(:Product {sku: $sku}) RETURN c",
        {"sku": "MUG"},
    )

    assert query.sql == snapshot("tutorial_buyers.sql")
    assert query.params == ("MUG",)
    assert keys(shop, query) == [(1,), (2,)]


def test_the_keys_splice_into_a_cte(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    buyers = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(:Order)-[:CONTAINS]->(:Product {sku: $sku}) RETURN c",
        {"sku": "MUG"},
    )
    # The tutorial's portable splice, built by concatenation so the only string ever
    # interpolated is q.sql (never a value).
    sql = (
        "WITH b AS ("  # noqa: S608 - only q.sql is spliced; every value stays a parameter
        + buyers.sql
        + ") SELECT name FROM customer JOIN b USING (id) WHERE name <> %s"
    )

    assert sql == snapshot("tutorial_buyers_cte.sql")
    assert shop.execute(sql, (*buyers.params, "Grace")).fetchall() == [("Ada",)]


# ---------------------------------------------------------------- inferred paths


def test_an_inferred_path_excludes_rows_without_the_bridge(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Grace bought a mug only: her order contains no LAMP, so she must not come back.
    grace = SHOP.to_sql("MATCH (c:Customer {name: 'Grace'})--(p:Product {sku: 'LAMP'}) RETURN c")
    assert keys(shop, grace) == []

    # Ada did buy a LAMP.
    ada = SHOP.to_sql("MATCH (c:Customer {name: 'Ada'})--(p:Product {sku: 'LAMP'}) RETURN c")
    assert keys(shop, ada) == [(1,)]

    # BOOK is only in order 12, which names no customer; Zoe has no orders at all.
    orphan = SHOP.to_sql("MATCH (c:Customer)--(p:Product {sku: 'BOOK'}) RETURN c")
    assert keys(shop, orphan) == []
    zoe = SHOP.to_sql("MATCH (c:Customer {name: 'Zoe'})--(p:Product) RETURN p")
    assert keys(shop, zoe) == []


def test_a_direct_edge_wins_over_a_longer_path(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    one_hop = SHOP.to_sql("MATCH (c:Customer)--(o:Order) RETURN o")
    two_hops = SHOP.to_sql("MATCH (c:Customer)--(p:Product) RETURN p")

    # The one-hop pattern is the declared PLACED edge, never an inferred path.
    assert 'FROM "order" AS n2' in one_hop.sql
    assert "order_line" not in one_hop.sql
    assert 'JOIN "order_line" AS r1' in two_hops.sql
    # Order 12 has no customer, so BOOK is not reachable from any customer here.
    assert keys(shop, one_hop) == [(10,), (11,)]
    assert keys(shop, two_hops) == [("LAMP",), ("MUG",)]


def test_an_undirected_typed_pattern_matches_the_edge_from_either_side(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql("MATCH (o:Order)-[:PLACED]-(c:Customer) RETURN o")

    assert 'FROM "customer" AS n2' in query.sql
    assert keys(shop, query) == [(10,), (11,)]


def test_two_shortest_paths_are_ored_exists_groups(
    catalogue: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = "MATCH (c:Customer)--(p:Product) RETURN p"
    first = CATALOGUE.to_sql(text)
    second = CATALOGUE.to_sql(text)

    # One EXISTS per inferred path, ORed inside the connected customer's group.
    assert first.sql.count("OR EXISTS (") == 1
    assert 'FROM "order" AS n3' in first.sql
    assert 'FROM "wishlist" AS n4' in first.sql
    # Deterministic: the same query compiles to byte-identical SQL, params and columns.
    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )

    # BOOK and LAMP are reachable only through a wishlist; PEN and ERASER point at a row with
    # no customer, so no customer reaches them through either path.
    assert first.params == ()
    assert keys(catalogue, first) == [("BOOK",), ("LAMP",), ("MUG",)]


def test_alternatives_at_the_cap_are_still_ored_exists() -> None:
    # Two inferred alternatives exactly fill a cap of two: every alternative is emitted.
    at_cap = Schema(
        nodes=[CUSTOMER, PRODUCT, ORDER, WISHLIST],
        edges=catalogue_edges(),
        limits=Limits(max_inferred_paths=2),
    )
    text = "MATCH (c:Customer)--(p:Product) RETURN p"
    first = at_cap.to_sql(text)
    second = at_cap.to_sql(text)

    # One outer EXISTS for the bridge plus one per alternative; two alternatives stay tiny, and
    # compiling twice is byte-identical.
    assert first.sql.count("EXISTS (") == 3
    assert len(first.sql.encode()) < 1024
    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )

    # One alternative fewer would drop rows, so going over the cap is loud, never silent.
    over_cap = Schema(
        nodes=[CUSTOMER, PRODUCT, ORDER, WISHLIST],
        edges=catalogue_edges(),
        limits=Limits(max_inferred_paths=1),
    )
    with pytest.raises(LimitExceededError) as caught:
        over_cap.to_sql(text)

    assert caught.value.reason == (
        "2 shortest paths from :Customer to :Product; max_inferred_paths is 1"
    )
    assert caught.value.hint == (
        "declare an Edge between :Customer and :Product, or raise "
        "Limits(max_inferred_paths=2); each alternative adds one OR EXISTS branch"
    )


def _layered(per_layer: int, layers: int) -> Schema:
    """`per_layer` labels per layer, every label joined to every label of the next layer."""
    rows = [
        [
            Node(f"Path{layer}x{index}", table=f"path_{layer}_{index}", key="id")
            for index in range(per_layer)
        ]
        for layer in range(layers)
    ]
    goal = Node("PathGoal", table="path_goal", key="id")
    edges = [
        Edge(f"STEP_{layer}_{left.label}_{right.label}", left, right, source_columns="left_id")
        for layer in range(layers - 1)
        for left in rows[layer]
        for right in rows[layer + 1]
    ]
    edges.extend(
        Edge(f"FINAL_{node.label}", node, goal, source_columns="node_id") for node in rows[-1]
    )
    return Schema(nodes=[node for row in rows for node in row] + [goal], edges=edges)


def test_a_branching_schema_never_enumerates_its_shortest_paths() -> None:
    # 16 labels per layer over 6 layers: 16**5 = 1,048,576 shortest paths reach the goal, and the
    # exact count is known from the layers without walking one of them.
    schema = _layered(per_layer=16, layers=6)

    started = time.perf_counter()
    with pytest.raises(LimitExceededError) as caught:
        schema.to_sql("MATCH (a:Path0x0)-[]->(z:PathGoal) RETURN a")
    elapsed = time.perf_counter() - started

    assert caught.value.reason == (
        "1048576 shortest paths from :Path0x0 to :PathGoal; max_inferred_paths is 32"
    )
    assert caught.value.hint == (
        "declare an Edge between :Path0x0 and :PathGoal, or raise "
        "Limits(max_inferred_paths=1048576); each alternative adds one OR EXISTS branch"
    )
    assert elapsed < 2.0


def test_a_long_chain_is_diagnosed_without_walking_it() -> None:
    # 30 hops of 3 parallel labels: 3**30 shortest walks exist, but the distance BFS counts hops,
    # so the too-long diagnostic costs one edge scan and a few label expansions, no walk at all.
    per_hop = 3
    hops = 30
    start = Node("ChainStart", table="chain_start", key="id")
    goal = Node("ChainGoal", table="chain_goal", key="id")
    groups = [
        [
            Node(f"Chain{hop}_{index}", table=f"chain_{hop}_{index}", key="id")
            for index in range(per_hop)
        ]
        for hop in range(hops)
    ]
    edges = [
        Edge(f"OPEN_{node.label}", start, node, source_columns="from_id") for node in groups[0]
    ]
    edges.extend(
        Edge(f"LINK_{left.label}_{right.label}", left, right, source_columns="from_id")
        for hop in range(hops - 1)
        for left in groups[hop]
        for right in groups[hop + 1]
    )
    edges.extend(
        Edge(f"CLOSE_{node.label}", node, goal, source_columns="from_id") for node in groups[-1]
    )
    schema = Schema(nodes=[start, goal, *(node for group in groups for node in group)], edges=edges)

    started = time.perf_counter()
    with pytest.raises(LimitExceededError) as caught:
        schema.to_sql("MATCH (a:ChainStart)-[]->(z:ChainGoal) RETURN a")
    elapsed = time.perf_counter() - started

    assert caught.value.reason == (
        "shortest path from :ChainStart to :ChainGoal is 31 relationships; max_path_length is 8"
    )
    assert elapsed < 1.0


def test_a_ten_thousand_label_schema_compiles_a_two_hop_path_quickly() -> None:
    # The chain hangs off the start and reaches no goal, so a per-label edge scan would cost
    # labels x edges; the label adjacency plus the early stop keeps it to a couple of scans.
    start = Node("BigStart", table="big_start", key="id")
    middle = Node("BigMiddle", table="big_middle", key="id")
    goal = Node("BigGoal", table="big_goal", key="id")
    chain = [Node(f"Big{index}", table=f"big_{index}", key="id") for index in range(9_997)]
    edges = [
        Edge("BIG_OUT", start, middle, source_columns="from_id"),
        Edge("BIG_IN", middle, goal, source_columns="from_id"),
        Edge("BIG_CHAIN", start, chain[0], source_columns="from_id"),
    ]
    edges.extend(
        Edge(f"BIG_LINK{index}", chain[index], chain[index + 1], source_columns="from_id")
        for index in range(len(chain) - 1)
    )
    big = Schema(nodes=[start, middle, goal, *chain], edges=edges)
    small = Schema(
        nodes=[start, middle, goal],
        edges=[
            Edge("BIG_OUT", start, middle, source_columns="from_id"),
            Edge("BIG_IN", middle, goal, source_columns="from_id"),
        ],
    )
    text = "MATCH (a:BigStart)-[]->(z:BigGoal) RETURN a"

    started = time.perf_counter()
    large_query = big.to_sql(text)
    elapsed = time.perf_counter() - started

    # The 9,997 extra labels and edges change nothing about this pattern's SQL.
    assert large_query.sql == small.to_sql(text).sql
    assert elapsed < 2.0


def test_an_astronomical_path_count_stays_printable() -> None:
    # The guard follows the interpreter's int-to-str cap (`PYTHONINTMAXSTRDIGITS`), not a literal.
    digits = sys.get_int_max_str_digits()
    if digits == 0:  # unlimited: every count prints, so there is no bounded branch to check
        huge = 10**10
        assert _count_text(huge) == str(huge)
        return
    cap = 10**digits
    assert _count_text(cap - 1) == str(cap - 1)
    assert _count_text(cap) == f"at least 10**{digits}"
    assert _path_limit_hint("A", "Z", cap) == (
        f"declare an Edge between :A and :Z; at least 10**{digits} alternatives make a raised "
        "max_inferred_paths impractical"
    )


def test_a_dense_region_that_reaches_no_goal_is_never_walked() -> None:
    # Twelve labels that are fully connected to each other and to nothing else, plus one eight-hop
    # chain to the goal. Path enumeration would walk millions of dead-end prefixes; the layered DAG
    # excludes every label that cannot reach the goal, so the single alternative is found at once.
    side = [Node(f"Side{index}", table=f"side_{index}", key="id") for index in range(12)]
    chain = [Node(f"Hop{index}", table=f"hop_{index}", key="id") for index in range(7)]
    start = Node("MazeStart", table="maze_start", key="id")
    goal = Node("MazeGoal", table="maze_goal", key="id")
    edges = [
        Edge(f"SIDE_{left.label}_{right.label}", left, right, source_columns="from_id")
        for left in side
        for right in side
        if left is not right
    ]
    edges.append(Edge("ENTER", start, side[0], source_columns="from_id"))
    edges.append(Edge("BEGIN", start, chain[0], source_columns="from_id"))
    edges.extend(
        Edge(f"HOP{index}", chain[index], chain[index + 1], source_columns="from_id")
        for index in range(len(chain) - 1)
    )
    edges.append(Edge("ARRIVE", chain[-1], goal, source_columns="from_id"))
    schema = Schema(nodes=[start, goal, *side, *chain], edges=edges)

    started = time.perf_counter()
    query = schema.to_sql("MATCH (s:MazeStart)-[]->(g:MazeGoal) RETURN s")
    elapsed = time.perf_counter() - started

    assert query.sql.count("EXISTS (") == 1
    assert "side_" not in query.sql
    assert elapsed < 1.0


# ------------------------------------------------ two-orientation and rel-only groups


def test_two_undirected_join_table_hops_scope_every_alias(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = FRIENDSHIP.to_sql("MATCH (a:Person)-[:FRIEND]-(b:Person)-[:FRIEND]-(c:Person) RETURN a")

    # The second friendship cannot name the still-unjoined third person: it is cross joined and
    # gets its ON from that join instead.
    assert query.sql.count("CROSS JOIN") == 1
    # Person 4 has no friendship at all.
    assert keys(people, query) == [(1,), (2,), (3,)]


def test_an_undirected_edge_over_a_cross_joined_pair_is_valid(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = FRIENDSHIP.to_sql("MATCH (p1:Person)-[:FRIEND]-(p2:Person), (t:Person) RETURN t")

    assert keys(people, query) == [(1,), (2,), (3,), (4,)]


def test_an_undirected_foreign_key_chain_keeps_its_aliases_in_scope(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = FRIENDSHIP.to_sql(
        "MATCH (x:Person), (t:Person), (b:Person)-[:KNOWS]-(c:Person), "
        "(x:Person)-[:KNOWS]-(b:Person) RETURN t"
    )

    assert keys(people, query) == [(1,), (2,), (3,), (4,)]


def test_self_loop_uniqueness_stays_inside_its_exists(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    people.execute("INSERT INTO friendship VALUES (3, 3, 1990)")
    query = FRIENDSHIP.to_sql("MATCH (a:Person)-[:FRIEND]->(a)-[:FRIEND]->(a) RETURN a")

    # Both occurrences read the same friendship row, so no row can satisfy the pair.
    assert query.sql.count(") <> (") == 1
    assert query.sql.index(") <> (") > query.sql.index("EXISTS (")
    assert keys(people, query) == []


def test_a_rel_only_group_keeps_the_relationship_property(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    people.execute("INSERT INTO friendship VALUES (3, 3, 1990), (4, 4, 2020)")

    recent = FRIENDSHIP.to_sql("MATCH (a:Person)-[r:FRIEND {since: 2020}]->(a) RETURN a")
    old = FRIENDSHIP.to_sql("MATCH (a:Person)-[r:FRIEND {since: 1990}]->(a) RETURN a")
    future = FRIENDSHIP.to_sql("MATCH (a:Person)-[r:FRIEND {since: 2021}]->(a) RETURN a")

    assert recent.params == (2020,)
    assert keys(people, recent) == [(4,)]
    assert keys(people, old) == [(3,)]
    assert keys(people, future) == []


def test_uniqueness_between_the_same_row_is_false(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STAFF.to_sql("MATCH (o1:Employee)-[:MANAGES]->(p)<-[:MANAGES]-(o2:Employee) RETURN o1")

    # Both occurrences can only bind the report's row, so the pair is unsatisfiable.
    assert "FALSE" in query.sql
    assert ") <> (" not in query.sql
    assert keys(shop, query) == []


def test_undirected_foreign_key_occurrences_compare_the_rows_they_use(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = FRIENDSHIP.to_sql("MATCH (a:Person)-[:KNOWS]-(b:Person)-[:KNOWS]-(a) RETURN a")

    # Either person's row can be the relationship, so each occurrence gets its own alias.
    assert '(r1."id") <> (r2."id")' in query.sql
    # 1-2 and 2-3 are one row each: going there and back would reuse it.
    assert keys(people, query) == []

    # Now 1 and 2 know each other through two rows, one in each person's table row.
    people.execute("UPDATE person SET knows_id = 2 WHERE id = 1")
    assert keys(people, query) == [(1,), (2,)]


def test_an_undirected_foreign_key_chain_needs_two_distinct_rows(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = FRIENDSHIP.to_sql("MATCH (x:Person)-[:KNOWS]-(a:Person)-[:KNOWS]-(y:Person) RETURN a")

    # Person 2 sits between rows 2 (knows 1) and 3 (knows 2); 1 and 3 have one row each, which
    # x and y cannot both use; 4 knows nobody.
    assert keys(people, query) == [(2,)]


def test_uniqueness_across_a_target_self_loop_shares_one_exists(
    people: psycopg.Connection[tuple[object, ...]],
) -> None:
    people.execute("INSERT INTO friendship VALUES (3, 3, 1990), (1, 1, 1991)")
    query = FRIENDSHIP.to_sql("MATCH (t:Person)-[:FRIEND]->(t)-[:FRIEND]->(x:Person) RETURN t")

    # The comparison names both friendship rows, so it lives once, where both are joined.
    assert query.sql.count("EXISTS (") == 1
    assert query.sql.count(") <> (") == 1
    # 1 loops and also befriends 2; 3's only friendship is its loop, which cannot count twice;
    # 2 has no loop.
    assert keys(people, query) == [(1,)]


# ---------------------------------------------------------------- orientation and nulls


def test_a_null_foreign_key_is_never_a_relationship(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    forward = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o")
    reverse = SHOP.to_sql("MATCH (o:Order)<-[:PLACED]-(c:Customer) RETURN o")

    assert keys(shop, forward) == [(10,), (11,)]
    assert keys(shop, reverse) == [(10,), (11,)]

    # Order 12 exists but names no customer, so it matches no customer at all.
    assert shop.execute('SELECT count(*) FROM "order"').fetchone() == (3,)
    ada = SHOP.to_sql("MATCH (c:Customer {name: 'Ada'})-[:PLACED]->(o:Order) RETURN o")
    assert keys(shop, ada) == [(10,)]


def test_a_wrong_direction_row_is_excluded(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    reports = STAFF.to_sql("MATCH (m:Employee)-[:MANAGES]->(r:Employee) RETURN r")
    managers = STAFF.to_sql("MATCH (m:Employee)-[:MANAGES]->(r:Employee) RETURN m")
    either_way = STAFF.to_sql("MATCH (a:Employee)-[:MANAGES]-(b:Employee) RETURN a")

    assert keys(shop, reports) == [(2,), (4,)]
    # Employee 4 has no report; 5 has neither a manager nor a report.
    assert keys(shop, managers) == [(1,), (3,)]
    assert keys(shop, either_way) == [(1,), (2,), (3,), (4,)]


def test_another_edge_type_is_not_matched(shop: psycopg.Connection[tuple[object, ...]]) -> None:
    mentored = STAFF.to_sql("MATCH (m:Employee)-[:MENTORS]->(r:Employee) RETURN r")
    managed = STAFF.to_sql("MATCH (m:Employee)-[:MANAGES]->(r:Employee) RETURN r")

    assert keys(shop, mentored) == [(2,)]
    assert keys(shop, managed) == [(2,), (4,)]


# ---------------------------------------------------------------- uniqueness


def test_relationship_uniqueness_never_reuses_one_row(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (o1:Order)-[:CONTAINS]->(p:Product)<-[:CONTAINS]-(o2:Order) RETURN o1"
    )

    # MUG is in orders 10 and 11, so both appear. BOOK is only in order 12: matching it would
    # bind one order_line row twice, which uniqueness forbids.
    assert keys(shop, query) == [(10,), (11,)]
    assert ') <> (r2."order_id", r2."product_sku")' in query.sql


# ---------------------------------------------------------------- join-table properties


def test_an_inline_relationship_property_map_reads_the_join_table(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    two = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(:Order)-[l:CONTAINS {quantity: 2}]->(p:Product) RETURN p"
    )
    five = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(:Order)-[l:CONTAINS {quantity: 5}]->(p:Product) RETURN p"
    )

    # The map is an equality on order_line's own row, and that row is the only quantity named.
    assert 'r1."quantity" = %s::bigint' in two.sql
    assert two.sql.count('"quantity"') == 1
    assert two.params == (2,)
    # Order 10's MUG line holds 2; order 11's MUG line holds 1, so it cannot match.
    assert keys(shop, two) == [("MUG",)]
    assert keys(shop, five) == []


def test_a_parameter_on_the_left_of_an_edge_property_comparison(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = "MATCH (o:Order)-[l:CONTAINS]->(p:Product) WHERE $q <= l.quantity RETURN p"
    at_least_two = SHOP.to_sql(text, {"q": 2})
    nothing = SHOP.to_sql(text, {"q": None})

    # The flipped comparison keeps the column on the left, so the cast sees the column type.
    assert 'r1."quantity" >= %s::bigint' in at_least_two.sql
    assert at_least_two.params == (2,)
    # Order 10's MUG (2) and order 12's BOOK (3); both LAMP and order 11's MUG are 1.
    assert keys(shop, at_least_two) == [("BOOK",), ("MUG",)]
    # A NULL parameter folds the comparison to NULL, which no row satisfies.
    assert "NULL" in nothing.sql
    assert nothing.params == ()
    assert keys(shop, nothing) == []


def test_a_keyed_join_table_exposes_one_property_row_per_relationship(
    basket: psycopg.Connection[tuple[object, ...]],
) -> None:
    text = "MATCH (o:Order)-[l:ADDED]->(p:Product) WHERE l.quantity = {} RETURN p"
    two = BASKET.to_sql(text.format(2))
    five = BASKET.to_sql(text.format(5))
    missing = BASKET.to_sql(text.format(3))
    single = BASKET.to_sql(text.format(4))

    # The predicate reads basket_line's own row, so two lines for one (order, product) pair
    # cannot multiply the target: only the matching line survives.
    assert 'JOIN "basket_line" AS r1' in two.sql
    assert 'r1."quantity" = %s::bigint' in two.sql
    assert 'n1."quantity"' not in two.sql
    assert 'n2."quantity"' not in two.sql
    assert (two.params, five.params, missing.params, single.params) == ((2,), (5,), (3,), (4,))
    assert keys(basket, two) == [("MUG",)]
    assert keys(basket, five) == [("MUG",)]
    assert keys(basket, missing) == []
    # The second pair has a single line, so its one quantity still matches.
    assert keys(basket, single) == [("LAMP",)]


def test_an_unknown_edge_property_without_a_close_match_lists_the_declared_ones() -> None:
    edge = Edge(
        "ADDED",
        ORDER,
        PRODUCT,
        source_columns="order_id",
        target_columns="product_sku",
        table="basket_line",
        properties={"gift_wrap": bool, "quantity": int},
    )
    schema = Schema(nodes=[ORDER, PRODUCT], edges=[edge])

    with pytest.raises(CypherSemanticError) as caught:
        schema.to_sql("MATCH (o:Order)-[l:ADDED]->(p:Product) WHERE l.zzz = 1 RETURN p")

    # `zzz` is not close to any declared property, so the hint teaches the declared ones.
    assert caught.value.reason == "unknown property zzz on :ADDED"
    assert caught.value.hint == "its properties: gift_wrap, quantity"

    # A list longer than the 63-byte hint cap is truncated with an ellipsis, never cut mid-char.
    wide = Edge(
        "ADDED",
        ORDER,
        PRODUCT,
        source_columns="order_id",
        target_columns="product_sku",
        table="basket_line",
        properties={
            "gift_wrap": bool,
            "quantity": int,
            "requested_delivery_date": str,
            "gift_message": str,
        },
    )
    with pytest.raises(CypherSemanticError) as caught_long:
        Schema(nodes=[ORDER, PRODUCT], edges=[wide]).to_sql(
            "MATCH (o:Order)-[l:ADDED]->(p:Product) WHERE l.zzz = 1 RETURN p"
        )

    hint = caught_long.value.hint
    assert hint == "its properties: gift_wrap, quantity, requested_delivery_date\u2026"
    assert len(hint.encode("utf-8")) == 63


# ---------------------------------------------------------------- groups and parameters


def test_disconnected_pattern_parts_are_separate_exists_groups(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    connected = SHOP.to_sql("MATCH (c:Customer), (o:Order) RETURN c")
    absent = SHOP.to_sql("MATCH (c:Customer), (g:Ghost) RETURN c")

    assert connected.sql.count("EXISTS (") == 1
    assert keys(shop, connected) == [(1,), (2,), (3,), (4,)]
    assert keys(shop, absent) == [(1,), (2,), (3,), (4,)]

    shop.execute("DELETE FROM ghost")
    assert keys(shop, absent) == []


def test_parameters_follow_the_text_across_two_exists_groups(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer {country: $country})-[:PLACED]->(:Order)-[:CONTAINS]->"
        "(:Product {sku: $sku}), (c)-[:WROTE]->(:Review {note: $note}) RETURN c",
        {"country": "FR", "sku": "MUG", "note": "gift"},
    )

    assert query.params == ("FR", "MUG", "gift")
    assert query.sql.count("EXISTS (") == 2
    assert query.sql.count("%s") == len(query.params)
    # Ada is French, bought a MUG and wrote a 'gift' review; Grace is not French.
    assert keys(shop, query) == [(1,)]


# ---------------------------------------------------------------- errors


def test_an_ambiguous_unlabeled_node_lists_the_candidates() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (c:Customer)-[r]->(x) RETURN c")

    error = caught.value
    assert error.reason == "cannot tell which node type x is: :Order or :Review"
    assert error.hint == "add a label"


def test_an_untyped_relationship_with_several_candidates_is_ambiguous() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        STAFF.to_sql("MATCH (a:Employee)-[r]->(b:Employee) RETURN a")

    error = caught.value
    assert error.reason == "cannot tell which relationship type r is: :MANAGES or :MENTORS"
    assert error.hint == "add a type"


def test_two_labels_no_edge_can_join_name_the_foreign_keys() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (c:Customer)--(g:Ghost) RETURN c")

    error = caught.value
    assert error.reason == "no relationship connects :Customer and :Ghost"
    assert error.hint == (
        ':Customer joins :Order on "order"."customer_id"; '
        ':Customer joins :Review on "review"."customer_id"'
    )


def test_the_no_edge_hint_names_the_foreign_key_not_the_key() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        TARGET_FK.to_sql("MATCH (b:B)--(c:C) RETURN b")

    error = caught.value
    assert error.reason == "no relationship connects :B and :C"
    # The FK is in b's row: name b.a_id, not the a.id it points at.
    assert error.hint == ':B joins :A on "b"."a_id"'


def test_the_no_edge_hint_names_a_source_side_foreign_key_too() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SOURCE_FK.to_sql("MATCH (b:B)--(c:C) RETURN b")

    error = caught.value
    assert error.reason == "no relationship connects :B and :C"
    assert error.hint == ':B joins :A on "b"."owner_id"'


def test_an_unknown_relationship_type_suggests_a_declared_one() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (c:Customer)-[:PLACDE]->(o:Order) RETURN c")

    error = caught.value
    assert error.reason == "unknown relationship :PLACDE"
    assert error.hint == "did you mean :PLACED?"


def test_a_wrong_direction_between_two_labels_is_a_semantic_error() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (o:Order)-[:CONTAINS]->(c:Customer) RETURN c")

    error = caught.value
    assert error.reason == "relationship :CONTAINS does not connect :Order and :Customer"
    assert error.hint == ':Order joins :Product on "order_line"."order_id"'


def test_a_named_type_must_be_one_declared_edge() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (c:Customer)-[:WROTE]-(p:Product) RETURN c")

    error = caught.value
    assert error.reason == "relationship :WROTE does not connect :Customer and :Product"
    assert error.hint == ':Customer joins :Review on "review"."customer_id"'


def test_reusing_a_variable_with_another_label_is_an_error() -> None:
    with pytest.raises(CypherSemanticError) as caught:
        SHOP.to_sql("MATCH (a:Customer), (a:Order) RETURN a")

    error = caught.value
    assert error.reason == "a has more than one label"
    assert error.hint == "give each node one label"


def test_a_shortest_path_longer_than_max_path_length_names_it() -> None:
    tight = Schema(
        nodes=[CUSTOMER, PRODUCT, ORDER, REVIEW],
        edges=shop_edges(),
        limits=Limits(max_path_length=1),
    )

    with pytest.raises(LimitExceededError) as caught:
        tight.to_sql("MATCH (c:Customer)--(p:Product) RETURN p")

    assert caught.value.reason == (
        "shortest path from :Customer to :Product is 2 relationships; max_path_length is 1"
    )
    assert caught.value.hint == (
        "raise Limits(max_path_length=2) or declare an Edge between :Customer and :Product"
    )


def test_max_pattern_size_passes_at_the_limit_and_fails_one_over() -> None:
    text = "MATCH (c:Customer)-[:PLACED]->(:Order) RETURN c"
    nodes = [CUSTOMER, ORDER]

    at_limit = Schema(
        nodes=nodes,
        edges=[Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")],
        limits=Limits(max_pattern_size=3),
    )
    assert at_limit.to_sql(text).columns == ("id",)

    over_limit = Schema(
        nodes=[CUSTOMER, ORDER],
        edges=[Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")],
        limits=Limits(max_pattern_size=2),
    )
    with pytest.raises(LimitExceededError) as caught:
        over_limit.to_sql(text)
    assert caught.value.reason == "pattern has 3 elements; max_pattern_size is 2"


# ---------------------------------------------------------------- adversarial input


def test_values_in_a_relationship_pattern_stay_bound(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "MUG'; DROP TABLE order_line; --"
    query = SHOP.to_sql(
        "MATCH (c:Customer)-[:PLACED]->(:Order)-[:CONTAINS]->(:Product {sku: $sku}) RETURN c",
        {"sku": payload},
    )

    assert query.params == (payload,)
    assert payload not in query.sql
    assert keys(shop, query) == []
    assert shop.execute("SELECT count(*) FROM order_line").fetchone() == (4,)


def test_a_literal_in_an_inferred_path_is_bound_too(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:Customer {country: 'FR'})--(p:Product {sku: \"x' OR 1=1\"}) RETURN p"
    )

    assert query.sql.count("%s") == 2
    assert keys(shop, query) == []


def test_a_property_map_on_an_inferred_path_is_rejected() -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql("MATCH (c:Customer)-[{note: 'x'}]-(p:Product) RETURN p")

    assert caught.value.reason == "a property map on an inferred path is not supported yet"
