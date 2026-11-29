"""Scenario graph + query → the static schema a developer would declare, and the fixture rows.

The TCK assumes a schemaless graph; cypher2sql returns keys over a declared schema. This module
is the ``docs/design.md#tck`` steps 2-3 derivation, and it refuses the graphs and queries that
have no static-schema equivalent instead of guessing:

* one node type per label, ``table = label``, key ``id``; label-less nodes share ``_Unlabeled``;
* columns are the property keys seen on the label plus the ones the query names, typed from the
  values (no value → ``text``); the same property holding two Cypher types is a failure;
* a property (or a property named ``id``/``src``/``dst``) never collides with a structural
  column: it is renamed, because the key column keeps its documented name;
* one join-table edge (``id``, ``src``, ``dst`` plus properties, ``key="id"``) per
  ``(type, source label, target label)``, including names that only the query mentions;
* an untyped pattern between two labeled nodes that no declared edge joins would make the
  binder invent a multi-hop path the TCK graph does not contain — a failure naming the rule.

A :class:`DatabasePlan` carries the schema, the statements that create and fill it (values always
as bound parameters) and the id → node map the runner compares identities with.
"""

from __future__ import annotations

import hashlib
from collections.abc import Iterable, Iterator, Mapping, Sequence
from dataclasses import dataclass
from typing import cast

from cypher2sql import Column, Edge, Limits, Node, PropertyType, Schema
from cypher2sql._ast import (
    And,
    Cmp,
    Direction,
    Expr,
    HasLabel,
    IsNull,
    Match,
    NodePat,
    Not,
    Or,
    Path,
    Prop,
    RelPat,
    Xor,
)
from cypher2sql._errors import SchemaError
from cypher2sql._schema import quote_ident

from ._graph import (
    Graph,
    GraphError,
    GraphNode,
    GraphRel,
    GraphValue,
    parse_cypher,
)
from ._scope import Category

UNLABELED = "_Unlabeled"

_MAX_IDENTIFIER_BYTES = 63


class DerivationError(ValueError):
    """The graph or query has no static-schema equivalent; ``rule`` names which rule.

    ``category`` is the manifest classification the rule implies: every rule here is a shape
    that a declared schema cannot express, so it is ``schemaless-only`` unless stated.
    """

    def __init__(
        self, rule: str, message: str, category: Category = Category.SCHEMALESS_ONLY
    ) -> None:
        super().__init__(f"derivation rule {rule!r}: {message}")
        self.rule = rule
        self.category = category


@dataclass(frozen=True, slots=True)
class Statement:
    """One SQL statement to run for a scenario, its values bound as parameters."""

    sql: str
    params: tuple[object, ...] = ()


@dataclass(frozen=True, slots=True)
class ColumnSpec:
    """One property: its Cypher name, the column holding it and the Python type of the values."""

    property: str
    column: str
    python_type: PropertyType


@dataclass(frozen=True, slots=True)
class NodeSpec:
    """One derived node type and the graph rows it holds."""

    label: str
    table: str
    columns: tuple[ColumnSpec, ...]
    nodes: tuple[GraphNode, ...]
    node: Node
    create: Statement
    insert: Statement | None


@dataclass(frozen=True, slots=True)
class EdgeSpec:
    """One derived join table and the graph relationships it holds."""

    type: str
    source_label: str
    target_label: str
    table: str
    columns: tuple[ColumnSpec, ...]
    relationships: tuple[GraphRel, ...]
    edge: Edge
    create: Statement
    insert: Statement | None


@dataclass(frozen=True, slots=True)
class DatabasePlan:
    """Everything one scenario needs: the schema, its fixture statements, the id → node map."""

    schema: Schema
    statements: tuple[Statement, ...]
    nodes: Mapping[int, GraphNode]
    node_specs: tuple[NodeSpec, ...]
    edge_specs: tuple[EdgeSpec, ...]


@dataclass(frozen=True, slots=True)
class RelPattern:
    """A typed relationship pattern whose endpoints are both singly labeled."""

    type: str
    left: str
    right: str
    direction: Direction


@dataclass(frozen=True, slots=True)
class UntypedPattern:
    """A relationship pattern without a type; the adapter never invents its edge."""

    left: str
    right: str
    direction: Direction


@dataclass(frozen=True, slots=True)
class UnplaceablePattern:
    """A typed relationship pattern whose endpoints the derivation cannot name."""

    type: str
    left: tuple[str, ...]
    right: tuple[str, ...]


@dataclass(frozen=True, slots=True)
class QueryNames:
    """Labels, relationship shapes and property names the query itself introduces."""

    labels: tuple[str, ...]
    node_keys: frozenset[str]
    rel_keys: frozenset[str]
    typed: tuple[RelPattern, ...]
    untyped: tuple[UntypedPattern, ...]
    unplaceable: tuple[UnplaceablePattern, ...]
    unlabeled_node: bool


_NO_NAMES = QueryNames((), frozenset(), frozenset(), (), (), (), False)


def derive(graph: Graph, query: str | None = None) -> DatabasePlan:
    """Derive the schema and fixture statements for one scenario."""
    names = _query_names(query)
    by_label: dict[str, list[GraphNode]] = {}
    for node in graph.nodes:
        by_label.setdefault(_label_of(node), []).append(node)
    for label in names.labels:
        by_label.setdefault(label, [])
    if names.unlabeled_node and not graph.nodes:
        # An empty graph plus `MATCH (n)` still has a static shape: one empty node type.
        by_label.setdefault(UNLABELED, [])

    node_specs = tuple(_node_spec(label, by_label[label], names) for label in sorted(by_label))
    node_types = {spec.label: spec.node for spec in node_specs}

    by_id = graph.by_id
    groups: dict[tuple[str, str, str], list[GraphRel]] = {}
    for relationship in graph.relationships:
        source = by_id[relationship.source]
        target = by_id[relationship.target]
        identity = (relationship.type, _label_of(source), _label_of(target))
        groups.setdefault(identity, []).append(relationship)
    for pattern in names.typed:
        _add_query_edge(groups, pattern)

    _reject_unplaceable_patterns(groups, names.unplaceable)
    _reject_invented_paths(groups, names.untyped)

    taken = {spec.table for spec in node_specs}
    edge_specs = tuple(
        _edge_spec(identity, groups[identity], node_types, names, taken)
        for identity in sorted(groups)
    )

    statements = (
        tuple(spec.create for spec in node_specs)
        + tuple(spec.create for spec in edge_specs)
        + tuple(spec.insert for spec in node_specs if spec.insert is not None)
        + tuple(spec.insert for spec in edge_specs if spec.insert is not None)
    )
    try:
        schema = Schema(
            nodes=[spec.node for spec in node_specs],
            edges=[spec.edge for spec in edge_specs],
            # The shipped defaults: the TCK runs the compiler exactly as a developer would.
            limits=Limits(),
        )
    except SchemaError as error:
        raise DerivationError("invalid declaration", str(error)) from error
    return DatabasePlan(
        schema=schema,
        statements=statements,
        nodes=by_id,
        node_specs=node_specs,
        edge_specs=edge_specs,
    )


def _label_of(node: GraphNode) -> str:
    match len(node.labels):
        case 0:
            return UNLABELED
        case 1:
            return node.labels[0]
        case _:
            listed = ", ".join(f":{label}" for label in node.labels)
            raise DerivationError(
                "multi-label nodes",
                f"node {node.id} has labels {listed}; one table holds nodes of one label",
            )


def _node_spec(label: str, nodes: Sequence[GraphNode], names: QueryNames) -> NodeSpec:
    observed: dict[str, list[GraphValue]] = {}
    for row in nodes:
        for key, value in row.properties.items():
            observed.setdefault(key, []).append(value)
    properties = sorted(observed) + sorted(key for key in names.node_keys if key not in observed)
    columns = _columns(properties, observed, reserved={"id"}, owner=f"node type :{label}")
    try:
        node_type = Node(
            label,
            table=label,
            key="id",
            properties={spec.property: Column(spec.column, spec.python_type) for spec in columns},
        )
    except SchemaError as error:
        raise DerivationError("invalid identifier", str(error)) from error
    rows = [
        (node_row.id, *(node_row.properties.get(spec.property) for spec in columns))
        for node_row in nodes
    ]
    return NodeSpec(
        label=label,
        table=label,
        columns=columns,
        nodes=tuple(nodes),
        node=node_type,
        create=_create_table(label, [("id", "bigint PRIMARY KEY"), *_typed_columns(columns)]),
        insert=_insert(label, ["id", *(spec.column for spec in columns)], rows),
    )


def _add_query_edge(
    groups: dict[tuple[str, str, str], list[GraphRel]], pattern: RelPattern
) -> None:
    """A relationship type only the query names still gets an (empty) join table."""
    identity = (pattern.type, pattern.left, pattern.right)
    reverse = (pattern.type, pattern.right, pattern.left)
    if identity in groups or reverse in groups:
        return
    groups[identity] = []


def _reject_unplaceable_patterns(
    groups: Mapping[tuple[str, str, str], Sequence[GraphRel]],
    unplaceable: Sequence[UnplaceablePattern],
) -> None:
    """A typed pattern we cannot place is a misclassification, not a silent drop.

    Endpoints without exactly one label cannot be given an empty join table; when no edge of the
    type exists anywhere, the query has no static-schema equivalent and the scenario must be
    reclassified. When the type *is* declared, the binder resolves (or rejects) the pattern.
    """
    for pattern in unplaceable:
        if any(identity[0] == pattern.type for identity in groups):
            continue
        raise DerivationError(
            "ambiguous unlabeled",
            f"relationship :{pattern.type} has endpoint labels {_labels(pattern.left)} and "
            f"{_labels(pattern.right)}, and no edge of that type is declared",
        )


def _labels(labels: Sequence[str]) -> str:
    return "/".join(f":{label}" for label in labels) or "none"


def _reject_invented_paths(
    groups: Mapping[tuple[str, str, str], Sequence[GraphRel]],
    untyped: Sequence[UntypedPattern],
) -> None:
    for pattern in untyped:
        if any(_connects(identity, pattern) for identity in groups):
            continue
        raise DerivationError(
            "inferred multi-hop path",
            f"no declared edge joins :{pattern.left} and :{pattern.right} in the pattern's "
            f"direction ({pattern.direction}); the adapter never invents the edge the schema "
            "graph would infer",
        )


def _connects(identity: tuple[str, str, str], pattern: UntypedPattern) -> bool:
    _, source, target = identity
    match pattern.direction:
        case Direction.OUT:
            return source == pattern.left and target == pattern.right
        case Direction.IN:
            return source == pattern.right and target == pattern.left
        case _:
            return {source, target} == {pattern.left, pattern.right}


def _edge_spec(
    identity: tuple[str, str, str],
    relationships: Sequence[GraphRel],
    node_types: Mapping[str, Node],
    names: QueryNames,
    taken: set[str],
) -> EdgeSpec:
    type_name, source_label, target_label = identity
    observed: dict[str, list[GraphValue]] = {}
    for relationship in relationships:
        for key, value in relationship.properties.items():
            observed.setdefault(key, []).append(value)
    properties = sorted(observed) + sorted(key for key in names.rel_keys if key not in observed)
    owner = f"relationship :{type_name} ({source_label} -> {target_label})"
    columns = _columns(properties, observed, reserved={"id", "src", "dst"}, owner=owner)
    table = _edge_table(type_name, source_label, target_label, taken)
    source = _node_type(node_types, source_label, type_name)
    target = _node_type(node_types, target_label, type_name)
    try:
        edge = Edge(
            type_name,
            source,
            target,
            source_columns="src",
            target_columns="dst",
            table=table,
            properties={spec.property: Column(spec.column, spec.python_type) for spec in columns},
            key="id",
        )
    except SchemaError as error:
        raise DerivationError("invalid identifier", str(error)) from error
    rows = [
        (
            relationship.id,
            relationship.source,
            relationship.target,
            *(relationship.properties.get(spec.property) for spec in columns),
        )
        for relationship in relationships
    ]
    return EdgeSpec(
        type=type_name,
        source_label=source_label,
        target_label=target_label,
        table=table,
        columns=columns,
        relationships=tuple(relationships),
        edge=edge,
        create=_create_table(
            table,
            [
                ("id", "bigint PRIMARY KEY"),
                ("src", "bigint NOT NULL"),
                ("dst", "bigint NOT NULL"),
                *_typed_columns(columns),
            ],
        ),
        insert=_insert(table, ["id", "src", "dst", *(spec.column for spec in columns)], rows),
    )


def _node_type(node_types: Mapping[str, Node], label: str, type_name: str) -> Node:
    # A query pattern can only name labels that the derivation already created.
    try:
        return node_types[label]
    except KeyError:
        raise DerivationError(
            "unknown endpoint",
            f"relationship :{type_name} names :{label}, which has no node type",
        ) from None


def _columns(
    properties: Sequence[str],
    observed: Mapping[str, Sequence[GraphValue]],
    *,
    reserved: Iterable[str],
    owner: str,
) -> tuple[ColumnSpec, ...]:
    assigned = _assign_columns(properties, reserved)
    return tuple(
        ColumnSpec(
            property=name,
            column=assigned[name],
            python_type=_column_type(observed.get(name, ()), f"{owner}.{name}"),
        )
        for name in properties
    )


def _assign_columns(properties: Sequence[str], reserved: Iterable[str]) -> dict[str, str]:
    """Map property names to distinct columns, never shadowing a structural column."""
    taken = set(reserved)
    assigned: dict[str, str] = {}
    for name in properties:
        column = name
        while column in taken:
            column += "_"
        taken.add(column)
        assigned[name] = column
    return assigned


def _column_type(values: Sequence[GraphValue], owner: str) -> PropertyType:
    kinds = {type(value) for value in values}
    if not kinds:
        return str
    if len(kinds) > 1:
        listed = " and ".join(sorted(kind.__name__ for kind in kinds))
        raise DerivationError(
            "mixed property types",
            f"{owner} holds both {listed} values; a static column has one type",
        )
    (kind,) = kinds
    return cast(PropertyType, kind)  # every GraphValue type is a PropertyType


def _typed_columns(columns: Sequence[ColumnSpec]) -> list[tuple[str, str]]:
    return [(spec.column, _sql_type(spec.python_type, spec.property)) for spec in columns]


def _sql_type(python_type: PropertyType, property_name: str) -> str:
    if python_type is str:
        return "text"
    if python_type is int:
        return "bigint"
    if python_type is float:
        return "double precision"
    if python_type is bool:
        return "boolean"
    raise DerivationError(
        "unsupported value type", f"property {property_name} has no PostgreSQL cast"
    )


def _edge_table(type_name: str, source: str, target: str, taken: set[str]) -> str:
    base = f"{type_name}_{source}_{target}"
    candidate = base
    if len(candidate.encode("utf-8")) > _MAX_IDENTIFIER_BYTES:
        digest = hashlib.sha256(base.encode("utf-8")).hexdigest()[:8]
        candidate = f"{base[: _MAX_IDENTIFIER_BYTES - 9]}_{digest}"
    name = candidate
    suffix = 2
    while name in taken:
        name = f"{candidate}_{suffix}"
        suffix += 1
    taken.add(name)
    return name


def _create_table(table: str, columns: Sequence[tuple[str, str]]) -> Statement:
    body = ", ".join(f"{quote_ident(name)} {sql_type}" for name, sql_type in columns)
    return Statement(f"CREATE TABLE {quote_ident(table)} ({body})")


def _insert(
    table: str, columns: Sequence[str], rows: Sequence[Sequence[object]]
) -> Statement | None:
    if not rows:
        return None
    names = ", ".join(quote_ident(column) for column in columns)
    placeholder = "(" + ", ".join("%s" for _ in columns) + ")"
    values = ", ".join(placeholder for _ in rows)
    params = tuple(value for row in rows for value in row)
    # Values travel as parameters; the table and columns are quoted schema-derived names.
    sql = f"INSERT INTO {quote_ident(table)} ({names}) VALUES {values}"  # noqa: S608
    return Statement(sql, params)


# ---------------------------------------------------------------- the query's own names


def _query_names(query: str | None) -> QueryNames:
    if query is None:
        return _NO_NAMES
    try:
        parsed = parse_cypher(query)
    except GraphError:
        # The compiler reports the syntax error itself; derivation just has no names to add.
        return _NO_NAMES
    labels: dict[str, None] = {}
    node_keys: dict[str, None] = {}
    rel_keys: dict[str, None] = {}
    typed: list[RelPattern] = []
    untyped: list[UntypedPattern] = []
    unplaceable: list[UnplaceablePattern] = []
    node_variables: set[str] = set()
    rel_variables: set[str] = set()
    unlabeled_node = False
    for clause in parsed.clauses:
        if not isinstance(clause, Match):
            continue
        for path in clause.paths:
            for element in path.elements:
                if isinstance(element, NodePat):
                    if element.var is not None:
                        node_variables.add(element.var.text)
                    match len(element.labels):
                        case 0:
                            unlabeled_node = True
                        case 1:
                            labels[element.labels[0].text] = None
                    for entry in element.props:
                        node_keys[entry.key.text] = None
                elif isinstance(element, RelPat):
                    if element.var is not None:
                        rel_variables.add(element.var.text)
                    for entry in element.props:
                        rel_keys[entry.key.text] = None
            typed.extend(_typed_patterns(path))
            untyped.extend(_untyped_patterns(path))
            unplaceable.extend(_unplaceable_patterns(path))
        if clause.where is not None:
            for prop in _properties_in(clause.where.expr):
                if prop.owner in node_variables:
                    node_keys[prop.key] = None
                if prop.owner in rel_variables:
                    rel_keys[prop.key] = None
    return QueryNames(
        labels=tuple(labels),
        node_keys=frozenset(node_keys),
        rel_keys=frozenset(rel_keys),
        typed=tuple(typed),
        untyped=tuple(untyped),
        unplaceable=tuple(unplaceable),
        unlabeled_node=unlabeled_node,
    )


def _typed_patterns(path: Path) -> Iterator[RelPattern]:
    for relationship, left, right in _pairs(path):
        # Endpoints without exactly one label cannot name a join table here; they are recorded
        # by `_unplaceable_patterns`, which fails the scenario when no edge of the type exists.
        if len(relationship.types) != 1 or len(left.labels) != 1 or len(right.labels) != 1:
            continue
        yield RelPattern(
            type=relationship.types[0].text,
            left=left.labels[0].text,
            right=right.labels[0].text,
            direction=relationship.direction,
        )


def _unplaceable_patterns(path: Path) -> Iterator[UnplaceablePattern]:
    for relationship, left, right in _pairs(path):
        if len(relationship.types) != 1:
            continue
        if len(left.labels) == 1 and len(right.labels) == 1:
            continue
        yield UnplaceablePattern(
            type=relationship.types[0].text,
            left=tuple(label.text for label in left.labels),
            right=tuple(label.text for label in right.labels),
        )


def _untyped_patterns(path: Path) -> Iterator[UntypedPattern]:
    for relationship, left, right in _pairs(path):
        if relationship.types or len(left.labels) != 1 or len(right.labels) != 1:
            continue
        yield UntypedPattern(
            left=left.labels[0].text,
            right=right.labels[0].text,
            direction=relationship.direction,
        )


def _pairs(path: Path) -> Iterator[tuple[RelPat, NodePat, NodePat]]:
    elements = path.elements
    for index in range(1, len(elements) - 1, 2):
        relationship = elements[index]
        left = elements[index - 1]
        right = elements[index + 1]
        if (
            isinstance(relationship, RelPat)
            and isinstance(left, NodePat)
            and isinstance(right, NodePat)
        ):
            yield relationship, left, right


def _properties_in(expr: Expr) -> Iterator[Prop]:
    match expr:
        case Prop():
            yield expr
        case Cmp(left=left, right=right):
            yield from _properties_in(left)
            yield from _properties_in(right)
        case And(items=items) | Or(items=items) | Xor(items=items):
            for item in items:
                yield from _properties_in(item)
        case Not(operand=operand):
            yield from _properties_in(operand)
        case IsNull(operand=operand):
            yield from _properties_in(operand)
        case HasLabel():
            return
        case _:
            return
