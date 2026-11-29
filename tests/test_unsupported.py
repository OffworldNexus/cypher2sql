"""The canonical unsupported surface: one table, one hint per construct, never a bare syntax error.

`docs/api.md`'s "Not supported in 0.1.0" table is generated from `cypher2sql._unsupported`, so a
construct cannot be documented without a refusal and a refusal cannot exist without a row. Every
row is probed through `Schema.to_sql` against a tiny schema: the refusal is an
`UnsupportedCypherError` carrying **that row's** `hint_for(key)`, so `api.md`'s promise ("a hint,
never a bare syntax error") and the single-source contract are both executable.
"""

from __future__ import annotations

from pathlib import Path

import pytest

from cypher2sql import Edge, Node, Schema, UnsupportedCypherError
from cypher2sql._unsupported import UNSUPPORTED, hint_for, markdown_table

REPO = Path(__file__).resolve().parent.parent
API = REPO / "docs" / "api.md"

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
ORDER = Node("Order", table="order", key="id", properties={"total": int})
SHOP = Schema(
    nodes=[CUSTOMER, ORDER],
    edges=[Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")],
)
PARAMS: dict[str, object] = {"xs": [1], "rows": [1]}

C = "MATCH (c:Customer) "

#: At least one query per documented row, each valid Cypher this compiler must refuse.
PROBES: tuple[tuple[str, str], ...] = (
    ("projection", C + "RETURN *"),
    ("projection", C + "RETURN c.name"),
    ("projection", C + "RETURN c, c"),
    ("projection", "MATCH (c:Customer)-[r:PLACED]->(o:Order) RETURN r"),
    ("aggregation", C + "RETURN count(*)"),
    ("aggregation", C + "RETURN sum(c.total)"),
    ("function-call", C + "RETURN date()"),
    ("function-call", C + "WHERE size(c.name) = 1 RETURN c"),
    ("list-index", C + "RETURN c[0]"),
    ("list-index", C + "RETURN c[0..2]"),
    ("comprehension", C + "WHERE [x IN $xs | x] = [1] RETURN c"),
    ("comprehension", C + "WHERE [(a)-->(b) | b] = [1] RETURN c"),
    ("with-projection", C + "WITH * RETURN c"),
    ("with-projection", C + "WITH c.name AS n RETURN c"),
    ("with-projection", C + "WITH count(c) AS n RETURN c"),
    ("with-order", C + "WITH c ORDER BY c.name RETURN c"),
    ("with-order", C + "WITH c SKIP 1 RETURN c"),
    ("with-order", C + "WITH c LIMIT 1 RETURN c"),
    ("order-by", C + "RETURN c ORDER BY c.name"),
    ("order-by", C + "RETURN c ORDER BY c + 1"),
    ("named-path", "MATCH p = (c:Customer)-[:PLACED]->(o:Order) RETURN c"),
    ("case", C + "RETURN CASE WHEN c.name = 'a' THEN c ELSE c END"),
    ("map-literal", C + "WHERE c.name = {a: 1} RETURN c"),
    ("unwind", "UNWIND $rows AS row RETURN row"),
    ("union", C + "RETURN c UNION " + C + "RETURN c"),
    ("call", "CALL { MATCH (c:Customer) RETURN c } RETURN c"),
    ("call", "CALL db.labels()"),
    ("foreach", "FOREACH (x IN $xs | CREATE (:Customer))"),
    ("write", "CREATE (c:Customer {name: 'a'})"),
    ("write", "MERGE (c:Customer {name: 'a'})"),
    ("write", C + "SET c.name = 'a'"),
    ("write", C + "DELETE c"),
    ("write", C + "REMOVE c.name"),
)


def test_api_table_is_the_canonical_unsupported_list() -> None:
    text = API.read_text(encoding="utf-8")
    section = text[text.index("### Not supported in 0.1.0") :]
    table = section[
        section.index("| You write") : section.index("\n\n", section.index("| You write"))
    ]
    assert table == markdown_table(), (
        "docs/api.md's Not supported table drifted from cypher2sql._unsupported; "
        "edit the module and regenerate the table"
    )


def test_every_row_promises_a_hint_and_every_construct_has_a_probe() -> None:
    assert [item.key for item in UNSUPPORTED if not item.hint] == [], (
        "api.md promises every refused construct a hint; this row has none"
    )
    assert {key for key, _ in PROBES} == {item.key for item in UNSUPPORTED}, (
        "a documented construct has no probe, or a probe names a construct the table lacks"
    )


@pytest.mark.parametrize(("key", "text"), PROBES, ids=[text for _, text in PROBES])
def test_a_documented_construct_is_refused_with_its_own_hint(key: str, text: str) -> None:
    with pytest.raises(UnsupportedCypherError) as caught:
        SHOP.to_sql(text, PARAMS)

    assert caught.value.hint == hint_for(key), f"{key}: {text}"
