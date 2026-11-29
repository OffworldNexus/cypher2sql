"""Relationship patterns end to end: directions, groups, uniqueness and join-table properties.

Every test creates real tables, inserts rows that must *not* match (the wrong direction, the other
orientation, the extra row uniqueness forbids), compiles through `Schema.to_sql` and executes the
emitted SQL, asserting the exact set of primary keys. The three tutorial queries are pinned as SQL
snapshots so readability and determinism stay visible. The shared schemas, DDL, fixtures and
helpers live in `_rel_shop`."""

from __future__ import annotations

import psycopg
import pytest

from cypher2sql import (
    CypherSemanticError,
    Edge,
    Limits,
    Node,
    Schema,
    SQLQuery,
)
from tests import ddl
from tests._rel_shop import (
    BASKET,
    FRIENDSHIP,
    ORDER,
    PRODUCT,
    SHOP,
    STAFF,
    keys,
)

# Fixtures shared with the path suite: the redundant aliases keep ruff from reading the imports
# as unused when a test parameter shadows them.
from tests._rel_shop import basket as basket
from tests._rel_shop import people as people
from tests._rel_shop import shop as shop
from tests.helpers import snapshot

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


# ---------------------------------------------------------------- trail keys, never collation


DEPARTURE = Node("Departure", table="departure", key="id", properties={"id": int})
ARRIVAL = Node("Arrival", table="arrival", key="id")
# A join table whose relationship key is a text column, so the walk's trail compares text.
LEG = Edge(
    "LEG",
    DEPARTURE,
    ARRIVAL,
    source_columns="src",
    target_columns="dst",
    table="leg",
    key="code",
    properties={"code": str},
)
LEGS = Schema(nodes=[DEPARTURE, ARRIVAL], edges=[LEG], limits=Limits(open_path_length=2))

# The edge key collation the test needs; created per test in the fresh database.
CASE_INSENSITIVE = "rel_ci"


def test_a_text_trail_key_excludes_only_the_row_the_path_read(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A one-hop walk must not reuse a row, and must not mistake a different row for it.

    An arrival is a walkable-only landing (no leg leaves it), so `LEG*` is a single `EXISTS` over
    one row. Two rows have text keys a case-insensitive collation compares equal while their code
    points differ: the path reads `'fr'`, the walk takes `'FR'`, and `1` must come back. Only the
    code-point pin on both sides of the trail comparison makes that true.
    """
    ddl.create_case_insensitive_collation(db, CASE_INSENSITIVE)
    ddl.create_table(db, "departure", {"id": "int"}, primary_key="id")
    ddl.create_table(db, "arrival", {"id": "int"}, primary_key="id")
    ddl.create_table(
        db,
        "leg",
        {"src": "int", "dst": "int", "code": "text"},
        collation={"code": CASE_INSENSITIVE},
    )
    ddl.insert_rows(db, "departure", [(1,), (2,)])
    ddl.insert_rows(db, "arrival", [(10,)])
    ddl.insert_rows(db, "leg", [(1, 10, "FR"), (2, 10, "fr")])

    query = LEGS.to_sql(
        "MATCH (a:Departure)-[:LEG*]->(b:Arrival)<-[:LEG]-(c:Departure {id: 2}) RETURN a"
    )

    assert '(e1."code" COLLATE "C") <> (r1."code" COLLATE "C")' in query.sql
    assert keys(db, query) == [(1,)]

    # Without the pin the collation makes the two rows look like one, and the walk is refused.
    unpinned = query.sql.replace(' COLLATE "C"', "")
    assert unpinned != query.sql
    assert keys(db, SQLQuery(unpinned, query.params, query.columns)) == []


HUB = Node("Hub", table="hub", key="id", properties={"id": int})
SPOKE = Node("Spoke", table="spoke", key="code", properties={"code": str})
# `hub.spoke_code` is the foreign key and the edge row's key; the edge declares no properties, so
# only `Spoke.code` — the key column it points at — says the column's values are text.
LINK = Edge("LINK", HUB, SPOKE, target_columns="spoke_code", key="spoke_code")
LINKS = Schema(nodes=[HUB, SPOKE], edges=[LINK], limits=Limits(open_path_length=2))


def test_an_fk_carried_text_key_walk_compares_by_code_point(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """Both pattern links of this walk are pinned after the S1 fix, so it matches by code point.

    `g` is hub row 2 (`spoke_code = 'fr'`) and the only spoke is named `'FR'`: with the declared
    link pinned, row 2 no longer joins the spoke, so the walk is unsatisfiable and the answer is
    empty. The old `[(1,)]` was reachable only through the unpinned link, where a
    case-insensitive collation made `'fr'` equal `'FR'` and the trail pin then excluded the walk
    row. The trail pin itself is covered by
    `test_a_text_trail_key_excludes_only_the_row_the_path_read` and
    `test_a_multi_hop_walk_pins_every_text_trail_key`.
    """
    ddl.create_case_insensitive_collation(db, CASE_INSENSITIVE)
    ddl.create_table(
        db,
        "spoke",
        {"code": "text"},
        primary_key="code",
        collation={"code": CASE_INSENSITIVE},
    )
    ddl.create_table(
        db,
        "hub",
        {"id": "int", "spoke_code": "text"},
        primary_key="id",
        collation={"spoke_code": CASE_INSENSITIVE},
        constraints=[ddl.foreign_key("spoke_code", "spoke", "code")],
    )
    ddl.insert_rows(db, "spoke", [("FR",)])
    ddl.insert_rows(db, "hub", [(1, "FR"), (2, "fr")])

    query = LINKS.to_sql("MATCH (h:Hub)-[:LINK*]->(s:Spoke)<-[:LINK]-(g:Hub {id: 2}) RETURN h")

    assert '(e1."spoke_code" COLLATE "C") <> (n3."spoke_code" COLLATE "C")' in query.sql
    assert keys(db, query) == []

    # Removing only the declared link's pins restores the old answer: the walk's own link and the
    # trail stay pinned, so `'fr'` joins `'FR'` and the two hub rows remain different rows.
    # Removing every pin also unpins the trail, which then (correctly) calls the walk row reused
    # and answers empty again, so this row-diff isolates the link pin the S1 fix added.
    link = 'n3."spoke_code" COLLATE "C" = n2."code" COLLATE "C"'
    unpinned = query.sql.replace(link, 'n3."spoke_code" = n2."code"')
    assert unpinned != query.sql
    assert keys(db, SQLQuery(unpinned, query.params, query.columns)) == [(1,)]


def test_an_fk_carried_text_link_pins_both_text_sides(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A link whose row column is an undeclared foreign key pins it from the node key it points at.

    `hub.spoke_code` is the edge row's column and the foreign key into `Spoke.code`; the edge
    declares no properties, so only `Spoke.code` says the column's values are text. The link
    compares the row column with the node key, and both sides run by code point, so `'fr'` does
    not match a spoke named `'FR'`.
    """
    ddl.create_case_insensitive_collation(db, CASE_INSENSITIVE)
    ddl.create_table(
        db,
        "spoke",
        {"code": "text"},
        primary_key="code",
        collation={"code": CASE_INSENSITIVE},
    )
    ddl.create_table(
        db,
        "hub",
        {"id": "int", "spoke_code": "text"},
        primary_key="id",
        collation={"spoke_code": CASE_INSENSITIVE},
        constraints=[ddl.foreign_key("spoke_code", "spoke", "code")],
    )
    ddl.insert_rows(db, "spoke", [("FR",)])
    ddl.insert_rows(db, "hub", [(1, "FR"), (2, "fr")])

    query = LINKS.to_sql("MATCH (h:Hub)-[:LINK]->(s:Spoke) RETURN h")

    assert 'n1."spoke_code" COLLATE "C" = n2."code" COLLATE "C"' in query.sql
    assert keys(db, query) == [(1,)]

    # Without the pin the collation makes the two keys look like one, and row 2 matches too.
    unpinned = query.sql.replace(' COLLATE "C"', "")
    assert unpinned != query.sql
    assert keys(db, SQLQuery(unpinned, query.params, query.columns)) == [(1,), (2,)]


HOP_STOP = Node("HopStop", table="hop_stop", key="code", properties={"code": str})
# A self-looping join table whose key is a text column: the multi-hop trail identity is text.
HOP = Edge(
    "HOP",
    HOP_STOP,
    HOP_STOP,
    source_columns="src",
    target_columns="dst",
    table="hop",
    key="link",
    properties={"link": str},
)
HOPS = Schema(nodes=[HOP_STOP], edges=[HOP], limits=Limits(open_path_length=3))


def test_a_multi_hop_walk_pins_every_text_trail_key(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A `WITH RECURSIVE` walk's trail compares row identities, so every text key is pinned.

    Two hops share the text key `link` on a case-insensitive ICU column and differ only by case,
    so they are two different rows: `'x'` leaves the start row, `'X'` continues from its arrival.
    The second hop must be taken — a walk from `a` reaches both `b` and `c` — and only pinning the
    trail identity in the base seed, the recursive step and the `NOT (… = ANY (trail))` test keeps
    it. Without the pins the second row looks like the first and `c` is lost.
    """
    ddl.create_case_insensitive_collation(db, CASE_INSENSITIVE)
    ddl.create_table(db, "hop_stop", {"code": "text"}, primary_key="code")
    ddl.create_table(
        db,
        "hop",
        {"src": "text", "dst": "text", "link": "text"},
        collation={"link": CASE_INSENSITIVE},
    )
    # The identity is unique by code point, the comparison the walk itself makes; a plain index
    # on the column would reject the two raw-distinct values the case-insensitive search wants.
    db.execute('CREATE UNIQUE INDEX "hop_link_code_point" ON "hop" ("link" COLLATE "C")')
    ddl.insert_rows(db, "hop_stop", [("a",), ("b",), ("c",)])
    ddl.insert_rows(db, "hop", [("a", "b", "x"), ("b", "c", "X")])

    query = HOPS.to_sql("MATCH (s:HopStop)-[:HOP*]->(t:HopStop) WHERE s.code = 'a' RETURN t")

    assert 'ARRAY[ROW((e1."link" COLLATE "C"))]' in query.sql
    assert 'reach1.trail || ROW((e1."link" COLLATE "C"))' in query.sql
    assert 'NOT (ROW((e1."link" COLLATE "C")) = ANY (reach1.trail))' in query.sql
    assert keys(db, query) == [("b",), ("c",)]

    # Without the pin the collation makes the second row look like the first, and `c` is lost.
    unpinned = query.sql.replace(' COLLATE "C"', "")
    assert unpinned != query.sql
    assert keys(db, SQLQuery(unpinned, query.params, query.columns)) == [("b",)]

    # A declared occurrence the path already read seeds the same pinned identity: the anchor
    # exposes that row's key and the base term pins it exactly like the walked row's own key.
    seeded = HOPS.to_sql(
        "MATCH (s:HopStop)-[r:HOP]->(m:HopStop)-[:HOP*]->(t:HopStop) WHERE s.code = 'a' RETURN t"
    )
    assert 'r1."link" AS "k2"' in seeded.sql
    assert 'ROW((e1."link" COLLATE "C")), ROW((a1."k2" COLLATE "C"))' in seeded.sql
    assert keys(db, seeded) == [("c",)]
