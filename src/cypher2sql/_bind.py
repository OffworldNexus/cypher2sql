"""AST + Schema → bound IR: name resolution, pattern/type inference, parameter typing.

Every lookup key is a name from the query; every answer comes from the declared schema. Unknown
names are compile errors that suggest declared names only, and a `$param` value must fit the
property's type before PostgreSQL ever sees it. Values are appended to `Bound.values`; no property
value is ever part of a message or of the plan. A name taken from the query text — a selector's
rejected text, an unknown label, type, property, variable or `$param` name — is echoed in a message
only through `bounded_text`, so a caller-sized name cannot make a caller-sized message; a declared
name is bounded by the schema and is named as declared.

Relationships are resolved here, not in the planner: a typed relationship must name one declared
edge, an untyped or undirected one may instead follow the shortest declared path between its
endpoints (`_infer.py`), and a node without a label is narrowed by the edges around it to a
fixpoint. A single inferred path is inlined into the pattern; several stay `BInferred` so the
planner can OR them.

Comparisons are decided against the declared types: a literal that cannot fit folds per Cypher
(`=` false/null, `<>` true/null, ordering null) and a `$param` that cannot fit raises instead, so
no value ever reaches PostgreSQL as a mismatched cast. Numbers are one domain for a *value*
compared with a property: a finite `float` against an `int` property binds its exact value — an
integral float inside int64 as that `int` (`%s::bigint`, index-friendly), otherwise as the double's
exact decimal (`%s::numeric`) — so the `bigint` column is promoted exactly and never rounded; an
`int` against a `float` property binds as the nearest double, and an integer no double equals folds
`=`/`<>` and orders against the neighbouring double, so neither direction rounds an int64. A `float`
property never compares against an `int` or `Decimal` property, though: PostgreSQL's common type for
the pair rounds through `double precision`, and no exact cast exists, so the bind raises
`UnsupportedCypherError` naming both properties and the fix. A NaN value folds, while a NaN column
keeps its three-valued answer through an explicit guard; ±infinity against an `int` property folds
to its definite answer, keeping the row's null-ness. Labels are static, so `n:Label` folds to a
constant. String ordering never depends on the database collation: the planner pins `COLLATE "C"`,
and a string PostgreSQL cannot store is refused in an ordering comparison.
"""

from __future__ import annotations

import math
from collections.abc import Iterator, Mapping
from dataclasses import dataclass
from decimal import Decimal
from typing import cast

from ._ast import (
    And,
    Cmp,
    Comparison,
    Create,
    Direction,
    ExistsMatch,
    ExistsSubquery,
    Expr,
    HasLabel,
    In,
    IsNull,
    LabelRef,
    Length,
    ListLit,
    Lit,
    Match,
    Name,
    NodePat,
    Not,
    Or,
    Page,
    Param,
    Path,
    PatternPredicate,
    Prop,
    Query,
    Regex,
    RelPat,
    Return,
    Selector,
    SortDirection,
    StringOp,
    StringPredicate,
    Var,
    Where,
    With,
    Xor,
)
from ._compare import (
    _INT64_MAX,
    _INT64_MIN,
    _NAN_TYPES,
    _fits,
    _fold_values,
    _int_fits,
    _is_nan,
    _mismatch,
    _nan_cast,
    _nan_fold,
    _property_type_hint,
    _str_fits,
    _ValueSource,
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
from ._infer import _columns, _PathFinder
from ._ir import (
    BAnd,
    BArray,
    BCmp,
    BCol,
    BConst,
    BExists,
    BExpr,
    BFold,
    BHop,
    BIn,
    BInferred,
    BIsNull,
    BNaN,
    BNode,
    BNodeRef,
    BNot,
    BNullWhen,
    BOr,
    BOrder,
    BOrderKey,
    Bound,
    BOwner,
    BPath,
    BPresent,
    BRecursive,
    BRegex,
    BRel,
    BRelRef,
    BScope,
    BString,
    BStringOp,
    BTrail,
    BUntypedRecursive,
    BValue,
    BWalk,
    BXor,
    Carrier,
    ConstValue,
    Op,
    Orientation,
    PgType,
    carrier,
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
)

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


def bind(query: Query, source: QuerySource, schema: Schema) -> Bound:
    """Resolve one parsed query against `schema`, `source` supplying the value tokens."""
    return _Binder(source, schema).bind(query)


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


class _Binder:
    """One bind of one query; accumulates the parameter values in textual order."""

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

    # ---------------------------------------------------------------- the query

    def bind(self, query: Query) -> Bound:
        target_return: Return | None = None
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        recursive: list[BWalk] = []
        trails: list[BTrail] = []
        properties: list[BExpr] = []
        wheres: list[BExpr] = []
        scopes: list[BScope] = []
        unsatisfiable = False
        for clause in query.clauses:
            match clause:
                case Create():
                    raise UnsupportedCypherError(
                        "CREATE is not supported yet", query=self._text, span=clause.span
                    )
                case With():
                    # A `WITH` is a variable-scope boundary, not a pattern clause: its `WHERE`
                    # filters the rows produced so far, so it joins the outer `WHERE` and is
                    # never folded into an optional expansion's body.
                    filter_expr = self._with(clause)
                    if not (
                        isinstance(filter_expr, BConst) and filter_expr.value is ConstValue.TRUE
                    ):
                        wheres.append(filter_expr)
                    continue
                case Return():
                    target_return = clause
                    continue
                case Match():
                    pass
            # One number per pattern scope: a `BTrail`'s uniqueness holds only among the
            # occurrences that share it, and a subquery's clauses take their own.
            self._clause += 1
            self._optional_group = len(scopes) if clause.optional else None
            rel_names = set(self._rel_vars)
            self._start_clause()
            parts = self._pattern(clause.paths, clause.where, clause.span)
            where = (
                self._condition(clause.where.expr)
                if clause.where is not None
                else BConst(ConstValue.TRUE)
            )
            declares = bool(parts.nodes or parts.rels or parts.inferred or parts.recursive)
            if clause.optional or (scopes and declares):
                # From the first OPTIONAL MATCH on, a clause is a row scope of its own: it can only
                # name what earlier clauses declared, so the scopes are planned in clause order and
                # a relationship's uniqueness never spans two of them.
                index = len(scopes)
                if parts.unsat and clause.optional:
                    # An empty interval matches nothing, so the optional side is its null row.
                    where = BConst(ConstValue.FALSE)
                unsatisfiable = unsatisfiable or (parts.unsat and not clause.optional)
                scopes.append(
                    BScope(
                        index,
                        clause.optional,
                        parts.nodes,
                        parts.rels,
                        parts.inferred,
                        parts.recursive,
                        parts.trails,
                        parts.properties,
                        where,
                    )
                )
                if clause.optional:
                    # Every variable this clause declared may be missing afterwards, nodes and
                    # relationships alike (a variable-length one included): `IS [NOT] NULL` on any
                    # reads the scope's presence, and a later mandatory clause naming a node
                    # requires it to be present.
                    declared = {node.id for node in parts.nodes}
                    for name, known in self._variables.items():
                        if known.id in declared:
                            self._optional_of[name] = index
                    for name in set(self._rel_vars) - rel_names:
                        self._optional_of[name] = index
                continue
            # The pattern every row has: indices into the merged expansions and walks continue
            # across clauses, so each trail still names its own clause's ones.
            trails.extend(
                BTrail(
                    trail.rels,
                    tuple(position + len(inferred) for position in trail.expansions),
                    tuple(position + len(recursive) for position in trail.recursions),
                    trail.clause,
                )
                for trail in parts.trails
            )
            nodes.extend(parts.nodes)
            rels.extend(parts.rels)
            inferred.extend(parts.inferred)
            recursive.extend(parts.recursive)
            properties.extend(parts.properties)
            if not (isinstance(where, BConst) and where.value is ConstValue.TRUE):
                wheres.append(where)
            unsatisfiable = unsatisfiable or parts.unsat
        # A variable a mandatory clause names again is present from that clause on, and one
        # presence test per group covers every later naming of it.
        wheres.extend(
            BIsNull(BPresent(group), negated=True) for group in sorted(self._present_groups)
        )
        if target_return is None:
            raise CypherSemanticError(
                "a query must end with RETURN", query=self._text, span=query.span
            )
        target = self._variables.get(target_return.var.text)
        if target is None:
            raise self._unknown_variable(target_return.var.text, target_return.var.span)
        if any(node.id == target.id for scope in scopes if scope.optional for node in scope.nodes):
            raise UnsupportedCypherError(
                "cannot return a variable an OPTIONAL MATCH may leave unbound",
                query=self._text,
                span=target_return.var.span,
                hint="a null row is not a key set; return the variable the optional side hangs "
                "off, so every returned row has its keys",
            )
        if not wheres:
            where = BConst(ConstValue.TRUE)
        elif len(wheres) == 1:
            where = wheres[0]
        else:
            where = BAnd(tuple(wheres))
        # The page is validated before anything is returned, so a bad `$skip`/`$limit` is the
        # error even when the pattern itself is unsatisfiable and no row could ever come back.
        order = self._order(target_return, target)
        page_values: list[object] = []
        skip = None if target_return.skip is None else self._page(target_return.skip, page_values)
        limit = (
            None if target_return.limit is None else self._page(target_return.limit, page_values)
        )
        if unsatisfiable:
            # An empty interval cannot match: `WHERE FALSE`, with no `EXISTS` and no parameter
            # left behind (every value bound while validating the pattern is dropped with it).
            return Bound(
                target,
                (),
                (),
                (),
                (),
                (),
                (),
                BConst(ConstValue.FALSE),
                tuple(page_values),
                order=order,
                skip=skip,
                limit=limit,
            )
        values = tuple(self._values)
        if skip is not None:
            skip = BValue(skip.index + len(values), skip.pg_type)
        if limit is not None:
            limit = BValue(limit.index + len(values), limit.pg_type)
        return Bound(
            target,
            tuple(nodes),
            tuple(rels),
            tuple(inferred),
            tuple(recursive),
            tuple(trails),
            tuple(properties),
            where,
            values + tuple(page_values),
            tuple(scopes),
            order=order,
            skip=skip,
            limit=limit,
        )

    def _order(self, clause: Return, target: BNode) -> BOrder | None:
        """Resolve `ORDER BY v` against the returned variable and its declared key types.

        The result is a key set, so ordering is by the target's key columns alone: naming any
        other variable is refused with a hint, and an unknown name is the usual semantic error.
        A key column whose declared property type is `str` orders by code point (the planner
        pins `COLLATE "C"`); a key column no property declares has no declared type of its own.
        """
        item = clause.order
        if item is None:
            return None
        if item.var.text != clause.var.text:
            if item.var.text not in self._variables:
                raise self._unknown_variable(item.var.text, item.var.span)
            raise UnsupportedCypherError(
                "cannot order by a variable other than the returned one",
                query=self._text,
                span=item.var.span,
                hint="the result is a key set: ORDER BY the variable RETURN names, e.g. ORDER BY o",
            )
        node_type = target.node_type
        keys = tuple(BOrderKey(column, _text_key(node_type, column)) for column in node_type.key)
        return BOrder(keys, item.direction is SortDirection.DESC)

    def _page(self, page: Page, values: list[object]) -> BValue:
        """One `SKIP`/`LIMIT` operand as a bound `bigint`: a literal, or a checked `$param`.

        Either operand is a value, never SQL text, so the emitted SQL always reads `%s::bigint`.
        A negative or out-of-int64 literal is a compile error; the same in a `$param` is a
        `ParameterError` naming the parameter and never echoing its value.
        """
        match page.value:
            case Lit(value=value, span=span):
                if not isinstance(value, int) or isinstance(value, bool):
                    raise AssertionError("internal error: a page literal must be an int")
                if value < 0:
                    raise CypherSyntaxError(
                        f"{page.keyword} must be a non-negative integer",
                        query=self._text,
                        span=span,
                        hint="a page value is zero or more; leave SKIP or LIMIT out instead",
                    )
                values.append(value)
                return BValue(len(values) - 1, PgType.BIGINT)
            case Param(name=name, span=span):
                source = self._param_value(name, span)
                page_value = source.value
                if type(page_value) is not int:
                    raise ParameterError(
                        f"parameter {source.shown} must be an integer",
                        query=self._text,
                        span=span,
                        hint="pass a non-negative int for SKIP or LIMIT",
                    )
                if page_value < 0:
                    raise ParameterError(
                        f"parameter {source.shown} must be non-negative",
                        query=self._text,
                        span=span,
                        hint="a page value is zero or more",
                    )
                if page_value > _INT64_MAX:
                    raise ParameterError(
                        f"parameter {source.shown} is beyond bigint",
                        query=self._text,
                        span=span,
                        hint=f"pass at most {_INT64_MAX}",
                    )
                values.append(page_value)
                return BValue(len(values) - 1, PgType.BIGINT)

    def _with(self, clause: With) -> BExpr:
        """Apply one `WITH`: resolve its items, bind its filter, then commit the new scope.

        Cypher evaluates a `WITH`'s `WHERE` against the names it projects *and* the names still
        bound when the clause starts (the TCK's "WHERE sees a variable bound before but not after
        WITH"), so the filter is bound over both; only the projected names survive it. A name
        absent from the items is unbound afterwards, and a later reference is a semantic error
        naming it. `DISTINCT` is accepted and changes nothing: the result is a key set already.
        """
        self._optional_group = None
        kept_nodes: dict[str, BNode] = {}
        kept_rels: dict[str, tuple[BRel | None, RelPat]] = {}
        kept_optional: dict[str, int] = {}
        projected: set[str] = set()
        for item in clause.items:
            source = item.name.text
            target = (item.alias if item.alias is not None else item.name).text
            if target in kept_nodes or target in kept_rels:
                raise CypherSemanticError(
                    f"variable {bounded_text(target)} is declared twice by WITH",
                    query=self._text,
                    span=(item.alias if item.alias is not None else item.name).span,
                    hint="give each projected name its own variable",
                )
            node = self._variables.get(source)
            if node is not None:
                kept_nodes[target] = node
            else:
                relation = self._rel_vars.get(source)
                if relation is None:
                    raise self._unknown_variable(
                        source, item.name.span, self._with_item_hint(source, projected)
                    )
                kept_rels[target] = relation
            group = self._optional_of.get(source)
            if group is not None:
                kept_optional[target] = group
            projected.add(target)
        dropped = (set(self._variables) | set(self._rel_vars)) - set(kept_nodes) - set(kept_rels)
        before = (self._variables, self._rel_vars, self._optional_of)
        # A projected name replaces whatever it shadowed, in every scope map: an alias may take
        # the name of a variable the WITH does not keep, and must not inherit its null-ness.
        self._variables = {
            name: node for name, node in self._variables.items() if name not in projected
        } | kept_nodes
        self._rel_vars = {
            name: rel for name, rel in self._rel_vars.items() if name not in projected
        } | kept_rels
        self._optional_of = {
            name: group for name, group in self._optional_of.items() if name not in projected
        } | kept_optional
        try:
            where = (
                self._condition(clause.where.expr)
                if clause.where is not None
                else BConst(ConstValue.TRUE)
            )
        finally:
            self._variables, self._rel_vars, self._optional_of = before
        self._variables = kept_nodes
        self._rel_vars = kept_rels
        self._optional_of = kept_optional
        self._dropped |= dropped
        self._dropped -= projected
        return where

    def _with_item_hint(self, source: str, projected: set[str]) -> str:
        """Why a `WITH` item's name did not resolve.

        The items read the scope the clause starts with, so a name only an earlier item of the
        same `WITH` introduced (`WITH a AS b, b AS c`) is not visible to a later one; a name an
        earlier `WITH` dropped keeps the drop's own hint.
        """
        if source in self._dropped:
            return _DROPPED_BY_WITH
        return _WITH_ITEMS_SEE_BEFORE if source in projected else _DECLARE_IN_MATCH

    def _pattern(self, paths: tuple[Path, ...], where: Where | None, span: Span) -> _Parts:
        """Flatten, resolve and build one clause; the parts, names, trails and satisfiability.

        The `WHERE`'s positive pattern predicates and `EXISTS` bodies are flattened *first*, as
        constraint-only slots: an unlabeled node in `MATCH` is narrowed by the pattern that
        filters it, exactly as a JOIN would. They are never built here, so they are charged when
        their own body is bound — once, against the same `max_pattern_size`.
        """
        elements = sum(len(path.elements) for path in paths)
        limit = self._schema.limits.max_pattern_size
        self._used += elements
        if self._used > limit:
            raise LimitExceededError(
                f"pattern has {self._used} elements; max_pattern_size is {limit}",
                query=self._text,
                span=span,
            )
        constraints = () if where is None else _constraint_groups(where.expr)
        self._flatten(paths, constraints)
        charged = self._check_expansions(self._used, paths, span)
        self._infer()
        return self._build(paths, span, limit, charged)

    # ---------------------------------------------------------------- flattening

    def _flatten(
        self, paths: tuple[Path, ...], constraints: tuple[tuple[Path, ...], ...] = ()
    ) -> None:
        """Turn the paths into node and relationship slots, reusing a variable's slot.

        Every label and type position is resolved here, before inference, so a `$param` selector
        is already the declared name the rest of the binder reasons about. A relationship whose
        length is exactly `*0..0` adds no slot: its right node *is* its left node. A variable a
        previous clause declared names the node it already names: the pattern element constrains
        that node (one static label, so a different label is a semantic error), it does not add a
        second one.

        Each constraint group is one predicate's pattern (or one `EXISTS` body) and gets its own
        copy of the names: a variable it declares is local to it, so two subqueries may both use
        `m` without meeting. A name it only *reuses* is the outer one, which is what correlates.
        """
        variables: dict[str, int] = {}
        self._flatten_paths(paths, 0, variables, constraint=False)
        first = len(paths)
        for group in constraints:
            self._flatten_paths(group, first, dict(variables), constraint=True)
            first += len(group)

    def _flatten_paths(
        self,
        paths: tuple[Path, ...],
        first_path: int,
        variables: dict[str, int],
        *,
        constraint: bool,
    ) -> None:
        """Flatten one group of paths, starting at pattern position `first_path`."""
        zero_relationships: set[tuple[int, int]] = set()
        for offset, path in enumerate(paths):
            path_index = first_path + offset
            for index, element in enumerate(path.elements):
                if not isinstance(element, NodePat):
                    continue
                key = (path_index, index)
                left_key = _zero_left_key(path.elements, path_index, index)
                if left_key is not None:
                    zero_relationships.add((path_index, index - 1))
                    self._unify_zero_node(key, left_key, element, variables)
                    continue
                reused = element.var.text if element.var is not None else None
                slot = _NodeSlot(element, self._node_label(element), constraint)
                if reused is not None and reused in variables:
                    first = variables[reused]
                    self._check_reused_label(self._node_slots[first].label, slot)
                elif element.var is not None and reused in self._variables:
                    slot.bound = self._reuse(element.var, slot.label)
                    group = self._optional_of.get(element.var.text)
                    if group is not None and self._optional_group is None:
                        # A mandatory pattern element naming a variable an earlier OPTIONAL
                        # MATCH may leave unbound requires it to be present: a bare `(b)` is a
                        # node pattern, and NULL is not a node. An optional clause naming it
                        # does not: its expansion simply matches nothing for a null variable.
                        self._present_groups.add(group)
                    first = len(self._node_slots)
                    self._node_slots.append(slot)
                    variables[element.var.text] = first
                else:
                    if reused is not None and self._refuse_new and not constraint:
                        raise self._unknown_variable(
                            reused,
                            element.var.span if element.var else element.span,
                            _PATTERN_VARIABLE_HINT,
                        )
                    first = len(self._node_slots)
                    self._node_slots.append(slot)
                    if reused is not None:
                        variables[reused] = first
                self._node_slot_by_key[key] = first
        relation_variables: set[str] = set()
        for offset, path in enumerate(paths):
            path_index = first_path + offset
            for index, element in enumerate(path.elements):
                if not isinstance(element, RelPat):
                    continue
                if element.var is not None:
                    # A name an earlier clause gave a relationship would mean that same row;
                    # binding it afresh would silently drop the equality, so it is refused too.
                    if element.var.text in self._rel_vars:
                        bound_in = "an earlier clause"
                    elif element.var.text in relation_variables:
                        bound_in = "this clause"
                    else:
                        bound_in = None
                    if bound_in is not None and not constraint:
                        raise UnsupportedCypherError(
                            f"relationship variable {bounded_text(element.var.text)} is already "
                            f"bound in {bound_in}",
                            query=self._text,
                            span=element.var.span,
                            hint="give the second occurrence a new variable — cypher2sql does not "
                            "compile the equality a reused relationship variable implies",
                        )
                    if bound_in is None and self._refuse_new and not constraint:
                        raise self._unknown_variable(
                            element.var.text, element.var.span, _PATTERN_VARIABLE_HINT
                        )
                    relation_variables.add(element.var.text)
                if (path_index, index) in zero_relationships:
                    self._zero_relationship(element)
                    continue
                type_name = self._rel_type(element)
                unsat, bound = self._check_length(element)
                self._rel_slot_by_key[(path_index, index)] = len(self._rel_slots)
                self._rel_slots.append(
                    _RelSlot(
                        element,
                        type_name,
                        path_index,
                        self._node_slot_by_key[(path_index, index - 1)],
                        self._node_slot_by_key[(path_index, index + 1)],
                        self._candidate_edges(type_name),
                        unsat,
                        bound,
                        constraint=constraint,
                    )
                )

    def _reuse(self, name: Name, label: Name | None) -> BNode:
        """The node an earlier clause declared under this name, with its label re-checked."""
        bound = self._variables[name.text]
        if label is not None and label.text != bound.node_type.label:
            raise CypherSemanticError(
                f"variable {bounded_text(name.text)} is already :{bound.node_type.label}",
                query=self._text,
                span=label.span,
                hint=f"use another variable for the :{label.text} node",
            )
        return bound

    def _unify_zero_node(
        self,
        key: tuple[int, int],
        left_key: tuple[int, int],
        element: NodePat,
        variables: dict[str, int],
    ) -> None:
        """`*0..0` between two node patterns: the right one is the left node's occurrence."""
        first = self._node_slot_by_key[left_key]
        slot = self._node_slots[first]
        label = self._node_label(element)
        if label is not None:
            if slot.label is not None and slot.label.text != label.text:
                raise CypherSemanticError(
                    "a zero-length path makes both ends one node, but "
                    f":{slot.label.text} and :{label.text} are different node types",
                    query=self._text,
                    span=label.span,
                    hint="give both ends the same label, or use a bound of at least one hop",
                )
            if slot.label is None:
                slot.label = label
        self._node_slot_by_key[key] = first
        if element.var is not None:
            bound = variables.get(element.var.text)
            if bound is not None and bound != first:
                raise UnsupportedCypherError(
                    "a zero-length relationship cannot join a variable already bound elsewhere",
                    query=self._text,
                    span=element.var.span,
                    hint="write the same node position on both sides",
                )
            variables[element.var.text] = first

    def _zero_relationship(self, element: RelPat) -> None:
        """A `*0..0` relationship reads no row; a written type must still be declared."""
        self._reject_length_properties(element)
        self._rel_type(element)

    def _reject_length_properties(self, element: RelPat) -> None:
        if element.props:
            raise UnsupportedCypherError(
                "a property map on a variable-length relationship is not supported yet",
                query=self._text,
                span=element.span,
                hint="write one relationship per hop, or filter the nodes at either end",
            )

    def _check_length(self, element: RelPat) -> tuple[bool, Length | None]:
        """Resolve a variable-length bound; return whether its interval is empty.

        An open-ended `*`/`*a..` is resolved by `Limits.open_path_length` first (raising
        `LimitExceededError` when it is unset, because a path that never stops is not a query);
        truncation at that bound is silent. A lower end past that resolved depth is an empty
        interval, not a match-nothing query: it is refused naming the limit, like any other bound
        past the configured one. Every bound is checked against `max_path_length` before the join
        budget, so the recursive tier is always a bounded walk. Whether the bound names a type is
        not decided here: a typed one is charged against the join budget later, a non-zero untyped
        one is one walk over the declared edge set.
        """
        length = element.length
        if length is None:
            return False, None
        self._reject_length_properties(element)
        reach = length.max
        if reach is None:
            reach = self._schema.limits.open_path_length
            if reach is None:
                raise LimitExceededError(
                    "an open-ended variable-length path needs Limits.open_path_length",
                    query=self._text,
                    span=length.span,
                    hint="set Limits(open_path_length=N) to bound it; N is at most "
                    f"max_path_length, {self._schema.limits.max_path_length}",
                )
            if length.min > reach:
                raise LimitExceededError(
                    f"variable-length path starts at {length.min} relationships; "
                    f"open_path_length is {reach}",
                    query=self._text,
                    span=length.span,
                    hint=f"raise Limits(open_path_length={length.min}) or write a shorter "
                    "lower bound",
                )
        path_limit = self._schema.limits.max_path_length
        if reach > path_limit:
            raise LimitExceededError(
                f"variable-length path reaches {reach} relationships; "
                f"max_path_length is {path_limit}",
                query=self._text,
                span=length.span,
                hint=f"raise Limits(max_path_length={reach}) or write a shorter bound",
            )
        bound = Length(length.min, reach, length.span)
        return bound.min > reach, bound

    def _check_expansions(self, elements: int, paths: tuple[Path, ...], span: Span) -> int:
        """Bound every join-tier expansion's emitted hops before any alternative is built.

        The join plan writes one `EXISTS` per length in `min..max`, and a `k`-hop chain is `2k-1`
        elements (k edges and k-1 intermediate nodes; zero hops emit nothing). An expansion
        therefore stands for `sum(2k-1)` over the lengths it allows — every alternative, not just
        the longest — and the join budget is the declared pattern plus that sum. An expansion
        whose own sum is over `max_pattern_size`, and every open-ended one, is compiled by the
        `WITH RECURSIVE` tier instead and is not charged; it is charged only by the depth bound.
        A non-zero untyped bound is one walk and is never charged either: its SQL size is the
        declared edge set, bounded by `max_edge_branches`. Returns the charged total, so the late
        re-check adds only what the untyped relationships' inferred alternatives can still
        contribute. Its span is the bound that pushes the running total over, not the whole `MATCH`.
        """
        limit = self._schema.limits.max_pattern_size
        contributions: list[tuple[_RelSlot, int]] = []
        for path_index in range(len(paths)):
            for slot in self._rel_slots:
                length = slot.bound
                if slot.constraint or slot.path != path_index or length is None or slot.unsat:
                    continue
                if not length.max or slot.type_name is None:
                    continue
                size = _expansion_size(length)
                slot.recursive = self._rel_recursive(slot, size)
                if not slot.recursive:
                    contributions.append((slot, size))
        total = elements + sum(size for _, size in contributions)
        running = elements
        crossing: tuple[_RelSlot, int] | None = None
        for slot, size in contributions:
            running += size
            if crossing is None and running > limit:
                crossing = (slot, size)
        if crossing is not None:
            slot, size = crossing
            length = cast(Length, slot.bound)
            raise LimitExceededError(
                f"pattern has {total} elements; max_pattern_size is {limit}",
                query=self._text,
                span=length.span,
                hint=f"this bound stands for {size} elements; write a shorter bound, "
                "or raise Limits(max_pattern_size=...)",
            )
        return total

    def _rel_recursive(self, slot: _RelSlot, size: int) -> bool:
        """Whether this expansion is above the join tier: open-ended, or its hops exceed K."""
        length = slot.pattern.length
        if length is not None and length.max is None:
            return True
        return size > self._schema.limits.max_pattern_size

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
            # A constraint slot is only read for narrowing: its own body reports the error, with
            # the span of the predicate that wrote it, once that body is bound.
            if slot.constraint:
                continue
            if slot.type_name is not None and not self._rel_allowed[index]:
                raise self._no_edge(slot, slot.type_name)
        for index, node_slot in enumerate(self._node_slots):
            if node_slot.label is not None or node_slot.bound is not None or node_slot.constraint:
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
            _PathResolution(()) if slot.constraint else self._resolve(slot, index)
            for index, slot in enumerate(self._rel_slots)
        ]

    def _narrow(self) -> bool:
        changed = False
        for index, slot in enumerate(self._rel_slots):
            if slot.unsat or (slot.bound is not None and slot.type_name is None):
                # An untyped bound walks every edge the label graph reaches: no single declared
                # edge must span it, so the edge set stays whole and only node types narrow.
                continue
            length_variants = _expansion_range(slot.bound)
            if length_variants is None:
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
            else:
                narrowed = tuple(
                    edge
                    for edge in slot.candidates
                    if _expansion_connects(
                        edge,
                        slot.pattern.direction,
                        length_variants,
                        self._node_candidates[slot.left],
                        self._node_candidates[slot.right],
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
                if index not in (relation.left, relation.right) or relation.unsat:
                    continue
                if relation.bound is not None and relation.type_name is None:
                    span = _expansion_range(relation.bound)
                    if span is None:
                        continue
                    starts, ends = _untyped_ends(
                        self._schema.edges,
                        relation.pattern.direction,
                        span,
                        self._node_candidates[relation.left],
                        self._node_candidates[relation.right],
                    )
                    if not starts or not ends:
                        # No walk fits the bound: the pattern matches nothing, and narrowing a
                        # label away here would report a type conflict instead.
                        continue
                    constrained = True
                    if index == relation.left and index == relation.right:
                        end_labels = {node.label for node in ends}
                        allowed.extend(node for node in starts if node.label in end_labels)
                    elif index == relation.left:
                        allowed.extend(starts)
                    else:
                        allowed.extend(ends)
                    continue
                if not self._rel_allowed[slot_index]:
                    continue
                constrained = True
                length_variants = _expansion_range(relation.bound)
                for edge in self._rel_allowed[slot_index]:
                    if length_variants is None:
                        allowed.extend(
                            _endpoint_types(
                                edge, index == relation.left, relation.pattern.direction
                            )
                        )
                        continue
                    starts, ends = _expansion_ends(
                        edge,
                        relation.pattern.direction,
                        length_variants,
                        self._node_candidates[relation.left],
                        self._node_candidates[relation.right],
                    )
                    if index == relation.left and index == relation.right:
                        end_labels = {node.label for node in ends}
                        allowed.extend(node for node in starts if node.label in end_labels)
                    elif index == relation.left:
                        allowed.extend(starts)
                    else:
                        allowed.extend(ends)
            if not constrained:
                continue
            narrowed_nodes = _only(self._node_candidates[index], allowed)
            if narrowed_nodes != self._node_candidates[index]:
                self._node_candidates[index] = narrowed_nodes
                changed = True
        return changed

    def _initial_candidates(self, slot: _NodeSlot) -> tuple[NodeType, ...]:
        if slot.bound is not None:
            return (slot.bound.node_type,)
        if slot.label is not None:
            return (self._find_node_type(slot.label),)
        return self._schema.nodes

    def _resolve(self, slot: _RelSlot, index: int) -> _Resolution:
        if slot.unsat:
            return _PathResolution(())
        allowed = self._rel_allowed[index]
        if slot.bound is not None and slot.type_name is None:
            return self._untyped(slot)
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
            bound = slot.bound
            if bound is not None:
                if slot.recursive:
                    return _RecursiveResolution(edge)
                return _ExpansionResolution(self._expansion_alternatives(edge, bound, slot))
            return _EdgeResolution(edge, self._orientations(edge, slot))
        left = self._node_candidates[slot.left][0]
        right = self._node_candidates[slot.right][0]
        return _PathResolution(self._paths.paths(left, right, slot.pattern))

    def _expansion_alternatives(
        self, edge: EdgeType, length: Length, slot: _RelSlot
    ) -> tuple[_Chain, ...]:
        """One chain per length whose label walk lands on the resolved right endpoint."""
        left = self._node_candidates[slot.left][0].label
        right = self._node_candidates[slot.right][0].label
        chains: list[_Chain] = []
        for depth in range(length.min, cast(int, length.max) + 1):
            walked = _walk(edge, slot.pattern.direction, left, depth)
            if walked is not None and walked[1] == right:
                chains.append(walked[0])
        return tuple(chains)

    def _untyped(self, slot: _RelSlot) -> _UntypedResolution:
        """Every declared edge an untyped walk can read, pruned to the labels it can stand on.

        The edge set is the schema and the pattern's direction, never the query text. A hop is
        kept only when the label it lands on can still reach the right endpoint before the
        deepest useful depth, and a step only from a label the walk can stand on before its last
        hop, so the emitted union is as small as the label graph allows. `max_edge_branches`
        counts the SELECTs that union would hold, because that is what the SQL size follows.
        """
        bound = cast(Length, slot.bound)
        left = self._node_candidates[slot.left][0].label
        right = self._node_candidates[slot.right][0].label
        direction = slot.pattern.direction
        high = cast(int, bound.max)
        levels = _untyped_levels(self._schema.edges, direction, left, high)
        deepest = max(
            (depth for depth in range(max(bound.min, 1), high + 1) if right in levels[depth]),
            default=0,
        )
        if deepest == 0:
            return _UntypedResolution((), (), 0)
        expandable: set[str] = set()
        for depth in range(1, deepest):
            expandable |= levels[depth]
        base: list[BHop] = []
        steps: list[BHop] = []
        for tag, edge, orientation in _untyped_hops(self._schema.edges, direction):
            landing = _landing_label(edge, orientation)
            if not _untyped_reaches(self._schema.edges, direction, landing, right, deepest - 1):
                continue
            hop = BHop(tag, edge, orientation)
            leaving = _leaving_label(edge, orientation)
            if leaving == left:
                base.append(hop)
            if deepest > 1 and leaving in expandable:
                steps.append(hop)
        branches = len(base) + len(steps)
        cap = self._schema.limits.max_edge_branches
        if branches > cap:
            raise LimitExceededError(
                f"an untyped variable-length path unions {branches} edge branches; "
                f"max_edge_branches is {cap}",
                query=self._text,
                span=bound.span,
                hint=f"raise Limits(max_edge_branches={branches}), or name a relationship type",
            )
        return _UntypedResolution(tuple(base), tuple(steps), deepest)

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

    # ---------------------------------------------------------------- building

    def _build(self, paths: tuple[Path, ...], span: Span, limit: int, charged: int) -> _Parts:
        # Constraint-only slots are a predicate's own pattern, bound later by `_exists_body`;
        # their resolution is an empty `_PathResolution` and says nothing about this clause's
        # paths. Counting them would turn one inline inferred path into a row-nested `EXISTS`
        # just because an unrelated pattern predicate is written beside it.
        self._inline = all(
            slot.constraint
            or not isinstance(resolution, _PathResolution)
            or len(resolution.alternatives) == 1
            for slot, resolution in zip(self._rel_slots, self._resolutions, strict=True)
        )
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        recursive: list[BRecursive | BUntypedRecursive] = []
        trails: list[BTrail] = []
        properties: list[BExpr] = []
        built: dict[int, BNode] = {}
        reserved: dict[tuple[int, int], int] = {}
        next_node = self._next_node
        next_rel = self._next_rel
        for path_index, path in enumerate(paths):
            trail_rels: list[BRel] = []
            trail_expansions: list[int] = []
            trail_recursions: list[int] = []
            for index, element in enumerate(path.elements):
                match element:
                    case NodePat():
                        slot = self._node_slot_by_key[(path_index, index)]
                        node = built.get(slot)
                        if node is None:
                            bound = self._node_slots[slot].bound
                            if bound is not None:
                                # Declared by an earlier clause: the element names that node.
                                node = bound
                            else:
                                node_id = reserved.pop((path_index, index), next_node)
                                node = BNode(node_id, self._node_candidates[slot][0])
                                next_node = max(next_node, node_id + 1)
                                nodes.append(node)
                            built[slot] = node
                        properties.extend(self._node_properties(node, element))
                        if element.var is not None:
                            self._declare(element.var, element.var.text in self._rel_vars)
                            self._variables[element.var.text] = node
                    case RelPat():
                        slot_index = self._rel_slot_by_key.get((path_index, index))
                        if slot_index is None:
                            # `*0..0`: the right node is already the left node, no row read.
                            if element.var is not None:
                                self._declare(element.var, element.var.text in self._variables)
                                self._rel_vars[element.var.text] = (None, element)
                            continue
                        rels_before, inferred_before = len(rels), len(inferred)
                        recursive_before = len(recursive)
                        next_node, next_rel = self._relationship(
                            path_index,
                            index,
                            built,
                            reserved,
                            nodes,
                            rels,
                            inferred,
                            recursive,
                            properties,
                            next_node,
                            next_rel,
                        )
                        trail_rels.extend(rels[rels_before:])
                        for created_index in range(inferred_before, len(inferred)):
                            trail_expansions.append(created_index)
                            self._inferred_slot[created_index] = slot_index
                        for created_index in range(recursive_before, len(recursive)):
                            trail_recursions.append(created_index)
                            self._recursive_slot[created_index] = slot_index
                        if element.var is not None:
                            self._declare(element.var, element.var.text in self._variables)
                            resolution = self._resolutions[slot_index]
                            created = rels[-1] if isinstance(resolution, _EdgeResolution) else None
                            self._rel_vars[element.var.text] = (created, element)
            trails.append(
                BTrail(
                    tuple(trail_rels),
                    tuple(trail_expansions),
                    tuple(trail_recursions),
                    self._clause,
                )
            )
        self._next_node = next_node
        self._next_rel = next_rel
        self._reject_shared_inferred_rows(trails, inferred, recursive)
        # Expansions were charged exactly by `_check_expansions`; what can still grow here is an
        # untyped relationship's inferred alternatives, each emitting its own `EXISTS`.
        total = charged + sum(
            len(alternative.nodes) + len(alternative.rels)
            for index, relation in enumerate(inferred)
            if not self._expanding(index)
            for alternative in relation.alternatives
        )
        if total > limit:
            raise LimitExceededError(
                f"pattern has {total} elements; max_pattern_size is {limit}",
                query=self._text,
                span=span,
            )
        self._used = total
        nodes.sort(key=lambda node: node.id)
        return _Parts(
            tuple(nodes),
            tuple(rels),
            tuple(inferred),
            tuple(recursive),
            tuple(trails),
            tuple(properties),
            any(slot.unsat for slot in self._rel_slots),
        )

    def _reject_shared_inferred_rows(
        self,
        trails: list[BTrail],
        inferred: list[BInferred],
        recursive: list[BRecursive | BUntypedRecursive],
    ) -> None:
        """Refuse two occurrences in one path whose rows one check cannot compare.

        Every inferred occurrence is its own `EXISTS` (a join expansion) or its own
        `WITH RECURSIVE` walk, so their hop rows cannot be compared: two of them could both read
        the same row and return it. An untyped walk reads every edge it can stand on, so it shares
        a row stream with any other occurrence that reads one of those edges. A trail whose
        occurrences all fit one row stream would need one walk over the whole path, which is not
        built; the pattern is refused rather than compiled with a missing uniqueness check.
        """
        for trail in trails:
            occurrences: list[tuple[int, tuple[tuple[str, str, str], ...], str]] = []
            for index in trail.expansions:
                occurrences.append(
                    (
                        self._inferred_slot[index],
                        tuple(
                            dict.fromkeys(
                                _edge_identity(rel.edge_type)
                                for path in inferred[index].alternatives
                                for rel in path.rels
                            )
                        ),
                        "expansion" if self._expanding(index) else "inferred",
                    )
                )
            for index in trail.recursions:
                walk = recursive[index]
                occurrences.append(
                    (
                        self._recursive_slot[index],
                        _walk_identities(walk),
                        "untyped" if isinstance(walk, BUntypedRecursive) else "recursive",
                    )
                )
            for position, (first, left, first_kind) in enumerate(occurrences):
                for second, right, second_kind in occurrences[position + 1 :]:
                    shared = set(left) & set(right)
                    if not shared:
                        continue
                    # Written order, never set order: the same query names the same type.
                    name = next(identity[0] for identity in left if identity in shared)
                    walkable = ("expansion", "recursive")
                    if "untyped" in (first_kind, second_kind):
                        if first_kind == second_kind:
                            what = "two untyped variable-length relationships"
                        else:
                            what = (
                                "an untyped variable-length relationship and another "
                                f"[:{name}] relationship"
                            )
                        culprit = second
                        hint = (
                            "use one variable-length relationship per path; the two walks "
                            "cannot share one uniqueness check"
                        )
                    elif first_kind in walkable and second_kind in walkable:
                        what = f"two variable-length [:{name}] relationships"
                        culprit = second
                        hint = (
                            "use one variable-length relationship per path; the two walks "
                            "cannot share one uniqueness check"
                        )
                    elif first_kind in walkable or second_kind in walkable:
                        what = (
                            f"a variable-length [:{name}] relationship and another inferred "
                            f"[:{name}] path"
                        )
                        culprit = first if first_kind in walkable else second
                        hint = (
                            "use one variable-length relationship per path; the two walks "
                            "cannot share one uniqueness check"
                        )
                    else:
                        what = f"two inferred [:{name}] relationships"
                        culprit = second
                        hint = (
                            "use one inferred relationship per path; the two paths "
                            "cannot share one uniqueness check"
                        )
                    slot = self._rel_slots[culprit]
                    length = slot.bound
                    raise UnsupportedCypherError(
                        f"a path with {what} is not supported yet",
                        query=self._text,
                        span=length.span if length is not None else slot.pattern.span,
                        hint=hint,
                    )

    def _expanding(self, index: int) -> bool:
        """Whether these inferred alternatives are the lengths of a `[*a..b]`."""
        return self._rel_slots[self._inferred_slot[index]].pattern.length is not None

    def _declare(self, name: Name, clash: bool) -> None:
        """A node may be named twice in one pattern; a node and a relationship may not share."""
        if clash:
            raise CypherSemanticError(
                f"variable {bounded_text(name.text)} is already declared",
                query=self._text,
                span=name.span,
                hint="give each node and relationship its own name",
            )
        # A name a WITH dropped can be declared again by a later clause; from then on it is not
        # a dropped name any more, so a later unknown reference gets the ordinary hint.
        self._dropped.discard(name.text)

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
        recursive: list[BRecursive | BUntypedRecursive],
        properties: list[BExpr],
        next_node: int,
        next_rel: int,
    ) -> tuple[int, int]:
        """Build the nodes and edges one relationship element stands for."""
        slot_index = self._rel_slot_by_key[(path_index, index)]
        slot = self._rel_slots[slot_index]
        right_slot = self._node_slot_by_key[(path_index, index + 1)]
        right_key = (path_index, index + 1)
        previous = built[self._node_slot_by_key[(path_index, index - 1)]]
        known = self._node_slots[right_slot].bound
        # A node declared by an earlier clause is already known: an element naming it must not
        # reserve a fresh position, which would give the relationship an id no node has.
        right_id = (
            built[right_slot].id
            if right_slot in built
            else (known.id if known is not None else None)
        )
        if slot.unsat:
            # An empty interval matches nothing: reserve the right node so later elements keep
            # their pattern positions; `bind` turns the whole query into `WHERE FALSE`.
            if right_id is None:
                reserved[right_key] = next_node
                next_node += 1
            return next_node, next_rel
        resolution = self._resolutions[slot_index]
        pattern = slot.pattern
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
                        paths.append(
                            self._chain([previous.id, *ids, right_id], _as_chain(steps), next_rel)
                        )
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
                    built_path = self._chain(
                        [previous.id, *ids, right_id], _as_chain(steps), next_rel
                    )
                    next_rel += len(steps)
                    nodes.extend(built_path.nodes)
                    rels.extend(built_path.rels)
            case _ExpansionResolution(alternatives=chains):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                paths = []
                for chain in chains:
                    ids = list(range(next_node, next_node + len(chain) - 1))
                    next_node += max(len(chain) - 1, 0)
                    paths.append(self._chain([previous.id, *ids, right_id], chain, next_rel))
                    next_rel += len(chain)
                inferred.append(BInferred(previous.id, right_id, tuple(paths)))
            case _RecursiveResolution(edge=edge):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                recursive.append(self._recursive(edge, slot, previous.id, right_id))
            case _UntypedResolution(base=base, steps=steps, max_depth=max_depth):
                if right_id is None:
                    right_id = next_node
                    reserved[right_key] = right_id
                    next_node += 1
                bound = cast(Length, slot.bound)
                # Zero hops make both ends the same node. Two different labels can never be one
                # node, so a `*0..b` that starts at zero must not OR the key equality in; the
                # exact `*0..0` case already unified both ends (or refused differing labels).
                left_label = self._node_candidates[slot.left][0].label
                right_label = self._node_candidates[slot.right][0].label
                min_depth = 1 if bound.min == 0 and left_label != right_label else bound.min
                recursive.append(
                    BUntypedRecursive(previous.id, right_id, min_depth, max_depth, base, steps)
                )
        return next_node, next_rel

    def _recursive(self, edge: EdgeType, slot: _RelSlot, left: int, right: int) -> BRecursive:
        """Shape one `WITH RECURSIVE` walk: its hop branches and its deepest useful depth.

        The first hop leaves the left node in an orientation its label allows; a later hop leaves
        the node the previous row arrived at, which may be either end of that row. Both come from
        `_hop`, the same one-hop rule the join tier walks, so the two tiers cannot drift. A walk of
        one declared edge alternates the two endpoint labels (or stays on a self-labelled one), so
        `_deepest` finds the deepest hop count that lands on the right endpoint by label parity,
        never by walking every length in the bound.
        """
        bound = cast(Length, slot.bound)
        left_label = self._node_candidates[slot.left][0].label
        right_label = self._node_candidates[slot.right][0].label
        direction = slot.pattern.direction
        first = _hop(edge, direction, left_label)
        base = (
            ()
            if first is None
            else tuple(
                orientation
                for orientation in (Orientation.FORWARD, Orientation.BACKWARD)
                if orientation in first[1]
            )
        )
        steps: list[tuple[bool, Orientation]] = []
        for at_target in (False, True):
            current = edge.target.label if at_target else edge.source.label
            hop = _hop(edge, direction, current)
            if hop is None:
                continue
            steps.extend(
                (at_target, orientation)
                for orientation in (Orientation.FORWARD, Orientation.BACKWARD)
                if orientation in hop[1]
            )
        deepest = _deepest(
            edge, direction, left_label, right_label, bound.min, cast(int, bound.max)
        )
        return BRecursive(
            left,
            right,
            edge,
            bound.min,
            deepest,
            base,
            tuple(steps),
        )

    def _chain(self, chain: list[int], steps: _Chain, first: int) -> BPath:
        """Build the intermediate nodes and edges of one path; `chain` ends at the right node."""
        intermediate: list[BNode] = []
        rels: list[BRel] = []
        for step_index, (edge, orientations) in enumerate(steps):
            node_id = chain[step_index + 1]
            if step_index < len(steps) - 1:
                edge_end = edge.target if Orientation.FORWARD in orientations else edge.source
                intermediate.append(BNode(node_id, edge_end))
            rels.append(
                BRel(
                    first + step_index,
                    edge,
                    chain[step_index],
                    node_id,
                    orientations,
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
            case In(left=left, items=items, span=span):
                return self._in(left, items, span)
            case StringPredicate(op=op, left=left, right=right, span=span):
                return self._string_predicate(op, left, right, span)
            case Regex(left=left, pattern=pattern, span=span):
                return self._regex(left, pattern, span)
            case IsNull(operand=operand, negated=negated):
                return self._is_null(operand, negated)
            case HasLabel(operand=operand, label=label):
                return self._has_label(operand, label)
            case PatternPredicate(path=path, span=span):
                return self._pattern_predicate(path, span)
            case ExistsSubquery(clauses=clauses, span=span):
                return self._exists_subquery(clauses, span)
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
            case Var(name=name, span=span):
                # `WHERE (a)` with `a` unbound names a variable that is not there: saying so is
                # more use than "expected a condition", which is about a bound node.
                if name not in self._variables and name not in self._rel_vars:
                    raise self._unknown_variable(name, span)
                raise CypherSemanticError(
                    "expected a condition",
                    query=self._text,
                    span=span,
                    hint=_NOT_A_CONDITION,
                )
            case _:
                raise CypherSemanticError(
                    "expected a condition",
                    query=self._text,
                    span=expr.span,
                    hint=_NOT_A_CONDITION,
                )

    def _pattern_predicate(self, path: Path, span: Span) -> BExpr:
        """A path written in `WHERE`: an `EXISTS` body, NULL when a variable it names is missing.

        A pattern expression introduces no variable, so every name in it must already be bound;
        a name an `OPTIONAL MATCH` may have left unbound makes the whole predicate NULL (not
        FALSE), and the guard keeps that answer through `NOT` and `OR`.
        """
        groups = sorted(
            {
                group
                for name in _path_names(path)
                if (group := self._optional_of.get(name)) is not None
                and group != self._optional_group
            }
        )
        body = self._exists_body(
            (((path,), None),), span, new_variables=False, guarded=frozenset(groups)
        )
        if not groups:
            return body
        guard = BOr(tuple(BIsNull(BPresent(group)) for group in groups))
        return BNullWhen(guard, body)

    def _exists_subquery(self, clauses: tuple[ExistsMatch, ...], span: Span) -> BExpr:
        """`EXISTS { ... }`: two-valued, so it needs no null guard (a row exists or it does not)."""
        return self._exists_body(
            tuple((clause.paths, clause.where) for clause in clauses),
            span,
            new_variables=True,
        )

    def _exists_body(
        self,
        clauses: tuple[tuple[tuple[Path, ...], Where | None], ...],
        span: Span,
        *,
        new_variables: bool,
        guarded: frozenset[int] = frozenset(),
    ) -> BExists:
        """Bind one subquery body: a pattern of its own, correlated to the names in scope.

        The body's clauses are bound in order into their own slots but the same name maps, so a
        later clause names what an earlier one declared; the maps are restored afterwards, so a
        name the body introduced is local to it. Each clause is a uniqueness scope of its own. The
        body's own elements are charged against `max_pattern_size` like any other pattern, and
        the outer name maps are only read while binding, never mutated.

        `guarded` names the optional scopes an enclosing `BNullWhen` already turns into NULL when
        they are absent: requiring their presence again inside the body would be a conjunct that
        only ever holds when it is evaluated.
        """
        saved = self._clause_state()
        names = (dict(self._variables), dict(self._rel_vars), dict(self._optional_of))
        present = self._present_groups
        optional_group = self._optional_group
        refuse_new = self._refuse_new
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        recursive: list[BWalk] = []
        trails: list[BTrail] = []
        properties: list[BExpr] = []
        wheres: list[BExpr] = []
        try:
            self._start_clause()
            self._present_groups = set()
            self._optional_group = None
            self._refuse_new = not new_variables
            for paths, where in clauses:
                self._clause += 1
                self._start_clause()
                parts = self._pattern(paths, where, span)
                trails.extend(
                    BTrail(
                        trail.rels,
                        tuple(position + len(inferred) for position in trail.expansions),
                        tuple(position + len(recursive) for position in trail.recursions),
                        trail.clause,
                    )
                    for trail in parts.trails
                )
                nodes.extend(parts.nodes)
                rels.extend(parts.rels)
                inferred.extend(parts.inferred)
                recursive.extend(parts.recursive)
                properties.extend(parts.properties)
                body_where = (
                    self._condition(where.expr) if where is not None else BConst(ConstValue.TRUE)
                )
                if not (isinstance(body_where, BConst) and body_where.value is ConstValue.TRUE):
                    wheres.append(body_where)
            wheres.extend(
                BIsNull(BPresent(group), negated=True)
                for group in sorted(self._present_groups - guarded)
            )
            own = _body_elements(nodes, rels, inferred)
            refs, groups = _body_refs((*properties, *wheres), own)
            # A relationship endpoint may be a node an earlier clause bound — `(c)-[:T]->(o)`
            # with both names already in scope — and the body then reads that node's row, so it
            # is a correlation like a column reference even when no expression names it.
            refs |= _body_end_refs(nodes, rels, inferred, recursive)
            number = self._body_number
            self._body_number += 1
            return BExists(
                tuple(nodes),
                tuple(rels),
                tuple(inferred),
                tuple(recursive),
                tuple(trails),
                tuple(properties),
                _all_wheres(wheres),
                frozenset(refs),
                frozenset(groups),
                number,
            )
        finally:
            self._restore_clause_state(saved)
            self._variables, self._rel_vars, self._optional_of = names
            self._present_groups = present
            self._optional_group = optional_group
            self._refuse_new = refuse_new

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
                # A bound node or relationship is never missing, unless a previous clause made it
                # optional: then only the optional scope's own presence column knows.
                if name not in self._rel_vars:
                    self._variable(name, span)
                group = self._optional_of.get(name)
                if group is not None and group != self._optional_group:
                    return BIsNull(BPresent(group), negated)
                null = False
            case HasLabel(operand=operand, label=label):
                # Validate the operand and the label first: a relationship has none, and an
                # unknown variable is a semantic error whatever an optional scope adds.
                self._has_label(operand, label)
                group = self._optional_of.get(operand.name)
                if group is not None and group != self._optional_group:
                    # `b:Label` is NULL exactly when the optional row is missing, so its
                    # null-ness is the scope's absence, whichever label it names.
                    return BIsNull(BPresent(group), negated)
                null = False
            case PatternPredicate() as condition:
                raise self._condition_not_a_value(condition)
            case ExistsSubquery() as condition:
                raise self._condition_not_a_value(condition)
            case _:
                return BIsNull(self._condition(operand), negated)
        answer = not null if negated else null
        return BConst(ConstValue.TRUE if answer else ConstValue.FALSE)

    def _has_label(self, operand: Var, label: Name) -> BExpr:
        """Labels are static: the inferred node type decides the predicate at bind time.

        A node an earlier `OPTIONAL MATCH` may leave unbound is not static: `b:B` is null when the
        optional side matched nothing, so the predicate cannot be folded without changing whether
        a row survives a `NOT`.
        """
        if operand.name in self._rel_vars:
            raise CypherSemanticError(
                f"a relationship cannot have a label: {bounded_text(operand.name)}",
                query=self._text,
                span=operand.span,
                hint="labels apply to nodes",
            )
        group = self._optional_of.get(operand.name)
        if group is not None and group != self._optional_group:
            node = self._variable(operand.name, operand.span)
            node_type = self._find_node_type(label)
            if node_type.label == node.node_type.label:
                # Present and the right label, or missing: the group's presence is exactly the
                # `TRUE`/`NULL` this predicate has, so a `NOT` keeps NULL as NULL.
                return BPresent(group)
            # The variable's one label cannot change, so a different label is `FALSE` when the
            # optional side matched and `NULL` when it did not.
            return BAnd((BNot(BPresent(group)), BConst(ConstValue.NULL)))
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
            case In() | StringPredicate() | Regex() as condition:
                raise self._condition_not_a_value(condition)
            case PatternPredicate() as condition:
                raise self._condition_not_a_value(condition)
            case ExistsSubquery() as condition:
                raise self._condition_not_a_value(condition)
            case _:
                raise CypherSemanticError(
                    "expected a value",
                    query=self._text,
                    span=expr.span,
                    hint="compare a property, a literal or a $parameter",
                )

    def _condition_not_a_value(
        self, expr: In | StringPredicate | Regex | PatternPredicate | ExistsSubquery
    ) -> CypherSemanticError:
        """A construct that is only ever a condition, used where a value is required.

        `EXISTS` and a pattern predicate are questions with no `IS NULL` answer; `IN`, a string
        predicate and `=~` are conditions too, so no comparison or string-predicate operand has an
        answer for them. Saying so is a teaching error, never an internal assertion that escapes
        as a crash.
        """
        match expr:
            case In(span=span):
                return CypherSemanticError(
                    "IN is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition, e.g. n.prop IN $values",
                )
            case StringPredicate(op=op, span=span):
                return CypherSemanticError(
                    f"{op.value} is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition, e.g. n.name STARTS WITH $text",
                )
            case Regex(span=span):
                return CypherSemanticError(
                    "=~ is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition, e.g. n.name =~ 'A.*'",
                )
            case PatternPredicate(span=span):
                return CypherSemanticError(
                    "a pattern predicate is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition; when a variable it names may be missing, "
                    "test that variable with IS NULL",
                )
            case ExistsSubquery(span=span):
                return CypherSemanticError(
                    "EXISTS is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="EXISTS is false, never NULL, when no row matches; use it as a condition",
                )

    def _comparison(
        self, op: Comparison, left: Expr, right: Expr, op_span: Span, span: Span
    ) -> BExpr:
        operator = _OPS[op]
        match (left, right):
            case (
                Prop(owner=left_owner, key=left_key, key_span=left_key_span, span=left_span),
                Prop(owner=right_owner, key=right_key, key_span=right_key_span, span=right_span),
            ):
                return self._column_comparison(
                    operator,
                    self._property(left_owner, left_key, left_key_span, left_span),
                    self._property(right_owner, right_key, right_key_span, right_span),
                    left_key,
                    right_key,
                    span,
                )
        left_operand = self._operand(left)
        right_operand = self._operand(right)
        match (left_operand, right_operand):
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

    def _column_comparison(
        self,
        op: Op,
        left: BCol,
        right: BCol,
        left_name: str,
        right_name: str,
        span: Span,
    ) -> BExpr:
        left_type = property_type(left.pg_type)
        right_type = property_type(right.pg_type)
        other_type = right_type if left_type is float else left_type
        # A float with an int/Decimal property goes through `double precision`: refuse.
        if (left_type is float) != (right_type is float) and other_type in (int, Decimal):
            float_name, other_name = (
                (left_name, right_name) if left_type is float else (right_name, left_name)
            )
            raise UnsupportedCypherError(
                f"cannot compare float property {bounded_text(float_name)} with "
                f"{_property_type_label(other_type)} property {bounded_text(other_name)} exactly",
                query=self._text,
                span=span,
                hint="PostgreSQL compares the pair through double precision, which rounds values "
                "that need more than 53 bits; compare each property with a value, or store both in "
                "columns of one exact numeric type (e.g. numeric)",
            )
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

    # ---------------------------------------------------------------- lists and strings

    def _in(self, left: Expr, items: ListLit | Param, span: Span) -> BExpr:
        """`left IN list`: one bound array, with Cypher's null answer kept.

        A list literal element the compared type can never equal is dropped (Cypher compares it
        and gets false); a `$parameter` list is checked element by element and a mismatch raises,
        naming the parameter and the declared type, never a value. An empty list matches nothing —
        `null IN []` is false, not NULL — and a list whose every element is unmatchable keeps the
        column's null-ness through `BFold`.
        """
        match left:
            case Prop(owner=owner, key=key, key_span=key_span, span=left_span):
                column = self._property(owner, key, key_span, left_span)
            case _:
                return self._value_in(left, self._list_sources(items, None), span)
        declared = property_type(column.pg_type)
        sources = self._list_sources(items, declared)
        if not sources:
            return BConst(ConstValue.FALSE)
        values: list[object] = []
        for source in sources:
            converted = _list_element(source, declared, self._text)
            if converted is not _UNMATCHABLE:
                values.append(converted)
        if not values:
            return BFold(BIsNull(column))
        return BIn(column, self._array(values, column.pg_type))

    def _value_in(self, left: Expr, sources: tuple[_ValueSource, ...], span: Span) -> BExpr:
        """`value IN list` where the left side is not a column: Cypher decides it in Python."""
        operand = self._operand(left)
        if not isinstance(operand, _ValueSource):
            raise UnsupportedCypherError(
                "IN over a condition is not supported yet",
                query=self._text,
                span=span,
                hint="compare a property, a literal or a $parameter with IN",
            )
        if not sources:
            return BConst(ConstValue.FALSE)
        if operand.value is None:
            return BConst(ConstValue.NULL)
        answer = ConstValue.FALSE
        for element in sources:
            if element.value is None:
                answer = ConstValue.NULL
                continue
            folded = _fold_values(Op.EQ, operand, element, self._text, span)
            if folded is ConstValue.TRUE:
                return BConst(ConstValue.TRUE)
            if folded is ConstValue.NULL:
                answer = ConstValue.NULL
        return BConst(answer)

    def _list_sources(
        self, items: ListLit | Param, declared: PropertyType | None
    ) -> tuple[_ValueSource, ...]:
        """The list's elements as value tokens; a `$parameter` must hold a list, never a scalar.

        `declared` names the compared property's type in a mismatch message, or is `None` when the
        left side has no declared type.
        """
        match items:
            case ListLit(items=elements):
                return tuple(self._list_item(element) for element in elements)
            case Param(name=name, span=span):
                whole = self._param_value(name, span)
                if not isinstance(whole.value, list | tuple):
                    raise self._not_a_list(whole, declared)
                return tuple(
                    _ValueSource(value, whole.param, whole.span, whole.label)
                    for value in whole.value
                )

    def _list_item(self, element: Expr) -> _ValueSource:
        """One item of a list literal: a literal or a `$parameter`, never a computed value."""
        match element:
            case Lit(value=value, span=span):
                return _ValueSource(value, None, span)
            case Param(name=name, span=span):
                return self._param_value(name, span)
            case _:
                raise UnsupportedCypherError(
                    "a list element must be a literal or a $parameter",
                    query=self._text,
                    span=element.span,
                    hint="write the values in the list, or pass the whole list as one $parameter",
                )

    def _not_a_list(self, source: _ValueSource, declared: PropertyType | None) -> ParameterError:
        """A list parameter that is not a list, or whose elements cannot be the declared type."""
        detail = "" if declared is None else f" of {_property_type_label(declared)}"
        hint = "pass a list of values" if declared is None else _list_hint(declared)
        return ParameterError(
            f"parameter {bounded_text(source.shown)} is not a list{detail}",
            query=self._text,
            span=source.span,
            hint=hint,
        )

    def _array(self, values: list[object], pg: PgType) -> BArray:
        self._values.append(values)
        return BArray(len(self._values) - 1, pg)

    def _string_predicate(self, op: StringOp, left: Expr, right: Expr, span: Span) -> BExpr:
        """`STARTS WITH`/`ENDS WITH`/`CONTAINS`: a function over strings, never `LIKE`.

        A non-string column or operand makes the answer NULL, as Cypher does; a `$parameter` that
        is not a string raises instead, naming the parameter and the declared type. `%`, `_` and
        a backslash are data, and NULL on either side makes the answer NULL.
        """
        match left:
            case Prop(owner=owner, key=key, key_span=key_span, span=left_span):
                column = self._property(owner, key, key_span, left_span)
            case _:
                return self._value_string(op, left, right, span)
        if property_type(column.pg_type) is not str:
            return BConst(ConstValue.NULL)
        match self._operand(right):
            case BCol() as other:
                if other.pg_type is not PgType.TEXT:
                    return BConst(ConstValue.NULL)
                return BString(_B_STRING_OP[op], column, other)
            case _ as operand:
                source = self._string_operand(column, operand, span)
                if not isinstance(source, _ValueSource):
                    return source
                return BString(_B_STRING_OP[op], column, self._value(source.value, PgType.TEXT))

    def _value_string(self, op: StringOp, left: Expr, right: Expr, span: Span) -> BExpr:
        """Both sides are values: Cypher decides the predicate in Python, never in SQL."""
        left_operand = self._operand(left)
        right_operand = self._operand(right)
        if isinstance(left_operand, _ValueSource) and isinstance(right_operand, _ValueSource):
            return BConst(_fold_string(op, left_operand, right_operand, self._text, span))
        raise self._string_operand_error(span)

    def _string_operand_error(self, span: Span) -> UnsupportedCypherError:
        return UnsupportedCypherError(
            "a string predicate compares a property with a literal, a $parameter or a property",
            query=self._text,
            span=span,
            hint="write the property on the left, e.g. n.name STARTS WITH $text",
        )

    def _string_operand(self, column: BCol, operand: _Operand, span: Span) -> _ValueSource | BExpr:
        """A string literal or `$parameter`, or the constant a bad one folds to.

        A non-string literal makes the answer NULL, as in Cypher; a `$parameter` that is not a
        string, or is a string PostgreSQL cannot store, raises naming the parameter and never its
        value. Both the string predicates and `=~` share this check, so their answers cannot
        drift apart.
        """
        match operand:
            case _ValueSource(value=None):
                return BConst(ConstValue.NULL)
            case _ValueSource(value=value, param=param) as source:
                if not isinstance(value, str):
                    if param is not None:
                        raise self._not_a_string(source)
                    return BConst(ConstValue.NULL)
                if not _str_fits(value):
                    if param is not None:
                        raise self._not_a_string(source)
                    return BFold(BIsNull(column))
                return source
            case _:
                raise self._string_operand_error(span)

    def _regex(self, left: Expr, pattern: Expr, span: Span) -> BExpr:
        """`=~`: PostgreSQL's `~` over a POSIX pattern anchored to the whole string, never `LIKE`.

        The pattern is a bound parameter; the anchors are built in SQL around it, so a value can
        never become SQL text. A NUL or a surrogate cannot be a PostgreSQL string and raises, a
        pattern whose parentheses would break the anchor wrapper is refused before emission, and
        a non-string column or literal operand is NULL, as in Cypher.
        """
        match left:
            case Prop(owner=owner, key=key, key_span=key_span, span=left_span):
                column = self._property(owner, key, key_span, left_span)
            case _:
                raise UnsupportedCypherError(
                    "=~ compares a property with a literal or a $parameter",
                    query=self._text,
                    span=span,
                    hint="write the property on the left, e.g. n.name =~ 'A.*'",
                )
        if property_type(column.pg_type) is not str:
            return BConst(ConstValue.NULL)
        match self._operand(pattern):
            case _ValueSource() as operand:
                source = self._string_operand(column, operand, span)
            case _:
                raise UnsupportedCypherError(
                    "=~ compares a property with a literal or a $parameter",
                    query=self._text,
                    span=span,
                    hint="write the pattern as a literal or a $parameter",
                )
        if not isinstance(source, _ValueSource):
            return source
        self._check_regex(source)
        return BRegex(column, self._value(source.value, PgType.TEXT))

    def _check_regex(self, source: _ValueSource) -> None:
        """Refuse a pattern that could break the anchor wrapper or needs inline flags.

        PostgreSQL applies `~` to the pattern as its own program. An unescaped `)` at depth zero
        would close the `(?: … )` wrapper the emitter writes and turn the anchors into a
        fail-open alternation, so group balance is checked here, outside `[...]` classes and
        backslash escapes. A leading `(?flags)` group is refused too: PostgreSQL applies inline
        options only at the very start of a pattern, which is outside the wrapper, and the only
        way to hoist it is to put caller text into the SQL string.
        """
        pattern = cast(str, source.value)
        flags = _leading_flags(pattern)
        if flags is not None:
            raise self._regex_pattern_error(
                source,
                f"starts with a (?{flags}) group",
                "write the pattern without the flag, matching each case explicitly "
                "(e.g. 'ABC|abc')",
            )
        depth = 0
        index = 0
        while index < len(pattern):
            char = pattern[index]
            if char == "\\":
                index += 2
                continue
            if char == "[":
                index = _class_end(pattern, index)
                continue
            if char == "(":
                depth += 1
            elif char == ")":
                depth -= 1
                if depth < 0:
                    break
            index += 1
        if depth != 0:
            raise self._regex_pattern_error(
                source,
                "has unbalanced parentheses",
                "escape parentheses or use a character class",
            )

    def _regex_pattern_error(
        self, source: _ValueSource, problem: str, hint: str
    ) -> CypherSemanticError | ParameterError:
        """A malformed pattern: a `$param` names itself, a literal names the query text."""
        if source.param is not None:
            return ParameterError(
                f"parameter {bounded_text(source.shown)} {problem}",
                query=self._text,
                span=source.span,
                hint=hint,
            )
        return CypherSemanticError(
            f"the regular expression {problem}",
            query=self._text,
            span=source.span,
            hint=hint,
        )

    def _not_a_string(self, source: _ValueSource) -> ParameterError:
        return ParameterError(
            f"parameter {bounded_text(source.shown)} is not a valid str",
            query=self._text,
            span=source.span,
        )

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

    def _unknown_variable(
        self, name: str, span: Span, hint: str | None = None
    ) -> CypherSemanticError:
        """`hint` replaces the default one for a clause that resolves names its own way."""
        if hint is None:
            hint = _DROPPED_BY_WITH if name in self._dropped else _DECLARE_IN_MATCH
        return CypherSemanticError(
            f"unknown variable {bounded_text(name)}", query=self._text, span=span, hint=hint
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


_B_STRING_OP: dict[StringOp, BStringOp] = {
    StringOp.STARTS_WITH: BStringOp.STARTS_WITH,
    StringOp.ENDS_WITH: BStringOp.ENDS_WITH,
    StringOp.CONTAINS: BStringOp.CONTAINS,
}
#: A list element the compared column can never equal: dropped from a literal list, refused when
#: it came from a `$parameter` list.
_UNMATCHABLE = object()


def _list_hint(declared: PropertyType) -> str:
    """The one static hint an unfit list `$parameter` gets, per declared property type."""
    return f"each element must be {_property_type_label(declared)} or null"


def _leading_flags(pattern: str) -> str | None:
    """The letters of a leading `(?flags)` group, or `None` when the pattern has none.

    Only a group that closes immediately after ASCII letters is a flag group; `(?:…)`,
    `(?i:…)` and a lookahead are ordinary balanced groups.
    """
    if not pattern.startswith("(?"):
        return None
    end = pattern.find(")", 2)
    if end == -1:
        return None
    flags = pattern[2:end]
    if flags and flags.isascii() and flags.isalpha():
        return flags
    return None


def _class_end(pattern: str, start: int) -> int:
    """The index just past the `]` closing the bracket expression opened at `start`.

    A `]` is literal as the first character (after `^`), and `[. .]`, `[: :]` and `[= =]` are
    bracket expressions whose own `]` does not close the outer class, exactly as POSIX ARE reads
    them. An unterminated class returns `len(pattern)`: PostgreSQL rejects it at execute, so it
    cannot hide a group close from this balance check.
    """
    index = start + 1
    if index < len(pattern) and pattern[index] == "^":
        index += 1
    if index < len(pattern) and pattern[index] == "]":
        index += 1
    while index < len(pattern):
        char = pattern[index]
        if char == "\\":
            index += 2
            continue
        if char == "[" and index + 1 < len(pattern) and pattern[index + 1] in ".:=":
            end = pattern.find(pattern[index + 1] + "]", index + 2)
            if end == -1:
                return len(pattern)
            index = end + 2
            continue
        if char == "]":
            return index + 1
        index += 1
    return len(pattern)


def _list_element(source: _ValueSource, declared: PropertyType, text: str) -> object:
    """One list element as the array will carry it, or `_UNMATCHABLE`.

    Cypher compares every element with the column's value, so an element of another type is
    simply never equal; NaN is never equal to anything either, and PostgreSQL would make it equal
    itself, so it is dropped too. A `$parameter` list is a caller mistake instead: it raises,
    naming the parameter and the declared type, never the value.
    """
    value = source.value
    if value is None:
        return None
    converted = _list_value(value, declared)
    if converted is not _UNMATCHABLE:
        return converted
    if source.param is not None:
        raise ParameterError(
            f"parameter {bounded_text(source.shown)} is not a list of "
            f"{_property_type_label(declared)}",
            query=text,
            span=source.span,
            hint=_list_hint(declared),
        )
    return _UNMATCHABLE


def _list_value(value: object, declared: PropertyType) -> object:
    """One element in the array's element type, or `_UNMATCHABLE` when it cannot be one."""
    if _is_nan(value):
        return _UNMATCHABLE
    if declared is int:
        if _int_fits(value):
            return value
        # Cypher's one numeric domain: an integral float inside int64 *is* that integer.
        if isinstance(value, float) and value.is_integer() and _INT64_MIN <= value <= _INT64_MAX:
            return int(value)
        return _UNMATCHABLE
    if declared is float:
        if isinstance(value, float):
            return value
        if _int_fits(value):
            nearest = float(cast(int, value))
            # No double equals the integer, so no `double precision` column can equal it.
            return nearest if nearest == value else _UNMATCHABLE
        return _UNMATCHABLE
    return value if _fits(value, declared) else _UNMATCHABLE


def _fold_string(
    op: StringOp, left: _ValueSource, right: _ValueSource, text: str, span: Span
) -> ConstValue:
    """Two values compared by a string predicate: Cypher decides it, keeping NULL's answer."""
    if left.value is None or right.value is None:
        return ConstValue.NULL
    for side in (left, right):
        if side.param is not None and not isinstance(side.value, str):
            raise ParameterError(
                f"parameter {bounded_text(side.shown)} is not a valid str",
                query=text,
                span=side.span,
            )
    if not isinstance(left.value, str) or not isinstance(right.value, str):
        return ConstValue.NULL
    match op:
        case StringOp.STARTS_WITH:
            answer = left.value.startswith(right.value)
        case StringOp.ENDS_WITH:
            answer = left.value.endswith(right.value)
        case StringOp.CONTAINS:
            answer = right.value in left.value
    return ConstValue.TRUE if answer else ConstValue.FALSE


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


def _path_names(path: Path) -> frozenset[str]:
    """Every variable a pattern path names, in written order."""
    return frozenset(
        element.var.text
        for element in path.elements
        if isinstance(element, NodePat | RelPat) and element.var is not None
    )


def _constraint_groups(expr: Expr) -> tuple[tuple[Path, ...], ...]:
    """The pattern groups a `WHERE` contributes to its clause's type inference.

    Only a pattern in *positive* conjunctive position constrains anything: `(n)-[:T]->()` says
    `n` can be `:T`'s source, while `NOT (n)-[:T]->()` and `a OR b` say nothing (a node of
    another label simply satisfies the negation). Groups are flattened into the clause's slot
    machine, never built, so they only narrow labels and are charged by their own bodies.
    """
    match expr:
        case And(items=items):
            return tuple(group for item in items for group in _constraint_groups(item))
        case PatternPredicate(path=path):
            return ((path,),)
        case ExistsSubquery(clauses=clauses):
            body: tuple[Path, ...] = tuple(path for clause in clauses for path in clause.paths)
            nested = tuple(
                group
                for clause in clauses
                if clause.where is not None
                for group in _constraint_groups(clause.where.expr)
            )
            return (body, *nested)
        case _:
            return ()


def _body_elements(
    nodes: list[BNode], rels: list[BRel], inferred: list[BInferred]
) -> frozenset[BOwner]:
    """Every column owner whose columns a subquery body's own rows carry."""
    owners: set[BOwner] = {BNodeRef(node.id) for node in nodes}
    owners |= {BRelRef(rel.id) for rel in rels}
    for relation in inferred:
        for path in relation.alternatives:
            owners |= {BNodeRef(node.id) for node in path.nodes}
            owners |= {BRelRef(rel.id) for rel in path.rels}
    return frozenset(owners)


def _body_refs(
    expressions: tuple[BExpr, ...], own: frozenset[BOwner]
) -> tuple[set[BOwner], set[int]]:
    """What a subquery body reads from outside itself: outer columns, optional-scope presences.

    A nested body's references to this body's own elements stay inside it, so only the ones that
    escape are propagated — that is what lets the planner see which group a correlated body
    belongs to.
    """
    owners: set[BOwner] = set()
    groups: set[int] = set()

    def walk(expr: BExpr) -> None:
        match expr:
            case BCol(owner=owner):
                if owner not in own:
                    owners.add(owner)
            case BCmp(left=left, right=right):
                walk(left)
                walk(right)
            case BIn(column=column):
                walk(column)
            case BString(column=column, operand=operand):
                walk(column)
                walk(operand)
            case BRegex(column=column):
                walk(column)
            case BAnd(items=items) | BOr(items=items) | BXor(items=items):
                for item in items:
                    walk(item)
            case BNot(operand=operand) | BIsNull(operand=operand):
                walk(operand)
            case BFold(guard=guard):
                walk(guard)
            case BNullWhen(guard=guard, operand=operand):
                walk(guard)
                walk(operand)
            case BExists(refs=refs, groups=presences):
                owners.update(owner for owner in refs if owner not in own)
                groups.update(presences)
            case BPresent(index=index):
                groups.add(index)
            case BValue() | BArray() | BConst() | BNaN():
                pass

    for expression in expressions:
        walk(expression)
    return owners, groups


def _body_end_refs(
    nodes: list[BNode],
    rels: list[BRel],
    inferred: list[BInferred],
    recursive: list[BWalk],
) -> set[BOwner]:
    """The outer nodes a body's relationship endpoints name, beyond the body's own nodes.

    An endpoint an earlier clause bound is not one of the body's nodes: the body reads the row
    that clause already produced, exactly like a column reference, so the planner has to place
    the body where that alias is in scope.
    """
    own = {node.id for node in nodes}
    own |= {
        node.id for relation in inferred for path in relation.alternatives for node in path.nodes
    }
    ends: set[int] = set()
    for rel in rels:
        ends |= {rel.left, rel.right}
    for relation in inferred:
        ends |= {relation.left, relation.right}
    for walk in recursive:
        ends |= {walk.left, walk.right}
    return {BNodeRef(end) for end in ends if end not in own}


def _all_wheres(wheres: list[BExpr]) -> BExpr:
    """One conjunction of the body's filters; `TRUE` when it has none."""
    if not wheres:
        return BConst(ConstValue.TRUE)
    if len(wheres) == 1:
        return wheres[0]
    return BAnd(tuple(wheres))
