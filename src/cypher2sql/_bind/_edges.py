"""Pure path arithmetic over the declared edges: chains, landings and walk depths.

A declared edge can be traversed in one orientation per direction it declares. These helpers
answer which orientations a step may take, where a step lands, and how deep a walk may go before
it stops landing on the endpoint. Nothing here reads a query's text or touches binder state."""

from __future__ import annotations

from collections.abc import Iterator
from typing import cast

from cypher2sql._ast import (
    Direction,
    Length,
    NodePat,
    RelPat,
)
from cypher2sql._errors import (
    bounded_text,
)
from cypher2sql._ir import (
    BRecursive,
    BUntypedRecursive,
    Orientation,
)
from cypher2sql._schema import (
    EdgeType,
    NodeType,
)

from ._base import _Chain, _NodeSlot


def _zero_left_key(
    elements: tuple[NodePat | RelPat, ...], path_index: int, index: int
) -> tuple[int, int] | None:
    """The node position a `*0..0` relationship makes this node identical to, if any."""
    if index < 2:
        return None
    previous = elements[index - 1]
    if not isinstance(previous, RelPat) or previous.length is None:
        return None
    if previous.length.min != 0 or previous.length.max != 0:
        return None
    return (path_index, index - 2)


def _expansion_range(length: Length | None) -> tuple[int, int] | None:
    """The hop counts an expansion stands for, as `(lowest, highest)`; `None` for one hop.

    The binder resolves every open-ended bound before inference, so both ends are real; checking
    a whole range never enumerates its lengths.
    """
    if length is None:
        return None
    return length.min, cast(int, length.max)


def _expansion_size(length: Length) -> int:
    """The elements one expansion emits: every hop of every length it stands for.

    A `k`-hop chain is `k` edges and `k-1` intermediate nodes, so the total for `a..b` is
    `Σ(2k-1) = (b-a+1)(a+b-1)`: closed form, never a loop over the bound. The zero-hop
    alternative reads no row and emits no element; a bound whose upper end is zero is skipped by
    the caller.
    """
    low = max(length.min, 1)
    high = cast(int, length.max)
    if high < low:
        return 0
    return (high - low + 1) * (low + high - 1)


def _edge_identity(edge: EdgeType) -> tuple[str, str, str]:
    """What makes two occurrences of a relationship stand for the same declared rows."""
    return (edge.type, edge.source.label, edge.target.label)


def _as_chain(steps: tuple[tuple[EdgeType, Orientation], ...]) -> _Chain:
    """An inferred path's single-orientation hops as an expansion chain."""
    return tuple((edge, frozenset({orientation})) for edge, orientation in steps)


def _hop(
    edge: EdgeType, direction: Direction, label: str
) -> tuple[str, frozenset[Orientation]] | None:
    """One hop of `edge` out of `label`, with the orientations that make it: or `None`."""
    forward = direction is not Direction.IN and label == edge.source.label
    backward = direction is not Direction.OUT and label == edge.target.label
    if forward and backward:
        return edge.target.label, frozenset({Orientation.FORWARD, Orientation.BACKWARD})
    if forward:
        return edge.target.label, frozenset({Orientation.FORWARD})
    if backward:
        return edge.source.label, frozenset({Orientation.BACKWARD})
    return None


def _walk(
    edge: EdgeType, direction: Direction, start: str, depth: int
) -> tuple[_Chain, str] | None:
    """Walk `depth` hops of one declared edge from `start`; the chain and the label it lands on."""
    steps: list[tuple[EdgeType, frozenset[Orientation]]] = []
    current = start
    for _ in range(depth):
        hop = _hop(edge, direction, current)
        if hop is None:
            return None
        current, orientations = hop
        steps.append((edge, orientations))
    return tuple(steps), current


def _landing(edge: EdgeType, direction: Direction, start: str, depth: int) -> str | None:
    """The label a `depth`-hop walk of `edge` from `start` lands on; `None` when it gets stuck."""
    walked = _walk(edge, direction, start, depth)
    return None if walked is None else walked[1]


def _landings(
    edge: EdgeType, direction: Direction, start: str, low: int, high: int
) -> tuple[str, ...]:
    """The distinct labels any walk of `low..high` hops from `start` can land on.

    One declared edge either stays on its one label or alternates two, so the labels repeat with a
    period of at most two: the first two depths of the range name every label the range can reach.
    A `low` of zero is the start's own label, and zero hops read no row.
    """
    labels: list[str] = []
    if low > high:
        return ()
    if low == 0:
        labels.append(start)
        low = 1
        if low > high:
            return tuple(labels)
    first = _landing(edge, direction, start, low)
    if first is None:
        return tuple(labels)
    labels.append(first)
    if low + 1 <= high:
        second = _landing(edge, direction, start, low + 1)
        if second is not None and second not in labels:
            labels.append(second)
    return tuple(labels)


def _deepest(
    edge: EdgeType,
    direction: Direction,
    start: str,
    end: str,
    low: int,
    high: int,
) -> int:
    """The deepest hop count in `low..high` that lands on `end`; `0` when none does."""
    low = max(low, 1)
    if low > high:
        return 0
    first = _landing(edge, direction, start, 1)
    if first is None:
        return 0
    second = _landing(edge, direction, start, 2)
    if second is None:
        # A directed edge between two labels can only be walked once.
        return 1 if low <= 1 and end == first else 0
    if first == second:
        # A self-labelled edge (or an undirected one between equal labels) never changes label.
        return high if end == first else 0
    if end == first:
        parity = 1
    elif end == second:
        parity = 2
    else:
        return 0
    deepest = high - ((high - parity) % 2)
    return deepest if deepest >= low else 0


def _expansion_connects(
    edge: EdgeType,
    direction: Direction,
    span: tuple[int, int],
    left: tuple[NodeType, ...],
    right: tuple[NodeType, ...],
) -> bool:
    """Whether some length in `span` leads from a candidate left type to a candidate right one."""
    starts, _ = _expansion_ends(edge, direction, span, left, right)
    return bool(starts)


def _expansion_ends(
    edge: EdgeType,
    direction: Direction,
    span: tuple[int, int],
    left: tuple[NodeType, ...],
    right: tuple[NodeType, ...],
) -> tuple[tuple[NodeType, ...], tuple[NodeType, ...]]:
    """The candidate start and end types of the chains of `edge` between these endpoints."""
    starts: list[NodeType] = []
    ends: list[NodeType] = []
    right_labels = {node.label for node in right}
    low, high = span
    for start in left:
        for label in _landings(edge, direction, start.label, low, high):
            if label not in right_labels:
                continue
            if start not in starts:
                starts.append(start)
            end = edge.source if label == edge.source.label else edge.target
            if end not in ends:
                ends.append(end)
    return tuple(starts), tuple(ends)


def _labels(candidates: tuple[NodeType, ...], slot: _NodeSlot) -> str:
    if len(candidates) == 1:
        return f":{candidates[0].label}"
    return bounded_text(slot.pattern.var.text) if slot.pattern.var is not None else "the node"


def _only(candidates: tuple[NodeType, ...], allowed: list[NodeType]) -> tuple[NodeType, ...]:
    labels = {node.label for node in allowed}
    return tuple(node for node in candidates if node.label in labels)


def _walk_identities(walk: BRecursive | BUntypedRecursive) -> tuple[tuple[str, str, str], ...]:
    """The declared edges one walk can read, in written order: its trail identities."""
    match walk:
        case BRecursive(edge_type=edge):
            return (_edge_identity(edge),)
        case BUntypedRecursive(base=base, steps=steps):
            return tuple(dict.fromkeys(_edge_identity(hop.edge_type) for hop in (*base, *steps)))


def _untyped_hops(
    edges: tuple[EdgeType, ...], direction: Direction
) -> Iterator[tuple[int, EdgeType, Orientation]]:
    """Every declared edge in every orientation the pattern's arrow allows, in schema order.

    `tag` is the edge's declaration position: all its orientations share one identity, because
    they read the same row.
    """
    for tag, edge in enumerate(edges):
        for orientation in (Orientation.FORWARD, Orientation.BACKWARD):
            if _allows(direction, orientation):
                yield tag, edge, orientation


def _allows(direction: Direction, orientation: Orientation) -> bool:
    """Whether a pattern's arrow lets one hop traverse an edge in this orientation."""
    match direction:
        case Direction.OUT:
            return orientation is Orientation.FORWARD
        case Direction.IN:
            return orientation is Orientation.BACKWARD
        case _:
            return True


def _leaving_label(edge: EdgeType, orientation: Orientation) -> str:
    """The label a hop in this orientation leaves."""
    end = edge.source if orientation is Orientation.FORWARD else edge.target
    return end.label


def _landing_label(edge: EdgeType, orientation: Orientation) -> str:
    """The label a hop in this orientation arrives at."""
    end = edge.target if orientation is Orientation.FORWARD else edge.source
    return end.label


def _untyped_levels(
    edges: tuple[EdgeType, ...], direction: Direction, start: str, high: int
) -> dict[int, frozenset[str]]:
    """Every label reachable from `start` in exactly `depth` hops, for each depth up to `high`.

    One untyped walk ignores relationship types, so the label graph is every declared edge in the
    direction the pattern allows. Depths beyond `high` are never asked for; the walk's own depth
    bound is `max_path_length`, at most a handful, so the level walk is tiny.
    """
    levels: dict[int, frozenset[str]] = {0: frozenset({start})}
    frontier = frozenset({start})
    for depth in range(1, high + 1):
        arrived = frozenset(
            _landing_label(edge, orientation)
            for label in frontier
            for _, edge, orientation in _untyped_hops(edges, direction)
            if _leaving_label(edge, orientation) == label
        )
        levels[depth] = arrived
        frontier = arrived
    return levels


def _untyped_reaches(
    edges: tuple[EdgeType, ...], direction: Direction, start: str, end: str, hops: int
) -> bool:
    """Whether `end` is reachable from `start` in at most `hops` hops of the untyped edge set."""
    if hops < 0:
        return False
    levels = _untyped_levels(edges, direction, start, hops)
    return any(end in levels[depth] for depth in range(hops + 1))


def _untyped_ends(
    edges: tuple[EdgeType, ...],
    direction: Direction,
    span: tuple[int, int],
    left: tuple[NodeType, ...],
    right: tuple[NodeType, ...],
) -> tuple[tuple[NodeType, ...], tuple[NodeType, ...]]:
    """The candidate start and end node types one untyped walk of `span` hops can connect."""
    low, high = span
    right_labels = {node.label for node in right}
    reach = {
        node.label: _untyped_levels(edges, direction, node.label, high) for node in (*left, *right)
    }
    starts: list[NodeType] = []
    for start in left:
        levels = reach[start.label]
        if any(levels[depth] & right_labels for depth in range(low, high + 1)):
            starts.append(start)
    ends: list[NodeType] = []
    for end in right:
        if any(
            end.label in reach[start.label][depth]
            for start in left
            for depth in range(low, high + 1)
        ):
            ends.append(end)
    return tuple(starts), tuple(ends)


def _unique_types(edges: tuple[EdgeType, ...]) -> tuple[EdgeType, ...]:
    seen: set[str] = set()
    unique: list[EdgeType] = []
    for edge in edges:
        if edge.type not in seen:
            seen.add(edge.type)
            unique.append(edge)
    return tuple(unique)


def _endpoint_types(edge: EdgeType, is_left: bool, direction: Direction) -> tuple[NodeType, ...]:
    """The types this edge allows on one side of a relationship pattern."""
    if direction is Direction.OUT:
        return (edge.source,) if is_left else (edge.target,)
    if direction is Direction.IN:
        return (edge.target,) if is_left else (edge.source,)
    return (edge.source, edge.target)


def _connects(
    edge: EdgeType,
    left: tuple[NodeType, ...],
    right: tuple[NodeType, ...],
    direction: Direction,
) -> bool:
    left_labels = {node.label for node in left}
    right_labels = {node.label for node in right}
    forward = edge.source.label in left_labels and edge.target.label in right_labels
    backward = edge.source.label in right_labels and edge.target.label in left_labels
    match direction:
        case Direction.OUT:
            return forward
        case Direction.IN:
            return backward
        case _:
            return forward or backward
