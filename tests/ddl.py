"""Shared table DDL for the real-PostgreSQL suites.

A suite that needs its own rows should not paste a `CREATE TABLE` string. These helpers write the
statement from an ordered column-type map, double quote every identifier, add a collation where a
test is about collation, express a foreign key as a named constraint, and keep every inserted
value a bound parameter. `tests/_shop.py` builds all of its fixtures through them, so
`tests/test_where.py` and the other `WHERE` suites share one DDL vocabulary with the hardening
matrix instead of carrying copies of the same SQL.

The library's `quote_ident` is deliberately not imported: a test that creates a table must quote
names independently of the code under test, or a quoting bug would hide itself.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping, Sequence

import psycopg

from cypher2sql import NodeType


def quote(name: str) -> str:
    """A PostgreSQL identifier, always double quoted with any `"` doubled."""
    return '"' + name.replace('"', '""') + '"'


def _keys(primary_key: str | Sequence[str] | None) -> tuple[str, ...]:
    if primary_key is None:
        return ()
    if isinstance(primary_key, str):
        return (primary_key,)
    return tuple(primary_key)


def foreign_key(columns: str | Sequence[str], table: str, target: str | Sequence[str]) -> str:
    """A `FOREIGN KEY (…) REFERENCES …` table constraint, every name quoted."""
    local = ", ".join(quote(column) for column in _keys(columns))
    remote = ", ".join(quote(column) for column in _keys(target))
    return f"FOREIGN KEY ({local}) REFERENCES {quote(table)} ({remote})"


def create_table(
    db: psycopg.Connection[tuple[object, ...]],
    table: str,
    columns: Mapping[str, str],
    *,
    primary_key: str | Sequence[str] | None = None,
    collation: Mapping[str, str] | None = None,
    constraints: Iterable[str] = (),
) -> None:
    """`CREATE TABLE` from a column → SQL type map, in declaration order.

    `collation` maps a column name to a collation name; the column is declared
    `COLLATE "<name>"`, which is how a test builds a case-insensitive or code-point column.
    """
    collations = collation or {}
    unknown = set(collations) - set(columns)
    if unknown:
        raise ValueError(f"collation given for undeclared columns: {sorted(unknown)}")
    definitions = []
    for name, sql_type in columns.items():
        definition = f"{quote(name)} {sql_type}"
        if name in collations:
            definition += f" COLLATE {quote(collations[name])}"
        definitions.append(definition)
    keys = _keys(primary_key)
    if keys:
        definitions.append(f"PRIMARY KEY ({', '.join(quote(column) for column in keys)})")
    definitions.extend(constraints)
    db.execute(f"CREATE TABLE {quote(table)} ({', '.join(definitions)})")


def create_node_table(
    db: psycopg.Connection[tuple[object, ...]],
    node: NodeType,
    columns: Mapping[str, str],
    *,
    collation: Mapping[str, str] | None = None,
    constraints: Iterable[str] = (),
) -> None:
    """`node`'s table, with the node's declared key as the primary key."""
    create_table(
        db,
        node.table,
        columns,
        primary_key=node.key,
        collation=collation,
        constraints=constraints,
    )


def insert_rows(
    db: psycopg.Connection[tuple[object, ...]],
    table: str,
    rows: Iterable[Sequence[object]],
    *,
    columns: Sequence[str] = (),
) -> None:
    """Insert rows as bound parameters, optionally naming the target columns."""
    materialised = [tuple(row) for row in rows]
    if not materialised:
        return
    head = ""
    width = len(materialised[0])
    if columns:
        names = tuple(columns)
        head = f" ({', '.join(quote(column) for column in names)})"
        width = len(names)
    placeholders = ", ".join(["%s"] * width)
    sql = f"INSERT INTO {quote(table)}{head} VALUES ({placeholders})"  # noqa: S608  # names quoted, values bound
    with db.cursor() as cursor:
        cursor.executemany(sql, materialised)


def create_collation(
    db: psycopg.Connection[tuple[object, ...]],
    name: str,
    *,
    provider: str,
    locale: str,
    deterministic: bool | None = None,
) -> None:
    """`CREATE COLLATION`; the caller decides what to do when this server cannot provide it."""
    parts = [f"provider = {provider}", f"locale = {_literal(locale)}"]
    if deterministic is not None:
        parts.append(f"deterministic = {'true' if deterministic else 'false'}")
    db.execute(f"CREATE COLLATION {quote(name)} ({', '.join(parts)})")


def create_case_insensitive_collation(
    db: psycopg.Connection[tuple[object, ...]], name: str
) -> None:
    """A nondeterministic ICU collation under which `'FR'` and `'fr'` compare equal.

    A server that cannot provide it, or one where the collation does not fold case, fails loudly:
    a case-insensitive test whose column is not case-insensitive would prove nothing.
    """
    try:
        create_collation(db, name, provider="icu", locale="und-u-ks-level1", deterministic=False)
    except psycopg.Error as error:
        raise RuntimeError(
            "this PostgreSQL cannot create the nondeterministic ICU collation "
            f"und-u-ks-level1 ({str(error).splitlines()[0]}); the case-insensitive matrix must "
            "not be skipped"
        ) from error
    row = db.execute(f"SELECT 'FR'::text = 'fr'::text COLLATE {quote(name)}").fetchone()
    if row != (True,):
        raise RuntimeError(
            f"collation {name} does not compare 'FR' with 'fr' equal, so the row-diff would be "
            "vacuous"
        )


def _literal(text: str) -> str:
    """A SQL string literal for test-owned text, with `'` doubled."""
    return "'" + text.replace("'", "''") + "'"
