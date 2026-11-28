"""Bounded variable-length paths: every supported spelling, its exact key set and its SQL.

The graphs are real PostgreSQL tables; each test compiles through `Schema.to_sql`, executes the
emitted SQL and asserts the exact primary-key set, including the rows that must *not* come back:
a chain outside the bound, the wrong direction, an unreachable endpoint, a join-table row reused
twice, and a row a declared relationship already walked in the same path. `*0..0` is pinned as the
identity, and one representative expansion as an SQL snapshot so its readability and determinism
stay visible. Two expansions of one edge type in one path cannot share a uniqueness scope without
the recursive tier, so they are refused rather than compiled with a missing check.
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
def test_two_expansions_of_one_type_need_the_recursive_tier(edge: str) -> None:
    text = f"MATCH (a:Node {{id: 1}})-[:{edge}*1..2]->(b:Node)-[:{edge}*1..2]-(c:Node) RETURN c"

    # Their hops live in two separate EXISTS bodies, so no scope holds both rows; refusing is
    # the only alternative to returning a row the path already read.
    with pytest.raises(UnsupportedCypherError, match="a path with two variable-length") as caught:
        STEP.to_sql(text)

    assert f"[:{edge}]" in caught.value.reason
    assert "recursive tier" in (caught.value.hint or "")


def test_two_inferred_paths_of_one_type_need_the_recursive_tier() -> None:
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
    assert "recursive tier" in (caught.value.hint or "")


def test_two_expansions_of_different_types_compose(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = STEP.to_sql(
        "MATCH (a:Node {id: 1})-[:NEXT*1..2]->(b:Node)-[:LINK*1..2]-(c:Node) RETURN c"
    )

    # Different declared edges cannot read one row, so each expansion keeps its own check.
    assert keys(chain, query) == [(1,), (2,), (3,), (4,)]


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


# ---------------------------------------------------------------- refusals and limits


def test_an_untyped_variable_length_relationship_names_its_fix() -> None:
    with pytest.raises(UnsupportedCypherError, match="needs a relationship type") as caught:
        STEP.to_sql("MATCH (a:Node)-[*1..2]-(b:Node) RETURN b")

    assert "[:TYPE*1..2]" in (caught.value.hint or "")


@pytest.mark.parametrize("bound", ["*", "*1..", "*.."])
def test_open_ended_bounds_wait_for_the_recursive_tier(bound: str) -> None:
    with pytest.raises(UnsupportedCypherError, match="open-ended") as caught:
        STEP.to_sql(f"MATCH (a:Node)-[:NEXT{bound}]->(b:Node) RETURN b")

    assert "recursive tier" in (caught.value.hint or "")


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


def test_the_join_budget_names_max_pattern_size() -> None:
    text = "MATCH (a:Node)-[:NEXT*1..40]->(b:Node) RETURN b"

    with pytest.raises(LimitExceededError, match="max_pattern_size is 32") as caught:
        STEP.to_sql(text)

    # Every length 1..40 is an alternative the plan emits, so the expansion stands for
    # 1+3+...+79 = 1600 elements, not its longest alternative's 79. The caret sits on the bound
    # that pushes the total over, not on the whole MATCH.
    assert caught.value.reason == "pattern has 1603 elements; max_pattern_size is 32"
    bound = text.index("*1..40")
    assert caught.value.span == (bound, bound + len("*1..40"))
    assert caught.value.hint == (
        "this bound stands for 1600 elements; write a shorter bound, or raise "
        "Limits(max_pattern_size=...)"
    )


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

    # Separate paths sum too: 8 paths of 3 declared elements plus 64 each.
    wide = (
        "MATCH "
        + ", ".join(f"(a{i}:Node)-[:NEXT*1..8]->(b{i}:Node)" for i in range(8))
        + " RETURN a0"
    )
    with pytest.raises(LimitExceededError, match="max_pattern_size is 32") as caught:
        STEP.to_sql(wide)
    assert caught.value.reason == "pattern has 536 elements; max_pattern_size is 32"
    assert caught.value.hint is not None
    assert "stands for 64 elements" in caught.value.hint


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
