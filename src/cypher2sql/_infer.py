"""Inferred paths: the shortest declared edges that relate two node types.

An untyped relationship whose endpoints no single edge joins follows the shortest declared path
between them, a deliberate extension of Cypher's single-relationship `--`. This module answers one
question for the binder: every shortest such path, left to right, in declaration order — or the
documented error. It works on labels only (one representative per declared node type), is driven by
one frozen `_PathFinder` per bind, never emits SQL and never re-parses text.

Two label-level BFS runs, forward from the start and backward from the goal, give the answers that
need no path: the shortest distance (so "path too long" is diagnosed without enumerating anything)
and the layered DAG every shortest path runs through. Paths are only walked once their exact
number is inside `max_inferred_paths`, so a branching schema can never explode the frontier or the
SQL; Python big ints keep the count exact, even past CPython's int-to-string digit cap.
"""

from __future__ import annotations

import sys
from dataclasses import dataclass

from ._ast import Direction, RelPat
from ._errors import CypherSemanticError, LimitExceededError
from ._ir import Carrier, Orientation, carrier
from ._schema import EdgeType, NodeType, Schema, quote_ident

_NO_EDGE = "declare an Edge between :{} and :{}"

#: One hop: the declared edge, which way it is walked, and the node type it lands on.
type _Step = tuple[EdgeType, Orientation, NodeType]
#: Every declared hop out of a label, in declaration order.
type _Steps = dict[str, tuple[_Step, ...]]
#: One shortest path, left to right, as the edge and orientation of each hop.
type _Path = tuple[tuple[EdgeType, Orientation], ...]


@dataclass(frozen=True, slots=True)
class _PathFinder:
    """Every shortest declared path between two node types, for one bind of one query.

    `text` is only the query the errors point into; no value or name from it reaches SQL.
    """

    schema: Schema
    text: str

    def paths(self, start: NodeType, goal: NodeType, pattern: RelPat) -> tuple[_Path, ...]:
        """Every shortest declared path from `start` to `goal`, or the documented error."""
        limits = self.schema.limits
        direction = pattern.direction
        if goal.label == start.label:
            # The label-level model keeps one representative per label, so a pattern whose two
            # ends are the same node type has no inferred path to walk.
            raise self._no_path(start, goal, pattern)
        steps = self._adjacency(direction)
        forward = self._layers(start, steps, until=goal.label)
        distance = forward.get(goal.label)
        if distance is None:
            raise self._no_path(start, goal, pattern)
        if distance > limits.max_path_length:
            raise LimitExceededError(
                f"shortest path from :{start.label} to :{goal.label} is {distance} "
                f"relationships; max_path_length is {limits.max_path_length}",
                query=self.text,
                span=pattern.span,
                hint=f"raise Limits(max_path_length={distance}) or declare an Edge between "
                f":{start.label} and :{goal.label}",
            )
        backwards = _backwards(direction)
        backward_steps = steps if backwards is direction else self._adjacency(backwards)
        on_shortest = self._on_shortest(forward, goal, distance, backward_steps)
        cap = limits.max_inferred_paths
        count = self._count(start, goal, on_shortest, steps)
        if count > cap:
            raise LimitExceededError(
                f"{_count_text(count)} shortest paths from :{start.label} to :{goal.label}; "
                f"max_inferred_paths is {cap}",
                query=self.text,
                span=pattern.span,
                hint=_path_limit_hint(start.label, goal.label, count),
            )
        return self._alternatives(start, on_shortest, steps, distance)

    def _no_path(self, start: NodeType, goal: NodeType, pattern: RelPat) -> CypherSemanticError:
        return CypherSemanticError(
            f"no relationship connects :{start.label} and :{goal.label}",
            query=self.text,
            span=pattern.span,
            hint=self._fk_hint(start, goal),
        )

    def _adjacency(self, direction: Direction) -> _Steps:
        """`label -> steps` over every declared edge, in one schema pass, in declaration order.

        One scan of the edges replaces a per-label scan, so a walk costs `labels + edges` instead
        of a scan per label; forward then backward per edge keeps each label's steps in the same
        order the emitted paths always had.
        """
        adjacency: dict[str, list[_Step]] = {}
        for edge in self.schema.edges:
            if direction is not Direction.IN:
                adjacency.setdefault(edge.source.label, []).append(
                    (edge, Orientation.FORWARD, edge.target)
                )
            if direction is not Direction.OUT:
                adjacency.setdefault(edge.target.label, []).append(
                    (edge, Orientation.BACKWARD, edge.source)
                )
        return {label: tuple(steps) for label, steps in adjacency.items()}

    def _layers(
        self,
        start: NodeType,
        steps: _Steps,
        *,
        until: str | None = None,
        max_depth: int | None = None,
    ) -> dict[str, int]:
        """Distances from `start` over the label graph, stopping once the answer is complete.

        `until` ends the walk after the layer holding that label is fully expanded; `max_depth`
        ends it after that many layers. Every label returned holds its true distance, so a caller
        that only needs those layers pays for them and for nothing beyond them.
        """
        layers = {start.label: 0}
        frontier: tuple[NodeType, ...] = (start,)
        depth = 0
        while frontier and (max_depth is None or depth < max_depth):
            depth += 1
            reached: list[NodeType] = []
            for node in frontier:
                for _edge, _orientation, other in steps.get(node.label, ()):
                    if other.label not in layers:
                        layers[other.label] = depth
                        reached.append(other)
            if until is not None and until in layers:
                break
            frontier = tuple(reached)
        return layers

    def _on_shortest(
        self,
        forward: dict[str, int],
        goal: NodeType,
        distance: int,
        backward_steps: _Steps,
    ) -> dict[str, int]:
        """The labels on a shortest `start`→`goal` path, each at its distance from `start`.

        A label is kept when its distance from the start plus its distance to the goal is exactly
        the shortest distance; every other label lies off every shortest path. The backward run
        only needs `distance` layers, so deeper labels are never visited.
        """
        backward = self._layers(goal, backward_steps, max_depth=distance)
        return {
            label: at
            for label, at in forward.items()
            if label in backward and at + backward[label] == distance
        }

    def _count(
        self,
        start: NodeType,
        goal: NodeType,
        on_shortest: dict[str, int],
        steps: _Steps,
    ) -> int:
        """The exact number of shortest simple paths from `start` to `goal`.

        A shortest path uses each label exactly at its BFS distance, so the layered DAG counts
        them exactly in one pass over the layers; labels off those paths are skipped, so a dense
        region that reaches no goal cannot inflate the count or the work. Python big ints keep
        the answer exact however many paths there are; the layer scan itself stays linear.
        """
        counts = {start.label: 1}
        for label in sorted(on_shortest, key=lambda label: on_shortest[label]):
            total = counts.get(label, 0)
            for _edge, _orientation, other in steps.get(label, ()):
                if on_shortest.get(other.label) == on_shortest[label] + 1:
                    counts[other.label] = counts.get(other.label, 0) + total
        return counts.get(goal.label, 0)

    def _alternatives(
        self,
        start: NodeType,
        on_shortest: dict[str, int],
        steps: _Steps,
        distance: int,
    ) -> tuple[_Path, ...]:
        """Walk the layered DAG for every shortest path, in the documented order.

        Only labels on a shortest path are entered, so every step extends to a full alternative:
        the walk visits at most one prefix of each emitted path per step. Steps stay in declaration
        order (forward before backward per edge), which keeps the emitted order shortest, then
        declaration order.
        """
        found: list[_Path] = []
        stack: list[tuple[NodeType, _Path, int]] = [(start, (), 0)]
        while stack:
            node, path, offset = stack.pop()
            if len(path) == distance:
                found.append(path)
                continue
            node_steps = steps.get(node.label, ())
            if offset == len(node_steps):
                continue
            stack.append((node, path, offset + 1))
            edge, orientation, other = node_steps[offset]
            if on_shortest.get(other.label) == len(path) + 1:
                stack.append((other, (*path, (edge, orientation)), 0))
        return tuple(found)

    def _fk_hint(self, start: NodeType, goal: NodeType) -> str:
        joins = self._joins(start)
        if goal.label != start.label:
            joins = "; ".join(part for part in (joins, self._joins(goal)) if part)
        return joins or _NO_EDGE.format(start.label, goal.label)

    def _joins(self, node: NodeType) -> str:
        parts: list[str] = []
        for edge in self.schema.edges:
            if edge.source.label == node.label:
                parts.append(
                    f":{edge.source.label} joins :{edge.target.label} on "
                    f"{_columns(edge, edge.source)}"
                )
            elif edge.target.label == node.label:
                parts.append(
                    f":{edge.target.label} joins :{edge.source.label} on "
                    f"{_columns(edge, edge.target)}"
                )
        return "; ".join(parts)


def _columns(edge: EdgeType, side: NodeType) -> str:
    """The foreign-key columns that relate the two labels, for the error hint.

    A join table has a column pointing at each end, so the answer depends on the side asked
    about; a foreign key lives in one end's row, so that column set is the answer either way.
    """
    match carrier(edge):
        case Carrier.TARGET:
            columns = edge.source_columns
        case Carrier.SOURCE:
            columns = edge.target_columns
        case _:
            columns = (
                edge.source_columns if side.label == edge.source.label else edge.target_columns
            )
    return ", ".join(f"{quote_ident(edge.table)}.{quote_ident(column)}" for column in columns)


def _backwards(direction: Direction) -> Direction:
    """The direction that walks the same declared edges the other way around."""
    match direction:
        case Direction.OUT:
            return Direction.IN
        case Direction.IN:
            return Direction.OUT
        case _:
            return Direction.BOTH


# CPython's `str(int)` digit cap is a runtime setting (`PYTHONINTMAXSTRDIGITS`); 0 means none.
def _count_prints(count: int) -> bool:
    """Whether this interpreter will let the count be printed."""
    digits = sys.get_int_max_str_digits()
    return digits == 0 or count < 10**digits


def _count_text(count: int) -> str:
    """`count` in decimal, or a truthful lower bound when CPython would refuse to print it."""
    if _count_prints(count):
        return str(count)
    return f"at least 10**{sys.get_int_max_str_digits()}"


def _path_limit_hint(start: str, goal: str, count: int) -> str:
    """The fix for `max_inferred_paths`, naming a runnable limit whenever the count prints."""
    if not _count_prints(count):
        return (
            f"declare an Edge between :{start} and :{goal}; {_count_text(count)} alternatives "
            "make a raised max_inferred_paths impractical"
        )
    return (
        f"declare an Edge between :{start} and :{goal}, or raise "
        f"Limits(max_inferred_paths={count}); each alternative adds one OR EXISTS branch"
    )
