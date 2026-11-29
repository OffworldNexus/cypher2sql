"""Binder state, working types and the schema lookups every later stage calls.

One binder carries the names its query declared, the values bound so far and the pattern slots of
the clause being flattened. Each module of this package adds one stage on top of that state —
value checks, pattern resolution, path building, expressions, clauses — as a subclass of the one
before it, so every method body sees the whole binder and no module re-parses or re-derives what
another already decided. A lookup answers only from the declared schema: an unknown name is a
compile error that suggests declared names only, and the name taken from the query text is echoed
through a bounded amount of text, never verbatim."""

from __future__ import annotations

from dataclasses import dataclass
from decimal import Decimal

from cypher2sql._ast import (
    Comparison,
    Length,
    Name,
    NodePat,
    RelPat,
)
from cypher2sql._compare import (
    _ValueSource,
)
from cypher2sql._errors import (
    _MAX_SUGGESTION_BYTES,
    CypherSemanticError,
    ParameterError,
    Span,
    UnsupportedCypherError,
    bounded_text,
)
from cypher2sql._infer import _PathFinder
from cypher2sql._ir import (
    BCol,
    BConst,
    BExpr,
    BHop,
    BInferred,
    BNode,
    BNodeRef,
    BOwner,
    BRel,
    BRelRef,
    BTrail,
    BValue,
    BWalk,
    Carrier,
    ConstValue,
    Op,
    Orientation,
    PgType,
    pg_type,
)
from cypher2sql._lexer import QuerySource
from cypher2sql._schema import (
    EdgeType,
    NodeType,
    Schema,
)

from ._names import _name_hint, _property_name_hint, _utf8_size

_DECLARE_IN_MATCH = "declare it in MATCH"


_DROPPED_BY_WITH = "it was dropped by WITH; list it there to keep it"


_WITH_ITEMS_SEE_BEFORE = "a WITH item sees the scope before WITH; chain another WITH"


_NOT_A_CONDITION = "a WHERE clause filters with a condition, e.g. n.prop = $value"


_PATTERN_VARIABLE_HINT = (
    "a pattern predicate names variables already bound; use EXISTS { MATCH ... } to introduce one"
)


_OPS: dict[Comparison, Op] = {
    Comparison.EQ: Op.EQ,
    Comparison.NE: Op.NE,
    Comparison.LT: Op.LT,
    Comparison.LE: Op.LE,
    Comparison.GT: Op.GT,
    Comparison.GE: Op.GE,
}


# Cypher has one numeric domain for a *value*, and no ordering for booleans.
_NUMERIC_TYPES = frozenset({int, float, Decimal})


_UNORDERED = frozenset({bool})


@dataclass(frozen=True, slots=True)
class _Conditional:
    """A bound boolean expression used as a comparison operand, e.g. `(a = b) = true`."""

    expr: BExpr


type _Operand = BCol | _ValueSource | _Conditional


@dataclass(slots=True)
class _NodeSlot:
    """One node occurrence while the pattern is resolved; `label` is already a declared name.

    A *constraint* slot belongs to a pattern predicate or an `EXISTS` body that the clause's
    inference reads to narrow the pattern's labels; it is never built, so it needs no type of
    its own (`_infer` skips its ambiguity check) and is charged when its own body is bound.
    """

    pattern: NodePat
    label: Name | None
    constraint: bool = False
    bound: BNode | None = None


@dataclass(frozen=True, slots=True)
class _Parts:
    """What one `MATCH` clause resolved to, before it is merged into the query's `Bound`."""

    nodes: tuple[BNode, ...]
    rels: tuple[BRel, ...]
    inferred: tuple[BInferred, ...]
    recursive: tuple[BWalk, ...]
    trails: tuple[BTrail, ...]
    properties: tuple[BExpr, ...]
    unsat: bool


@dataclass(frozen=True, slots=True)
class _ClauseState:
    """The per-clause slot machine, so a subquery can bind a pattern without disturbing it."""

    node_slots: list[_NodeSlot]
    rel_slots: list[_RelSlot]
    node_slot_by_key: dict[tuple[int, int], int]
    rel_slot_by_key: dict[tuple[int, int], int]
    node_candidates: list[tuple[NodeType, ...]]
    rel_allowed: list[tuple[EdgeType, ...]]
    resolutions: list[_Resolution]
    inferred_slot: dict[int, int]
    recursive_slot: dict[int, int]
    inline: bool


@dataclass(slots=True)
class _RelSlot:
    """One relationship occurrence while the pattern is being resolved."""

    pattern: RelPat
    type_name: Name | None
    path: int
    left: int
    right: int
    candidates: tuple[EdgeType, ...]
    unsat: bool = False
    bound: Length | None = None
    recursive: bool = False
    constraint: bool = False


#: One expansion path: each hop as the declared edge plus the orientations that traverse it.
type _Chain = tuple[tuple[EdgeType, frozenset[Orientation]], ...]


@dataclass(frozen=True, slots=True)
class _EdgeResolution:
    """One declared edge, in the orientations that make it hold between the two nodes."""

    edge: EdgeType
    orientations: frozenset[Orientation]


@dataclass(frozen=True, slots=True)
class _PathResolution:
    """Every shortest declared path between two endpoints, left to right."""

    alternatives: tuple[tuple[tuple[EdgeType, Orientation], ...], ...]


@dataclass(frozen=True, slots=True)
class _ExpansionResolution:
    """Every path length a bounded `[*a..b]` stands for, left to right.

    One chain per length that lands on the right endpoint; an empty chain is the zero-hop
    alternative, where the two endpoints are the same node and no edge row is read.
    """

    alternatives: tuple[_Chain, ...]


@dataclass(frozen=True, slots=True)
class _RecursiveResolution:
    """One declared edge walked by a `WITH RECURSIVE` CTE instead of one join per hop."""

    edge: EdgeType


@dataclass(frozen=True, slots=True)
class _UntypedResolution:
    """Every declared edge an untyped walk may read, and the depth landing on the right node.

    `base` leaves the left node; `steps` leaves a node type the walk can stand on before its last
    hop; `max_depth` is the deepest hop count that lands on the right endpoint (zero when none).
    """

    base: tuple[BHop, ...]
    steps: tuple[BHop, ...]
    max_depth: int


type _Resolution = (
    _EdgeResolution
    | _PathResolution
    | _ExpansionResolution
    | _RecursiveResolution
    | _UntypedResolution
)


class _BindBase:
    """The binder's state and the schema lookups every later stage calls."""

    def __init__(self, source: QuerySource, schema: Schema) -> None:
        self._text = source.text
        self._schema = schema
        self._paths = _PathFinder(schema, source.text)
        self._params = source.values
        self._labels = source.labels
        self._interpolations = source.interpolations
        self._template = source.template
        self._values: list[object] = []
        # The whole query: names and pattern positions continue across clauses, so reusing a
        # variable in a later `MATCH` resolves to the node it already names.
        self._variables: dict[str, BNode] = {}
        self._rel_vars: dict[str, tuple[BRel | None, RelPat]] = {}
        self._optional_of: dict[str, int] = {}
        # Names a `WITH` dropped: a later reference names the drop instead of blaming MATCH.
        self._dropped: set[str] = set()
        # Groups a later mandatory clause forces to be present, whichever variable it names.
        self._present_groups: set[int] = set()
        self._used = 0
        self._next_node = 0
        self._next_rel = 0
        self._optional_group: int | None = None
        self._clause = 0
        # A pattern predicate may only name variables already bound; an `EXISTS` body may declare
        # its own. The flag is on while a predicate's body is flattened.
        self._refuse_new = False
        # Subquery bodies are numbered in bind order, so their walks never share a CTE name.
        self._body_number = 0
        self._start_clause()

    def _start_clause(self) -> None:
        """Forget the previous clause's slots; names, ids and the budget keep counting."""
        self._node_slots: list[_NodeSlot] = []
        self._rel_slots: list[_RelSlot] = []
        self._node_slot_by_key: dict[tuple[int, int], int] = {}
        self._rel_slot_by_key: dict[tuple[int, int], int] = {}
        self._node_candidates: list[tuple[NodeType, ...]] = []
        self._rel_allowed: list[tuple[EdgeType, ...]] = []
        self._resolutions: list[_Resolution] = []
        self._inferred_slot: dict[int, int] = {}
        self._recursive_slot: dict[int, int] = {}
        self._inline = True

    def _clause_state(self) -> _ClauseState:
        """The per-clause slot machine, saved while a subquery binds a pattern of its own."""
        return _ClauseState(
            self._node_slots,
            self._rel_slots,
            self._node_slot_by_key,
            self._rel_slot_by_key,
            self._node_candidates,
            self._rel_allowed,
            self._resolutions,
            self._inferred_slot,
            self._recursive_slot,
            self._inline,
        )

    def _restore_clause_state(self, saved: _ClauseState) -> None:
        self._node_slots = saved.node_slots
        self._rel_slots = saved.rel_slots
        self._node_slot_by_key = saved.node_slot_by_key
        self._rel_slot_by_key = saved.rel_slot_by_key
        self._node_candidates = saved.node_candidates
        self._rel_allowed = saved.rel_allowed
        self._resolutions = saved.resolutions
        self._inferred_slot = saved.inferred_slot
        self._recursive_slot = saved.recursive_slot
        self._inline = saved.inline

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

    def _value(self, value: object, pg: PgType) -> BValue:
        self._values.append(value)
        return BValue(len(self._values) - 1, pg)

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

    def _unknown_variable(
        self, name: str, span: Span, hint: str | None = None
    ) -> CypherSemanticError:
        """`hint` replaces the default one for a clause that resolves names its own way."""
        if hint is None:
            hint = _DROPPED_BY_WITH if name in self._dropped else _DECLARE_IN_MATCH
        return CypherSemanticError(
            f"unknown variable {bounded_text(name)}", query=self._text, span=span, hint=hint
        )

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
