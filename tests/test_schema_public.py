"""The documented public surface and the frozen value a compiled query is."""

from __future__ import annotations

from dataclasses import FrozenInstanceError

import pytest

import cypher2sql
from cypher2sql import SQLQuery

PUBLIC_NAMES = frozenset(
    {
        "Column",
        "Cypher2SQLError",
        "CypherSemanticError",
        "CypherSyntaxError",
        "Edge",
        "EdgeType",
        "LimitExceededError",
        "Limits",
        "Node",
        "NodeType",
        "ParameterError",
        "PropertyType",
        "QueryError",
        "SQLQuery",
        "Schema",
        "SchemaError",
        "TemplateLike",
        "UnsupportedCypherError",
    }
)


# ---------------------------------------------------------------- public surface


def test_all_is_the_documented_public_surface() -> None:
    assert frozenset(cypher2sql.__all__) == PUBLIC_NAMES
    assert len(cypher2sql.__all__) == len(PUBLIC_NAMES)
    leaked = {
        name for name in dir(cypher2sql) if not name.startswith("_") and name not in PUBLIC_NAMES
    }
    assert leaked == set()


def test_sqlquery_is_a_frozen_value() -> None:
    query = SQLQuery(sql="SELECT 1", params=(), columns=("id",))

    assert (query.sql, query.params, query.columns) == ("SELECT 1", (), ("id",))
    with pytest.raises(FrozenInstanceError, match="cannot assign to field 'sql'"):
        query.sql = "SELECT 2"  # type: ignore[misc]  # proving a compiled query cannot be forged
