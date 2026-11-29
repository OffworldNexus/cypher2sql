"""The TCK's in-memory graph: setup ``CREATE`` text → nodes and relationships with ids.

A scenario's ``Given an empty graph`` / ``Given any graph`` steps carry no rows (both mean "no
setup") and its ``And having executed:`` steps describe the graph with plain Cypher writes. This
module interprets exactly that subset through the library's own front end (``tokenize`` +
``parse``), never by re-reading text with regular expressions, so string escapes and number
literals decode the way the compiler decodes them.

Node ids are assigned once per scenario and are unique across the whole graph: a compiled query
returns the key of exactly one node type, and the runner maps the returned ids straight back to
the nodes they name (``id`` never repeats across tables, so no table needs to be remembered).

Anything the interpreter cannot read literally — a parameter in setup, a computed property
value, a variable-length path, a relationship without a type — raises :class:`GraphError`
instead of guessing. Every such error carries the manifest category it implies, so the runner
can ask for a reclassification instead of silently leaving the scenario un-run: a list or map
property has no static-schema equivalent (``schemaless-only``), while setup that is not plain
``CREATE`` is ``setup-unsupported``.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from types import MappingProxyType

from cypher2sql import Limits
from cypher2sql._ast import Create, Direction, ListLit, Lit, NodePat, Path, PropEntry, Query, RelPat
from cypher2sql._errors import (
    Cypher2SQLError,
    CypherSyntaxError,
    QueryError,
    UnsupportedCypherError,
    bounded_text,
)
from cypher2sql._lexer import tokenize
from cypher2sql._parser import parse

from ._scope import Category

#: A literal Cypher value as the graph stores it; ``null`` means "no such property" and is
#: dropped instead of stored.
type GraphValue = str | int | float | bool

# The shipped defaults; a fixture the compiler itself would refuse (too long, too deep) must
# fail its scenario, not be read under looser rules.
_LIMITS = Limits()

#: Property values that are a map literal: no declared property type can hold a map. A list
#: literal is a supported value now (`IN`), and the setup builder rejects it where no column type
#: exists, so only `{` still reaches the syntax category here.
_VALUE_CONTAINERS = frozenset({"{"})


class GraphError(ValueError):
    """Cypher the adapter cannot interpret; ``category`` is the classification it implies."""

    def __init__(self, message: str, category: Category) -> None:
        super().__init__(message)
        self.category = category


def parse_cypher(text: str, *, category: Category = Category.SETUP_UNSUPPORTED) -> Query:
    """Parse Cypher with the library's own lexer and parser.

    A map literal in a value position means a property value with no declared type, which is
    ``schemaless-only``; any other failure keeps the caller's category (``setup-unsupported``
    for setup, whose only plain-CREATE requirement this is). The compiler names a map literal
    with ``UnsupportedCypherError``, whose span is the ``{``, so the same span check classifies
    both the syntax error and the refusal.
    """
    try:
        return parse(tokenize(text, _LIMITS), text, _LIMITS)
    except CypherSyntaxError as error:
        raise GraphError(
            f"cannot parse: {error}", _syntax_category(text, error, category)
        ) from error
    except UnsupportedCypherError as error:
        raise GraphError(
            f"cannot parse: {error}", _value_category(text, error, category)
        ) from error
    except Cypher2SQLError as error:
        raise GraphError(f"cannot parse: {error}", category) from error


def _value_category(text: str, error: QueryError, fallback: Category) -> Category:
    """``schemaless-only`` when the span starts at a value container, else ``fallback``."""
    start = error.span[0]
    if text[start : start + 1] in _VALUE_CONTAINERS:
        return Category.SCHEMALESS_ONLY
    return fallback


def _syntax_category(text: str, error: CypherSyntaxError, fallback: Category) -> Category:
    # Only a value position can hold a map literal; a `{` opening a subquery is a
    # clause-position error, not a value with no declared type.
    if not error.reason.startswith("expected a value, found"):
        return fallback
    return _value_category(text, error, fallback)


@dataclass(frozen=True, slots=True)
class GraphNode:
    """One node: a global id, its labels as written and its non-null properties."""

    id: int
    labels: tuple[str, ...]
    properties: Mapping[str, GraphValue]


@dataclass(frozen=True, slots=True)
class GraphRel:
    """One relationship: a global id, its type, the two node ids and its properties."""

    id: int
    type: str
    source: int
    target: int
    properties: Mapping[str, GraphValue]


@dataclass(frozen=True, slots=True)
class Graph:
    """The whole scenario graph."""

    nodes: tuple[GraphNode, ...]
    relationships: tuple[GraphRel, ...]

    @property
    def by_id(self) -> Mapping[int, GraphNode]:
        return MappingProxyType({node.id: node for node in self.nodes})


class _Builder:
    """Assigns ids while walking ``CREATE`` paths in source order."""

    def __init__(self) -> None:
        self._nodes: list[GraphNode] = []
        self._relationships: list[GraphRel] = []
        self._variables: dict[str, int] = {}
        self._next_node = 1
        self._next_rel = 1

    def add(self, text: str) -> None:
        for clause in parse_cypher(text).clauses:
            match clause:
                case Create(paths=paths):
                    for path in paths:
                        self._path(path)
                case _:
                    raise GraphError(
                        f"setup contains {type(clause).__name__}; only CREATE is supported",
                        Category.SETUP_UNSUPPORTED,
                    )

    def _path(self, path: Path) -> None:
        elements = path.elements
        first = elements[0]
        if not isinstance(first, NodePat):
            raise GraphError(
                "setup path does not start with a node pattern", Category.SETUP_UNSUPPORTED
            )
        previous = self._node(first)
        for index in range(1, len(elements), 2):
            relationship = elements[index]
            following = elements[index + 1]
            if not isinstance(relationship, RelPat) or not isinstance(following, NodePat):
                raise GraphError(
                    "setup path does not alternate nodes and relationships",
                    Category.SETUP_UNSUPPORTED,
                )
            target = self._node(following)
            self._relationship(relationship, previous, target)
            previous = target

    def _node(self, pattern: NodePat) -> int:
        if pattern.var is not None and pattern.var.text in self._variables:
            return self._variables[pattern.var.text]
        node = GraphNode(
            id=self._next_node,
            labels=tuple(label.text for label in pattern.labels),
            properties=_properties(pattern.props),
        )
        self._next_node += 1
        self._nodes.append(node)
        if pattern.var is not None:
            self._variables[pattern.var.text] = node.id
        return node.id

    def _relationship(self, pattern: RelPat, left: int, right: int) -> None:
        if len(pattern.types) != 1:
            raise GraphError(
                "setup creates a relationship without exactly one type", Category.SETUP_UNSUPPORTED
            )
        # An undirected setup write keeps its written orientation; only the arrow reverses it.
        source, target = left, right
        if pattern.direction is Direction.IN:
            source, target = right, left
        self._relationships.append(
            GraphRel(
                id=self._next_rel,
                type=pattern.types[0].text,
                source=source,
                target=target,
                properties=_properties(pattern.props),
            )
        )
        self._next_rel += 1

    def build(self) -> Graph:
        return Graph(nodes=tuple(self._nodes), relationships=tuple(self._relationships))


#: The most bytes one line of a setup diagnostic may use, so a caller-sized statement or reason
#: cannot decide the failure line's length.
SETUP_LINE_BUDGET = 200


def bounded_first_line(text: str, *, budget: int = SETUP_LINE_BUDGET) -> str:
    """The first line of `text`, escaped and cut to a UTF-8 byte budget."""
    return bounded_text(text.splitlines()[0] if text else "", budget=budget)


class SetupStatementError(GraphError):
    """A ``having executed:`` statement the adapter cannot read, with its 1-based index.

    ``index`` is the position among the scenario's setup steps. The message is one line: the
    statement text and the reason are escaped and cut with ``bounded_text``, so a caller-sized
    setup cannot decide the failure line's length.
    """

    index: int

    def __init__(self, index: int, text: str, error: GraphError) -> None:
        self.index = index
        setup = bounded_text(text, budget=SETUP_LINE_BUDGET)
        reason = bounded_first_line(str(error))
        super().__init__(f"having executed #{index}: {setup}: {reason}", error.category)


def build_setup(statements: Sequence[str]) -> Graph:
    """Interpret each setup statement in order, naming the one that fails.

    Every scenario and unit test enters here, so a failure can point at the ``having executed:``
    step that caused it.
    """
    builder = _Builder()
    for index, text in enumerate(statements, start=1):
        try:
            builder.add(text)
        except GraphError as error:
            raise SetupStatementError(index, text, error) from error
    return builder.build()


def parse_node_literal(cell: str) -> NodePat:
    """Read one expected-result cell such as ``(:A {name: 'b'})`` or ``()``."""
    query = parse_cypher(f"CREATE {cell}", category=Category.SCHEMALESS_ONLY)
    clauses = query.clauses
    if len(clauses) != 1 or not isinstance(clauses[0], Create):
        raise GraphError(f"{cell!r} is not a node literal", Category.SCHEMALESS_ONLY)
    paths = clauses[0].paths
    if len(paths) != 1 or len(paths[0].elements) != 1:
        raise GraphError(f"{cell!r} is not a single node literal", Category.SCHEMALESS_ONLY)
    element = paths[0].elements[0]
    if not isinstance(element, NodePat):
        raise GraphError(f"{cell!r} is not a node literal", Category.SCHEMALESS_ONLY)
    return element


def parse_parameter_value(text: str) -> GraphValue | None:
    """Read one ``parameters are:`` value, which the TCK writes as a Cypher literal."""
    query = parse_cypher(f"CREATE ({{value: {text}}})", category=Category.SCHEMALESS_ONLY)
    clauses = query.clauses
    if len(clauses) != 1 or not isinstance(clauses[0], Create):
        raise GraphError(f"{text!r} is not a literal", Category.SCHEMALESS_ONLY)
    paths = clauses[0].paths
    if len(paths) != 1 or len(paths[0].elements) != 1:
        raise GraphError(f"{text!r} is not a literal", Category.SCHEMALESS_ONLY)
    element = paths[0].elements[0]
    if not isinstance(element, NodePat) or len(element.props) != 1:
        raise GraphError(f"{text!r} is not a literal", Category.SCHEMALESS_ONLY)
    return literal_value(element.props[0])


def literal_value(entry: PropEntry) -> GraphValue | None:
    """The value of one literal property entry; ``null`` stays ``None`` for the caller to drop."""
    if isinstance(entry.value, ListLit):
        # A list has no declared property type in the derived schema: schemaless-only, as before
        # the parser learned to read `[a, b]` for `IN`.
        raise GraphError(f"property {entry.key.text} is not a literal", Category.SCHEMALESS_ONLY)
    if not isinstance(entry.value, Lit):
        raise GraphError(f"property {entry.key.text} is not a literal", Category.SETUP_UNSUPPORTED)
    return entry.value.value


def _properties(entries: Sequence[PropEntry]) -> Mapping[str, GraphValue]:
    """Literal properties only; a ``null`` value means the node has no such property."""
    stored: dict[str, GraphValue] = {}
    for entry in entries:
        value = literal_value(entry)
        if value is not None:
            stored[entry.key.text] = value
    return MappingProxyType(stored)
