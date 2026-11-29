"""Name hints and error text: how a name from the query is answered and echoed.

A hint is built only from declared names and static text, and stays inside the 63-byte budget every
schema name already obeys, so a caller-sized name can never make a caller-sized hint. A token no
declared name could be (one over the byte limit) is answered with its size and never echoed."""

from __future__ import annotations

from collections.abc import Mapping

from cypher2sql._errors import (
    _MAX_SUGGESTION_BYTES,
    bounded_names,
    bounded_text,
    did_you_mean,
)
from cypher2sql._ir import PgType, pg_type
from cypher2sql._schema import (
    Column,
    NodeType,
)


def _text_key(node_type: NodeType, column: str) -> bool:
    """Whether a key column is declared as a text property, so it orders by code point.

    A key column the declaration does not list as a property has no declared type; its own
    column collation then decides the order, so no `COLLATE "C"` is emitted for it.
    """
    return any(
        entry.name == column and pg_type(entry.type) is PgType.TEXT
        for entry in node_type.properties.values()
    )


def _declared_properties_hint(properties: Mapping[str, Column]) -> str | None:
    """An edge's declared properties, in declaration order, inside the 63-byte hint budget."""
    return bounded_names(properties, lead="its properties: ") or None


def _declared_hint(kind: str, declared: tuple[str, ...]) -> str | None:
    """The bounded list of declared names, or `None` when the schema declares none."""
    listed = bounded_names(declared, prefix=":", lead=f"{kind}s: ")
    return bounded_text(listed) or None


def _utf8_size(name: str) -> int | None:
    """`name`'s UTF-8 size in bytes, or `None` when the text cannot be encoded."""
    try:
        return len(name.encode("utf-8"))
    except UnicodeEncodeError:
        return None


def _over_length_hint(name: str) -> str | None:
    """The static hint for a name no declared name could be, or `None` when it could be one.

    Every schema name is at most 63 UTF-8 bytes (`Schema` enforces it), so a longer token cannot
    be suggested or listed; naming its size teaches both limits without echoing it, inside the
    same 63-byte budget as every other name hint.
    """
    size = _utf8_size(name)
    if size is None or size <= _MAX_SUGGESTION_BYTES:
        return None
    return f"declared names are at most {_MAX_SUGGESTION_BYTES} bytes; this one is {size}"


def _name_hint(name: str, kind: str, declared: tuple[str, ...]) -> str | None:
    """The teaching hint for a name from the query that names no declaration.

    A near miss names the suggestion, otherwise the declared names are listed; a name over 63
    bytes gets the static size clause. The suggestion and the list stay inside the 63-byte
    budget.
    """
    over = _over_length_hint(name)
    if over is not None:
        return over
    suggestion = did_you_mean(name, declared, prefix=":")
    hint = suggestion if suggestion is not None else _declared_hint(kind, declared)
    return None if hint is None else bounded_text(hint)


def _property_name_hint(key: str, properties: Mapping[str, Column]) -> str | None:
    """A near-miss property, the declared properties, or the clause for an over-long name."""
    over = _over_length_hint(key)
    if over is not None:
        return over
    return did_you_mean(key, properties) or _declared_properties_hint(properties)
