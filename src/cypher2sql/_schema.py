"""Schema declarations: node and edge types, columns, and the validated `Schema`."""

from __future__ import annotations

import importlib
import sys
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from types import MappingProxyType
from typing import TYPE_CHECKING, Any, Protocol, cast, get_args, runtime_checkable
from uuid import UUID

from ._errors import SchemaError, bounded_text
from ._lexer import lex
from ._limits import Limits, _copy_limits
from ._template import TemplateLike

if TYPE_CHECKING:
    if sys.version_info >= (3, 14):
        from string.templatelib import Template
    else:
        # No `string.templatelib` before 3.14; `SQLQuery.to_template()` raises before it is built.
        Template = Any

type PropertyType = (
    type[str]
    | type[int]
    | type[float]
    | type[bool]
    | type[Decimal]
    | type[date]
    | type[datetime]
    | type[UUID]
)

# Derived from `PropertyType` itself so the accepted classes, the error text and the alias agree.


def _property_type_label(value: object) -> str:
    """A property type as documented: `str`, `decimal.Decimal`, `datetime.date`, ..."""
    if not isinstance(value, type):
        return repr(value)
    if value.__module__ == "builtins":
        return value.__name__
    return f"{value.__module__}.{value.__qualname__}"


_PROPERTY_TYPES: tuple[type[object], ...] = tuple(
    get_args(argument)[0] for argument in get_args(PropertyType.__value__)
)

_PROPERTY_TYPE_NAMES = tuple(_property_type_label(kind) for kind in _PROPERTY_TYPES)
_PROPERTY_TYPE_HELP = "{} or {}".format(
    ", ".join(_PROPERTY_TYPE_NAMES[:-1]), _PROPERTY_TYPE_NAMES[-1]
)

_MAX_IDENTIFIER_BYTES = 63


@dataclass(frozen=True, slots=True)
class Column:
    """A property's column: `Column("price_cents", int)` renames `price` to `price_cents`."""

    name: str
    type: PropertyType

    def __post_init__(self) -> None:
        prefix = _column_prefix(self.name)
        _require_identifier(self.name, "name", prefix)
        _require_property_type(self.type, prefix)


@runtime_checkable
class NodeType(Protocol):
    """What `Schema` needs from a node declaration; `Node` is the shipped implementation."""

    @property
    def label(self) -> str:
        """The Cypher label, matched exactly and case-sensitively."""
        ...

    @property
    def table(self) -> str:
        """The table whose rows are the nodes."""
        ...

    @property
    def key(self) -> tuple[str, ...]:
        """The primary-key columns, in key order."""
        ...

    @property
    def properties(self) -> Mapping[str, Column]:
        """Every property the query may name, mapped to the column that holds it."""
        ...


@runtime_checkable
class EdgeType(Protocol):
    """What `Schema` needs from an edge declaration; `Edge` is the shipped implementation."""

    @property
    def type(self) -> str:
        """The Cypher relationship type."""
        ...

    @property
    def source(self) -> NodeType:
        """The node type the relationship starts at."""
        ...

    @property
    def target(self) -> NodeType:
        """The node type the relationship ends at."""
        ...

    @property
    def table(self) -> str:
        """The table holding one row per relationship."""
        ...

    @property
    def source_columns(self) -> tuple[str, ...]:
        """The columns holding the source's key."""
        ...

    @property
    def target_columns(self) -> tuple[str, ...]:
        """The columns holding the target's key."""
        ...

    @property
    def key(self) -> tuple[str, ...]:
        """The columns that name one relationship row."""
        ...

    @property
    def properties(self) -> Mapping[str, Column]:
        """Every property a relationship may name, mapped to the column that holds it."""
        ...


@dataclass(frozen=True, slots=True, init=False)
class Node:
    """One table whose rows are nodes with one label."""

    label: str
    table: str
    key: tuple[str, ...]
    properties: Mapping[str, Column]

    def __init__(
        self,
        label: str,
        *,
        table: str,
        key: str | tuple[str, ...],
        properties: Mapping[str, PropertyType | Column] | None = None,
    ) -> None:
        prefix = _node_prefix(label)
        # The label becomes a SQL text literal (a walk's node identity), never a bare token.
        _require_identifier(label, "label", prefix)
        _require_identifier(table, "table", prefix)
        key_columns = _column_tuple(key, "key", prefix)
        if not key_columns:
            raise SchemaError(f"{prefix}: key must not be empty")
        for column in key_columns:
            _require_identifier(column, f'key column "{_shown(column)}"', prefix)
        object.__setattr__(self, "label", label)
        object.__setattr__(self, "table", table)
        object.__setattr__(self, "key", key_columns)
        object.__setattr__(self, "properties", _properties(properties, prefix))


@dataclass(frozen=True, slots=True, init=False)
class Edge:
    """`(source)-[:type]->(target)`, stored as `(table, source_columns, target_columns)`."""

    type: str
    source: NodeType
    target: NodeType
    table: str
    source_columns: tuple[str, ...]
    target_columns: tuple[str, ...]
    key: tuple[str, ...]
    properties: Mapping[str, Column]

    def __init__(
        self,
        type: str,
        source: NodeType,
        target: NodeType,
        *,
        source_columns: str | tuple[str, ...] | None = None,
        target_columns: str | tuple[str, ...] | None = None,
        table: str | None = None,
        properties: Mapping[str, PropertyType | Column] | None = None,
        key: str | tuple[str, ...] | None = None,
    ) -> None:
        prefix = _edge_prefix(type, source, target)
        # The type becomes a SQL text literal in a walk's trail tag, never a bare token.
        _require_identifier(type, "type", prefix)
        source_columns = _column_tuple(source_columns, "source_columns", prefix)
        target_columns = _column_tuple(target_columns, "target_columns", prefix)
        if not source_columns and not target_columns:
            raise SchemaError(
                f"{prefix}: name source_columns (foreign key in {_shown(target.label)}'s table), "
                f"target_columns (foreign key in {_shown(source.label)}'s table), or both with "
                "table= (join table)"
            )
        table, source_columns, target_columns = _resolve_table(
            prefix, source, target, source_columns, target_columns, table
        )
        _require_identifier(table, "table", prefix)
        for column in source_columns:
            _require_identifier(column, f'source_columns entry "{_shown(column)}"', prefix)
        for column in target_columns:
            _require_identifier(column, f'target_columns entry "{_shown(column)}"', prefix)
        _require_same_width(prefix, "source_columns", source_columns, source)
        _require_same_width(prefix, "target_columns", target_columns, target)
        if key is None:
            key_columns = tuple(dict.fromkeys((*source_columns, *target_columns)))
        else:
            key_columns = _column_tuple(key, "key", prefix)
        if not key_columns:
            raise SchemaError(f"{prefix}: key must not be empty")
        for column in key_columns:
            _require_identifier(column, f'key column "{_shown(column)}"', prefix)
        object.__setattr__(self, "type", type)
        object.__setattr__(self, "source", source)
        object.__setattr__(self, "target", target)
        object.__setattr__(self, "table", table)
        object.__setattr__(self, "source_columns", source_columns)
        object.__setattr__(self, "target_columns", target_columns)
        object.__setattr__(self, "key", key_columns)
        object.__setattr__(self, "properties", _properties(properties, prefix))


@dataclass(frozen=True, slots=True)
class SQLQuery:
    """One `SELECT` over the schema, its bound parameters, and the key column names."""

    sql: str
    params: tuple[object, ...]
    columns: tuple[str, ...]

    def to_template(self) -> Template:
        """This query as a PEP 750 `Template`, to nest into a psycopg ≥ 3.3 t-string query.

        Built from an emitted query: `sql` carries one `%s` per param and no other `%`; `%%`,
        if ever emitted for a literal `%`, becomes `%`. Each `%s` becomes one `Interpolation`
        carrying `params[i]`, in textual order, and no value ever becomes text. The result is
        deterministic — the same `SQLQuery` always yields the same `.strings` and interpolation
        values. Needs Python 3.14; below it, this raises `RuntimeError`.
        """
        if sys.version_info < (3, 14):
            version = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
            raise RuntimeError(
                "SQLQuery.to_template() requires Python 3.14 (PEP 750 t-strings); this is "
                f"Python {version}. Use q.sql with q.params instead."
            )
        templatelib = importlib.import_module("string.templatelib")
        parts: list[object] = []
        buffer: list[str] = []
        bound = 0
        index = 0
        while index < len(self.sql):
            if self.sql.startswith("%s", index):
                parts.append("".join(buffer))
                buffer.clear()
                parts.append(templatelib.Interpolation(self.params[bound], f"q.params[{bound}]"))
                bound += 1
                index += 2
            elif self.sql.startswith("%%", index):
                buffer.append("%")
                index += 2
            else:
                buffer.append(self.sql[index])
                index += 1
        parts.append("".join(buffer))
        template: Template = templatelib.Template(*parts)
        return template


@dataclass(frozen=True, slots=True, init=False)
class Schema:
    """Your validated graph view of the database; copies every declaration at construction."""

    nodes: tuple[Node, ...]
    edges: tuple[Edge, ...]
    limits: Limits

    def __init__(
        self,
        *,
        nodes: Iterable[NodeType],
        edges: Iterable[EdgeType] = (),
        limits: Limits = Limits(),  # noqa: B008  # frozen; docs/api.md shows Limits() verbatim
    ) -> None:
        copied_limits = _copy_limits(limits)
        declared_nodes = list(nodes)
        copied_nodes = tuple(
            Node(node.label, table=node.table, key=node.key, properties=node.properties)
            for node in declared_nodes
        )
        labels: set[str] = set()
        for node in copied_nodes:
            if node.label in labels:
                raise SchemaError(f"Schema: duplicate node label {_shown(node.label)}")
            labels.add(node.label)
        copied_by_identity = {
            id(original): copy for original, copy in zip(declared_nodes, copied_nodes, strict=True)
        }
        copied_edges: list[Edge] = []
        identities: set[tuple[str, str, str]] = set()
        for edge in edges:
            source = copied_by_identity.get(id(edge.source))
            target = copied_by_identity.get(id(edge.target))
            if source is None or target is None:
                raise SchemaError(
                    f"Schema: edge {_shown(edge.type)} has an endpoint that is not in nodes"
                )
            copied = Edge(
                edge.type,
                source,
                target,
                source_columns=edge.source_columns,
                target_columns=edge.target_columns,
                table=edge.table,
                properties=edge.properties,
                key=edge.key,
            )
            identity = (copied.type, source.label, target.label)
            if identity in identities:
                raise SchemaError(
                    f"Schema: duplicate edge {_shown(copied.type)} between "
                    f"{_shown(source.label)} and {_shown(target.label)}"
                )
            identities.add(identity)
            copied_edges.append(copied)
        object.__setattr__(self, "nodes", copied_nodes)
        object.__setattr__(self, "edges", tuple(copied_edges))
        object.__setattr__(self, "limits", copied_limits)

    def to_sql(
        self, cypher: str | TemplateLike, params: Mapping[str, object] | None = None
    ) -> SQLQuery:
        """Compile one Cypher query into a parameterized `SELECT` over this schema.

        Pure: it never touches a database, and the same query and parameters always produce
        byte-identical SQL. A query it cannot compile raises a `QueryError` subclass.
        """
        if not isinstance(cypher, str):
            if not isinstance(cypher, TemplateLike):
                raise TypeError(
                    f"cypher must be a str or a t-string template, not {type(cypher).__name__}"
                )
            if params is not None:
                raise TypeError(
                    "params is only for a str query; a t-string carries its values in "
                    "{name} interpolations"
                )
        elif params is not None and not isinstance(params, Mapping):
            raise TypeError(
                "params must be a mapping of parameter names to values, "
                f"not {type(params).__name__}"
            )
        # Imported here because the stages import `_schema` for the public types: a module-level
        # import would close the cycle.
        from ._bind import bind
        from ._emit import emit
        from ._parser import parse
        from ._plan import plan

        source = lex(cypher, self.limits, params)
        query = parse(source.tokens, source.text, self.limits)
        bound = bind(query, source, self)
        return emit(plan(bound), bound.values)


def _resolve_table(
    prefix: str,
    source: NodeType,
    target: NodeType,
    source_columns: tuple[str, ...],
    target_columns: tuple[str, ...],
    table: str | None,
) -> tuple[str, tuple[str, ...], tuple[str, ...]]:
    """Fill in the side the declaration leaves implicit; a lone side plus `table=` is an error."""
    if table is not None:
        if not source_columns:
            raise SchemaError(
                f"{prefix}: table is implied by target_columns (the foreign key is in "
                f'"{_shown(source.table)}"); remove table='
            )
        if not target_columns:
            raise SchemaError(
                f"{prefix}: table is implied by source_columns (the foreign key is in "
                f'"{_shown(target.table)}"); remove table='
            )
        return table, source_columns, target_columns
    if source_columns and target_columns:
        raise SchemaError(
            f"{prefix}: table is required when both source_columns and target_columns are given"
        )
    if source_columns:
        return target.table, source_columns, tuple(target.key)
    return source.table, tuple(source.key), target_columns


def _require_same_width(prefix: str, what: str, columns: tuple[str, ...], node: NodeType) -> None:
    """Each named side must name every column of the key it points at."""
    if len(columns) != len(node.key):
        raise SchemaError(
            f"{prefix}: {what} has {len(columns)} {_plural(len(columns))} but the key of "
            f"{_shown(node.label)} has {len(node.key)} {_plural(len(node.key))}"
        )


def _properties(
    properties: Mapping[str, PropertyType | Column] | None, prefix: str
) -> Mapping[str, Column]:
    """Copy and normalise a property map; a bare type means a same-named column."""
    if properties is None:
        return MappingProxyType({})
    if not isinstance(properties, Mapping):
        raise SchemaError(
            f"{prefix}: properties must be a mapping of property names to types, "
            f"not {type(properties).__name__}"
        )
    declared: dict[str, Column] = {}
    for name, value in properties.items():
        declared[name] = _as_column(name, value)
    return MappingProxyType(declared)


def _as_column(name: str, value: PropertyType | Column) -> Column:
    if isinstance(value, Column):
        return Column(value.name, value.type)
    return Column(name, value)


def _column_tuple(value: object, what: str, prefix: str) -> tuple[str, ...]:
    """Normalise `str | tuple[str, ...]` (or its absence); anything else names the declaration."""
    if value is None:
        return ()
    if isinstance(value, str):
        return (value,)
    if isinstance(value, tuple):
        for item in value:
            if not isinstance(item, str):
                raise SchemaError(
                    f"{prefix}: {what} must contain only str, not {type(item).__name__}"
                )
        return cast(tuple[str, ...], value)
    raise SchemaError(
        f"{prefix}: {what} must be a str or a tuple of str, not {type(value).__name__}"
    )


def quote_ident(name: str) -> str:
    """Quote a schema identifier: always double quoted, embedded `"` doubled."""
    return '"' + name.replace('"', '""') + '"'


def _require_identifier(value: str, what: str, prefix: str) -> None:
    """Reject text that cannot safely become a quoted PostgreSQL identifier."""
    if not isinstance(value, str):
        raise SchemaError(f"{prefix}: {what} must be a string, not {type(value).__name__}")
    if not value:
        raise SchemaError(f"{prefix}: {what} must not be empty")
    if "\x00" in value:
        raise SchemaError(f"{prefix}: {what} must not contain NUL")
    if "%" in value:
        raise SchemaError(f"{prefix}: {what} must not contain '%'")
    try:
        size = len(value.encode("utf-8"))
    except UnicodeEncodeError:
        raise SchemaError(f"{prefix}: {what} must be valid UTF-8 text") from None
    if size > _MAX_IDENTIFIER_BYTES:
        raise SchemaError(
            f"{prefix}: {what} is {size} bytes; PostgreSQL identifiers are at most "
            f"{_MAX_IDENTIFIER_BYTES}"
        )


def _require_property_type(property_type: object, prefix: str) -> None:
    if isinstance(property_type, type) and any(
        property_type is allowed for allowed in _PROPERTY_TYPES
    ):
        return
    raise SchemaError(
        f"{prefix}: type must be one of {_PROPERTY_TYPE_HELP}, "
        f"not {bounded_text(_property_type_label(property_type))}"
    )


def _plural(count: int) -> str:
    return "column" if count == 1 else "columns"


def _shown(name: object) -> str:
    """A declared name in a message: escaped and cut to the documented name budget."""
    return bounded_text(name if isinstance(name, str) else repr(name))


def _node_prefix(label: str) -> str:
    return f"Node {_shown(label)}" if label else "Node"


def _edge_prefix(edge_type: str, source: NodeType, target: NodeType) -> str:
    name = f"Edge {_shown(edge_type)}" if edge_type else "Edge"
    return f"{name} ({_shown(source.label)} -> {_shown(target.label)})"


def _column_prefix(name: str) -> str:
    return f"Column {_shown(name)}" if name else "Column"
