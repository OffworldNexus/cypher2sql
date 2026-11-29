"""Inferred paths, their limits and their errors, on real PostgreSQL.

A relationship written without a type, or without a direction, may follow the shortest declared
path between its endpoints; a walk bounded by a length reads one row per hop. These tests pin the
row sets those paths must return, the errors an unsatisfiable or unbounded one raises, and the
payloads that never reach the SQL text."""

from __future__ import annotations

import sys
import time

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    Schema,
    UnsupportedCypherError,
)
from cypher2sql._infer import _count_text, _path_limit_hint
from tests._rel_shop import (
    CATALOGUE,
    CUSTOMER,
    ORDER,
    PRODUCT,
    REVIEW,
    SHOP,
    SOURCE_FK,
    STAFF,
    TARGET_FK,
    WISHLIST,
    catalogue_edges,
    keys,
    shop_edges,
)

# Fixtures shared with `test_rel_edges`: the redundant aliases keep ruff from
# reading the imports as unused when a test parameter shadows them.
from tests._rel_shop import catalogue as catalogue
from tests._rel_shop import shop as shop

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
