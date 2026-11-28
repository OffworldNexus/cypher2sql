"""AST + Schema → bound IR: name resolution, edge inference, parameter typing.

Every lookup key is a name from the query; every answer comes from the declared schema. Unknown
names are compile errors that suggest declared names only, and a `$param` value must fit the
property's type before PostgreSQL ever sees it. Values are appended to `Bound.values`; no property
value is ever part of a message or of the plan. A name taken from the query text — a selector's
rejected text, an unknown label, type, property, variable or `$param` name — is echoed in a message
only through `bounded_text`, so a caller-sized name cannot make a caller-sized message; a declared
name is bounded by the schema and is named as declared.

Relationships are resolved here, not in the planner: a typed relationship must name one declared
edge, an untyped or undirected one may instead follow the shortest declared path between its
endpoints, and a node without a label is narrowed by the edges around it to a fixpoint. A single
inferred path is inlined into the pattern; several stay `BInferred` so the planner can OR them.

Comparisons are decided against the declared types: a literal that cannot fit folds per Cypher
(`=` false/null, `<>` true/null, ordering null) and a `$param` that cannot fit raises instead, so
no value ever reaches PostgreSQL as a mismatched cast. Numbers are one domain for a *value*
compared with a property: a finite `float` against an `int` property binds its exact value — an
integral float inside int64 as that `int` (`%s::bigint`, index-friendly), otherwise as the double's
exact decimal (`%s::numeric`) — so the `bigint` column is promoted exactly and never rounded; an
`int` against a `float` property binds as the nearest double, and an integer no double equals folds
`=`/`<>` and orders against the neighbouring double, so neither direction rounds an int64. A NaN
value folds, while a NaN column keeps its three-valued answer through an explicit guard; ±infinity
against an `int` property folds to its definite answer, keeping the row's null-ness. Labels are
static, so `n:Label` folds to a constant. String ordering never depends on the database collation:
the planner pins `COLLATE "C"`, and a string PostgreSQL cannot store is refused in an ordering
comparison.
"""

from __future__ import annotations

import math
import sys
from collections.abc import Mapping
from dataclasses import dataclass
from datetime import date, datetime
from decimal import Decimal
from typing import Any
from uuid import UUID

from ._ast import (
    And,
    Cmp,
    Comparison,
    Create,
    Direction,
    Expr,
    HasLabel,
    IsNull,
    LabelRef,
    Lit,
    Match,
    Name,
    NodePat,
    Not,
    Or,
    Param,
    Prop,
    Query,
    RelPat,
    Return,
    Selector,
    Var,
    Xor,
)
from ._errors import (
    _MAX_SUGGESTION_BYTES,
    CypherSemanticError,
    CypherSyntaxError,
    LimitExceededError,
    ParameterError,
    Span,
    UnsupportedCypherError,
    bounded_names,
    bounded_text,
    did_you_mean,
)
from ._ir import (
    BAnd,
    BCmp,
    BCol,
    BConst,
    BExpr,
    BFold,
    BInferred,
    BIsNull,
    BNaN,
    BNode,
    BNodeRef,
    BNot,
    BOr,
    Bound,
    BOwner,
    BPath,
    BRel,
    BRelRef,
    BValue,
    BXor,
    Carrier,
    ConstValue,
    Op,
    Orientation,
    PgType,
    pg_type,
    property_type,
)
from ._lexer import QuerySource
from ._schema import (
    Column,
    EdgeType,
    NodeType,
    PropertyType,
    Schema,
    _property_type_label,
    quote_ident,
)

_INT64_MIN = -(2**63)
_INT64_MAX = 2**63 - 1
_DECIMAL_PRECISION = 131072
_DECIMAL_SCALE = 16383
_DECLARE_IN_MATCH = "declare it in MATCH"
_NO_EDGE = "declare an Edge between :{} and :{}"
_NOT_A_CONDITION = "a WHERE clause filters with a condition, e.g. n.prop = $value"
_NAN_TYPES = frozenset({PgType.DOUBLE_PRECISION, PgType.NUMERIC})
_NUMERIC_TYPES = frozenset({int, float, Decimal})
_UNORDERED = frozenset({bool})
_OPS: dict[Comparison, Op] = {
    Comparison.EQ: Op.EQ,
    Comparison.NE: Op.NE,
    Comparison.LT: Op.LT,
    Comparison.LE: Op.LE,
    Comparison.GT: Op.GT,
    Comparison.GE: Op.GE,
}


def bind(query: Query, source: QuerySource, schema: Schema) -> Bound:
    """Resolve one parsed query against `schema`, `source` supplying the value tokens."""
    return _Binder(source, schema).bind(query)


def carrier(edge: EdgeType) -> Carrier:
    """Which row stands for one declared edge: a join table's row, or one end's own row."""
    if edge.table == edge.target.table and edge.table != edge.source.table:
        return Carrier.TARGET
    if edge.table == edge.source.table and edge.table != edge.target.table:
        return Carrier.SOURCE
    if edge.source.table == edge.target.table:
        source_is_key = edge.source_columns == edge.source.key
        target_is_key = edge.target_columns == edge.target.key
        if target_is_key and not source_is_key:
            return Carrier.TARGET
        if source_is_key and not target_is_key:
            return Carrier.SOURCE
    return Carrier.OWN


@dataclass(frozen=True, slots=True)
class _ValueSource:
    """A literal or a value token, before it is cast to whatever it is compared with.

    `label` is how the query wrote it (`$name` or `{expression}`), so a message never shows the
    internal index a template interpolation is addressed by, and never its value.
    """

    value: object
    param: str | None
    span: Span
    label: str | None = None

    @property
    def shown(self) -> str:
        """How a message names this token; `_param_value` sets it together with `param`."""
        if self.param is None or self.label is None:
            # Unreachable by construction: only a value token is ever named in a message.
            raise RuntimeError("a literal has no written name to show in a message")
        return self.label


@dataclass(frozen=True, slots=True)
class _Conditional:
    """A bound boolean expression used as a comparison operand, e.g. `(a = b) = true`."""

    expr: BExpr


type _Operand = BCol | _ValueSource | _Conditional


@dataclass(slots=True)
class _NodeSlot:
    """One node occurrence while the pattern is resolved; `label` is already a declared name."""

    pattern: NodePat
    label: Name | None


@dataclass(slots=True)
class _RelSlot:
    """One relationship occurrence while the pattern is being resolved."""

    pattern: RelPat
    type_name: Name | None
    left: int
    right: int
    candidates: tuple[EdgeType, ...]


@dataclass(frozen=True, slots=True)
class _EdgeResolution:
    """One declared edge, in the orientations that make it hold between the two nodes."""

    edge: EdgeType
    orientations: frozenset[Orientation]


@dataclass(frozen=True, slots=True)
class _PathResolution:
    """Every shortest declared path between two endpoints, left to right."""

    alternatives: tuple[tuple[tuple[EdgeType, Orientation], ...], ...]


type _Resolution = _EdgeResolution | _PathResolution


class _Binder:
    """One bind of one query; accumulates the parameter values in textual order."""

    def __init__(self, source: QuerySource, schema: Schema) -> None:
        self._text = source.text
        self._schema = schema
        self._params = source.values
        self._labels = source.labels
        self._interpolations = source.interpolations
        self._template = source.template
        self._values: list[object] = []
        self._node_slots: list[_NodeSlot] = []
        self._rel_slots: list[_RelSlot] = []
        self._node_slot_by_key: dict[tuple[int, int], int] = {}
        self._rel_slot_by_key: dict[tuple[int, int], int] = {}
        self._node_candidates: list[tuple[NodeType, ...]] = []
        self._rel_allowed: list[tuple[EdgeType, ...]] = []
        self._resolutions: list[_Resolution] = []
        self._variables: dict[str, BNode] = {}
        self._rel_vars: dict[str, tuple[BRel | None, RelPat]] = {}
        self._inline = True

    # ---------------------------------------------------------------- the query

    def bind(self, query: Query) -> Bound:
        matches: list[Match] = []
        target_return: Return | None = None
        for clause in query.clauses:
            match clause:
                case Create():
                    raise UnsupportedCypherError(
                        "CREATE is not supported yet", query=self._text, span=clause.span
                    )
                case Match():
                    matches.append(clause)
                case Return():
                    target_return = clause
        for match_clause in matches:
            if match_clause.optional:
                raise UnsupportedCypherError(
                    "OPTIONAL MATCH is not supported yet",
                    query=self._text,
                    span=match_clause.span,
                )
        if len(matches) > 1:
            raise UnsupportedCypherError(
                "multiple MATCH clauses are not supported yet",
                query=self._text,
                span=matches[1].span,
            )
        if target_return is None:
            raise CypherSemanticError(
                "a query must end with RETURN", query=self._text, span=query.span
            )
        pattern = matches[0] if matches else None
        nodes, rels, inferred, properties, variables = self._pattern(pattern)
        target = variables.get(target_return.var.text)
        if target is None:
            raise CypherSemanticError(
                f"unknown variable {bounded_text(target_return.var.text)}",
                query=self._text,
                span=target_return.var.span,
                hint=_DECLARE_IN_MATCH,
            )
        where = (
            self._condition(pattern.where.expr)
            if pattern is not None and pattern.where is not None
            else BConst(ConstValue.TRUE)
        )
        return Bound(target, nodes, rels, inferred, properties, where, tuple(self._values))

    def _pattern(
        self, clause: Match | None
    ) -> tuple[
        tuple[BNode, ...],
        tuple[BRel, ...],
        tuple[BInferred, ...],
        tuple[BExpr, ...],
        dict[str, BNode],
    ]:
        """Flatten, resolve and build the pattern; returns the bound parts and named nodes."""
        if clause is None:
            return (), (), (), (), {}
        elements = sum(len(path.elements) for path in clause.paths)
        limit = self._schema.limits.max_pattern_size
        if elements > limit:
            raise LimitExceededError(
                f"pattern has {elements} elements; max_pattern_size is {limit}",
                query=self._text,
                span=clause.span,
            )
        self._flatten(clause)
        self._infer()
        return self._build(clause, limit)

    # ---------------------------------------------------------------- flattening

    def _flatten(self, clause: Match) -> None:
        """Turn the paths into node and relationship slots, reusing a variable's slot.

        Every label and type position is resolved here, before inference, so a `$param` selector
        is already the declared name the rest of the binder reasons about.
        """
        variables: dict[str, int] = {}
        for path_index, path in enumerate(clause.paths):
            for index, element in enumerate(path.elements):
                if not isinstance(element, NodePat):
                    continue
                key = (path_index, index)
                reused = element.var.text if element.var is not None else None
                slot = _NodeSlot(element, self._node_label(element))
                if reused is not None and reused in variables:
                    first = variables[reused]
                    self._check_reused_label(self._node_slots[first].label, slot)
                else:
                    first = len(self._node_slots)
                    self._node_slots.append(slot)
                    if reused is not None:
                        variables[reused] = first
                self._node_slot_by_key[key] = first
        relation_variables: set[str] = set()
        for path_index, path in enumerate(clause.paths):
            for index, element in enumerate(path.elements):
                if not isinstance(element, RelPat):
                    continue
                if element.var is not None:
                    if element.var.text in relation_variables:
                        raise UnsupportedCypherError(
                            "reusing a relationship variable is not supported yet",
                            query=self._text,
                            span=element.var.span,
                        )
                    relation_variables.add(element.var.text)
                type_name = self._rel_type(element)
                self._rel_slot_by_key[(path_index, index)] = len(self._rel_slots)
                self._rel_slots.append(
                    _RelSlot(
                        element,
                        type_name,
                        self._node_slot_by_key[(path_index, index - 1)],
                        self._node_slot_by_key[(path_index, index + 1)],
                        self._candidate_edges(type_name),
                    )
                )

    def _check_reused_label(self, first: Name | None, second: _NodeSlot) -> None:
        label = second.label
        if first is None or label is None:
            return
        if first.text != label.text:
            subject = (
                bounded_text(second.pattern.var.text)
                if second.pattern.var is not None
                else "a node"
            )
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=label.span,
                hint="give each node one label",
            )

    def _candidate_edges(self, type_name: Name | None) -> tuple[EdgeType, ...]:
        if type_name is None:
            return self._schema.edges
        return tuple(edge for edge in self._schema.edges if edge.type == type_name.text)

    def _node_label(self, pattern: NodePat) -> Name | None:
        """Resolve a node's label position to a declared label, once."""
        if not pattern.labels:
            return None
        if len(pattern.labels) > 1:
            first, second = pattern.labels[0], pattern.labels[1]
            subject = bounded_text(pattern.var.text) if pattern.var is not None else "a node"
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=(first.span[0], second.span[1]),
                hint="give each node one label",
            )
        return self._selector(
            pattern.labels[0], "label", tuple(node.label for node in self._schema.nodes)
        )

    def _rel_type(self, pattern: RelPat) -> Name | None:
        """Resolve a relationship's type position to a declared type, once."""
        if len(pattern.types) > 1:
            raise UnsupportedCypherError(
                "a relationship with several types is not supported yet",
                query=self._text,
                span=pattern.types[1].span,
            )
        if not pattern.types:
            return None
        return self._selector(
            pattern.types[0],
            "relationship type",
            tuple(edge.type for edge in _unique_types(self._schema.edges)),
        )

    def _selector(self, ref: LabelRef, kind: str, declared: tuple[str, ...]) -> Name:
        """A literal name, or one `$param` naming exactly one declared label or type.

        A selector is compile-time: the value only chooses among names the schema declares, so it
        is never an identifier and never an emitted parameter, and the SQL is the literal's SQL.
        """
        match ref:
            case Name():
                return ref
            case Selector(param=Param(name=name, span=span)):
                if self._template:
                    # A template's interpolations are values; a name position has no channel for
                    # one, so a `$name` left in its text cannot select anything.
                    raise CypherSyntaxError(
                        "a t-string cannot select a label or relationship type",
                        query=self._text,
                        span=span,
                        hint="write the name as text in the template; interpolations are "
                        "values, never names",
                    )
                source = self._param_value(name, span)
                value = source.value
                plural = f"{kind}s"
                if isinstance(value, (list, tuple)):
                    raise UnsupportedCypherError(
                        f"parameter {bounded_text(ref.text)} names several {plural}",
                        query=self._text,
                        span=span,
                        hint=f"use one {kind} per pattern element; matching several {plural} "
                        "at once is not supported",
                    )
                if not isinstance(value, str):
                    raise ParameterError(
                        f"parameter {bounded_text(ref.text)} must be a declared {kind}, not "
                        f"{type(value).__name__}",
                        query=self._text,
                        span=span,
                        hint=_declared_hint(kind, declared),
                    )
                if value not in declared:
                    raise ParameterError(
                        f"parameter {bounded_text(ref.text)} names no declared {kind}: "
                        f"'{bounded_text(value)}'",
                        query=self._text,
                        span=span,
                        hint=_name_hint(value, kind, declared),
                    )
                return Name(value, span)

    # ---------------------------------------------------------------- inference

    def _infer(self) -> None:
        """Narrow node types with the declared edges to a fixpoint, then resolve relationships."""
        self._node_candidates = [self._initial_candidates(slot) for slot in self._node_slots]
        self._rel_allowed = [slot.candidates for slot in self._rel_slots]
        for _ in range(self._schema.limits.max_pattern_size):
            if not self._narrow():
                break
        for index, slot in enumerate(self._rel_slots):
            if slot.type_name is not None and not self._rel_allowed[index]:
                raise self._no_edge(slot, slot.type_name)
        for index, node_slot in enumerate(self._node_slots):
            if node_slot.label is not None:
                continue
            candidates = self._node_candidates[index]
            if len(candidates) == 1:
                continue
            subject = (
                bounded_text(node_slot.pattern.var.text)
                if node_slot.pattern.var is not None
                else "the pattern"
            )
            listed = " or ".join(f":{node.label}" for node in candidates) or "none declared"
            raise CypherSemanticError(
                f"cannot tell which node type {subject} is: {listed}",
                query=self._text,
                span=node_slot.pattern.span,
                hint="add a label",
            )
        self._resolutions = [
            self._resolve(slot, index) for index, slot in enumerate(self._rel_slots)
        ]

    def _narrow(self) -> bool:
        changed = False
        for index, slot in enumerate(self._rel_slots):
            narrowed = tuple(
                edge
                for edge in slot.candidates
                if _connects(
                    edge,
                    self._node_candidates[slot.left],
                    self._node_candidates[slot.right],
                    slot.pattern.direction,
                )
            )
            if narrowed != self._rel_allowed[index]:
                self._rel_allowed[index] = narrowed
                changed = True
        for index, node_slot in enumerate(self._node_slots):
            if node_slot.label is not None:
                continue
            allowed: list[NodeType] = []
            constrained = False
            for slot_index, relation in enumerate(self._rel_slots):
                if (
                    index not in (relation.left, relation.right)
                    or not self._rel_allowed[slot_index]
                ):
                    continue
                constrained = True
                for edge in self._rel_allowed[slot_index]:
                    allowed.extend(
                        _endpoint_types(edge, index == relation.left, relation.pattern.direction)
                    )
            if not constrained:
                continue
            narrowed_nodes = _only(self._node_candidates[index], allowed)
            if narrowed_nodes != self._node_candidates[index]:
                self._node_candidates[index] = narrowed_nodes
                changed = True
        return changed

    def _initial_candidates(self, slot: _NodeSlot) -> tuple[NodeType, ...]:
        if slot.label is not None:
            return (self._find_node_type(slot.label),)
        return self._schema.nodes

    def _resolve(self, slot: _RelSlot, index: int) -> _Resolution:
        allowed = self._rel_allowed[index]
        if len(allowed) > 1:
            subject = (
                bounded_text(slot.pattern.var.text)
                if slot.pattern.var is not None
                else "the relationship"
            )
            listed = " or ".join(f":{edge.type}" for edge in _unique_types(allowed))
            raise CypherSemanticError(
                f"cannot tell which relationship type {subject} is: {listed}",
                query=self._text,
                span=slot.pattern.span,
                hint="add a type",
            )
        if len(allowed) == 1:
            edge = allowed[0]
            return _EdgeResolution(edge, self._orientations(edge, slot))
        left = self._node_candidates[slot.left][0]
        right = self._node_candidates[slot.right][0]
        return _PathResolution(self._paths(left, right, slot.pattern))

    def _orientations(self, edge: EdgeType, slot: _RelSlot) -> frozenset[Orientation]:
        left = self._node_candidates[slot.left][0].label
        right = self._node_candidates[slot.right][0].label
        forward = edge.source.label == left and edge.target.label == right
        backward = edge.source.label == right and edge.target.label == left
        match slot.pattern.direction:
            case Direction.OUT:
                return frozenset({Orientation.FORWARD})
            case Direction.IN:
                return frozenset({Orientation.BACKWARD})
            case _:
                found: set[Orientation] = set()
                if forward:
                    found.add(Orientation.FORWARD)
                if backward:
                    found.add(Orientation.BACKWARD)
                return frozenset(found)

    def _no_edge(self, slot: _RelSlot, wanted: Name) -> CypherSemanticError:
        patterns = self._node_slots
        left_label = _labels(self._node_candidates[slot.left], patterns[slot.left])
        right_label = _labels(self._node_candidates[slot.right], patterns[slot.right])
        declared = tuple(edge for edge in self._schema.edges if edge.type == wanted.text)
        if not declared:
            types = _unique_types(self._schema.edges)
            return CypherSemanticError(
                f"unknown relationship :{bounded_text(wanted.text)}",
                query=self._text,
                span=wanted.span,
                hint=_name_hint(
                    wanted.text,
                    "relationship type",
                    tuple(edge.type for edge in types),
                ),
            )
        hint = "; ".join(
            f":{edge.source.label} joins :{edge.target.label} on {_columns(edge, edge.source)}"
            for edge in declared
        )
        return CypherSemanticError(
            f"relationship :{bounded_text(wanted.text)} does not connect "
            f"{left_label} and {right_label}",
            query=self._text,
            span=slot.pattern.span,
            hint=hint,
        )

    # ---------------------------------------------------------------- inferred paths

    def _paths(
        self, start: NodeType, goal: NodeType, pattern: RelPat
    ) -> tuple[tuple[tuple[EdgeType, Orientation], ...], ...]:
        """Every shortest declared path from `start` to `goal`, or the documented error.

        Two label-level BFS runs, forward from the start and backward from the goal, give the
        answers that need no path: the shortest distance (so "path too long" is diagnosed without
        enumerating anything) and the layered DAG every shortest path runs through. Paths are only
        walked once their exact number is inside `max_inferred_paths`, so a branching schema can
        never explode the frontier or the SQL.
        """
        limits = self._schema.limits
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
                query=self._text,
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
                query=self._text,
                span=pattern.span,
                hint=_path_limit_hint(start.label, goal.label, count),
            )
        return self._alternatives(start, on_shortest, steps, distance)

    def _no_path(self, start: NodeType, goal: NodeType, pattern: RelPat) -> CypherSemanticError:
        return CypherSemanticError(
            f"no relationship connects :{start.label} and :{goal.label}",
            query=self._text,
            span=pattern.span,
            hint=self._fk_hint(start, goal),
        )

    def _adjacency(
        self, direction: Direction
    ) -> dict[str, tuple[tuple[EdgeType, Orientation, NodeType], ...]]:
        """`label -> steps` over every declared edge, in one schema pass, in declaration order.

        One scan of the edges replaces a per-label scan, so a walk costs `labels + edges` instead
        of a scan per label; forward then backward per edge keeps each label's steps in the same
        order the emitted paths always had.
        """
        adjacency: dict[str, list[tuple[EdgeType, Orientation, NodeType]]] = {}
        for edge in self._schema.edges:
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
        steps: dict[str, tuple[tuple[EdgeType, Orientation, NodeType], ...]],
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
        backward_steps: dict[str, tuple[tuple[EdgeType, Orientation, NodeType], ...]],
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
        steps: dict[str, tuple[tuple[EdgeType, Orientation, NodeType], ...]],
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
        steps: dict[str, tuple[tuple[EdgeType, Orientation, NodeType], ...]],
        distance: int,
    ) -> tuple[tuple[tuple[EdgeType, Orientation], ...], ...]:
        """Walk the layered DAG for every shortest path, in the documented order.

        Only labels on a shortest path are entered, so every step extends to a full alternative:
        the walk visits at most one prefix of each emitted path per step. Steps stay in declaration
        order (forward before backward per edge), which keeps the emitted order shortest, then
        declaration order.
        """
        found: list[tuple[tuple[EdgeType, Orientation], ...]] = []
        stack: list[tuple[NodeType, tuple[tuple[EdgeType, Orientation], ...], int]] = [
            (start, (), 0)
        ]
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
        for edge in self._schema.edges:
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

    # ---------------------------------------------------------------- building

    def _build(
        self, clause: Match, limit: int
    ) -> tuple[
        tuple[BNode, ...],
        tuple[BRel, ...],
        tuple[BInferred, ...],
        tuple[BExpr, ...],
        dict[str, BNode],
    ]:
        self._inline = all(
            not isinstance(resolution, _PathResolution) or len(resolution.alternatives) == 1
            for resolution in self._resolutions
        )
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        properties: list[BExpr] = []
        variables: dict[str, BNode] = {}
        built: dict[int, BNode] = {}
        reserved: dict[tuple[int, int], int] = {}
        next_node = 0
        next_rel = 0
        for path_index, path in enumerate(clause.paths):
            for index, element in enumerate(path.elements):
                match element:
                    case NodePat():
                        slot = self._node_slot_by_key[(path_index, index)]
                        node = built.get(slot)
                        if node is None:
                            node_id = reserved.pop((path_index, index), next_node)
                            node = BNode(node_id, self._node_candidates[slot][0])
                            next_node = max(next_node, node_id + 1)
                            built[slot] = node
                            nodes.append(node)
                        properties.extend(self._node_properties(node, element))
                        if element.var is not None:
                            self._declare(element.var, element.var.text in self._rel_vars)
                            variables[element.var.text] = node
                    case RelPat():
                        slot_index = self._rel_slot_by_key[(path_index, index)]
                        next_node, next_rel = self._relationship(
                            path_index,
                            index,
                            built,
                            reserved,
                            nodes,
                            rels,
                            inferred,
                            properties,
                            next_node,
                            next_rel,
                        )
                        if element.var is not None:
                            self._declare(element.var, element.var.text in variables)
                            resolution = self._resolutions[slot_index]
                            created = rels[-1] if isinstance(resolution, _EdgeResolution) else None
                            self._rel_vars[element.var.text] = (created, element)
        if len(nodes) + len(rels) > limit:
            raise LimitExceededError(
                f"pattern has {len(nodes) + len(rels)} elements; max_pattern_size is {limit}",
                query=self._text,
                span=clause.span,
            )
        for relation in inferred:
            for alternative in relation.alternatives:
                total = len(nodes) + len(rels) + len(alternative.nodes) + len(alternative.rels)
                if total > limit:
                    raise LimitExceededError(
                        f"pattern has {total} elements; max_pattern_size is {limit}",
                        query=self._text,
                        span=clause.span,
                    )
        nodes.sort(key=lambda node: node.id)
        self._variables = variables
        return tuple(nodes), tuple(rels), tuple(inferred), tuple(properties), variables

    def _declare(self, name: Name, clash: bool) -> None:
        """A node may be named twice in one pattern; a node and a relationship may not share."""
        if clash:
            raise CypherSemanticError(
                f"variable {bounded_text(name.text)} is already declared",
                query=self._text,
                span=name.span,
                hint="give each node and relationship its own name",
            )

    # Long parameter list: one relationship step threads the whole build state.
    def _relationship(
        self,
        path_index: int,
        index: int,
        built: dict[int, BNode],
        reserved: dict[tuple[int, int], int],
        nodes: list[BNode],
        rels: list[BRel],
        inferred: list[BInferred],
        properties: list[BExpr],
        next_node: int,
        next_rel: int,
    ) -> tuple[int, int]:
        """Build the nodes and edges one relationship element stands for."""
        slot_index = self._rel_slot_by_key[(path_index, index)]
        resolution = self._resolutions[slot_index]
        pattern = self._rel_slots[slot_index].pattern
        right_slot = self._node_slot_by_key[(path_index, index + 1)]
        right_key = (path_index, index + 1)
        previous = built[self._node_slot_by_key[(path_index, index - 1)]]
        right_id = built[right_slot].id if right_slot in built else None
        match resolution:
            case _EdgeResolution(edge=edge, orientations=orientations):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                rel = BRel(next_rel, edge, previous.id, right_id, orientations, carrier(edge))
                next_rel += 1
                rels.append(rel)
                properties.extend(self._rel_properties(rel, pattern))
            case _PathResolution(alternatives=alternatives):
                if pattern.props:
                    raise UnsupportedCypherError(
                        "a property map on an inferred path is not supported yet",
                        query=self._text,
                        span=pattern.span,
                    )
                if not self._inline:
                    if right_id is None:
                        right_id = next_node
                        reserved[right_key] = right_id
                        next_node += 1
                    paths: list[BPath] = []
                    for steps in alternatives:
                        ids = list(range(next_node, next_node + len(steps) - 1))
                        next_node += len(steps) - 1
                        paths.append(self._chain([previous.id, *ids, right_id], steps, next_rel))
                        next_rel += len(steps)
                    inferred.append(BInferred(previous.id, right_id, tuple(paths)))
                else:
                    steps = alternatives[0]
                    ids = list(range(next_node, next_node + len(steps) - 1))
                    next_node += len(steps) - 1
                    if right_id is None:
                        right_id = next_node
                        reserved[right_key] = right_id
                        next_node += 1
                    built_path = self._chain([previous.id, *ids, right_id], steps, next_rel)
                    next_rel += len(steps)
                    nodes.extend(built_path.nodes)
                    rels.extend(built_path.rels)
        return next_node, next_rel

    def _chain(
        self, chain: list[int], steps: tuple[tuple[EdgeType, Orientation], ...], first: int
    ) -> BPath:
        """Build the intermediate nodes and edges of one path; `chain` ends at the right node."""
        intermediate: list[BNode] = []
        rels: list[BRel] = []
        for step_index, (edge, orientation) in enumerate(steps):
            node_id = chain[step_index + 1]
            if step_index < len(steps) - 1:
                intermediate.append(
                    BNode(
                        node_id,
                        edge.target if orientation is Orientation.FORWARD else edge.source,
                    )
                )
            rels.append(
                BRel(
                    first + step_index,
                    edge,
                    chain[step_index],
                    node_id,
                    frozenset({orientation}),
                    carrier(edge),
                    declared=False,
                )
            )
        return BPath(tuple(intermediate), tuple(rels))

    def _node_properties(self, node: BNode, pattern: NodePat) -> list[BExpr]:
        predicates: list[BExpr] = []
        seen: set[str] = set()
        for entry in pattern.props:
            key = entry.key.text
            if key in seen:
                raise CypherSemanticError(
                    f"duplicate property {bounded_text(key)}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = node.node_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {bounded_text(key)} on :{node.node_type.label}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._property_hint(node.node_type, key),
                )
            predicates.append(self._mapped_value(BNodeRef(node.id), column, entry.value))
        return predicates

    def _rel_properties(self, rel: BRel, pattern: RelPat) -> list[BExpr]:
        if not pattern.props:
            return []
        owner = self._rel_owner(rel, pattern)
        predicates: list[BExpr] = []
        seen: set[str] = set()
        for entry in pattern.props:
            key = entry.key.text
            if key in seen:
                raise CypherSemanticError(
                    f"duplicate property {bounded_text(key)}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = rel.edge_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {bounded_text(key)} on :{rel.edge_type.type}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._rel_property_hint(rel.edge_type, key),
                )
            predicates.append(self._mapped_value(owner, column, entry.value))
        return predicates

    def _rel_owner(self, rel: BRel, pattern: RelPat) -> BOwner:
        if rel.carrier is Carrier.OWN:
            return BRelRef(rel.id)
        if len(rel.orientations) > 1:
            raise CypherSemanticError(
                "a property map on this relationship needs one direction",
                query=self._text,
                span=pattern.span,
                hint="give it -> or <-",
            )
        orientation = next(iter(rel.orientations))
        if rel.carrier is Carrier.SOURCE:
            return BNodeRef(rel.left if orientation is Orientation.FORWARD else rel.right)
        return BNodeRef(rel.right if orientation is Orientation.FORWARD else rel.left)

    # ---------------------------------------------------------------- WHERE

    def _condition(self, expr: Expr) -> BExpr:
        """Bind one boolean expression; every node is either a predicate or a comparison."""
        match expr:
            case And(items=items):
                return BAnd(tuple(self._condition(item) for item in items))
            case Or(items=items):
                return BOr(tuple(self._condition(item) for item in items))
            case Xor(items=items):
                # A flat chain stays one n-ary node; only parentheses nest another level.
                return BXor(tuple(self._condition(item) for item in items))
            case Not(operand=operand):
                return BNot(self._condition(operand))
            case Cmp(op=op, left=left, right=right, op_span=op_span, span=span):
                return self._comparison(op, left, right, op_span, span)
            case IsNull(operand=operand, negated=negated):
                return self._is_null(operand, negated)
            case HasLabel(operand=operand, label=label):
                return self._has_label(operand, label)
            case Prop(owner=owner, key=key, key_span=key_span, span=span):
                return self._condition_property(owner, key, key_span, span)
            case Lit(value=value) if value is True:
                return BConst(ConstValue.TRUE)
            case Lit(value=value) if value is False:
                return BConst(ConstValue.FALSE)
            case Lit(value=None):
                return BConst(ConstValue.NULL)
            case Param(name=name, span=span):
                return self._boolean_param(name, span)
            case _:
                raise CypherSemanticError(
                    "expected a condition",
                    query=self._text,
                    span=expr.span,
                    hint=_NOT_A_CONDITION,
                )

    def _boolean_param(self, name: str, span: Span) -> BExpr:
        source = self._param_value(name, span)
        if source.value is None:
            return BConst(ConstValue.NULL)
        if not isinstance(source.value, bool):
            raise ParameterError(
                f"parameter {bounded_text(source.shown)} is not a valid bool",
                query=self._text,
                span=span,
            )
        return self._value(source.value, PgType.BOOLEAN)

    def _condition_property(self, owner: str, key: str, key_span: Span, span: Span) -> BExpr:
        """A boolean property is a condition by itself; anything else is not one."""
        column = self._property(owner, key, key_span, span)
        if column.pg_type is not PgType.BOOLEAN:
            raise CypherSemanticError(
                "expected a condition",
                query=self._text,
                span=key_span,
                hint="compare it, e.g. n.prop = $value",
            )
        return column

    def _is_null(self, operand: Expr, negated: bool) -> BExpr:
        match operand:
            case Prop(owner=owner, key=key, key_span=key_span, span=span):
                return BIsNull(self._property(owner, key, key_span, span), negated)
            case Param(name=name, span=span):
                null = self._param_value(name, span).value is None
            case Lit(value=value):
                null = value is None
            case Var(name=name, span=span):
                # A bound node or relationship is never missing.
                if name not in self._rel_vars:
                    self._variable(name, span)
                null = False
            case HasLabel(operand=operand, label=label):
                self._has_label(operand, label)
                null = False
            case _:
                return BIsNull(self._condition(operand), negated)
        answer = not null if negated else null
        return BConst(ConstValue.TRUE if answer else ConstValue.FALSE)

    def _has_label(self, operand: Var, label: Name) -> BExpr:
        """Labels are static: the inferred node type decides the predicate at bind time."""
        if operand.name in self._rel_vars:
            raise CypherSemanticError(
                f"a relationship cannot have a label: {bounded_text(operand.name)}",
                query=self._text,
                span=operand.span,
                hint="labels apply to nodes",
            )
        node = self._variable(operand.name, operand.span)
        node_type = self._find_node_type(label)
        return BConst(
            ConstValue.TRUE if node.node_type.label == node_type.label else ConstValue.FALSE
        )

    def _operand(self, expr: Expr) -> _Operand:
        match expr:
            case Prop(owner=owner, key=key, key_span=key_span, span=span):
                return self._property(owner, key, key_span, span)
            case Lit(value=value, span=span):
                return _ValueSource(value, None, span)
            case Param(name=name, span=span):
                return self._param_value(name, span)
            case Cmp() | And() | Or() | Xor() | Not() | IsNull() | HasLabel() as condition:
                return _Conditional(self._condition(condition))
            case _:
                raise CypherSemanticError(
                    "expected a value",
                    query=self._text,
                    span=expr.span,
                    hint="compare a property, a literal or a $parameter",
                )

    def _comparison(
        self, op: Comparison, left: Expr, right: Expr, op_span: Span, span: Span
    ) -> BExpr:
        operator = _OPS[op]
        left_operand = self._operand(left)
        right_operand = self._operand(right)
        match (left_operand, right_operand):
            case (BCol() as left_column, BCol() as right_column):
                return self._column_comparison(operator, left_column, right_column)
            case (BCol() as column, _ValueSource() as value):
                return self._value_comparison(operator, column, value)
            case (_ValueSource() as value, BCol() as column):
                return self._value_comparison(_flip(operator), column, value)
            case (_ValueSource() as left_value, _ValueSource() as right_value):
                return BConst(_fold_values(operator, left_value, right_value, self._text, op_span))
            case _:
                return self._conditional_comparison(operator, left_operand, right_operand, span)

    def _conditional_comparison(self, op: Op, left: _Operand, right: _Operand, span: Span) -> BExpr:
        """Comparing boolean expressions: only equality is Cypher's, ordering is null."""
        if op not in (Op.EQ, Op.NE):
            return BConst(ConstValue.NULL)
        sides: list[BExpr] = []
        for side in (left, right):
            match side:
                case _Conditional(expr=expr):
                    sides.append(expr)
                case _ValueSource(value=None):
                    return BConst(ConstValue.NULL)
                case _ValueSource(value=value, param=param) if isinstance(value, bool):
                    sides.append(
                        BConst(ConstValue.TRUE if value else ConstValue.FALSE)
                        if param is None
                        else self._value(value, PgType.BOOLEAN)
                    )
                case _:
                    raise UnsupportedCypherError(
                        "comparing this expression is not supported yet",
                        query=self._text,
                        span=span,
                    )
        return BCmp(op, sides[0], sides[1])

    def _column_comparison(self, op: Op, left: BCol, right: BCol) -> BExpr:
        left_type = property_type(left.pg_type)
        right_type = property_type(right.pg_type)
        if left_type is not right_type and not (
            left_type in _NUMERIC_TYPES and right_type in _NUMERIC_TYPES
        ):
            return _mismatch(op, (left, right))
        if left_type in _UNORDERED and op not in (Op.EQ, Op.NE):
            # Cypher has no ordering for booleans: it is null, never PostgreSQL's false < true.
            return BConst(ConstValue.NULL)
        comparison = BCmp(op, left, right)
        if left.pg_type not in _NAN_TYPES and right.pg_type not in _NAN_TYPES:
            return comparison
        if op is Op.NE:
            extras = tuple(
                BAnd((BCmp(Op.EQ, column, BNaN(_nan_cast(column, other))), BIsNull(other, True)))
                for column, other in ((left, right), (right, left))
            )
            return BOr((comparison, *extras))
        guards = tuple(
            BOr((BCmp(Op.NE, column, BNaN(_nan_cast(column, other))), BIsNull(other)))
            for column, other in ((left, right), (right, left))
        )
        return BAnd((comparison, *guards))

    def _value_comparison(self, op: Op, column: BCol, value: _ValueSource) -> BExpr:
        if value.value is None:
            return BConst(ConstValue.NULL)
        declared = property_type(column.pg_type)
        if declared is int and isinstance(value.value, float):
            return self._int_float_comparison(op, column, value.value)
        if not _fits(value.value, declared):
            if value.param is not None:
                raise ParameterError(
                    f"parameter {bounded_text(value.shown)} is not a valid "
                    f"{_property_type_label(declared)}",
                    query=self._text,
                    span=value.span,
                    hint=_property_type_hint(declared),
                )
            return self._literal_mismatch(op, column, value)
        if _is_nan(value.value):
            # A NaN value keeps its null-ness: ordering is false on a value row, null on NULL.
            return _nan_fold(op, column)
        if declared is float and isinstance(value.value, int):
            return self._int_float_column_comparison(op, column, value.value)
        if declared in _UNORDERED and op not in (Op.EQ, Op.NE):
            # Booleans are not ordered in Cypher, so `active > true` is null, not PostgreSQL's
            # `TRUE > FALSE`.
            return BConst(ConstValue.NULL)
        if isinstance(value.value, bool) and value.param is None:
            return BCmp(op, column, BConst(ConstValue.TRUE if value.value else ConstValue.FALSE))
        comparison = BCmp(op, column, self._value(value.value, column.pg_type))
        if op in (Op.GT, Op.GE) and column.pg_type in _NAN_TYPES:
            return BAnd((comparison, BCmp(Op.NE, column, BNaN(column.pg_type))))
        return comparison

    def _int_float_comparison(self, op: Op, column: BCol, number: float) -> BExpr:
        """A float compared with an int property, in Cypher's one numeric domain.

        An integral float inside int64 is exactly an integer, so it binds as that `int` and
        compares `%s::bigint` — exact and index-friendly on the column. A fractional float, or a
        magnitude outside int64, binds as the double's exact decimal value and casts
        `%s::numeric`, so the `bigint` column is promoted exactly and no int64 bit is ever
        rounded. NaN folds like every other NaN value, and ±infinity is beyond every int64, so
        its answer is definite and only null-ness is kept.
        """
        if math.isnan(number):
            return _nan_fold(op, column)
        if math.isinf(number):
            match op:
                case Op.EQ:
                    answer = False
                case Op.NE:
                    answer = True
                case Op.LT | Op.LE:
                    answer = number > 0
                case _:
                    answer = number < 0
            return BFold(BIsNull(column), negated=answer)
        if number.is_integer() and _INT64_MIN <= number <= _INT64_MAX:
            return BCmp(op, column, self._value(int(number), PgType.BIGINT))
        return BCmp(op, column, self._value(Decimal(number), PgType.NUMERIC))

    def _int_float_column_comparison(self, op: Op, column: BCol, number: int) -> BExpr:
        """An int compared with a float property, exactly, through the nearest double.

        `float(number)` is the nearest double. When it is the number itself one `double
        precision` comparison is exact. Otherwise no double equals the number, so `=`/`<>` fold
        and ordering compares against the nearest double with the operator its side demands: if
        the double is below the number, `d < n` is `d <= nearest`; if above, `d < n` is
        `d < nearest`, and `>` mirrors. Only a `>`/`>=` needs the NaN-column guard, because
        PostgreSQL sorts NaN above every double while Cypher makes the comparison false.
        """
        nearest = float(number)
        if nearest == number:
            comparison = BCmp(op, column, self._value(nearest, column.pg_type))
        elif op is Op.EQ:
            return BFold(BIsNull(column))
        elif op is Op.NE:
            return BFold(BIsNull(column), negated=True)
        else:
            match op:
                case Op.LT | Op.LE:
                    operator = Op.LE if nearest < number else Op.LT
                case _:
                    operator = Op.GE if nearest > number else Op.GT
            comparison = BCmp(operator, column, self._value(nearest, column.pg_type))
        if op in (Op.GT, Op.GE):
            # A float property is always `double precision`, which PostgreSQL has NaN for.
            return BAnd((comparison, BCmp(Op.NE, column, BNaN(column.pg_type))))
        return comparison

    def _literal_mismatch(self, op: Op, column: BCol, value: _ValueSource) -> BExpr:
        """A literal Cypher decides alone folds; an unstorable string never arrives as SQL."""
        if (
            property_type(column.pg_type) is str
            and isinstance(value.value, str)
            and not _str_fits(value.value)
            and op not in (Op.EQ, Op.NE)
        ):
            raise UnsupportedCypherError(
                "a string PostgreSQL cannot store cannot be ordered",
                query=self._text,
                span=value.span,
                hint="compare it with = or <> instead",
            )
        return _mismatch(op, (column,))

    def _property(self, owner: str, key: str, key_span: Span, span: Span) -> BCol:
        node = self._variables.get(owner)
        if node is not None:
            column = node.node_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {bounded_text(key)} on :{node.node_type.label}",
                    query=self._text,
                    span=key_span,
                    hint=self._property_hint(node.node_type, key),
                )
            return BCol(BNodeRef(node.id), column.name, pg_type(column.type))
        relation = self._rel_vars.get(owner)
        if relation is None:
            raise self._unknown_variable(owner, (span[0], min(span[1], span[0] + len(owner))))
        rel, pattern = relation
        if rel is None:
            raise UnsupportedCypherError(
                "a property of an inferred relationship is not supported yet",
                query=self._text,
                span=key_span,
            )
        column = rel.edge_type.properties.get(key)
        if column is None:
            raise CypherSemanticError(
                f"unknown property {bounded_text(key)} on :{rel.edge_type.type}",
                query=self._text,
                span=key_span,
                hint=self._rel_property_hint(rel.edge_type, key),
            )
        return BCol(self._rel_owner(rel, pattern), column.name, pg_type(column.type))

    def _variable(self, name: str, span: Span) -> BNode:
        node = self._variables.get(name)
        if node is None:
            raise self._unknown_variable(name, span)
        return node

    def _unknown_variable(self, name: str, span: Span) -> CypherSemanticError:
        return CypherSemanticError(
            f"unknown variable {bounded_text(name)}",
            query=self._text,
            span=span,
            hint=_DECLARE_IN_MATCH,
        )

    def _param_value(self, name: str, span: Span) -> _ValueSource:
        if self._template:
            # A template carries its values as `{expr}`, so only an interpolation token resolves;
            # a `$name` from its text never does, even spelled `` $`0` `` (same index name).
            if span in self._interpolations:
                return _ValueSource(self._params[name], name, span, self._labels[name])
        elif name in self._params:
            return _ValueSource(self._params[name], name, span, self._label(name))
        raise ParameterError(
            f"missing parameter ${bounded_text(name)}",
            query=self._text,
            span=span,
            hint=self._missing_hint(name),
        )

    def _label(self, name: str) -> str:
        """How a message names one value token: `$name` or `{expression}`, as written."""
        return self._labels.get(name, f"${name}")

    def _missing_hint(self, name: str) -> str:
        """A `str` query takes a `params` entry; a template takes an interpolation."""
        size = _utf8_size(name)
        if size is not None and size > _MAX_SUGGESTION_BYTES:
            # A truncated name is not a key anyone can pass: name its size, not a fake key.
            if self._template:
                return f"use an interpolation under the name the query shows ({size} bytes)"
            return f"pass it in params under the name the query shows ({size} bytes)"
        if self._template:
            return f"use an interpolation instead: {{{name}}}"
        return f'pass it in params: to_sql(cypher, {{"{name}": ...}})'

    def _mapped_value(self, owner: BOwner, column: Column, expr: Expr) -> BExpr:
        """A property map's `key: value`: equality with a literal or a `$parameter`."""
        column_ref = BCol(owner, column.name, pg_type(column.type))
        match expr:
            case Lit(value=value, span=span):
                return self._value_comparison(Op.EQ, column_ref, _ValueSource(value, None, span))
            case Param(name=name, span=span):
                return self._value_comparison(Op.EQ, column_ref, self._param_value(name, span))
            case _:
                raise UnsupportedCypherError(
                    "a property map value must be a literal or a $parameter",
                    query=self._text,
                    span=expr.span,
                )

    def _find_node_type(self, name: Name) -> NodeType:
        for node in self._schema.nodes:
            if node.label == name.text:
                return node
        labels = [node.label for node in self._schema.nodes]
        raise CypherSemanticError(
            f"unknown label :{bounded_text(name.text)}",
            query=self._text,
            span=name.span,
            hint=_name_hint(name.text, "label", tuple(labels)),
        )

    def _property_hint(self, node_type: NodeType, key: str) -> str | None:
        if key in node_type.key:
            return (
                f"`{bounded_text(key)}` is the primary key of {node_type.label}; "
                "add it to properties"
            )
        return _property_name_hint(key, node_type.properties)

    def _rel_property_hint(self, edge_type: EdgeType, key: str) -> str | None:
        if key in edge_type.key:
            return (
                f"`{bounded_text(key)}` identifies one :{edge_type.type} relationship; "
                "add it to properties"
            )
        return _property_name_hint(key, edge_type.properties)

    def _value(self, value: object, pg: PgType) -> BValue:
        self._values.append(value)
        return BValue(len(self._values) - 1, pg)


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
    bytes gets the static size clause. The suggestion and the list stay inside the 63-byte budget.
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


def _flip(op: Op) -> Op:
    match op:
        case Op.LT:
            return Op.GT
        case Op.LE:
            return Op.GE
        case Op.GT:
            return Op.LT
        case Op.GE:
            return Op.LE
        case _:
            return op


def _mismatch(op: Op, columns: tuple[BCol, ...]) -> BExpr:
    """A comparison Cypher decides alone, keeping its null-ness: false/true on a value row."""
    guard: BExpr = (
        BIsNull(columns[0])
        if len(columns) == 1
        else BOr(tuple(BIsNull(column) for column in columns))
    )
    match op:
        case Op.EQ:
            return BFold(guard)
        case Op.NE:
            return BFold(guard, negated=True)
        case _:
            return BConst(ConstValue.NULL)


def _nan_fold(op: Op, column: BCol) -> BExpr:
    """A NaN value against a column: false (`<>` true) on a value row, NULL on a NULL row."""
    return _mismatch(Op.NE if op is Op.NE else Op.EQ, (column,))


def _property_type_hint(declared: PropertyType) -> str | None:
    """The one static hint an unfit numeric `$param` gets, per declared property type."""
    if declared in (int, float):
        return "pass an int in int64 range or a float"
    if declared is Decimal:
        return "pass an int or Decimal"
    return None


def _nan_cast(column: BCol, other: BCol) -> PgType:
    """The NaN literal's type: the column's own if PostgreSQL has NaN for it, else its peer's."""
    return column.pg_type if column.pg_type in _NAN_TYPES else other.pg_type


def _fold_values(
    op: Op, left: _ValueSource, right: _ValueSource, text: str, span: Span
) -> ConstValue:
    """Compare two values Cypher decides alone (two literals, or two `$parameters`)."""
    if left.value is None or right.value is None:
        return ConstValue.NULL
    for side in (left, right):
        if side.param is not None and _category(side.value) is None:
            raise ParameterError(
                f"parameter {bounded_text(side.shown)} has unsupported type "
                f"{type(side.value).__name__}",
                query=text,
                span=side.span,
            )
    if _is_nan(left.value) or _is_nan(right.value):
        return ConstValue.TRUE if op is Op.NE else ConstValue.FALSE
    left_category = _category(left.value)
    if left_category is None or left_category != _category(right.value):
        match op:
            case Op.EQ:
                return ConstValue.FALSE
            case Op.NE:
                return ConstValue.TRUE
            case _:
                return ConstValue.NULL
    if isinstance(left.value, bool) and op not in (Op.EQ, Op.NE):
        # Booleans are not ordered in Cypher, whatever PostgreSQL says about false < true.
        return ConstValue.NULL
    if left_category == "str" and op not in (Op.EQ, Op.NE):
        unstorable = next(
            (
                side
                for side in (left, right)
                if isinstance(side.value, str) and not _str_fits(side.value)
            ),
            None,
        )
        if unstorable is not None:
            raise UnsupportedCypherError(
                "a string PostgreSQL cannot store cannot be ordered",
                query=text,
                span=unstorable.span,
                hint="compare it with = or <> instead",
            )
    try:
        answer = _compare(op, left.value, right.value)
    except TypeError:
        # Two values of one kind can still be incomparable in Python (naive vs aware datetimes).
        raise CypherSemanticError(
            "values cannot be compared",
            query=text,
            span=span,
            hint=_incomparable_hint(left, right),
        ) from None
    return ConstValue.TRUE if answer else ConstValue.FALSE


def _incomparable_hint(left: _ValueSource, right: _ValueSource) -> str | None:
    """Name the value tokens only; their values never enter a message."""
    names: list[str] = []
    for side in (left, right):
        if side.label is not None:
            names.append(bounded_text(side.label))
    if not names:
        return None
    return f"{' and '.join(names)} must hold values of the same kind"


def _compare(op: Op, left: Any, right: Any) -> bool:  # Any: both sides share one _category
    if op is Op.EQ:
        return bool(left == right)
    if op is Op.NE:
        return bool(left != right)
    if op is Op.LT:
        return bool(left < right)
    if op is Op.LE:
        return bool(left <= right)
    if op is Op.GT:
        return bool(left > right)
    return bool(left >= right)


def _category(value: object) -> str | None:
    if isinstance(value, bool):
        return "bool"
    if isinstance(value, (int, float, Decimal)):
        return "number"
    if isinstance(value, str):
        return "str"
    if isinstance(value, datetime):
        return "datetime"
    if isinstance(value, date):
        return "date"
    if isinstance(value, UUID):
        return "uuid"
    return None


def _labels(candidates: tuple[NodeType, ...], slot: _NodeSlot) -> str:
    if len(candidates) == 1:
        return f":{candidates[0].label}"
    return bounded_text(slot.pattern.var.text) if slot.pattern.var is not None else "the node"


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


def _only(candidates: tuple[NodeType, ...], allowed: list[NodeType]) -> tuple[NodeType, ...]:
    labels = {node.label for node in allowed}
    return tuple(node for node in candidates if node.label in labels)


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


def _is_nan(value: object) -> bool:
    if isinstance(value, float):
        return math.isnan(value)
    if isinstance(value, Decimal):
        return value.is_nan()
    return False


def _fits(value: object, property_type: PropertyType) -> bool:
    """Whether `value` is stored as the declared property type, per the api.md table.

    A numeric value of the other kind is not stored: `_value_comparison` compares the `float`/`int`
    pair in Cypher's one numeric domain before this check.
    """
    if value is None:
        return True
    if property_type is str:
        return isinstance(value, str) and _str_fits(value)
    if property_type is bool:
        return isinstance(value, bool)
    if property_type is int:
        return _int_fits(value)
    if property_type is float:
        return isinstance(value, float) or _int_fits(value)
    if property_type is Decimal:
        return _decimal_fits(value)
    if property_type is date:
        return isinstance(value, date) and not isinstance(value, datetime)
    if property_type is datetime:
        return isinstance(value, datetime)
    if property_type is UUID:
        return isinstance(value, UUID)
    return False


def _str_fits(value: str) -> bool:
    if "\x00" in value:
        return False
    try:
        value.encode("utf-8")
    except UnicodeEncodeError:
        return False
    return True


def _int_fits(value: object) -> bool:
    return (
        isinstance(value, int) and not isinstance(value, bool) and _INT64_MIN <= value <= _INT64_MAX
    )


def _decimal_fits(value: object) -> bool:
    if _int_fits(value):
        return True
    if not isinstance(value, Decimal):
        return False
    if value.is_nan():
        return True
    if value.is_infinite():
        return False
    digits = value.as_tuple().digits
    exponent = value.as_tuple().exponent
    if not isinstance(exponent, int):
        return False
    whole = max(len(digits) + exponent, 0)
    fraction = max(-exponent, 0)
    return whole <= _DECIMAL_PRECISION and fraction <= _DECIMAL_SCALE
