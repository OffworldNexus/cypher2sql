"""Variable-length paths: every supported spelling, its exact key set and its SQL.

The graphs are real PostgreSQL tables; each test compiles through `Schema.to_sql`, executes the
emitted SQL and asserts the exact primary-key set, including the rows that must *not* come back:
a chain outside the bound, the wrong direction, an unreachable endpoint, a join-table row reused
twice, and a row a declared relationship already walked in the same path. `*0..0` is pinned as the
identity, and one representative expansion of each tier as an SQL snapshot so their readability
and determinism stay visible.

Hops whose summed count fits `max_pattern_size` are a join/`EXISTS` expansion. An open-ended
`*`/`*a..` (resolved by `Limits.open_path_length`) and a bound whose hops exceed the join budget
compile to one `WITH RECURSIVE` walk instead: the depth counter terminates on cyclic data, and
the trail array keeps a walk from reading an edge row the path already read. Two inferred
occurrences of one edge type in one path would need one row stream over the whole path, which is
not built, so they are refused rather than compiled with a missing check.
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
    ParameterError,
    Schema,
    SQLQuery,
    UnsupportedCypherError,
)

REPO = Path(__file__).resolve().parent.parent
SNAPSHOTS = REPO / "tests" / "snapshots"

NODE = Node("Node", table="node", key="id", properties={"id": int})
GHOST = Node("Ghost", table="ghost", key="id")

# `NEXT` is a foreign key in the target's row; `LINK` is a join table with a row of its own, so
# the same row cannot be walked twice in one path.
STEP = Schema(
    nodes=[NODE],
    edges=[
        Edge("NEXT", NODE, NODE, source_columns="next_id"),
        Edge("LINK", NODE, NODE, source_columns="from_id", target_columns="to_id", table="link"),
    ],
)
STEP_WITH_GHOST = Schema(
    nodes=[NODE, GHOST],
    edges=[
        Edge("NEXT", NODE, NODE, source_columns="next_id"),
        Edge("LINK", NODE, NODE, source_columns="from_id", target_columns="to_id", table="link"),
    ],
)

DDL = """
CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
CREATE TABLE link (
    from_id int REFERENCES node,
    to_id int REFERENCES node,
    PRIMARY KEY (from_id, to_id)
);
CREATE TABLE ghost (id int PRIMARY KEY);
INSERT INTO node VALUES (1, NULL), (2, 1), (3, 2), (4, 3), (5, NULL), (6, 5), (7, 7);
INSERT INTO link VALUES (1, 2), (2, 3), (3, 4), (2, 1), (7, 7);
INSERT INTO ghost VALUES (99);
"""


@pytest.fixture
def chain(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """A chain 1-2-3-4, an unrelated chain 5-6, a self-loop 7, and a join-table graph."""
    db.execute(DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


def snapshot(name: str) -> str:
    return (SNAPSHOTS / name).read_text(encoding="utf-8").rstrip("\n")


# ---------------------------------------------------------------- the spellings


def test_one_or_two_hops_returns_exactly_the_reachable_keys(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node) RETURN b")

    assert keys(chain, query) == [(2,), (3,)]


def test_a_fixed_length_is_the_same_bound_at_both_ends(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    short = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*2]->(b:Node) RETURN b")
    explicit = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*2..2]->(b:Node) RETURN b")

    assert short.sql == explicit.sql
    assert keys(chain, short) == [(3,)]
    assert keys(chain, explicit) == [(3,)]


def test_an_omitted_lower_bound_starts_at_one(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    two = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*..2]->(b:Node) RETURN b")
    three = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*..3]->(b:Node) RETURN b")

    assert keys(chain, two) == [(2,), (3,)]
    assert keys(chain, three) == [(2,), (3,), (4,)]


def test_zero_hops_is_the_node_itself_in_both_directions(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    forward = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*0..0]->(b:Node) RETURN b")
    backward = STEP.to_sql("MATCH (a:Node {id: 1})<-[:NEXT*0..0]-(b:Node) RETURN b")

    # One node, one alias, no edge row and no second table row: only the label and the key check.
    assert forward.sql == backward.sql
    assert forward.sql == snapshot("var_length_identity.sql")
    assert "next_id" not in forward.sql
    assert "EXISTS" not in forward.sql
    assert keys(chain, forward) == [(1,)]
    assert keys(chain, backward) == [(1,)]


def test_zero_hops_can_be_one_alternative_of_a_range(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*0..2]->(b:Node) RETURN b")

    assert 'n1."id" = n2."id"' in query.sql
    assert keys(chain, query) == [(1,), (2,), (3,)]


# ---------------------------------------------------------------- direction and rows


def test_the_reverse_direction_walks_the_chain_backwards(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql("MATCH (a:Node {id: 4})<-[:NEXT*1..2]-(b:Node) RETURN b")

    assert keys(chain, query) == [(2,), (3,)]


def test_the_wrong_direction_matches_nothing(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    into_the_start = STEP.to_sql("MATCH (a:Node {id: 1})<-[:NEXT*1..2]-(b:Node) RETURN b")
    out_of_the_end = STEP.to_sql("MATCH (a:Node {id: 4})-[:NEXT*1..2]->(b:Node) RETURN b")

    assert keys(chain, into_the_start) == []
    assert keys(chain, out_of_the_end) == []


def test_rows_outside_the_bound_and_other_chains_are_excluded(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    two_hops = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node) RETURN b")
    other_chain = STEP.to_sql("MATCH (a:Node {id: 5})-[:NEXT*1..2]->(b:Node) RETURN b")
    unreachable = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node {id: 6}) RETURN b")

    assert keys(chain, two_hops) == [(2,), (3,)]
    assert keys(chain, other_chain) == [(6,)]
    assert keys(chain, unreachable) == []


def test_a_wrong_label_endpoint_does_not_connect() -> None:
    with pytest.raises(CypherSemanticError, match="does not connect :Node and :Ghost"):
        STEP_WITH_GHOST.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Ghost) RETURN b")


def test_a_join_table_expansion_never_reuses_one_row(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    self_row = STEP.to_sql("MATCH (a:Node {id: 7})-[:LINK*2]->(b:Node) RETURN b")
    one_row_apart = STEP.to_sql("MATCH (a:Node {id: 7})-[:LINK*1..2]->(b:Node) RETURN b")
    around = STEP.to_sql("MATCH (a:Node {id: 1})-[:LINK*2]->(b:Node) RETURN b")

    # Node 7's only link is 7->7: two hops would read that one row twice, which is not a path.
    assert keys(chain, self_row) == []
    assert keys(chain, one_row_apart) == [(7,)]
    # Node 1 can go 1-2-1 (two distinct rows; a repeated node is allowed) and 1-2-3.
    assert keys(chain, around) == [(1,), (3,)]


def test_an_end_row_expansion_never_reuses_one_row(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    self_loop = STEP.to_sql("MATCH (a:Node {id: 7})-[:NEXT*2]->(b:Node) RETURN b")
    directed = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*2]->(b:Node) RETURN b")
    backtrack = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*2]-(b:Node) RETURN b")

    # Node 7's only NEXT row is 7->7, and node 1 can walk 1-2-1 by reading row 2 twice:
    # neither is a path, whichever way the arrow points.
    assert keys(chain, self_loop) == []
    # 1-2-3 reads rows 2 and 3 once each; 1-2-1 would reuse row 2.
    assert keys(chain, directed) == [(3,)]
    assert keys(chain, backtrack) == [(3,)]


# ---------------------------------------------------------------- trail uniqueness


def test_a_declared_next_row_cannot_be_walked_again_by_an_expansion(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Node 7's only NEXT row is 7->7. Whichever order the path writes them in, the declared hop
    # reads that row, so no expansion hop may read it as well.
    after = STEP.to_sql("MATCH (a:Node {id: 7})-[:NEXT]->(b:Node)-[:NEXT*1..2]-(c:Node) RETURN c")
    before = STEP.to_sql("MATCH (a:Node {id: 7})-[:NEXT*1..2]->(b:Node)-[:NEXT]->(c:Node) RETURN c")

    assert keys(chain, after) == []
    assert keys(chain, before) == []


def test_a_declared_join_table_row_cannot_be_walked_again_by_an_expansion(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Node 7's only LINK row is (7, 7): the declared hop reads it, so the expansion may not.
    after = STEP.to_sql("MATCH (a:Node {id: 7})-[:LINK]->(b:Node)-[:LINK*1..2]-(c:Node) RETURN c")
    before = STEP.to_sql("MATCH (a:Node {id: 7})-[:LINK*1..2]->(b:Node)-[:LINK]->(c:Node) RETURN c")

    assert keys(chain, after) == []
    assert keys(chain, before) == []


def test_trail_uniqueness_excludes_only_the_reused_row(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 1->2 read row 2, so the expansion cannot walk back to 1 (row 2 again): 3 and 4 remain.
    forward = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT]->(b:Node)-[:NEXT*1..2]-(c:Node) RETURN c")
    # Walking backwards from 2 to 1 reads row 2, so the declared hop to 2 is excluded: only 4.
    backward = STEP.to_sql(
        "MATCH (a:Node {id: 2})-[:NEXT*1..2]-(b:Node)-[:NEXT]->(c:Node) RETURN c"
    )
    # LINK 1->2 is one row; (2, 1) is a different row, so 1 is still reachable that way.
    join_table = STEP.to_sql(
        "MATCH (a:Node {id: 1})-[:LINK]->(b:Node)-[:LINK*1..2]-(c:Node) RETURN c"
    )

    assert keys(chain, forward) == [(3,), (4,)]
    assert keys(chain, backward) == [(4,)]
    assert keys(chain, join_table) == [(1,), (3,), (4,)]


@pytest.mark.parametrize("edge", ["NEXT", "LINK"])
def test_two_expansions_of_one_type_are_refused(edge: str) -> None:
    text = f"MATCH (a:Node {{id: 1}})-[:{edge}*1..2]->(b:Node)-[:{edge}*1..2]-(c:Node) RETURN c"

    # Their hops live in two separate EXISTS (or recursive) scopes, so no scope holds both rows;
    # refusing is the only alternative to returning a row the path already read.
    with pytest.raises(UnsupportedCypherError, match="a path with two variable-length") as caught:
        STEP.to_sql(text)

    assert f"[:{edge}]" in caught.value.reason
    assert caught.value.hint == (
        "use one variable-length relationship per path; the two walks cannot share one "
        "uniqueness check"
    )
    # The caret sits on the second occurrence, the one that creates the conflict.
    second = text.index("*1..2", text.index("*1..2") + 1)
    assert caught.value.span == (second, second + len("*1..2"))


def test_two_inferred_paths_of_one_type_are_refused() -> None:
    # A reaches B by U or V and B reaches C back through Y the same way, so both inferred
    # relationships can traverse the same declared edge (T6, T7 or T9) and read one row twice.
    nodes = [Node(label, table=label.lower(), key="id") for label in "ABCUVXY"]
    a, b, c, u, v, x, y = nodes

    def edge(name: str, source: Node, target: Node) -> Edge:
        return Edge(name, source, target, source_columns="src_id")

    schema = Schema(
        nodes=nodes,
        edges=[
            edge("T1", a, u),
            edge("T2", u, x),
            edge("T3", a, v),
            edge("T4", v, x),
            edge("T5", x, y),
            edge("T6", y, b),
            edge("T7", y, u),
            edge("T8", u, c),
            edge("T9", y, v),
            edge("T10", v, c),
        ],
    )

    with pytest.raises(UnsupportedCypherError, match="a path with two inferred") as caught:
        schema.to_sql("MATCH (a:A)--(b:B)--(c:C) RETURN a")

    # The message names the first shared edge in written order, whatever the hash seed.
    assert "[:T7]" in caught.value.reason
    assert caught.value.hint == (
        "use one inferred relationship per path; the two paths cannot share one uniqueness check"
    )


def test_two_expansions_of_different_types_compose(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql(
        "MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node)-[:LINK*1..2]-(c:Node) RETURN c"
    )

    # Different declared edges cannot read one row, so each expansion keeps its own check.
    assert keys(chain, query) == [(1,), (2,), (3,), (4,)]


def test_a_declared_undirected_row_seeds_only_the_row_it_binds(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 2 -> 1 -> 5, so an undirected declared NEXT from 1 may bind 1's row (1 -> 5) or 2's
    # row (2 -> 1). The occurrence names exactly one row through its own alias, and the walk
    # may not read that row; seeding both ends would forbid a row the path never read.
    db.execute(
        """
        CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
        INSERT INTO node VALUES (1, 5), (2, 1), (5, NULL);
        """
    )
    text = "MATCH (a:Node {id: 1})-[:NEXT]-(b:Node)-[:NEXT*1..3]-(c:Node) RETURN c"
    join = STEP.to_sql(text)
    forced = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=8),
    ).to_sql(text)
    open_ended = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(open_path_length=3),
    ).to_sql("MATCH (a:Node {id: 1})-[:NEXT]-(b:Node)-[:NEXT*]-(c:Node) RETURN c")

    assert "WITH RECURSIVE" not in join.sql
    assert "WITH RECURSIVE" in forced.sql
    assert "WITH RECURSIVE" in open_ended.sql
    # One row, named by the occurrence's detached alias; neither end's row is seeded blindly.
    assert 'ARRAY[ROW(r1."next_id", r1."id")]' in forced.sql
    assert 'ROW(n1."next_id", n1."id")' not in forced.sql
    assert 'ROW(n2."next_id", n2."id")' not in forced.sql
    assert keys(db, join) == keys(db, forced) == keys(db, open_ended) == []


# ---------------------------------------------------------------- composition


CUSTOMER = Node("Customer", table="customer", key="id")
PRODUCT = Node("Product", table="product", key="sku")
ORDER = Node("Order", table="order", key="id")
WISHLIST = Node("Wishlist", table="wishlist", key="id")

COMPOSED = Schema(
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
)

COMPOSED_DDL = """
CREATE TABLE customer (id int PRIMARY KEY);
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
CREATE TABLE product_link (
    from_sku text REFERENCES product,
    to_sku text REFERENCES product,
    PRIMARY KEY (from_sku, to_sku)
);
INSERT INTO customer VALUES (1), (2), (3);
INSERT INTO product VALUES ('MUG'), ('LAMP'), ('BOOK'), ('ERASER');
INSERT INTO "order" VALUES (10, 1), (11, 2), (12, 3);
INSERT INTO order_line VALUES (10, 'MUG'), (11, 'LAMP'), (12, 'ERASER');
INSERT INTO wishlist VALUES (20, 1), (21, 2);
INSERT INTO wishlist_line VALUES (20, 'LAMP'), (21, 'BOOK');
INSERT INTO product_link VALUES ('MUG', 'LAMP'), ('LAMP', 'BOOK');
"""


def test_an_inferred_path_and_a_typed_expansion_compose(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(COMPOSED_DDL)
    query = COMPOSED.to_sql("MATCH (c:Customer)--(p:Product)-[:LINK*1..2]->(q:Product) RETURN c")

    # Customer--Product has two shortest declared paths (orders and wishlists), so they stay
    # OR-of-EXISTS alternatives; the LINK expansion is a second alternative group in the same
    # EXISTS. Customer 3 reaches only ERASER, which has no outgoing LINK.
    assert query.sql.count("OR EXISTS (") >= 2
    assert keys(db, query) == [(1,), (2,)]


@pytest.mark.parametrize(
    ("target", "expected"),
    [("a", [(1,)]), ("b", [(2,)]), ("c", [(3,), (4,)])],
)
def test_a_recursive_walk_composes_with_the_target_between_both_ends(
    chain: psycopg.Connection[tuple[object, ...]], target: str, expected: list[tuple[int]]
) -> None:
    # A trail's declared rows and both walk endpoints share one group, so every alias the walk
    # names is in its FROM whatever pattern position the target takes.
    query = RECURSIVE.to_sql(
        f"MATCH (a:Node {{id: 1}})-[:NEXT]->(b:Node)-[:NEXT*]->(c:Node) RETURN {target}"
    )

    assert query.sql.count("WITH RECURSIVE") == 1
    assert keys(chain, query) == expected


def test_a_join_tier_expansion_composes_with_the_target_between_both_ends(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # Same shape one tier down: the join expansion may only render where its right alias exists.
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT]->(b:Node)-[:LINK*1..1]-(c:Node) RETURN b")

    assert query.sql.count('FROM "link" AS r1') == 1
    assert keys(chain, query) == [(2,)]


def test_a_join_expansion_returns_the_middle_node_of_an_undirected_declared_predecessor(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The declared occurrence's detached row alias and the expansion's hop end up in one group,
    # so `r1` (used by the uniqueness check) is inside the FROM of the hop's EXISTS.
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT]-(b:Node)-[:NEXT*1..1]-(c:Node) RETURN b")

    assert "WITH RECURSIVE" not in query.sql
    assert keys(chain, query) == [(2,)]


def test_a_recursive_walk_returns_the_middle_node_of_an_undirected_declared_predecessor(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    forced = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(open_path_length=4, max_pattern_size=5),
    ).to_sql("MATCH (a:Node {id: 1})-[:NEXT]-(b:Node)-[:NEXT*1..4]-(c:Node) RETURN b")
    open_ended = RECURSIVE.to_sql(
        "MATCH (a:Node {id: 1})-[:NEXT]-(b:Node)-[:NEXT*]-(c:Node) RETURN b"
    )

    # The walk's seed names the declared occurrence's own row alias (`r1`), whose FROM is the
    # group holding the walk; the open-ended twin used to name `n1` from another group.
    assert "WITH RECURSIVE" in forced.sql
    assert "WITH RECURSIVE" in open_ended.sql
    assert keys(chain, forced) == keys(chain, open_ended) == [(2,)]


def test_the_join_and_recursive_tiers_agree_when_both_orientations_are_satisfiable(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # 1 -> 2 and 2 -> 1 are both real rows, so an undirected declared edge may bind either one.
    # Seeding only the row the occurrence binds leaves the other free for the walk; seeding both
    # ends would forbid a row the path never read, and the two tiers would disagree.
    db.execute(
        """
        CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
        INSERT INTO node VALUES (1, 2), (2, 1);
        """
    )
    text = "MATCH (a:Node {id: 1})-[:NEXT]-(b:Node)-[:NEXT*1..4]-(c:Node) RETURN b"
    join = STEP.to_sql(text)
    forced = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=5),
    ).to_sql(text)

    assert "WITH RECURSIVE" not in join.sql
    assert "WITH RECURSIVE" in forced.sql
    assert keys(db, join) == keys(db, forced) == [(2,)]


# ---------------------------------------------------------------- refusals and limits


def test_an_untyped_variable_length_relationship_compiles_to_one_walk(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # An untyped bound no longer needs a type: it is one walk over every declared edge the arrow
    # allows. STEP's NEXT and LINK edges both reach the next key, and the walk returns each key
    # once (1 -> 2 through two declared edges, then back to 1 through a different row).
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[*1..2]-(b:Node) RETURN b")

    assert "WITH RECURSIVE" in query.sql
    assert "reach1" in query.sql
    assert keys(chain, query) == [(1,), (2,), (3,)]


@pytest.mark.parametrize("bound", ["*", "*1..", "*.."])
def test_an_open_ended_bound_requires_open_path_length(bound: str) -> None:
    with pytest.raises(LimitExceededError, match=r"needs Limits\.open_path_length") as caught:
        STEP.to_sql(f"MATCH (a:Node)-[:NEXT{bound}]->(b:Node) RETURN b")

    assert caught.value.hint is not None
    assert caught.value.hint.startswith("set Limits(open_path_length=")


def test_an_open_ended_lower_bound_past_the_configured_depth_raises() -> None:
    schema = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(open_path_length=4),
    )
    text = "MATCH (a:Node)-[:NEXT*40..]->(b:Node) RETURN b"

    # An empty open-ended interval is not "matches nothing": the bound itself names a depth the
    # configured limit refuses, so it raises (naming `open_path_length`) instead of `WHERE FALSE`.
    with pytest.raises(LimitExceededError, match="open_path_length is 4") as caught:
        schema.to_sql(text)

    assert caught.value.reason == (
        "variable-length path starts at 40 relationships; open_path_length is 4"
    )
    assert caught.value.hint == ("raise Limits(open_path_length=40) or write a shorter lower bound")
    bound = text.index("*40..")
    assert caught.value.span == (bound, bound + len("*40.."))


def test_a_property_map_on_a_variable_length_relationship_is_refused() -> None:
    with pytest.raises(UnsupportedCypherError, match="property map"):
        STEP.to_sql("MATCH (a:Node)-[:NEXT*1..2 {since: 2020}]->(b:Node) RETURN b")


def test_an_empty_interval_matches_nothing(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    for bound in ("*2..1", "*1..0", "*..0"):
        query = STEP.to_sql(f"MATCH (a:Node {{id: 1}})-[:NEXT{bound}]->(b:Node) RETURN b")
        # Nothing can satisfy the pattern, so the SQL is `WHERE FALSE` alone: no `EXISTS`
        # group, and the property value it would have bound is dropped with it.
        assert query.sql.splitlines()[-1] == "WHERE FALSE", bound
        assert "EXISTS" not in query.sql, bound
        assert query.params == (), bound
        assert keys(chain, query) == [], bound


def test_zero_hops_between_two_labels_names_the_real_conflict() -> None:
    with pytest.raises(
        CypherSemanticError, match=":Node and :Ghost are different node types"
    ) as caught:
        STEP_WITH_GHOST.to_sql("MATCH (a:Node)-[:NEXT*0..0]->(b:Ghost) RETURN b")

    assert caught.value.reason.startswith("a zero-length path makes both ends one node")
    assert caught.value.hint == "give both ends the same label, or use a bound of at least one hop"


def test_a_bound_past_max_path_length_raises_before_the_join_budget() -> None:
    text = "MATCH (a:Node)-[:NEXT*1..40]->(b:Node) RETURN b"

    # `*1..40` stands for 1600 joins, so it is not a join-tier expansion at all: the recursive
    # tier would walk it, but its requested depth is past `max_path_length`, so it raises naming
    # that limit instead of the join budget. The caret sits on the bound.
    with pytest.raises(LimitExceededError, match="max_path_length is 8") as caught:
        STEP.to_sql(text)

    assert caught.value.reason == (
        "variable-length path reaches 40 relationships; max_path_length is 8"
    )
    bound = text.index("*1..40")
    assert caught.value.span == (bound, bound + len("*1..40"))
    assert caught.value.hint == "raise Limits(max_path_length=40) or write a shorter bound"


def test_an_over_budget_bound_within_max_path_length_is_recursive(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `*1..6` stands for 36 joins, past the budget, but its depth is inside `max_path_length`.
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..6]->(b:Node) RETURN b")

    assert "WITH RECURSIVE" in query.sql
    assert keys(chain, query) == [(2,), (3,), (4,)]


def test_the_join_budget_sums_every_expansion() -> None:
    # Two `*1..3` slots declare 5 elements and stand for 9 each (1+3+5): 23 of 32, so it compiles.
    near = STEP.to_sql("MATCH (a:Node)-[:NEXT*1..3]->(b:Node)-[:LINK*1..3]->(c:Node) RETURN c")
    assert "n5" in near.sql

    # `*1..4` stands for 16 each: the second bound takes the total to 37 > 32.
    text = "MATCH (a:Node)-[:NEXT*1..4]->(b:Node)-[:LINK*1..4]->(c:Node) RETURN c"
    with pytest.raises(LimitExceededError, match="max_pattern_size is 32") as caught:
        STEP.to_sql(text)
    assert caught.value.reason == "pattern has 37 elements; max_pattern_size is 32"
    first = text.index("*1..4")
    second = text.index("*1..4", first + 1)
    assert caught.value.span == (second, second + len("*1..4"))

    # Separate paths sum too: 8 paths of 3 declared elements plus 16 each.
    wide = (
        "MATCH "
        + ", ".join(f"(a{i}:Node)-[:NEXT*1..4]->(b{i}:Node)" for i in range(8))
        + " RETURN a0"
    )
    with pytest.raises(LimitExceededError, match="max_pattern_size is 32") as caught:
        STEP.to_sql(wide)
    assert caught.value.reason == "pattern has 152 elements; max_pattern_size is 32"
    assert caught.value.hint is not None
    assert "stands for 16 elements" in caught.value.hint


def test_a_zero_starting_range_is_charged_for_its_hops_only() -> None:
    # `*0..2` allows 0, 1 and 2 hops. Zero hops read no row and add nothing; the one- and
    # two-hop alternatives add 1 and 3, so the expansion is 4 on top of the pattern's 3
    # elements: exactly 7 fits, and one element less names the summed count.
    text = "MATCH (a:Node)-[:NEXT*0..2]->(b:Node) RETURN b"
    exact = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=7),
    )
    query = exact.to_sql(text)
    assert 'n1."id" = n2."id"' in query.sql

    tight = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=6),
    )
    produced: SQLQuery | None = None
    with pytest.raises(LimitExceededError, match="max_pattern_size is 6") as caught:
        produced = tight.to_sql(text)

    # The refusal happens before a plan is emitted: the caller gets no query object.
    assert produced is None
    assert caught.value.reason == "pattern has 7 elements; max_pattern_size is 6"
    bound = text.index("*0..2")
    assert caught.value.span == (bound, bound + len("*0..2"))
    assert caught.value.hint == (
        "this bound stands for 4 elements; write a shorter bound, or raise "
        "Limits(max_pattern_size=...)"
    )


def test_a_long_bound_names_max_path_length(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The join budget is checked first, so give it room for `*1..10` (103 elements): the upper
    # end is then the only failure, and the caret sits on the bound.
    roomy = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=200, max_path_length=8),
    )
    text = "MATCH (a:Node)-[:NEXT*1..10]->(b:Node) RETURN b"
    with pytest.raises(LimitExceededError, match="max_path_length is 8") as caught:
        roomy.to_sql(text)
    bound = text.index("*1..10")
    assert caught.value.span == (bound, bound + len("*1..10"))

    raised = Schema(
        nodes=[NODE],
        edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
        limits=Limits(max_pattern_size=200, max_path_length=12),
    )
    query = raised.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..10]->(b:Node) RETURN b")
    assert keys(chain, query) == [(2,), (3,), (4,)]


def test_an_out_of_int64_length_is_a_syntax_error_naming_the_literal() -> None:
    literal = "99999999999999999999"

    with pytest.raises(CypherSyntaxError, match="is out of range") as caught:
        STEP.to_sql(f"MATCH (a:Node)-[:NEXT*1..{literal}]->(b:Node) RETURN b")

    assert literal in caught.value.reason


@pytest.mark.parametrize("bound", ["*$depth", "*1..$depth"])
def test_a_parameter_cannot_supply_a_length(bound: str) -> None:
    with pytest.raises(CypherSyntaxError, match="a \\$parameter cannot supply it"):
        STEP.to_sql(
            f"MATCH (a:Node)-[:NEXT{bound}]->(b:Node) RETURN b",
            {"depth": 2},
        )


# ---------------------------------------------------------------- adversarial


def test_length_text_never_reaches_the_sql_text(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql("MATCH (a:Node {id: $id})-[:NEXT*1..2]->(b:Node) RETURN b", {"id": 1})

    assert "*" not in query.sql
    assert "1..2" not in query.sql
    assert query.params == (1,)
    assert keys(chain, query) == [(2,), (3,)]


def test_values_and_property_names_cannot_inject_sql(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "1; DROP TABLE node; --"

    with pytest.raises(ParameterError, match="not a valid int"):
        STEP.to_sql("MATCH (a:Node {id: $id})-[:NEXT*1..2]->(b:Node) RETURN b", {"id": payload})

    with pytest.raises(CypherSemanticError, match="unknown property"):
        STEP.to_sql("MATCH (a:Node {`id; DROP`: 1})-[:NEXT*1..2]->(b:Node) RETURN b")

    # Nothing the caller sent changed the schema or the SQL.
    assert chain.execute("SELECT count(*) FROM node").fetchone() == (7,)


# ---------------------------------------------------------------- snapshot and determinism


def test_a_two_hop_expansion_is_a_stable_snapshot(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql("MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node) RETURN b")

    assert query.sql == snapshot("var_length_next.sql")
    assert query.params == (1,)
    assert query.columns == ("id",)
    assert keys(chain, query) == [(2,), (3,)]


def test_the_same_query_compiles_byte_identically() -> None:
    text = "MATCH (a:Node {id: 1})-[:LINK*1..2]->(b:Node) RETURN b"
    first = STEP.to_sql(text)
    second = STEP.to_sql(text)

    assert (first.sql, first.params, first.columns) == (
        second.sql,
        second.params,
        second.columns,
    )


# ---------------------------------------------------------------- the recursive tier


RECURSIVE = Schema(
    nodes=[NODE],
    edges=[Edge("NEXT", NODE, NODE, source_columns="next_id")],
    limits=Limits(open_path_length=3),
)
# `LINK` stays a join expansion (`*1..1`); `NEXT*1..4` is 16 joins, past this budget, so it is
# a recursive walk in the same pattern.
TIGHT = Schema(
    nodes=[NODE],
    edges=[
        Edge("NEXT", NODE, NODE, source_columns="next_id"),
        Edge("LINK", NODE, NODE, source_columns="from_id", target_columns="to_id", table="link"),
    ],
    limits=Limits(open_path_length=4, max_pattern_size=8),
)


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
    db.execute(COMPOSED_DDL)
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
    # joins the row end it arrived at, so both comparisons keep their own key type.
    assert "WITH RECURSIVE" in query.sql
    assert 'e1."order_id" = reach1.src1' in query.sql
    assert 'e1."product_sku" = reach1.dst1' in query.sql
    assert keys(lines, query) == [("lamp",), ("mug",)]


def test_a_single_hop_walk_is_a_stable_snapshot(
    lines: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = LINES_SCHEMA.to_sql("MATCH (o:Order)-[:CONTAINS*]->(p:Product) RETURN o")

    assert query.sql == snapshot("var_length_single_hop.sql")
    assert query.params == ()
    assert keys(lines, query) == [(1,), (2,), (3,)]
