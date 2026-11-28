"""Compare the keys a compiled query returns with the node identities a scenario expects.

The product returns the primary keys of one node type as a set: order and multiplicity are not
part of the answer. The TCK, in contrast, describes expected rows as node literals with labels
and properties. The rules from ``docs/design.md#tck`` step 5, implemented here:

* an expected ``null`` row is dropped; a returned ``NULL`` key is a failure (never dropped);
* one matching node is checked exactly;
* look-alike nodes (``CREATE (), ()`` — indistinguishable descriptions) satisfy a count in
  ``[1, min(look-alikes, expected)]``;
* a description that is not expected at all is a failure.

Only literal node descriptions participate; the caller has already proved the query returns one
node variable. Property values are tagged with their Cypher type as well as compared by value:
``True``, ``1`` and ``1.0`` are three distinct property values, and Python's ``True == 1 == 1.0``
must not let a node that should not match pass.
"""

from __future__ import annotations

from collections import Counter
from collections.abc import Mapping, Sequence
from dataclasses import dataclass

from cypher2sql._ast import NodePat

from ._graph import GraphError, GraphNode, GraphValue, literal_value, parse_node_literal


class CompareError(ValueError):
    """The expected-result table is not made of node literals."""


#: A property as compared: its name, the Cypher type of its value, and the value itself. The
#: type tag keeps ``true``/``1``/``1.0`` apart, which Python's equality does not.
type TaggedValue = tuple[str, str, GraphValue]


@dataclass(frozen=True, slots=True)
class NodeIdentity:
    """What makes two nodes indistinguishable: their labels and their typed properties."""

    labels: tuple[str, ...]
    properties: tuple[TaggedValue, ...]

    @classmethod
    def of(cls, node: GraphNode) -> NodeIdentity:
        return cls(
            labels=tuple(sorted(node.labels)),
            properties=tuple(_tagged(node.properties)),
        )

    @classmethod
    def of_pattern(cls, pattern: NodePat) -> NodeIdentity:
        stored: dict[str, GraphValue] = {}
        for entry in pattern.props:
            try:
                value = literal_value(entry)
            except GraphError as error:
                raise CompareError(str(error)) from error
            if value is not None:
                stored[entry.key.text] = value
        return cls(
            labels=tuple(sorted(label.text for label in pattern.labels)),
            properties=tuple(_tagged(stored)),
        )

    def render(self) -> str:
        labels = "".join(f":{label}" for label in self.labels)
        if not self.properties:
            return f"({labels})"
        properties = ", ".join(f"{key}: {_literal(value)}" for key, _, value in self.properties)
        separator = " " if labels else ""
        return f"({labels}{separator}{{{properties}}})"


@dataclass(frozen=True, slots=True)
class Comparison:
    """Whether the returned keys are acceptable, and why not."""

    ok: bool
    detail: str = ""


def expected_identities(cells: Sequence[str]) -> tuple[NodeIdentity, ...]:
    """Read the expected column: ``null`` rows disappear, anything else must be a node."""
    identities: list[NodeIdentity] = []
    for cell in cells:
        if cell.strip().lower() == "null":
            continue
        try:
            pattern = parse_node_literal(cell)
        except GraphError as error:
            raise CompareError(f"expected value {cell!r} is not a node literal: {error}") from error
        identities.append(NodeIdentity.of_pattern(pattern))
    return tuple(identities)


def compare_identities(
    expected: Sequence[NodeIdentity],
    keys: Sequence[object],
    nodes: Mapping[int, GraphNode],
) -> Comparison:
    """Check the returned ``keys`` against the expected identities."""
    available = Counter(NodeIdentity.of(node) for node in nodes.values())
    actual: Counter[NodeIdentity] = Counter()
    actual_text: list[str] = []
    problems: list[str] = []
    for key in keys:
        if key is None:
            problems.append("a returned key is NULL")
            actual_text.append("NULL")
            continue
        if isinstance(key, bool) or not isinstance(key, int) or key not in nodes:
            problems.append(f"returned key {key!r} does not name a node in the graph")
            actual_text.append(repr(key))
            continue
        identity = NodeIdentity.of(nodes[key])
        actual[identity] += 1
        actual_text.append(identity.render())

    expected_counts = Counter(expected)
    for identity, count in expected_counts.items():
        seen = actual.get(identity, 0)
        look_alikes = available.get(identity, 0)
        upper = min(look_alikes, count)
        if not 1 <= seen <= upper:
            problems.append(
                f"{identity.render()}: expected {count} row(s), the graph holds "
                f"{look_alikes} look-alike(s), got {seen}"
            )
    for identity, seen in actual.items():
        if identity not in expected_counts:
            problems.append(f"unexpected {identity.render()} ({seen} row(s))")
    if not problems:
        return Comparison(True)
    lines = [
        "expected identities: " + (", ".join(sorted(i.render() for i in expected)) or "(none)"),
        "actual identities: " + (", ".join(actual_text) or "(none)"),
        "problems:",
        *(f"  - {problem}" for problem in problems),
    ]
    return Comparison(False, "\n".join(lines))


def _tagged(properties: Mapping[str, GraphValue]) -> list[TaggedValue]:
    return sorted(
        ((name, type(value).__name__, value) for name, value in properties.items()),
        key=lambda item: (item[0], item[1]),
    )


def _literal(value: GraphValue) -> str:
    match value:
        case str():
            return f"'{value}'"
        case bool():
            return "true" if value else "false"
        case _:
            return repr(value)
