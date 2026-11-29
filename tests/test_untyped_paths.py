"""Untyped variable-length paths: one walk over every declared edge the arrow allows.

The graphs are real PostgreSQL tables; each test compiles through `Schema.to_sql`, executes the
emitted SQL and asserts the exact primary-key set. A non-zero untyped `[*a..b]` is one
`WITH RECURSIVE` walk: `->` traverses every declared edge forward, `<-` backward, `-` either way.
The depth counter makes cyclic data terminate, the trail keeps one path from reading the same edge
row twice, and the outer `EXISTS` returns each target key once. `*0..0` is the zero-hop identity,
an untyped bound never charges `max_pattern_size`, and the walk's `SELECT` branches are capped by
`Limits.max_edge_branches`.
"""

from __future__ import annotations

from decimal import Decimal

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
from cypher2sql._ir import declared_pg_type, text_key
from tests import ddl
from tests.helpers import snapshot

STEP = Node("Node", table="node", key="id", properties={"id": int, "name": str})
STEP_EDGE = Edge("NEXT", STEP, STEP, source_columns="next_id")

CHAIN = Schema(nodes=[STEP], edges=[STEP_EDGE])

CHAIN_DDL = """
CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node, name text);
INSERT INTO node VALUES
    (1, NULL, 'one'), (2, 1, 'two'), (3, 2, 'three'), (4, 3, 'four'), (5, 4, 'five');
"""


@pytest.fixture
def chain(db: psycopg.Connection[tuple[object, ...]]) -> psycopg.Connection[tuple[object, ...]]:
    """A directed chain 1 -> 2 -> 3 -> 4 -> 5, longer than the bounds the tests use."""
    db.execute(CHAIN_DDL)
    return db


def keys(
    connection: psycopg.Connection[tuple[object, ...]], query: SQLQuery
) -> list[tuple[object, ...]]:
    """Execute a compiled query with its parameters and return the sorted primary keys."""
    return sorted(connection.execute(query.sql, query.params).fetchall())


# ---------------------------------------------------------------- cycles and self-loops


A = Node("A", table="a", key="id", properties={"id": int})
B = Node("B", table="b", key="id", properties={"id": int})
CYCLE = Schema(
    nodes=[A, B],
    edges=[
        Edge("HOLDS", A, B, source_columns="a_id"),
        Edge("BACK", B, A, source_columns="b_id"),
    ],
)

CYCLE_DDL = """
CREATE TABLE a (id int PRIMARY KEY, b_id int);
CREATE TABLE b (id int PRIMARY KEY, a_id int);
INSERT INTO a VALUES (1, 1);
INSERT INTO b VALUES (1, 1);
"""


def test_a_two_node_cycle_terminates_with_the_exact_other_key(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(CYCLE_DDL)
    query = CYCLE.to_sql("MATCH (x:A {id: 1})-[*1..8]-(y:B) RETURN y")

    # A1 -> B1 -> A1 -> B1 ... is a real cycle, but the walk stops at depth 8, and the outer
    # EXISTS returns the B key once rather than once per depth.
    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [(1,)]


employee = Node("Employee", table="employee", key="id", properties={"id": int})
SELF = Schema(
    nodes=[employee],
    edges=[Edge("MANAGES", employee, employee, source_columns="manager_id")],
)

SELF_DDL = """
CREATE TABLE employee (id int PRIMARY KEY, manager_id int REFERENCES employee);
INSERT INTO employee VALUES (1, 1);
"""


def test_a_self_loop_terminates_and_returns_the_node_once(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(SELF_DDL)
    query = SELF.to_sql("MATCH (e:Employee {id: 1})-[*1..3]-(x:Employee) RETURN x")

    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [(1,)]


# ---------------------------------------------------------------- bounds and direction


def test_depth_truncation_is_silent(chain: psycopg.Connection[tuple[object, ...]]) -> None:
    short = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*1..2]->(b:Node) RETURN b")
    long = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*1..8]->(b:Node) RETURN b")

    # The chain has keys beyond the bound; it is cut there without an error or partial row.
    assert keys(chain, short) == [(2,), (3,)]
    assert keys(chain, long) == [(2,), (3,), (4,), (5,)]


def test_an_open_ended_untyped_bound_uses_open_path_length(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    bounded = Schema(
        nodes=[STEP],
        edges=[STEP_EDGE],
        limits=Limits(open_path_length=2),
    )
    query = bounded.to_sql("MATCH (a:Node {id: 1})-[*1..]-(b:Node) RETURN b")

    # `*1..` resolves to depth 2 before the walk is planned; the chain continues, silently.
    assert keys(chain, query) == [(2,), (3,)]


def test_the_zero_hop_bound_is_the_identity(chain: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*0..0]-(b:Node) RETURN b")

    assert "WITH RECURSIVE" not in query.sql
    assert keys(chain, query) == [(1,)]
    assert query.columns == ("id",)


def test_the_zero_hop_alternative_composes_with_one_or_more_hops(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*0..2]->(b:Node) RETURN b")

    # The start node itself, then the first two hops of the chain.
    assert keys(chain, query) == [(1,), (2,), (3,)]


def test_the_wrong_direction_matches_nothing(db: psycopg.Connection[tuple[object, ...]]) -> None:
    directed = Schema(nodes=[A, B], edges=[Edge("HOLDS", A, B, source_columns="a_id")])
    db.execute(
        """
        CREATE TABLE a (id int PRIMARY KEY);
        CREATE TABLE b (id int PRIMARY KEY, a_id int REFERENCES a);
        INSERT INTO a VALUES (1);
        INSERT INTO b VALUES (1, 1);
        """
    )

    # HOLDS is written A -> B. Starting at B and following the arrow, no declared edge leaves B.
    query = directed.to_sql("MATCH (x:B {id: 1})-[*1..2]->(y:A) RETURN y")

    assert keys(db, query) == []


INCOMING = Schema(nodes=[A, B], edges=[Edge("HOLDS", A, B, source_columns="a_id")])


def test_a_backward_untyped_walk_never_reads_an_a_to_b_row_forward(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(
        """
        CREATE TABLE a (id int PRIMARY KEY);
        CREATE TABLE b (id int PRIMARY KEY, a_id int REFERENCES a);
        INSERT INTO a VALUES (1), (2);
        INSERT INTO b VALUES (1, 2), (2, 1);
        """
    )
    query = INCOMING.to_sql("MATCH (b:B {id: 1})<-[*1..2]-(a:A) RETURN a")

    # `<-` leaves B1 through its own key (b.id = 1) and lands on that row's a_id, so it reaches
    # A2. The A -> B rows are not walked forward from B: such a row can only leave an A, so the
    # forward arrow reaches no A even though B2's row names A1.
    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [(2,)]
    assert keys(db, INCOMING.to_sql("MATCH (b:B {id: 1})-[*1..2]->(a:A) RETURN a")) == []


def test_the_zero_hop_alternative_never_crosses_node_types(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    directed = Schema(nodes=[A, B], edges=[Edge("HOLDS", A, B, source_columns="a_id")])
    db.execute(
        """
        CREATE TABLE a (id int PRIMARY KEY);
        CREATE TABLE b (id int PRIMARY KEY, a_id int REFERENCES a);
        INSERT INTO a VALUES (1), (2);
        INSERT INTO b VALUES (1, 2);
        """
    )

    # A1 and B1 share the key value 1, but they are not the same node: the zero-hop identity
    # branch of `*0..2` must not match across labels. B1's only declared edge comes from A2.
    query = directed.to_sql("MATCH (x:A {id: 1})-[*0..2]->(y:B) RETURN y")

    assert keys(db, query) == []


# ---------------------------------------------------------------- dedupe and the branch cap


C = Node("C", table="c", key="id", properties={"id": int})
D = Node("D", table="d", key="id", properties={"id": int})
DIAMOND = Schema(
    nodes=[A, B, C, D],
    edges=[
        Edge("AB", A, B, source_columns="a_id"),
        Edge("AC", A, C, source_columns="a_id"),
        Edge("BD", B, D, source_columns="b_id"),
        Edge("CD", C, D, source_columns="c_id"),
    ],
)

DIAMOND_DDL = """
CREATE TABLE a (id int PRIMARY KEY);
CREATE TABLE b (id int PRIMARY KEY, a_id int REFERENCES a);
CREATE TABLE c (id int PRIMARY KEY, a_id int REFERENCES a);
CREATE TABLE d (id int PRIMARY KEY, b_id int REFERENCES b, c_id int REFERENCES c);
INSERT INTO a VALUES (1);
INSERT INTO b VALUES (1, 1);
INSERT INTO c VALUES (1, 1);
INSERT INTO d VALUES (1, 1, 1);
"""


def test_dedupe_returns_every_target_key_once(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(DIAMOND_DDL)
    query = DIAMOND.to_sql("MATCH (x:A {id: 1})-[*1..2]->(y:D) RETURN y")

    # A -> B -> D and A -> C -> D are two walks to the same D row; the answer is one key.
    assert "UNION ALL" in query.sql
    assert keys(db, query) == [(1,)]


M1 = Node("M1", table="m1", key="id", properties={"id": int})
M2 = Node("M2", table="m2", key="id", properties={"id": int})
M3 = Node("M3", table="m3", key="id", properties={"id": int})
T = Node("T", table="t", key="id", properties={"id": int})
LONG = Schema(
    nodes=[A, M1, M2, M3, T],
    edges=[
        Edge("E1", A, M1, source_columns="a_id"),
        Edge("E2", M1, M2, source_columns="m1_id"),
        Edge("E3", M2, M3, source_columns="m2_id"),
        Edge("E4", M3, T, source_columns="m3_id"),
    ],
)
LONG_TEXT = "MATCH (x:A {id: 1})-[*1..4]->(y:T) RETURN y"


def test_a_walk_that_fits_the_edge_branch_cap_compiles() -> None:
    query = Schema(
        nodes=LONG.nodes,
        edges=LONG.edges,
        limits=Limits(max_edge_branches=4),
    ).to_sql(LONG_TEXT)

    # One base branch leaving A and one step branch per later hop: four SELECTs in one CTE.
    assert "WITH RECURSIVE" in query.sql
    assert query.sql.count("SELECT ARRAY[") == 4


def test_a_walk_past_the_edge_branch_cap_names_the_limit() -> None:
    schema = Schema(
        nodes=LONG.nodes,
        edges=LONG.edges,
        limits=Limits(max_edge_branches=3),
    )

    with pytest.raises(LimitExceededError, match="unions 4 edge branches") as caught:
        schema.to_sql(LONG_TEXT)

    assert caught.value.hint is not None
    assert "max_edge_branches=4" in caught.value.hint


# ---------------------------------------------------------------- output contract and safety


def test_an_untyped_walk_is_deterministic(chain: psycopg.Connection[tuple[object, ...]]) -> None:
    text = "MATCH (a:Node {id: 1})-[*1..2]-(b:Node) RETURN b"
    first = CHAIN.to_sql(text)
    second = CHAIN.to_sql(text)

    assert first.sql == second.sql
    assert first.params == second.params
    assert keys(chain, first) == keys(chain, second) == [(2,), (3,)]


def test_only_the_target_key_is_projected(chain: psycopg.Connection[tuple[object, ...]]) -> None:
    query = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*1..2]-(b:Node) RETURN b")

    assert query.columns == ("id",)
    # The projection is the target's key and nothing else: at top level (the CTE bodies are
    # indented) the statement has exactly one select list, and it is that one column.
    assert [line for line in query.sql.splitlines() if line.startswith("SELECT ")] == [
        'SELECT n2."id"'
    ]


def test_query_text_never_reaches_the_sql(chain: psycopg.Connection[tuple[object, ...]]) -> None:
    payload = "'; DROP TABLE node; --"
    text = "MATCH (pwned:Node {name: $name})-[*1..2]-(b:Node) WHERE b.name <> $name RETURN b"
    query = CHAIN.to_sql(text, {"name": payload})

    assert payload not in query.sql
    assert "DROP TABLE" not in query.sql
    assert "pwned" not in query.sql
    assert query.params == (payload, payload)


def test_a_representative_untyped_walk_matches_its_snapshot(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*1..2]->(b:Node) RETURN b")

    assert query.sql == snapshot("untyped_walk_chain.sql")
    assert keys(chain, query) == [(2,), (3,)]


# ---------------------------------------------------------------- the step's key join


#: The edge declares its own type for the foreign-key column, and it is not its node key's type, so
#: no cast of the frontier's text key back to `double precision` can be proven exact.
MIXED = Node("Mixed", table="mixed", key="id", properties={"id": int})
MIXED_SCHEMA = Schema(
    nodes=[MIXED],
    edges=[
        Edge("NEXT", MIXED, MIXED, source_columns="next_id", properties={"next_id": float}),
    ],
)

MIXED_DDL = """
CREATE TABLE mixed (id bigint PRIMARY KEY, next_id double precision);
INSERT INTO mixed VALUES (1, NULL), (9007199254740993, 1), (2, 9007199254740992.0);
"""


def test_a_frontier_key_without_a_provable_cast_compares_as_text(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The step casts the frontier's text key only when the declaration proves the cast exact.

    Here the edge column is declared `float` while the node key it carries is declared `int`, so
    the emitter keeps the text comparison. The rows prove the difference: `9007199254740993` is
    not `9007199254740992.0` as text, while casting it to a double rounds onto the neighbouring
    key and would return a node the walk never reached. Correctness first: a declaration
    PostgreSQL cannot reconcile costs an index, never a wrong key.
    """
    db.execute(MIXED_DDL)
    query = MIXED_SCHEMA.to_sql("MATCH (a:Mixed {id: 1})-[*1..2]->(b:Mixed) RETURN b")

    assert keys(db, query) == [(9007199254740993,)]


FLOAT_KEY = Node("FloatKey", table="float_node", key="id", properties={"id": float})
FLOAT_WALK = Schema(
    nodes=[FLOAT_KEY],
    edges=[Edge("NEXT", FLOAT_KEY, FLOAT_KEY, source_columns="next_id")],
)

NUMERIC_KEY = Node("NumericKey", table="numeric_node", key="id", properties={"id": Decimal})
NUMERIC_WALK = Schema(
    nodes=[NUMERIC_KEY],
    edges=[Edge("NEXT", NUMERIC_KEY, NUMERIC_KEY, source_columns="next_id")],
)


def test_a_float_walk_key_keeps_the_text_comparison(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A `float` key is never cast back: its text rendering need not round-trip.

    Under `extra_float_digits = 0` a double renders at fifteen significant digits, so casting the
    frontier's text key back compares a *different* value and the walk loses the row it should
    reach; the largest double's rendering even rounds past the maximum and raises
    `NumericValueOutOfRange`. Both sides of the pinned text comparison render the same way, so the
    two-hop walk still arrives: the target is pinned to the far end, whose key the server renders
    exactly, so the assertion does not depend on how the intermediate key is displayed.
    """
    db.execute("SET extra_float_digits = 0")
    db.execute(
        """
        CREATE TABLE float_node (id double precision PRIMARY KEY, next_id double precision);
        INSERT INTO float_node VALUES (1, NULL), (1.2345678901234567, 1), (2, 1.2345678901234567);
        """
    )
    query = FLOAT_WALK.to_sql("MATCH (a:FloatKey {id: 1})-[*1..2]->(b:FloatKey {id: 2}) RETURN b")

    assert keys(db, query) == [(2.0,)]


def test_a_numeric_walk_key_keeps_the_text_comparison(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A `numeric` key is never cast back: scale is part of the text key, not of the value.

    `1.2300` and `1.23` are one `numeric` value but two different text keys, so a cast would let
    the walk reach a node the text comparison never matched. The key set is the one it had
    before: the edge row carrying `1.23` is not reached from a node keyed `1.2300`.
    """
    db.execute(
        """
        CREATE TABLE numeric_node (id numeric PRIMARY KEY, next_id numeric);
        INSERT INTO numeric_node VALUES (1, NULL), (1.2300, 1), (2, 1.23);
        """
    )
    query = NUMERIC_WALK.to_sql("MATCH (a:NumericKey {id: 1})-[*1..2]->(b:NumericKey) RETURN b")

    assert keys(db, query) == [(Decimal("1.2300"),)]


#: Two property names aliasing one column, the non-text entry first: the text entry must still
#: pin the column, and the disagreement leaves it with no single type to cast to.
ALIASED = Node(
    "Aliased",
    table="aliased",
    key="code",
    properties={"size": Column("code", int), "name": Column("code", str)},
)


def test_a_column_declared_twice_keeps_its_code_point_pin() -> None:
    """`Column` aliases may name one column twice; one text entry pins it, whatever comes first.

    The first entry must not decide: a declaration that names the column as text and as an
    integer keeps `COLLATE "C"` (a case-insensitive column collation may not hide or merge keys),
    and a column two entries disagree about has no single declared type, so no frontier key is
    ever cast to whichever type came first.
    """
    assert text_key(ALIASED, "code")
    assert declared_pg_type(ALIASED, "code") is None


# ---------------------------------------------------------------- the frontier's provenance


#: A frontier component is the text one hop's column rendered for a node key, and the identity it
#: names is that text: `M('01')` and `M('1')` are two identities, whatever an integer column makes
#: of them. The middle label's key is an integer, but the edge row that carries it declares the
#: column `str`, so the row holding `'01'` produces `M('01')` — which no integer key ever renders.
#: The step back out of `M` compares with an integer column, and casting the component back would
#: read `'01'` as `1`, arriving at `T(1)` through a node the walk never stood on.
S = Node("S", table="s", key="id", properties={"id": int})
M = Node("M", table="m", key="id", properties={"id": int})
T = Node("T", table="t", key="id", properties={"id": int})
PROVENANCE = Schema(
    nodes=[S, M, T],
    edges=[
        Edge("TO_M", S, M, target_columns="m_key", properties={"m_key": str}),
        Edge("FROM_M", M, T, source_columns="m_id"),
    ],
)

PROVENANCE_DDL = """
CREATE TABLE s (id int PRIMARY KEY, m_key text);
CREATE TABLE m (id bigint PRIMARY KEY);
CREATE TABLE t (id bigint PRIMARY KEY, m_id bigint);
INSERT INTO s VALUES (1, '01'), (2, '2');
INSERT INTO t VALUES (1, 1), (2, 2), (3, 2);
"""

#: The step's half of the fix: the frontier component stays pinned text, never read as a number.
PROVENANCE_COMPARISON = (
    '((e12."m_id")::text COLLATE "C") = ((reach1.current::text[])[2] COLLATE "C")'
)


def test_a_text_declared_edge_column_never_renders_an_integer_identity(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The row `M(1)` is absent: `'01'` is an identity of its own, not a spelling of `1`.

    The frontier holds `['M', '01']` after the first hop, so the step leaving `M` must compare
    `t.m_id` by code points. Casting the component back to `bigint` reads `1` and returns `T(1)`,
    a node no path reaches; the key set is exactly empty, and the branch that can answer still
    does when the producing column renders a key a row really has.
    """
    db.execute(PROVENANCE_DDL)
    query = PROVENANCE.to_sql("MATCH (s:S {id: 1})-[*1..2]->(x:T) RETURN x")

    assert "((reach1.current::text[])[1] COLLATE \"C\") = 'M'" in query.sql
    assert PROVENANCE_COMPARISON in query.sql
    assert 'e12."m_id" = (reach1.current::text[])[2]::bigint' not in query.sql
    assert keys(db, query) == []
    reached = PROVENANCE.to_sql("MATCH (s:S {id: 2})-[*1..2]->(x:T) RETURN x")
    assert keys(db, reached) == [(2,), (3,)]


def test_a_text_declared_edge_column_never_reuses_the_row_it_spells(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """`M(1)` may exist and still not be where the walk stands: `'01'` is not `'1'`."""
    db.execute(PROVENANCE_DDL)
    db.execute("INSERT INTO m VALUES (1), (2)")
    query = PROVENANCE.to_sql("MATCH (s:S {id: 1})-[*1..2]->(x:T) RETURN x")

    assert keys(db, query) == []


#: Two edges land on `M` with different declared types: one text column holding `'01'`, one
#: matching `M`'s integer key. Neither can claim the identity, so no cast may be proven even
#: though the row the walk actually read came from the text column.
DISAGREEING = Schema(
    nodes=[S, M, T],
    edges=[
        Edge("TO_M_TEXT", S, M, target_columns="m_key", properties={"m_key": str}),
        Edge("TO_M_NUMBER", S, M, target_columns="m_number"),
        Edge("FROM_M", M, T, source_columns="m_id"),
    ],
)

DISAGREEING_DDL = """
CREATE TABLE s (id int PRIMARY KEY, m_key text, m_number bigint);
CREATE TABLE m (id bigint PRIMARY KEY);
CREATE TABLE t (id bigint PRIMARY KEY, m_id bigint);
INSERT INTO s VALUES (1, '01', NULL), (2, '2', NULL);
INSERT INTO t VALUES (1, 1), (2, 2), (3, 2);
"""


def test_two_producers_of_one_identity_prove_no_cast(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """One position two hops can land on with two types has no type the step may trust."""
    db.execute(DISAGREEING_DDL)
    query = DISAGREEING.to_sql("MATCH (s:S {id: 1})-[*1..2]->(x:T) RETURN x")

    # Two base hops means the step's branch is the third alias; the comparison is the pinned one.
    assert (
        '((e13."m_id")::text COLLATE "C") = ((reach1.current::text[])[2] COLLATE "C")' in query.sql
    )
    assert keys(db, query) == []


def test_an_exactly_typed_walk_still_casts_its_frontier_component(
    chain: psycopg.Connection[tuple[object, ...]],
) -> None:
    """The provenance check is not a cast ban: the chain's one declared type still casts."""
    query = CHAIN.to_sql("MATCH (a:Node {id: 1})-[*1..2]->(b:Node) RETURN b")

    assert 'e12."next_id" = (reach1.current::text[])[2]::bigint' in query.sql
    assert keys(chain, query) == [(2,), (3,)]


# ---------------------------------------------------------------- composition


customer = Node("Customer", table="customer", key="id", properties={"id": int})
product = Node("Product", table="product", key="sku", properties={"sku": str})
order = Node("Order", table="order", key="id", properties={"id": int})
SHOP = Schema(
    nodes=[customer, product, order],
    edges=[
        Edge("PLACED", customer, order, source_columns="customer_id"),
        Edge(
            "CONTAINS",
            order,
            product,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        ),
    ],
)


def test_an_untyped_walk_composes_with_a_typed_path(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    ddl.create_shop_tables(
        db,
        include=("customer", "product", "order", "order_line"),
        customer={"id": "int"},
        product={"sku": "text"},
        order_line={"order_id": "int", "product_sku": "text"},
    )
    db.execute(
        """
        INSERT INTO customer VALUES (1);
        INSERT INTO "order" VALUES (10, 1);
        INSERT INTO product VALUES ('MUG');
        INSERT INTO order_line VALUES (10, 'MUG');
        """
    )
    query = SHOP.to_sql(
        "MATCH (c:Customer {id: 1})-[*1..2]-(o:Order)-[:CONTAINS]->(p:Product) RETURN p"
    )

    assert "WITH RECURSIVE" in query.sql
    assert keys(db, query) == [("MUG",)]


X = Node("X", table="x", key="id", properties={"id": int})
INFERRED = Schema(
    nodes=[A, B, C, X],
    edges=[
        Edge("AX", A, X, source_columns="a_id"),
        Edge("XC", X, C, source_columns="x_id"),
        Edge("CB", C, B, source_columns="c_id"),
    ],
)


def test_an_untyped_walk_composes_with_an_inferred_a_c_b_path(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(
        """
        CREATE TABLE a (id int PRIMARY KEY);
        CREATE TABLE x (id int PRIMARY KEY, a_id int REFERENCES a);
        CREATE TABLE c (id int PRIMARY KEY, x_id int REFERENCES x);
        CREATE TABLE b (id int PRIMARY KEY, c_id int REFERENCES c);
        INSERT INTO a VALUES (1);
        INSERT INTO x VALUES (1, 1);
        INSERT INTO c VALUES (1, 1);
        INSERT INTO b VALUES (1, 1);
        """
    )
    # The walk is A -> X; `--` between X and B is no declared edge, so it infers X -> C -> B.
    query = INFERRED.to_sql("MATCH (a:A {id: 1})-[*1..2]-(x:X {id: 1})--(b:B) RETURN b")

    assert "WITH RECURSIVE" in query.sql
    assert "EXISTS" in query.sql
    assert keys(db, query) == [(1,)]


NEXT = Edge("NEXT", STEP, STEP, source_columns="next_id")
LINK = Edge("LINK", STEP, STEP, source_columns="from_id", target_columns="to_id", table="link")
SEEDED = Schema(nodes=[STEP], edges=[NEXT, LINK])

SEEDED_DDL = """
CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
CREATE TABLE link (
    from_id int REFERENCES node,
    to_id int REFERENCES node,
    PRIMARY KEY (from_id, to_id)
);
INSERT INTO node VALUES (1, NULL), (2, 1);
INSERT INTO link VALUES (2, 1);
"""


def test_a_declared_relationship_seeds_the_walk_trail(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(SEEDED_DDL)
    # The walk alone reaches node 2 at depth 2 by reading NEXT's row (2 -> 1) twice: 2 -> 1 -> 2.
    alone = SEEDED.to_sql("MATCH (b:Node {id: 2})-[*1..2]-(c:Node) RETURN c")
    assert keys(db, alone) == [(1,), (2,)]

    # With NEXT declared before it, that row is already in the trail: 2 -> 1 is still a real LINK
    # row, but 1 -> 2 may only re-read NEXT, so the walk must not return 2.
    query = SEEDED.to_sql("MATCH (a:Node {id: 1})-[:NEXT]->(b:Node)-[*1..2]-(c:Node) RETURN c")
    assert keys(db, query) == [(1,)]


# ---------------------------------------------------------------- an unlabeled endpoint


ONLY = Schema(nodes=[A, B], edges=[Edge("HOLDS", A, B, source_columns="a_id")])


def test_an_unlabeled_endpoint_narrows_to_the_one_label_a_walk_can_leave(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute(
        """
        CREATE TABLE a (id int PRIMARY KEY);
        CREATE TABLE b (id int PRIMARY KEY, a_id int REFERENCES a);
        INSERT INTO a VALUES (1), (2);
        INSERT INTO b VALUES (10, 1), (20, 2);
        """
    )
    # Only A can leave a HOLDS row; B has no outgoing edge, so the walk fixes x as an A.
    query = ONLY.to_sql("MATCH (x)-[*1..2]->(y:B) RETURN y")

    assert 'FROM "a" AS n1' in query.sql
    assert keys(db, query) == [(10,), (20,)]


def test_an_unlabeled_endpoint_that_could_be_several_labels_is_refused() -> None:
    # A, B and C can all reach D within the bound, and the query names no label for x.
    with pytest.raises(
        CypherSemanticError,
        match="cannot tell which node type x is: :A or :B or :C",
    ):
        DIAMOND.to_sql("MATCH (x)-[*1..2]->(y:D) RETURN y")


# ---------------------------------------------------------------- limits that still apply


def test_an_open_ended_untyped_bound_still_requires_open_path_length() -> None:
    with pytest.raises(LimitExceededError, match=r"needs Limits\.open_path_length") as caught:
        CYCLE.to_sql("MATCH (x:A)-[*]-(y:B) RETURN y")

    assert caught.value.hint is not None
    assert caught.value.hint.startswith("set Limits(open_path_length=")


def test_an_untyped_bound_past_max_path_length_raises() -> None:
    schema = Schema(nodes=CYCLE.nodes, edges=CYCLE.edges, limits=Limits(max_path_length=3))
    text = "MATCH (x:A)-[*1..4]-(y:B) RETURN y"

    with pytest.raises(LimitExceededError, match="max_path_length is 3"):
        schema.to_sql(text)


def test_two_untyped_walks_in_one_path_are_refused() -> None:
    with pytest.raises(
        UnsupportedCypherError,
        match="two untyped variable-length relationships",
    ):
        CHAIN.to_sql("MATCH (a:Node)-[*1..2]-(b:Node)-[*1..2]-(c:Node) RETURN c")
