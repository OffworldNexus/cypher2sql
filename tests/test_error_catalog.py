"""The documented error catalog, proven against a representative trigger.

`docs/api-semantics.md` carries a machine-readable table between `<!-- error-catalog -->` markers;
`docs/api.md` keeps the exception hierarchy. This module parses the catalog, runs one trigger per
documented message key, and checks the documented shape: the public exception type, a one-line
non-empty `reason`, 1-based `line`/`column`, a `span` inside the query text, and a `hint` that
matches the documented pattern. Every example is also an executable `python` fence of
`docs/api-semantics.md`, so `tests/test_docs.py` runs it in `make check`.

Adding a message to the catalog without a trigger here, or a trigger without a documented row,
fails this file; the table and the checked behaviour cannot drift apart.
"""

from __future__ import annotations

import re
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path

import pytest

from cypher2sql import (
    Column,
    Cypher2SQLError,
    CypherSemanticError,
    CypherSyntaxError,
    Edge,
    LimitExceededError,
    Limits,
    Node,
    ParameterError,
    QueryError,
    Schema,
    SchemaError,
    UnsupportedCypherError,
)
from cypher2sql._errors import _MAX_SCHEMA_MESSAGE_BYTES
from tests.test_docs import BLOCKS, REPO

API_DOC = Path("docs/api.md")
CATALOG_DOC = Path("docs/api-semantics.md")
_CATALOG_OPEN = "<!-- error-catalog -->"
_CATALOG_CLOSE = "<!-- /error-catalog -->"

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
ORDER = Node("Order", table="order", key="id")
SHOP = Schema(nodes=[CUSTOMER, ORDER])
PLACED = Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")
EDGED = Schema(nodes=[CUSTOMER, ORDER], edges=[PLACED])
PRODUCT = Node(
    "Product",
    table="product",
    key="sku",
    properties={"price": Column("price_cents", int), "weight": Column("weight_grams", float)},
)
MIXED = Schema(nodes=[PRODUCT])


@dataclass(frozen=True, slots=True)
class CatalogRow:
    """One documented exception, message key, hint shape and executable example."""

    type: str
    key: str
    hint: str
    example: str


def _raised(run: Callable[[], object]) -> Cypher2SQLError:
    with pytest.raises(Cypher2SQLError) as caught:
        run()
    return caught.value


#: key -> (the query text errors point into, or None for a SchemaError, trigger).
_TRIGGERS: dict[str, tuple[str | None, Callable[[], object]]] = {
    "expected-token": (
        "MATCH (c:Customer RETURN c",
        lambda: SHOP.to_sql("MATCH (c:Customer RETURN c"),
    ),
    "unknown-label": (
        "MATCH (c:Custmer) RETURN c",
        lambda: SHOP.to_sql("MATCH (c:Custmer) RETURN c"),
    ),
    "unknown-property": (
        "MATCH (c:Customer {countri: 'FR'}) RETURN c",
        lambda: SHOP.to_sql("MATCH (c:Customer {countri: 'FR'}) RETURN c"),
    ),
    "unknown-variable": (
        "MATCH (c:Customer) RETURN x",
        lambda: SHOP.to_sql("MATCH (c:Customer) RETURN x"),
    ),
    "ambiguous-node-type": ("MATCH (c) RETURN c", lambda: SHOP.to_sql("MATCH (c) RETURN c")),
    "unknown-relationship": (
        "MATCH (c:Customer)-[:LIKES]->(o:Order) RETURN c",
        lambda: EDGED.to_sql("MATCH (c:Customer)-[:LIKES]->(o:Order) RETURN c"),
    ),
    "unsupported-write": (
        "CREATE (c:Customer {name: 'Ada'})",
        lambda: SHOP.to_sql("CREATE (c:Customer {name: 'Ada'})"),
    ),
    "unsupported-order": (
        "MATCH (c:Customer) RETURN c ORDER BY c.name",
        lambda: SHOP.to_sql("MATCH (c:Customer) RETURN c ORDER BY c.name"),
    ),
    "mixed-property-types": (
        "MATCH (p:Product) WHERE p.price = p.weight RETURN p",
        lambda: MIXED.to_sql("MATCH (p:Product) WHERE p.price = p.weight RETURN p"),
    ),
    "missing-parameter": (
        "MATCH (c:Customer {country: $country}) RETURN c",
        lambda: SHOP.to_sql("MATCH (c:Customer {country: $country}) RETURN c"),
    ),
    "parameter-type": (
        "MATCH (c:Customer {country: $country}) RETURN c",
        lambda: SHOP.to_sql(
            "MATCH (c:Customer {country: $country}) RETURN c", {"country": b"SECRET"}
        ),
    ),
    "selector-unknown-label": (
        "MATCH (c:$kind) RETURN c",
        lambda: SHOP.to_sql("MATCH (c:$kind) RETURN c", {"kind": "Xyzzy"}),
    ),
    "query-too-long": (
        "MATCH (c:Customer) RETURN c",
        lambda: Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_query_length=10)).to_sql(
            "MATCH (c:Customer) RETURN c"
        ),
    ),
    "nesting-too-deep": (
        "MATCH (c:Customer) WHERE (((c.name = 'x'))) RETURN c",
        lambda: Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_nesting=2)).to_sql(
            "MATCH (c:Customer) WHERE (((c.name = 'x'))) RETURN c"
        ),
    ),
    "pattern-too-large": (
        "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c",
        lambda: Schema(nodes=[CUSTOMER, ORDER], limits=Limits(max_pattern_size=1)).to_sql(
            "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c"
        ),
    ),
    "edge-no-side": (None, lambda: Edge("PLACED", CUSTOMER, ORDER)),
    "invalid-identifier": (None, lambda: Node("a" * 4096, table="t", key="id")),
    "duplicate-label": (None, lambda: Schema(nodes=[CUSTOMER, CUSTOMER])),
    "limits-not-positive": (None, lambda: Limits(max_query_length=0)),
}

#: The public classes the hierarchy documents, by the name the catalog uses.
_ERROR_TYPES = {
    error_type.__name__: error_type
    for error_type in (
        Cypher2SQLError,
        SchemaError,
        QueryError,
        CypherSyntaxError,
        CypherSemanticError,
        UnsupportedCypherError,
        ParameterError,
        LimitExceededError,
    )
}

#: The two bases are never raised on their own.
_ABSTRACT_TYPES = frozenset({"Cypher2SQLError", "QueryError"})


def _strip_cell(cell: str) -> str:
    cell = cell.strip()
    if cell.startswith("`") and cell.endswith("`") and len(cell) >= 2:
        return cell[1:-1]
    return cell


def _parse_catalog() -> tuple[CatalogRow, ...]:
    lines = (REPO / CATALOG_DOC).read_text(encoding="utf-8").splitlines()
    try:
        start = lines.index(_CATALOG_OPEN)
        end = lines.index(_CATALOG_CLOSE, start)
    except ValueError:  # pragma: no cover - the document is part of this test's contract
        pytest.fail(
            f"{CATALOG_DOC} must delimit the error catalog with {_CATALOG_OPEN} / {_CATALOG_CLOSE}"
        )
    rows: list[CatalogRow] = []
    for line in lines[start + 1 : end]:
        if not line.startswith("|"):
            continue
        cells = [_strip_cell(cell) for cell in line.strip().strip("|").split("|")]
        if len(cells) != 4:
            pytest.fail(f"{CATALOG_DOC}: a catalog row has {len(cells)} cells, not 4: {line!r}")
        if cells[0] in {"Type", "---"} or set(cells[0]) <= {"-", ":", " "}:
            continue
        rows.append(CatalogRow(*cells))
    return tuple(rows)


def _documented_types() -> set[str]:
    """The class names in the `## Errors` hierarchy tree."""
    lines = (REPO / API_DOC).read_text(encoding="utf-8").splitlines()
    start = lines.index("## Errors")
    opening = next(index for index in range(start, len(lines)) if lines[index].strip() == "```text")
    closing = next(
        index for index in range(opening + 1, len(lines)) if lines[index].strip() == "```"
    )
    found: set[str] = set()
    for line in lines[opening + 1 : closing]:
        match = re.search(r"(?:├──|└──|^)\s*([A-Za-z][A-Za-z0-9_]*)", line)
        if match is not None:
            found.add(match.group(1))
    return found


_ROWS = _parse_catalog()
_BY_KEY = {row.key: row for row in _ROWS}


def test_the_catalog_covers_every_documented_concrete_type() -> None:
    documented = _documented_types()
    catalogued = {row.type for row in _ROWS}

    assert catalogued <= documented
    assert documented - _ABSTRACT_TYPES <= catalogued
    assert [row.key for row in _ROWS] == list(dict.fromkeys(row.key for row in _ROWS))
    assert set(_TRIGGERS) == set(_BY_KEY)


@pytest.mark.parametrize("row", _ROWS, ids=[row.key for row in _ROWS])
def test_every_documented_message_matches_its_shape(row: CatalogRow) -> None:
    query, trigger = _TRIGGERS[row.key]

    error = _raised(trigger)

    assert type(error) is _ERROR_TYPES[row.type]
    if isinstance(error, QueryError):
        assert error.reason
        assert "\n" not in error.reason
        assert query is not None
        start, end = error.span
        assert error.line >= 1
        assert error.column >= 1
        assert 0 <= start <= end <= len(query)
        line_start = query.rfind("\n", 0, start) + 1
        assert error.line == query.count("\n", 0, line_start) + 1
        assert error.column == start - line_start + 1
        if row.hint == "none":
            assert error.hint is None
        else:
            assert error.hint is not None
            assert re.search(row.hint, error.hint) is not None
    else:
        assert isinstance(error, SchemaError)
        assert str(error)
        assert "\n" not in str(error)
        assert len(str(error)) <= _MAX_SCHEMA_MESSAGE_BYTES
        assert query is None
        assert row.hint == "none"


def test_every_catalog_example_is_an_executable_api_fence() -> None:
    """Each example is a substring of a python fence in api-semantics.md that test_docs runs."""
    fences = [
        block.body for block in BLOCKS if block.path == CATALOG_DOC and block.language == "python"
    ]

    missing = [row.key for row in _ROWS if not any(row.example in body for body in fences)]

    assert missing == []
