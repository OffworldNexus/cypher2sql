"""Shared table DDL for the real-PostgreSQL suites.

A suite that needs its own rows should not paste a `CREATE TABLE` string. These helpers write the
statement from an ordered column-type map, double quote every identifier, add a collation where a
test is about collation, express a foreign key as a named constraint, and keep every inserted
value a bound parameter. `create_shop_tables` goes one level up: it writes the tutorial's shop
(customer, product, `"order"`, order_line, review) with the keys and foreign keys its declaration
implies, and lets a suite replace one table's columns when it needs another column or a nullable
foreign key. Every suite that runs on the shop goes through it, so no module carries its own copy
of that DDL and the shop means one thing everywhere.

The library's `quote_ident` is deliberately not imported: a test that creates a table must quote
names independently of the code under test, or a quoting bug would hide itself.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping, Sequence
from dataclasses import dataclass
from typing import Final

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


@dataclass(frozen=True, slots=True)
class _ShopTable:
    """One shop table: its canonical columns, its key and the foreign keys its row carries.

    `foreign_keys` holds one `(referenced table, local columns, constraint SQL)` triple per named
    constraint, so a table whose end is not part of this fixture is skipped rather than emitted
    against a table that does not exist, and an override that drops a local column is reported
    before PostgreSQL rejects the statement.
    """

    columns: Mapping[str, str]
    primary_key: str | tuple[str, ...]
    foreign_keys: tuple[tuple[str, tuple[str, ...], str], ...] = ()


SHOP_TABLES: Final[tuple[str, ...]] = ("customer", "product", "order", "order_line", "review")

_SHOP: Final[Mapping[str, _ShopTable]] = {
    "customer": _ShopTable({"id": "int", "name": "text NOT NULL", "country": "text"}, "id"),
    "product": _ShopTable({"sku": "text", "price_cents": "int NOT NULL"}, "sku"),
    "order": _ShopTable(
        {"id": "int", "customer_id": "int"},
        "id",
        (("customer", ("customer_id",), foreign_key("customer_id", "customer", "id")),),
    ),
    "order_line": _ShopTable(
        {"order_id": "int", "product_sku": "text", "quantity": "int NOT NULL"},
        ("order_id", "product_sku"),
        (
            ("order", ("order_id",), foreign_key("order_id", "order", "id")),
            ("product", ("product_sku",), foreign_key("product_sku", "product", "sku")),
        ),
    ),
    "review": _ShopTable(
        {"customer_id": "int", "product_sku": "text", "stars": "int NOT NULL"},
        ("customer_id", "product_sku"),
        (
            ("customer", ("customer_id",), foreign_key("customer_id", "customer", "id")),
            ("product", ("product_sku",), foreign_key("product_sku", "product", "sku")),
        ),
    ),
}


def create_shop_tables(
    db: psycopg.Connection[tuple[object, ...]],
    *,
    include: Sequence[str] = SHOP_TABLES,
    customer: Mapping[str, str] | None = None,
    product: Mapping[str, str] | None = None,
    order: Mapping[str, str] | None = None,
    order_line: Mapping[str, str] | None = None,
    review: Mapping[str, str] | None = None,
) -> None:
    """The tutorial's shop tables, in the order their foreign keys require.

    Every table keeps the key and foreign-key constraints its declaration implies. A suite that
    needs another column set — a nullable `customer_id`, a `total`/`reference` pair, no
    `quantity`, an `active` flag — passes that table's column map, which replaces the canonical
    one outright. A foreign key whose local column the override drops, while its referenced table
    is still included, raises `ValueError` instead of emitting a constraint PostgreSQL would
    reject. Tables outside the shop (an employee, a wishlist, a cancellation) stay local
    `create_table` calls next to the fixture that needs them.
    """
    wanted = set(include)
    unknown = wanted - set(SHOP_TABLES)
    if unknown:
        raise ValueError(f"not a shop table: {sorted(unknown)}")
    columns = {
        "customer": customer,
        "product": product,
        "order": order,
        "order_line": order_line,
        "review": review,
    }
    for name in SHOP_TABLES:
        if name not in wanted:
            continue
        table = _SHOP[name]
        declared = columns[name] or table.columns
        constraints: list[str] = []
        for end, local, sql in table.foreign_keys:
            if end not in wanted:
                continue
            dropped = [column for column in local if column not in declared]
            if dropped:
                raise ValueError(
                    f"{name}: the foreign key to {end} needs {dropped}, which the column "
                    "override drops; keep those columns, or leave the table out of include"
                )
            constraints.append(sql)
        create_table(
            db,
            name,
            declared,
            primary_key=table.primary_key,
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
