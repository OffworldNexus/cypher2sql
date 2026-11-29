"""Hardening matrix: collation-independent keys, safe identifiers, and predicates that could drop.

Three silent-failure classes are pinned here on real PostgreSQL:

1. **Collation.** The same rows are compared through a deterministic `COLLATE "C"` column, a
   deterministic non-C collation and a nondeterministic case-insensitive ICU collation. `=`,
   `<>`, `<`, `>=`, `IN`, `ENDS WITH`, `STARTS WITH` and `=~` must return the identical
   primary-key set in all three, and a row-diff shows the case-insensitive column *would* have
   matched extra rows without the `COLLATE "C"` the planner writes.
2. **Identifiers.** A 64-byte declared name is refused (never truncated, so two names differing
   only at byte 64 cannot collide), NUL and `%` are refused everywhere a name can be declared,
   quote-heavy declared names are escaped and executable, and a name taken from the query is cut
   to the hint budget in the reason, answered with its size, and never becomes SQL text or a
   parameter.
3. **Silent drops.** A property map matches exactly what the equivalent `WHERE` matches (including
   the empty answer for a null), `IS NULL` asks about the column's NULL rather than an undeclared
   property, label/type selector parameters resolve to declared names only, and an edge's
   direction is part of the match.

The collation fixture fails with a printed reason when this PostgreSQL cannot provide ICU
collations; it never skips, because a skipped matrix proves nothing."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any

import psycopg
import pytest

from cypher2sql import (
    Column,
    CypherSemanticError,
    Edge,
    Limits,
    Node,
    ParameterError,
    Schema,
    SchemaError,
    UnsupportedCypherError,
)
from tests import ddl
from tests._shop import SHOP, ids

# The `shop` fixture lives in `tests/_shop.py`; importing it here makes it available to pytest.
from tests._shop import shop as shop

# ---------------------------------------------------------------- collation matrix


CODE_POINT = Node("CodePointPlace", table="place_c", key="id", properties={"id": int, "name": str})
NON_C = Node("OtherPlace", table="place_other", key="id", properties={"id": int, "name": str})
CASE_INSENSITIVE = Node(
    "CaseInsensitivePlace", table="place_ci", key="id", properties={"id": int, "name": str}
)
PLACES = Schema(nodes=[CODE_POINT, NON_C, CASE_INSENSITIVE])

# `a`, `B`, `C`, `c`, `FR`, `fr` and two suffixed strings: enough for a case-sensitive `=`,
# a case-insensitive `=`, and an ordering in which code points and ICU disagree (`B` < `a` by
# code point, `a` < `B` in English). Row 7 is NULL so a leaked NULL is an extra key.
PLACE_ROWS = (
    (1, "a"),
    (2, "B"),
    (3, "C"),
    (4, "c"),
    (5, "FR"),
    (6, "fr"),
    (7, None),
    (8, "x-FR"),
    (9, "x-fr"),
)

NON_C_COLLATION = "hard_nonc"
CASE_INSENSITIVE_COLLATION = "hard_ci"

# The predicate, the code-point answer, and the values a caller supplied (the caller's value
# only ever appears in `params`; the column is what carries `COLLATE "C"`).
COMPARISONS = (
    pytest.param("= 'FR'", {5}, ("FR",), id="equals"),
    pytest.param("<> 'FR'", {1, 2, 3, 4, 6, 8, 9}, ("FR",), id="not-equals"),
    pytest.param("< 'a'", {2, 3, 5}, ("a",), id="less-than"),
    pytest.param(">= 'a'", {1, 4, 6, 8, 9}, ("a",), id="greater-or-equal"),
    pytest.param("IN ['FR', 'c']", {4, 5}, (["FR", "c"],), id="in"),
    pytest.param("ENDS WITH 'FR'", {5, 8}, ("FR", "FR"), id="ends-with"),
    pytest.param("STARTS WITH 'F'", {5}, ("F",), id="starts-with"),
    pytest.param("=~ 'F.*'", {5}, ("F.*",), id="regex"),
)


def ids_sql(
    connection: psycopg.Connection[tuple[object, ...]],
    sql: str,
    params: tuple[object, ...],
) -> list[Any]:
    """Execute raw SQL and return the sorted first column; used for the unpinned row-diff."""
    return sorted(row[0] for row in connection.execute(sql, params).fetchall())


def _collation_orders_non_c(connection: psycopg.Connection[tuple[object, ...]], name: str) -> bool:
    quoted = ddl.quote(name)
    row = connection.execute(f"SELECT 'a'::text < 'B'::text COLLATE {quoted}").fetchone()
    return row == (True,)


def _create_non_c_collation(connection: psycopg.Connection[tuple[object, ...]]) -> None:
    """A deterministic collation whose order differs from code points, or a loud failure."""
    attempts = (("icu", "en"), ("libc", "en_US.utf8"), ("libc", "en_US"))
    reasons: list[str] = []
    for provider, locale in attempts:
        try:
            ddl.create_collation(connection, NON_C_COLLATION, provider=provider, locale=locale)
        except psycopg.Error as error:
            reasons.append(f"{provider}/{locale}: {str(error).splitlines()[0]}")
            continue
        if _collation_orders_non_c(connection, NON_C_COLLATION):
            return
        reasons.append(f"{provider}/{locale}: orders like code points")
        connection.execute(f"DROP COLLATION {ddl.quote(NON_C_COLLATION)}")
    pytest.fail(
        "no deterministic non-C collation is available on this PostgreSQL, so the "
        f"collation matrix cannot prove anything: {'; '.join(reasons)}"
    )


@pytest.fixture
def places(
    db: psycopg.Connection[tuple[object, ...]],
) -> psycopg.Connection[tuple[object, ...]]:
    """The same nine rows under a C, a non-C and a nondeterministic case-insensitive column."""
    _create_non_c_collation(db)
    try:
        ddl.create_case_insensitive_collation(db, CASE_INSENSITIVE_COLLATION)
    except RuntimeError as error:
        pytest.fail(str(error))
    for node, collation in (
        (CODE_POINT, "C"),
        (NON_C, NON_C_COLLATION),
        (CASE_INSENSITIVE, CASE_INSENSITIVE_COLLATION),
    ):
        ddl.create_node_table(
            db, node, {"id": "int", "name": "text"}, collation={"name": collation}
        )
        ddl.insert_rows(db, node.table, PLACE_ROWS)
    return db


@pytest.mark.parametrize(("predicate", "expected", "params"), COMPARISONS)
def test_the_same_keys_whatever_the_column_collation(
    places: psycopg.Connection[tuple[object, ...]],
    predicate: str,
    expected: set[int],
    params: tuple[object, ...],
) -> None:
    for node in (CODE_POINT, NON_C, CASE_INSENSITIVE):
        query = PLACES.to_sql(f"MATCH (p:{node.label}) WHERE p.name {predicate} RETURN p")
        # Every case goes through a code-point pin, and every value stays a parameter.
        assert 'COLLATE "C"' in query.sql
        assert query.params == params
        assert ids(places, query) == sorted(expected)


def test_collation_comparisons_never_put_a_value_in_the_text(
    places: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = PLACES.to_sql(
        f"MATCH (p:{CASE_INSENSITIVE.label}) WHERE p.name IN ['FR', 'c'] RETURN p"
    )
    assert query.params == (["FR", "c"],)
    assert "'FR'" not in query.sql
    assert "'c'" not in query.sql

    suffix = PLACES.to_sql(
        f"MATCH (p:{CASE_INSENSITIVE.label}) WHERE p.name ENDS WITH 'FR' RETURN p"
    )
    # The suffix test writes the needle twice, and binds it twice; neither is SQL text.
    assert suffix.sql.count("%s") == 2
    assert suffix.params == ("FR", "FR")
    assert "'FR'" not in suffix.sql
    assert ids(places, suffix) == [5, 8]


def test_the_case_insensitive_collation_would_match_extra_rows_without_the_pin(
    places: psycopg.Connection[tuple[object, ...]],
) -> None:
    equality = PLACES.to_sql(f"MATCH (p:{CASE_INSENSITIVE.label}) WHERE p.name = 'FR' RETURN p")
    assert ids(places, equality) == [5]
    unpinned = equality.sql.replace(' COLLATE "C"', "")
    assert unpinned != equality.sql
    assert ids_sql(places, unpinned, equality.params) == [5, 6]

    suffix = PLACES.to_sql(
        f"MATCH (p:{CASE_INSENSITIVE.label}) WHERE p.name ENDS WITH 'FR' RETURN p"
    )
    assert ids(places, suffix) == [5, 8]
    unpinned_suffix = suffix.sql.replace(' COLLATE "C"', "")
    assert ids_sql(places, unpinned_suffix, suffix.params) == [5, 6, 8, 9]

    # The column itself matches case-insensitively, so those extras are the collation's doing.
    raw = places.execute(
        f"SELECT id FROM {ddl.quote(CASE_INSENSITIVE.table)} WHERE name = 'FR' ORDER BY id"  # noqa: S608  # test-owned table name, quoted
    ).fetchall()
    assert [row[0] for row in raw] == [5, 6]


def test_starts_with_and_regex_are_pinned_on_a_nondeterministic_collation(
    places: psycopg.Connection[tuple[object, ...]],
) -> None:
    # STARTS WITH and =~ read the column's characters, so PostgreSQL refuses an unpinned
    # nondeterministic collation. The planner's pin is what makes them answer by code point.
    for predicate, params, expected in (
        ("STARTS WITH 'F'", ("F",), [5]),
        ("=~ 'F.*'", ("F.*",), [5]),
    ):
        query = PLACES.to_sql(
            f"MATCH (p:{CASE_INSENSITIVE.label}) WHERE p.name {predicate} RETURN p"
        )
        assert '(n1."name" COLLATE "C")' in query.sql
        assert query.params == params
        assert ids(places, query) == expected

        unpinned = query.sql.replace(' COLLATE "C"', "")
        with pytest.raises(psycopg.errors.FeatureNotSupported, match="nondeterministic"):
            places.execute(unpinned, query.params)

    contains = PLACES.to_sql(
        f"MATCH (p:{CASE_INSENSITIVE.label}) WHERE p.name CONTAINS 'FR' RETURN p"
    )
    assert 'COLLATE "C"' in contains.sql
    assert ids(places, contains) == [5, 8]


def test_a_column_needle_is_pinned_like_every_other_text_operand(
    places: psycopg.Connection[tuple[object, ...]],
) -> None:
    # `n.name CONTAINS n.part` searches with a needle that is itself a text column on a
    # nondeterministic collation. PostgreSQL today takes the haystack's explicit `"C"` for both
    # `position` and `right(...) = needle`, so the answer would be right even unpinned; the
    # invariant this pins is that *no* text operand follows its column's collation, so a future
    # operand-order rule cannot silently reintroduce case-insensitive matching.
    node = Node(
        "NeedlePlace",
        table="needle_place",
        key="id",
        properties={"id": int, "name": str, "part": str},
    )
    schema = Schema(nodes=[node])
    ddl.create_node_table(
        places,
        node,
        {"id": "int", "name": "text", "part": "text"},
        collation={"name": CASE_INSENSITIVE_COLLATION, "part": CASE_INSENSITIVE_COLLATION},
    )
    # Only the code-point pairs match: `x-FR` CONTAINS `FR` and `x-fr` CONTAINS `fr`.
    ddl.insert_rows(
        places,
        node.table,
        [(1, "x-FR", "FR"), (2, "x-FR", "fr"), (3, "x-fr", "FR"), (4, "x-fr", "fr")],
    )

    cases = (("CONTAINS p.part", 2, [1, 4]), ("ENDS WITH p.part", 3, [1, 4]))
    for predicate, pins, expected in cases:
        query = schema.to_sql(f"MATCH (p:NeedlePlace) WHERE p.name {predicate} RETURN p")
        # The haystack, and the needle (twice for the suffix test), each carry the pin.
        assert query.sql.count('COLLATE "C"') == pins, query.sql
        assert query.params == ()
        assert ids(places, query) == expected


# ---------------------------------------------------------------- text-key edges matrix

# One graph built three times, so the same pattern compiles and runs against a text key stored
# under code-point order, a deterministic non-C collation and a nondeterministic case-insensitive
# one. Every key and foreign-key column of the edge rows carries the collation under test: those
# are the columns a pattern's links and a walk's state compare, so only pinning them keeps the
# answer by code point.
TEXT_EDGE_COLLATIONS = {
    "c": "C",
    "nonc": NON_C_COLLATION,
    "ci": CASE_INSENSITIVE_COLLATION,
}


def _create_text_edge_tables(
    db: psycopg.Connection[tuple[object, ...]], suffix: str, collation: str
) -> Schema:
    """One copy of the text-key graph, its text key and foreign-key columns under `collation`.

    `ACME` and `T1` are exact matches; `bolt` is the foreign-key value of `BOLT` with different
    case and `t3` chains a third tag, so an unpinned compare really adds a key. `T2 -> T3` is the
    exact self-edge hop and `t3 -> T1` is the case-variant one only a case-insensitive compare
    would take.
    """
    brand = Node("TextBrand", table=f"text_brand_{suffix}", key="code", properties={"code": str})
    item = Node(
        "TextItem",
        table=f"text_item_{suffix}",
        key="id",
        properties={"id": int, "brand_code": str},
    )
    tag = Node("TextTag", table=f"text_tag_{suffix}", key="code", properties={"code": str})
    made_by = Edge("MADE_BY", item, brand, target_columns="brand_code")
    tagged = Edge(
        "TAGGED",
        brand,
        tag,
        source_columns="brand_code",
        target_columns="tag_code",
        table=f"text_brand_tag_{suffix}",
        key=("brand_code", "tag_code"),
        properties={"brand_code": str, "tag_code": str},
    )
    linked = Edge(
        "LINKED",
        tag,
        tag,
        source_columns="src",
        target_columns="dst",
        table=f"text_tag_link_{suffix}",
        key=("src", "dst"),
        properties={"src": str, "dst": str},
    )
    ddl.create_node_table(db, brand, {"code": "text"}, collation={"code": collation})
    ddl.create_node_table(
        db,
        item,
        {"id": "int", "brand_code": "text"},
        collation={"brand_code": collation},
    )
    ddl.create_node_table(db, tag, {"code": "text"})
    ddl.create_table(
        db,
        tagged.table,
        {"brand_code": "text", "tag_code": "text"},
        primary_key=("brand_code", "tag_code"),
        collation={"brand_code": collation},
    )
    ddl.create_table(
        db,
        linked.table,
        {"src": "text", "dst": "text"},
        primary_key=("src", "dst"),
        collation={"src": collation},
    )
    ddl.insert_rows(db, brand.table, (("ACME",), ("BOLT",)))
    ddl.insert_rows(db, item.table, ((1, "ACME"), (2, "ACME"), (3, "acme"), (4, "bolt")))
    ddl.insert_rows(db, tag.table, (("T1",), ("T2",), ("T3",)))
    ddl.insert_rows(db, tagged.table, (("ACME", "T1"), ("bolt", "T2")))
    ddl.insert_rows(db, linked.table, (("T2", "T3"), ("t3", "T1")))
    return Schema(
        nodes=[brand, item, tag],
        edges=[made_by, tagged, linked],
        limits=Limits(open_path_length=3),
    )


@pytest.fixture
def text_edges(
    db: psycopg.Connection[tuple[object, ...]],
) -> dict[str, Schema]:
    """The one text-key graph as three schemas, one per collation of its text columns."""
    _create_non_c_collation(db)
    try:
        ddl.create_case_insensitive_collation(db, CASE_INSENSITIVE_COLLATION)
    except RuntimeError as error:
        pytest.fail(str(error))
    return {
        suffix: _create_text_edge_tables(db, suffix, collation)
        for suffix, collation in TEXT_EDGE_COLLATIONS.items()
    }


# The pattern, and the exact keys a code-point comparison yields: the foreign-key edge, a join
# table's text key columns, a bounded expansion, the untyped walk's seed and its step, and a
# typed walk's two hops.
TEXT_EDGE_QUERIES = (
    pytest.param("MATCH (i:TextItem)-[:MADE_BY]->(b:TextBrand) RETURN b", ["ACME"], id="fk-link"),
    pytest.param(
        "MATCH (b:TextBrand)-[:TAGGED]->(t:TextTag) RETURN t", ["T1"], id="join-table-link"
    ),
    pytest.param(
        "MATCH (b:TextBrand)-[:MADE_BY*1..2]-(i:TextItem) RETURN i", [1, 2], id="bounded-expansion"
    ),
    pytest.param(
        "MATCH (b:TextBrand)-[*1..2]-(i:TextItem) RETURN i", [1, 2], id="untyped-walk-seed"
    ),
    pytest.param(
        "MATCH (b:TextBrand)-[*1..2]-(t:TextTag) RETURN t", ["T1"], id="untyped-walk-join-table"
    ),
    pytest.param(
        "MATCH (i:TextItem {id: 1})-[*1..3]-(j:TextItem) RETURN j", [2], id="untyped-walk-step"
    ),
    pytest.param("MATCH (a:TextTag)-[:LINKED*1..2]->(b:TextTag) RETURN b", ["T3"], id="typed-walk"),
)


@pytest.mark.parametrize(("cypher", "expected"), TEXT_EDGE_QUERIES)
def test_text_key_edges_return_the_same_keys_whatever_the_collation(
    text_edges: dict[str, Schema],
    db: psycopg.Connection[tuple[object, ...]],
    cypher: str,
    expected: list[Any],
) -> None:
    for suffix, schema in text_edges.items():
        query = schema.to_sql(cypher)
        assert ids(db, query) == expected, f"{suffix}: {ids(db, query)}"


def test_the_case_insensitive_collation_would_add_text_key_edges_without_the_pins(
    text_edges: dict[str, Schema],
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The row-diff: strip every pin and the same query returns the case-variant rows too. The
    # pinned key set is asserted first, so removing a pin from the planner fails on the keys.
    schema = text_edges["ci"]
    cases = (
        ("MATCH (i:TextItem)-[:MADE_BY]->(b:TextBrand) RETURN b", ["ACME"], ["ACME", "BOLT"]),
        ("MATCH (b:TextBrand)-[:TAGGED]->(t:TextTag) RETURN t", ["T1"], ["T1", "T2"]),
        ("MATCH (b:TextBrand)-[:MADE_BY*1..2]-(i:TextItem) RETURN i", [1, 2], [1, 2, 3, 4]),
        ("MATCH (b:TextBrand)-[*1..2]-(i:TextItem) RETURN i", [1, 2], [1, 2, 3, 4]),
        ("MATCH (i:TextItem {id: 1})-[*1..3]-(j:TextItem) RETURN j", [2], [2, 3]),
        ("MATCH (a:TextTag)-[:LINKED*1..2]->(b:TextTag) RETURN b", ["T3"], ["T1", "T3"]),
    )
    for cypher, pinned, unpinned in cases:
        query = schema.to_sql(cypher)
        assert ids(db, query) == pinned
        stripped = query.sql.replace(' COLLATE "C"', "")
        assert stripped != query.sql
        assert ids_sql(db, stripped, query.params) == unpinned


def test_an_integer_key_join_emits_no_collation(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # The pin is for text keys only: an integer foreign key has no collation to escape.
    for cypher in (
        "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o",
        "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c",
        "MATCH (c:Customer)-[:PLACED*1..2]-(o:Order) RETURN o",
    ):
        assert "COLLATE" not in SHOP.to_sql(cypher).sql
    assert ids(shop, SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o")) == [
        10,
        11,
        12,
    ]


# ---------------------------------------------------------------- identifier matrix

LONG_NAME = "a" * 64


@pytest.mark.parametrize(
    "make",
    [
        pytest.param(lambda: Node(LONG_NAME, table="t", key="id"), id="label"),
        pytest.param(lambda: Node("N", table=LONG_NAME, key="id"), id="table"),
        pytest.param(lambda: Node("N", table="t", key=LONG_NAME), id="key-column"),
        pytest.param(
            lambda: Node("N", table="t", key="id", properties={LONG_NAME: int}),
            id="property-column",
        ),
        pytest.param(lambda: Column(LONG_NAME, int), id="column"),
        pytest.param(lambda: _edge(type=LONG_NAME), id="edge-type"),
        pytest.param(lambda: _edge(source_columns=LONG_NAME), id="edge-source-column"),
        pytest.param(lambda: _edge(key=LONG_NAME), id="edge-key-column"),
        pytest.param(lambda: _edge(table=LONG_NAME, target_columns="order_id"), id="edge-table"),
    ],
)
def test_a_declared_name_of_64_bytes_is_rejected_not_truncated(
    make: Callable[[], object],
) -> None:
    with pytest.raises(SchemaError, match="is 64 bytes; PostgreSQL identifiers are at most 63"):
        make()


def test_names_differing_only_after_the_echo_budget_are_still_rejected() -> None:
    first, second = "a" * 63 + "1", "a" * 63 + "2"
    for name in (first, second):
        with pytest.raises(SchemaError) as caught:
            Node(name, table="t", key="id")
        message = str(caught.value)
        # Validation sees every byte, so neither 64-byte name is accepted; the echo is bounded,
        # so the message names the size rather than the whole input.
        assert "label is 64 bytes" in message
        assert "a" * 64 not in message
    assert Node("a" * 63, table="t", key="id").label == "a" * 63


def _edge(
    *,
    type: str = "PLACED",
    source_columns: str = "customer_id",
    target_columns: str | None = None,
    table: str | None = None,
    key: str | None = None,
) -> Edge:
    """An edge with one name supplied by the caller, so the test can name the position."""
    customer = Node("Customer", table="customer", key="id")
    order = Node("Order", table="order", key="id")
    return Edge(
        type,
        customer,
        order,
        source_columns=source_columns,
        target_columns=target_columns,
        table=table,
        key=key,
    )


@pytest.mark.parametrize(
    ("bad", "reason"),
    [
        pytest.param("a\x00b", "must not contain NUL", id="nul"),
        pytest.param("a%b", "must not contain '%'", id="percent"),
    ],
)
def test_nul_and_percent_are_rejected_wherever_a_declared_name_can_go(
    bad: str, reason: str
) -> None:
    customer = Node("Customer", table="customer", key="id")
    order = Node("Order", table="order", key="id")
    makers: list[Callable[[], object]] = [
        lambda: Node(bad, table="t", key="id"),
        lambda: Node("N", table=bad, key="id"),
        lambda: Node("N", table="t", key=bad),
        lambda: Node("N", table="t", key="id", properties={bad: int}),
        lambda: Column(bad, int),
        lambda: Edge(bad, customer, order, source_columns="customer_id"),
        lambda: Edge("E", customer, order, source_columns=bad),
        lambda: Edge("E", customer, order, key=bad, source_columns="customer_id"),
        lambda: Edge(
            "E",
            customer,
            order,
            table=bad,
            source_columns="customer_id",
            target_columns="order_id",
        ),
    ]
    for make in makers:
        with pytest.raises(SchemaError, match=reason):
            make()


ODD = Node(
    "Odd",
    table='we"ird',
    key='i"d',
    properties={"id": Column('i"d', int), "value": Column('v"al', str)},
)
ODD_SCHEMA = Schema(nodes=[ODD])


def test_quote_heavy_declared_names_are_escaped_and_executable(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A `"` is legal in a PostgreSQL identifier; it is doubled rather than refused, and the
    # doubled form is what runs. (docs/api.md: "quoted in the emitted SQL".)
    ddl.create_node_table(db, ODD, {'i"d': "int", 'v"al': "text"})
    ddl.insert_rows(db, ODD.table, [(1, 'a"b')])

    query = ODD_SCHEMA.to_sql("MATCH (o:Odd) WHERE o.value = 'a\"b' RETURN o")

    assert '"we""ird"' in query.sql
    assert '"i""d"' in query.sql
    assert '"v""al"' in query.sql
    assert 'we"ird' not in query.sql
    assert query.params == ('a"b',)
    assert ids(db, query) == [1]


def test_a_quote_heavy_query_name_is_rejected_not_quoted_into_sql(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A `"` in a name the query supplies is only a lookup key: it must name a declaration
    # exactly, and when it does not, the query fails before any SQL exists.
    for cypher, reason in (
        ('MATCH (c:Customer) WHERE c.`na"me` = 1 RETURN c', "unknown property"),
        ('MATCH (c:`Cus"tomer`) RETURN c', "unknown label"),
    ):
        with pytest.raises(CypherSemanticError, match=reason):
            SHOP.to_sql(cypher)
    assert ids(shop, SHOP.to_sql('MATCH (c:Customer) WHERE c.name = "Ada" RETURN c')) == [1]


def test_a_query_supplied_name_never_becomes_sql_text_or_a_parameter(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    query = SHOP.to_sql(
        "MATCH (c:$kind)-[:$rel]->(o:Order) WHERE c.name = $name RETURN c",
        {"kind": "Customer", "rel": "PLACED", "name": "Ada"},
    )
    # The selectors chose among declared names; only the caller's value is a parameter.
    assert query.params == ("Ada",)
    assert "Customer" not in query.sql
    assert "PLACED" not in query.sql
    assert ids(shop, query) == [1]


@pytest.mark.parametrize(
    ("make", "expected_hint"),
    [
        pytest.param(
            lambda: SHOP.to_sql(f"MATCH (c:{'A' * 64}) RETURN c"),
            "declared names are at most 63 bytes; this one is 64",
            id="label",
        ),
        pytest.param(
            lambda: SHOP.to_sql(f"MATCH (:Customer)-[:{'A' * 64}]-(x) RETURN x"),
            "declared names are at most 63 bytes; this one is 64",
            id="relationship-type",
        ),
        pytest.param(
            lambda: SHOP.to_sql(f"MATCH (c:Customer) WHERE c.{'p' * 64} = 1 RETURN c"),
            "declared names are at most 63 bytes; this one is 64",
            id="property",
        ),
    ],
)
def test_an_over_length_query_name_gets_the_size_clause_not_an_echo(
    make: object, expected_hint: str
) -> None:
    with pytest.raises(CypherSemanticError) as caught:
        make()  # type: ignore[operator]  # a parametrized zero-argument factory
    assert caught.value.hint == expected_hint
    assert "A" * 64 not in caught.value.reason
    assert "p" * 64 not in caught.value.reason
    assert "…" in caught.value.reason


# ---------------------------------------------------------------- silent-drop matrix


EVENT = Node(
    "Event",
    table="event",
    key="id",
    properties={"id": int, "room": str, "host": str},
)
EVENTS = Schema(nodes=[EVENT])

# Room and host are independently NULL: row 1 has both, row 2 a room only, row 3 a host only,
# row 4 neither, so an `IS NULL` that asked the wrong question is visible as an extra/missing key.
EVENT_ROWS = ((1, "A", "ada"), (2, "B", None), (3, None, "ada"), (4, None, None))


@pytest.fixture
def events(
    db: psycopg.Connection[tuple[object, ...]],
) -> psycopg.Connection[tuple[object, ...]]:
    ddl.create_node_table(db, EVENT, {"id": "int", "room": "text", "host": "text"})
    ddl.insert_rows(db, EVENT.table, EVENT_ROWS)
    return db


@pytest.mark.parametrize(
    ("pattern", "where", "expected"),
    [
        pytest.param("{room: 'A'}", "e.room = 'A'", [1], id="one-key"),
        pytest.param(
            "{room: 'A', host: 'ada'}", "e.room = 'A' AND e.host = 'ada'", [1], id="two-keys"
        ),
        pytest.param("{host: null}", "e.host = null", [], id="null-value"),
        pytest.param("{room: $room}", "e.room = $room", [1], id="parameter"),
    ],
)
def test_a_property_map_drops_exactly_what_the_where_drops(
    events: psycopg.Connection[tuple[object, ...]],
    pattern: str,
    where: str,
    expected: list[int],
) -> None:
    parameters = {"room": "A"}
    mapped = EVENTS.to_sql(f"MATCH (e:Event {pattern}) RETURN e", parameters)
    filtered = EVENTS.to_sql(f"MATCH (e:Event) WHERE {where} RETURN e", parameters)

    assert ids(events, mapped) == expected
    assert ids(events, filtered) == expected


def test_an_undeclared_property_is_an_error_never_a_silent_null(
    events: psycopg.Connection[tuple[object, ...]],
) -> None:
    # A property absent from the declaration would mean NULL for every row in Cypher; compiling
    # it to nothing (or to everything) is the silent drop this matrix exists to forbid.
    for cypher in (
        "MATCH (e:Event {zzzz: 'x'}) RETURN e",
        "MATCH (e:Event) WHERE e.zzzz IS NULL RETURN e",
    ):
        with pytest.raises(CypherSemanticError, match="unknown property zzzz on :Event") as caught:
            EVENTS.to_sql(cypher)
        assert caught.value.hint == "its properties: id, room, host"


@pytest.mark.parametrize(
    ("condition", "expected"),
    [
        pytest.param("e.host IS NULL", [2, 4], id="host-null"),
        pytest.param("e.host IS NOT NULL", [1, 3], id="host-not-null"),
        pytest.param("e.room IS NULL", [3, 4], id="room-null"),
        pytest.param("e.room IS NULL OR e.host IS NULL", [2, 3, 4], id="either-null"),
    ],
)
def test_is_null_asks_about_the_columns_null(
    events: psycopg.Connection[tuple[object, ...]], condition: str, expected: list[int]
) -> None:
    query = EVENTS.to_sql(f"MATCH (e:Event) WHERE {condition} RETURN e")
    assert ids(events, query) == expected


def test_a_label_selector_parameter_resolves_to_a_declared_name(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    literal = SHOP.to_sql("MATCH (c:Customer) RETURN c")
    selected = SHOP.to_sql("MATCH (c:$kind) RETURN c", {"kind": "Customer"})
    assert selected.sql == literal.sql
    assert selected.params == ()
    assert ids(shop, selected) == [1, 2, 3, 4]

    rejected = "Custmer"
    with pytest.raises(ParameterError, match="names no declared label: 'Custmer'") as caught:
        SHOP.to_sql("MATCH (c:$kind) RETURN c", {"kind": rejected})
    assert caught.value.hint == "did you mean :Customer?"

    with pytest.raises(ParameterError) as caught:
        SHOP.to_sql("MATCH (c:$kind) RETURN c", {"kind": "A" * 1000})
    assert "A" * 64 not in str(caught.value)
    assert caught.value.hint == "declared names are at most 63 bytes; this one is 1000"

    with pytest.raises(UnsupportedCypherError, match="names several labels"):
        SHOP.to_sql("MATCH (c:$kind) RETURN c", {"kind": ["Customer", "Product"]})


def test_a_relationship_type_selector_parameter_resolves_to_a_declared_name(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    literal = SHOP.to_sql("MATCH (:Customer)-[:PLACED]->(o:Order) RETURN o")
    selected = SHOP.to_sql("MATCH (:Customer)-[:$rel]->(o:Order) RETURN o", {"rel": "PLACED"})
    assert selected.sql == literal.sql
    assert selected.params == ()
    assert ids(shop, selected) == [10, 11, 12]

    with pytest.raises(ParameterError, match="names no declared relationship type: 'PLACES'"):
        SHOP.to_sql("MATCH (:Customer)-[:$rel]->(o:Order) RETURN o", {"rel": "PLACES"})


def test_a_direction_is_part_of_the_match_and_the_empty_answer_is_exact(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    forward = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c")
    reversed_arrow = SHOP.to_sql("MATCH (o:Order)<-[:PLACED]-(c:Customer) RETURN c")
    undirected = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]-(o:Order) RETURN c")

    # The same declared edge written three ways selects the same customers, and Zoe (no order)
    # is absent from every one of them.
    for query in (forward, reversed_arrow, undirected):
        assert ids(shop, query) == [1, 2, 3]
    assert forward.sql == undirected.sql

    empty = SHOP.to_sql("MATCH (c:Customer)-[:PLACED]->(:Order) WHERE c.name = 'Zoe' RETURN c")
    assert ids(shop, empty) == []

    # The reverse direction is not a declared edge: an error, never a silently empty match.
    with pytest.raises(CypherSemanticError, match="does not connect"):
        SHOP.to_sql("MATCH (o:Order)-[:PLACED]->(c:Customer) RETURN c")


def test_a_relationship_property_map_drops_exactly_what_the_where_drops(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    mapped = SHOP.to_sql(
        "MATCH (:Customer)-[:PLACED]->(:Order)-[line:CONTAINS {quantity: 2}]->(p:Product) RETURN p"
    )
    filtered = SHOP.to_sql(
        "MATCH (:Customer)-[:PLACED]->(:Order)-[line:CONTAINS]->(p:Product) "
        "WHERE line.quantity = 2 RETURN p"
    )
    assert ids(shop, mapped) == ["MUG"]
    assert ids(shop, filtered) == ["MUG"]

    with pytest.raises(CypherSemanticError, match="unknown property weight on :CONTAINS") as caught:
        SHOP.to_sql(
            "MATCH (:Customer)-[:PLACED]->(:Order)-[line:CONTAINS {weight: 2}]->(p:Product) "
            "RETURN p"
        )
    assert caught.value.hint == "its properties: quantity"


def test_an_injected_parameter_value_stays_a_parameter(
    shop: psycopg.Connection[tuple[object, ...]],
) -> None:
    payload = "Ada'); DROP TABLE customer; --"
    query = SHOP.to_sql("MATCH (c:Customer) WHERE c.name = $name RETURN c", {"name": payload})
    assert query.params == (payload,)
    assert "DROP TABLE" not in query.sql
    assert ids(shop, query) == []
    # The table is still there and still holds every row.
    assert shop.execute('SELECT count(*) FROM "customer"').fetchone() == (4,)
