"""The plan's rows: aliases, elements, uniqueness and the projections the query asks for.

Every alias comes from a pattern position, never from query text: `n<i>` is the i-th node, `r<i>`
the i-th edge that needs a row of its own. An edge stored in an end's own table is that row, so it
reuses the end's alias — except when the row depends on the orientation and uniqueness must name
it. Uniqueness compares two rows, so it is decided where both aliases are in scope.

This module starts the planner: `_planner._Planner` subclasses this class, so the outer `SELECT`
and every expression it renders see the same alias table and row scopes without re-deriving
either."""

from __future__ import annotations

from collections.abc import Iterable, Mapping

from cypher2sql._ir import (
    BExpr,
    BHop,
    BInferred,
    BNodeRef,
    Bound,
    BOwner,
    BRel,
    BRelRef,
    BScope,
    BTrail,
    BUntypedRecursive,
    Carrier,
    ConstValue,
    Orientation,
    PgType,
    declared_pg_type,
    edge_side_text,
    text_key,
)
from cypher2sql._schema import EdgeType, NodeType

from ._nodes import (
    _MAX_IDENT,
    And,
    Bool,
    ColRef,
    Conjunct,
    Eq,
    Exists,
    Group,
    Or,
    OrderColumn,
    Projection,
    Recursive,
    SqlExpr,
    TupleNe,
    WalkHop,
    WalkSource,
    _carried_type,
    _frontier_type,
    _hop_landing,
    _hop_leaving,
    _keyed,
)
from ._scopes import (
    _absent_groups,
    _collect_bodies,
    _conjuncts,
    _element_set,
    _optional_references,
    _referenced,
    _scope_elements,
)
from ._uniqueness import (
    _detached_rows,
    _identity_pairs,
    _orientations,
)
from ._working import (
    _Element,
    _Expansion,
    _Link,
    _Unit,
    _WalkPlan,
)


class _PlanRows:
    """Aliases, elements, uniqueness and the outer select-list; one plan of one query."""

    def __init__(self, bound: Bound) -> None:
        self._bound = bound
        self._target = bound.target.id
        self._nodes = {node.id: node for node in bound.nodes}
        self._rels = {rel.id: rel for rel in bound.rels}
        self._register(bound.inferred)
        self._scope_of = {
            element: scope.index for scope in bound.scopes for element in _scope_elements(scope)
        }
        self._scopes = self._live_scopes()
        for scope in self._scopes:
            for node in scope.nodes:
                self._nodes[node.id] = node
            for rel in scope.rels:
                self._rels[rel.id] = rel
            self._register(scope.inferred)
        # Relationship uniqueness holds within one `MATCH` clause, across its paths.
        self._rel_clause = {
            rel.id: trail.clause
            for trails in (bound.trails, *(scope.trails for scope in self._scopes))
            for trail in trails
            for rel in trail.rels
        }
        # Subquery bodies are their own pattern elements: register them before any alias is
        # named, so their nodes and rows get their own `n<i>`/`r<i>` exactly like the pattern's.
        self._bodies = _collect_bodies(
            (
                (*bound.properties, bound.where),
                *((*scope.properties, scope.where) for scope in self._scopes),
            )
        )
        for body in self._bodies:
            for node in body.nodes:
                self._nodes[node.id] = node
            for rel in body.rels:
                self._rels[rel.id] = rel
            self._register(body.inferred)
            self._rel_clause.update(
                {rel.id: trail.clause for trail in body.trails for rel in trail.rels}
            )
        self._detached = _detached_rows(
            [(bound.rels, bound.trails, bound.inferred, bound.recursive)]
            + [
                (scope.rels, scope.trails, scope.inferred, scope.recursive)
                for scope in self._scopes
            ]
            + [(body.rels, body.trails, body.inferred, body.recursive) for body in self._bodies]
        )
        # A body's walks continue the query's numbering, so no `reach<i>` names two walks.
        base = len(bound.recursive) + sum(len(scope.recursive) for scope in self._scopes)
        self._body_base: dict[int, int] = {}
        for body in self._bodies:
            self._body_base[body.number] = base
            base += len(body.recursive)
        # The aliases visible where the expression being rendered sits: the outer `WHERE` sees the
        # target (and, after the laterals are planned, every scope's alias), a group body sees its
        # own rows and whatever encloses it.
        self.visible: frozenset[str] = frozenset({self.target_alias()})
        self._rel_alias: dict[int, str] = {}
        index = 0
        for rel in self._rels.values():
            if self.own_row(rel):
                index += 1
                self._rel_alias[rel.id] = f"r{index}"
        # The lateral plan: every element belongs to one row scope (`_unit_owner`), which is a
        # `LEFT JOIN LATERAL` exposing the columns a later scope or the outer `WHERE` names.
        self._unit_owner: dict[_Element, int] = {}
        self._unit_alias: list[str] = []
        self._projected: list[dict[tuple[_Element, str], str]] = []
        self._scope_alias: dict[int, str] = {}
        self._scope: int | None = None
        self._units: list[_Unit] = []
        # The statement's hoisted walks: recursive CTEs outside every row scope, so each is
        # evaluated once per query instead of once per candidate target row.
        self.walk_sources: list[WalkSource] = []
        if self._scopes:
            self._units = self._unit_list()
            self._scope_alias = {
                unit.scope: unit.alias for unit in self._units if unit.scope is not None
            }

    def _register(self, inferred: tuple[BInferred, ...]) -> None:
        """Make every hop of every alternative path findable by its node or relationship id."""
        for relation in inferred:
            for path in relation.alternatives:
                for node in path.nodes:
                    self._nodes[node.id] = node
                for rel in path.rels:
                    self._rels[rel.id] = rel

    def _live_scopes(self) -> tuple[BScope, ...]:
        """The scopes whose result is observable; the rest are pruned before planning.

        A required scope always is: it filters rows. An optional one is when an outer predicate
        reads one of its elements or its presence, or when a live scope's pattern or predicate
        does. An optional scope nothing reads can neither filter nor project, so planning it would
        only add a lateral join and a `DISTINCT`.
        """
        scope_of = self._scope_of

        def named(expressions: Iterable[BExpr]) -> set[int]:
            scopes: set[int] = set()
            for expr in expressions:
                scopes |= _optional_references(expr)
                scopes |= {
                    scope_of[element]
                    for owner in _referenced(expr)
                    if (element := self._element(owner)) in scope_of
                }
            return scopes

        def pattern(scope: BScope) -> set[int]:
            """The scopes one scope's pattern hangs off, its own excluded."""
            elements: set[_Element] = set()
            for rel in scope.rels:
                elements |= {("node", rel.left), ("node", rel.right)}
            for inferred in scope.inferred:
                elements |= {("node", inferred.left), ("node", inferred.right)}
            for walk in scope.recursive:
                elements |= {("node", walk.left), ("node", walk.right)}
            return {scope_of[element] for element in elements if element in scope_of} - {
                scope.index
            }

        live = named((*self._bound.properties, *_conjuncts(self._bound.where)))
        live |= {scope.index for scope in self._bound.scopes if not scope.optional}
        changed = True
        while changed:
            changed = False
            for scope in self._bound.scopes:
                if scope.index not in live:
                    continue
                found = named((*scope.properties, *_conjuncts(scope.where))) | pattern(scope)
                if not found <= live:
                    live |= found
                    changed = True
        return tuple(scope for scope in self._bound.scopes if scope.index in live)

    def _distinct(self) -> bool:
        """Whether a surviving unit can turn one target row into several.

        A required unit is a lateral join that may match many rows per target, so it always can;
        an optional scope can too unless the outer `WHERE` pins it to its null row (`o IS NULL`),
        which contributes at most that one row. Keys are a set, so `DISTINCT` whenever a unit
        might multiply rows is always correct, only slower.
        """
        if any(unit.required for unit in self._units):
            return True
        absent = _absent_groups(self._bound.where)
        return any(scope.index not in absent for scope in self._scopes)

    def _element(self, owner: BOwner) -> _Element:
        match owner:
            case BNodeRef(id=node_id):
                return ("node", node_id)
            case BRelRef(id=rel_id):
                return ("rel", rel_id)

    def own_row(self, rel: BRel) -> bool:
        """Whether `rel` is planned as a row of its own, under an `r<i>` alias."""
        return rel.carrier is Carrier.OWN or rel.id in self._detached

    def _parts(self, rel: BRel) -> list[_Element]:
        """The group elements `rel` needs: its non-target ends and its own row, if any."""
        parts: list[_Element] = [
            ("node", end) for end in dict.fromkeys((rel.left, rel.right)) if end != self._target
        ]
        if self.own_row(rel):
            parts.append(("rel", rel.id))
        return parts

    def _row_element(self, rel: BRel, orientation: Orientation) -> _Element:
        """The row that carries one orientation of `rel`: its own row, or one end's."""
        if self.own_row(rel):
            return ("rel", rel.id)
        if rel.carrier is Carrier.SOURCE:
            return ("node", rel.left if orientation is Orientation.FORWARD else rel.right)
        return ("node", rel.right if orientation is Orientation.FORWARD else rel.left)

    def element_alias(self, element: tuple[str, int]) -> str:
        kind, identifier = element
        return self.alias(identifier) if kind == "node" else self._rel_alias[identifier]

    def element_table(self, element: tuple[str, int]) -> tuple[str, str]:
        kind, identifier = element
        if kind == "node":
            return self._nodes[identifier].node_type.table, self.alias(identifier)
        return self._rels[identifier].edge_type.table, self._rel_alias[identifier]

    def target_alias(self) -> str:
        return self.alias(self._target)

    def alias(self, node_id: int) -> str:
        """The deterministic alias of the node at this pattern position: `n1`, `n2`, ..."""
        return f"n{node_id + 1}"

    def _clause_pairs(self, rels: Iterable[BRel]) -> list[tuple[BRel, BRel]]:
        """Declared occurrences of one edge in one `MATCH` clause; other clauses may share rows."""
        return [
            (first, second)
            for first, second in _identity_pairs(rel for rel in rels if rel.declared)
            if self._rel_clause.get(first.id) == self._rel_clause.get(second.id)
        ]

    def _component_trails(self, members: list[int], rels: list[BRel]) -> list[BTrail]:
        """The trails that meet in one group: a declared rel or an expansion endpoint is in it."""
        rel_ids = {rel.id for rel in rels}
        member_ids = set(members)
        return [
            trail
            for trail in self._bound.trails
            if any(rel.id in rel_ids for rel in trail.rels)
            or any(
                end in member_ids
                for index in trail.expansions
                for end in (
                    self._bound.inferred[index].left,
                    self._bound.inferred[index].right,
                )
            )
            or any(
                end in member_ids
                for index in trail.recursions
                for end in (
                    self._bound.recursive[index].left,
                    self._bound.recursive[index].right,
                )
            )
        ]

    def _group_expressions(
        self, expressions: tuple[BExpr, ...], elements: set[_Element]
    ) -> list[BExpr]:
        """Expressions that only this group's aliases decide, in their written order."""
        return [
            expr
            for expr in expressions
            if (named := self.elements(_referenced(expr))) and named <= elements
        ]

    def _uniqueness_pairs(self) -> list[tuple[BRel, BRel]]:
        """Pairs of declared occurrences that stand for the same edge: none may share a row."""
        return self._clause_pairs(self._bound.rels)

    def _keys(self, rel: BRel) -> tuple[SqlExpr, ...]:
        """The columns identifying the row one occurrence binds.

        A text column is a `Collate` operand, so row uniqueness compares code points even when
        the column's collation is nondeterministic (where two distinct keys could otherwise
        compare equal and make a legal query drop rows).
        """
        edge = rel.edge_type
        if rel.carrier is Carrier.OWN:
            element: _Element = ("rel", rel.id)
            return tuple(self._key_ref(element, edge, column) for column in edge.key)
        node_type = edge.target if rel.carrier is Carrier.TARGET else edge.source
        if rel.id in self._detached:
            element = ("rel", rel.id)
        else:
            # One orientation, or both ends are one node: the row alias cannot vary.
            element = self._row_element(rel, _orientations(rel)[0])
        return tuple(self._key_ref(element, node_type, column) for column in node_type.key)

    def _key_ref(self, element: _Element, owner: NodeType | EdgeType, column: str) -> SqlExpr:
        """One key column, collated when its declared type is text."""
        return _keyed(self._ref(element, column), text_key(owner, column))

    def _node_keys(self, node_id: int) -> tuple[SqlExpr, ...]:
        """The key columns of the pattern node at this position, as this scope reads them.

        A text key column is a `Collate` operand, exactly like a trail key, so a walk's endpoint
        identity and its hop joins compare code points even when the column's collation is
        nondeterministic.
        """
        node_type = self._nodes[node_id].node_type
        return tuple(
            _keyed(self._ref(("node", node_id), column), text_key(node_type, column))
            for column in node_type.key
        )

    def _order(self) -> tuple[OrderColumn, ...]:
        """The target's key columns in key order, all ascending or all descending.

        The order is the key's, not the pattern's or the query's: `ORDER BY o` sorts by every key
        column in key order, which is also what makes a composite key's result deterministic. A
        text key reuses the `Collate` node a string comparison emits.
        """
        order = self._bound.order
        if order is None:
            return ()
        columns: list[OrderColumn] = []
        for key in order.keys:
            operand = _keyed(self._ref(("node", self._target), key.column), key.text)
            columns.append(OrderColumn(operand, order.descending))
        return tuple(columns)

    def _projections(self, order: tuple[OrderColumn, ...]) -> tuple[Projection, ...]:
        """The target's key columns, as the order operands when `DISTINCT` needs them there.

        PostgreSQL requires every `SELECT DISTINCT` order expression to appear in the select
        list, and a collated operand is a different expression from the bare column. Projecting
        the very operand the `ORDER BY` uses makes the two identical; with no `DISTINCT`, the
        select list stays the bare key columns.
        """
        keys = self._bound.target.node_type.key
        if order:
            return tuple(
                Projection(column, item.operand) for item, column in zip(order, keys, strict=True)
            )
        return tuple(
            Projection(column, self._ref(("node", self._target), column)) for column in keys
        )

    def links(self, rel: BRel, orientation: Orientation) -> tuple[_Link, ...]:
        """The equalities that make `rel` hold in one orientation, row side first.

        Each side of a link says whether it is text: the edge row's column when the edge declares
        it as a text property or carries a foreign key to a text node key, and the pattern node's
        key column when it is declared text. A text side is pinned to code points, so neither the
        column's collation nor a nondeterministic one can make two different keys look equal.
        """
        edge = rel.edge_type
        row = self._row_element(rel, orientation)
        if orientation is Orientation.FORWARD:
            source, target = rel.left, rel.right
        else:
            source, target = rel.right, rel.left
        # A row of its own links both ends; an end's row is that end, so only the other links.
        carrier = Carrier.OWN if self.own_row(rel) else rel.carrier
        links: list[_Link] = []
        if carrier is not Carrier.SOURCE:
            for column, key in zip(edge.source_columns, edge.source.key, strict=True):
                links.append(
                    _Link(
                        rel.id,
                        orientation,
                        len(links),
                        self._ref(row, column),
                        self._ref(("node", source), key),
                        row_text=edge_side_text(edge, column, edge.source, key),
                        key_text=text_key(edge.source, key),
                    )
                )
        if carrier is not Carrier.TARGET:
            for column, key in zip(edge.target_columns, edge.target.key, strict=True):
                links.append(
                    _Link(
                        rel.id,
                        orientation,
                        len(links),
                        self._ref(row, column),
                        self._ref(("node", target), key),
                        row_text=edge_side_text(edge, column, edge.target, key),
                        key_text=text_key(edge.target, key),
                    )
                )
        return tuple(links)

    def same_row(self, left: int, right: int) -> SqlExpr | None:
        """`left` and `right` are the same node row; `None` when that is already true.

        A text key column is collated on both sides, so a nondeterministic column collation
        cannot make two different keys look equal and turn a legal zero-hop pattern into an
        unsatisfiable one.
        """
        if left == right:
            return None
        node_type = self._nodes[left].node_type
        pairs = tuple(
            Eq(
                self._key_ref(("node", left), node_type, column),
                self._key_ref(("node", right), node_type, column),
            )
            for column in node_type.key
        )
        return pairs[0] if len(pairs) == 1 else And(pairs)

    def _columns(self, position: int) -> tuple[Projection, ...]:
        """What one lateral group exposes: its presence, then every column named outside it."""
        columns = [Projection("found", Bool(ConstValue.TRUE))]
        columns.extend(
            Projection(name, ColRef(self.element_alias(element), column))
            for (element, column), name in self._projected[position].items()
        )
        return tuple(columns)

    def _components(self) -> list[tuple[list[int], list[BRel]]]:
        """Elements linked other than through the target: each group's nodes and edges.

        Both occurrences of a uniqueness pair join one group, so the comparison sees both rows,
        and a `WHERE` conjunct naming two elements joins their groups for the same reason; an
        edge with no element of its own (it is the target's row) stays in the outer `WHERE`.
        """
        parent: dict[_Element, _Element] = {
            ("node", node.id): ("node", node.id)
            for node in self._bound.nodes
            if node.id != self._target
        }
        for rel in self._bound.rels:
            if self.own_row(rel):
                parent[("rel", rel.id)] = ("rel", rel.id)

        def find(element: _Element) -> _Element:
            while parent[element] != element:
                parent[element] = parent[parent[element]]
                element = parent[element]
            return element

        def union(elements: list[_Element]) -> None:
            for element in elements[1:]:
                first, second = find(elements[0]), find(element)
                if first != second:
                    parent[max(first, second)] = min(first, second)

        def union_known(elements: set[_Element]) -> None:
            known = sorted(element for element in elements if element in parent)
            if len(known) > 1:
                union(known)

        for rel in self._bound.rels:
            union_known(set(self._parts(rel)))
        for trail in self._bound.trails:
            # One path's declared rows and both endpoints of its expansions/walks share a group:
            # uniqueness compares the declared row with the walk's hops, and a walk seeds itself
            # from those rows, so naming any of them from another group would be out of scope.
            elements = [part for rel in trail.rels for part in self._parts(rel)]
            for index in trail.expansions:
                inferred = self._bound.inferred[index]
                elements.extend(
                    ("node", end) for end in (inferred.left, inferred.right) if end != self._target
                )
            for index in trail.recursions:
                recursive = self._bound.recursive[index]
                elements.extend(
                    ("node", end)
                    for end in (recursive.left, recursive.right)
                    if end != self._target
                )
            union_known(set(elements))
        for first, second in self._uniqueness_pairs():
            union_known({*self._parts(first), *self._parts(second)})
        for expr in _conjuncts(self._bound.where):
            union_known(self.elements(_referenced(expr)))
        groups: dict[_Element, list[_Element]] = {}
        for element in sorted(parent):
            groups.setdefault(find(element), []).append(element)
        components: list[tuple[list[int], list[BRel]]] = []
        for _, elements in sorted(groups.items()):
            members = [identifier for kind, identifier in elements if kind == "node"]
            rels = [
                rel
                for rel in self._bound.rels
                if any(part in elements for part in self._parts(rel))
            ]
            components.append((members, rels))
        return components

    def _project(self, owner: int, element: _Element, column: str) -> str:
        """The name one lateral group gives a column, recorded the first time a scope names it.

        `<alias>:<column>` reads well and cannot repeat: aliases are `n<i>`/`r<i>`, so the first
        `:` ends the alias. A name over PostgreSQL's 63-byte limit would be truncated, maybe into
        another one, so it becomes `<alias>#<k>` instead, which has no `:` at all and so can never
        equal a column's name (whatever that column is called); `k` grows with every name the
        group exposes, so two shortened names never meet either.
        """
        known = self._projected[owner]
        name = known.get((element, column))
        if name is None:
            alias = self.element_alias(element)
            name = f"{alias}:{column}"
            if len(name.encode("utf-8")) > _MAX_IDENT:
                name = f"{alias}#{len(known) + 1}"
            known[(element, column)] = name
        return name

    def _trail_is_outer(self, trail: BTrail) -> bool:
        """Whether every occurrence in this trail is the target's own row (so no group holds it)."""
        if any(self._parts(rel) for rel in trail.rels):
            return False
        if not all(
            inferred.left == self._target and inferred.right == self._target
            for inferred in (self._bound.inferred[index] for index in trail.expansions)
        ):
            return False
        return all(
            recursive.left == self._target and recursive.right == self._target
            for recursive in (self._bound.recursive[index] for index in trail.recursions)
        )

    def visible_alias(self, element: _Element) -> str:
        """The alias the current scope reads one element's columns through, projecting nothing."""
        owner = self._unit_owner.get(element)
        if owner is None or owner == self._scope:
            return self.element_alias(element)
        return self._unit_alias[owner]

    def _ref(self, element: _Element, column: str) -> ColRef:
        """A column of one element, as the current scope can read it.

        Inside the element's own scope it is the table's alias; from another scope it is the
        lateral group's projected column, which is NULL when that group matched nothing.
        """
        owner = self._unit_owner.get(element)
        if owner is None or owner == self._scope:
            return ColRef(self.element_alias(element), column)
        return ColRef(self._unit_alias[owner], self._project(owner, element, column))

    def _unit_list(self) -> list[_Unit]:
        """Every row scope, in the order a later one may name the columns an earlier one exposes.

        The pattern's components come first: they name only the target and themselves. Then each
        live `BScope`, in clause order: a clause can only name what earlier clauses declared, so
        that order already puts every scope after the ones it reads, and `o<i>` follows it.
        """
        units: list[_Unit] = []
        for members, rels in self._components():
            trails = self._component_trails(members, rels)
            units.append(
                _Unit(
                    "",
                    None,
                    True,
                    members,
                    rels,
                    [
                        _Expansion(self._bound.inferred[index], trail)
                        for trail in trails
                        for index in trail.expansions
                    ],
                    [
                        _WalkPlan(index, self._bound.recursive[index], trail)
                        for trail in trails
                        for index in trail.recursions
                    ],
                    trails,
                    (),
                    (),
                )
            )
        number = len(self._bound.recursive)
        for scope in self._scopes:
            units.append(
                _Unit(
                    "",
                    scope.index,
                    not scope.optional,
                    [node.id for node in scope.nodes if node.id != self._target],
                    list(scope.rels),
                    [
                        _Expansion(scope.inferred[index], trail)
                        for trail in scope.trails
                        for index in trail.expansions
                    ],
                    [
                        _WalkPlan(number + index, scope.recursive[index], trail)
                        for trail in scope.trails
                        for index in trail.recursions
                    ],
                    list(scope.trails),
                    scope.properties,
                    tuple(_conjuncts(scope.where)),
                )
            )
            number += len(scope.recursive)
        self._unit_alias = [f"o{position + 1}" for position in range(len(units))]
        self._projected = [{} for _ in units]
        for position, unit in enumerate(units):
            unit.alias = self._unit_alias[position]
            for element in _element_set(unit.node_ids, unit.rels):
                self._unit_owner[element] = position
        return units

    def _hop_expr(self, walk: Recursive) -> Exists:
        """The one hop a walk can make when nothing leaves the end it arrives at.

        A directed edge between two labels is walkable once, and a bound that stops at the first
        hop reads no second row: the walk is one join over one edge row, so it is a plain
        `EXISTS` with no `WITH RECURSIVE` and no step whose join could compare keys of different
        ends. Each orientation links the end it leaves to the left node and the end it lands on to
        the right one, and the row is still excluded when the path already read it: both sides of
        that comparison are text keys pinned to code points, so a nondeterministic column
        collation cannot make two different rows look like one.
        """
        alias = walk.edge_alias
        alternatives: list[tuple[SqlExpr, ...]] = []
        for orientation in walk.base:
            forward = orientation is Orientation.FORWARD
            leaving = walk.source_columns if forward else walk.target_columns
            leaving_text = walk.source_text if forward else walk.target_text
            landing = walk.target_columns if forward else walk.source_columns
            landing_text = walk.target_text if forward else walk.source_text
            links = [
                Eq(_keyed(ColRef(alias, column), pinned), key)
                for column, pinned, key in zip(leaving, leaving_text, walk.left, strict=True)
            ]
            links.extend(
                Eq(_keyed(ColRef(alias, column), pinned), key)
                for column, pinned, key in zip(landing, landing_text, walk.right, strict=True)
            )
            alternatives.append(tuple(links))
        row = tuple(
            _keyed(ColRef(alias, column), text)
            for column, text in zip(walk.key, walk.key_text, strict=True)
        )
        where: tuple[Conjunct, ...] = (
            *(
                alternatives[0]
                if len(alternatives) == 1
                else (Or(tuple(And(links) for links in alternatives)),)
            ),
            *(
                TupleNe(
                    row,
                    tuple(
                        _keyed(column, text)
                        for column, text in zip(earlier, walk.key_text, strict=True)
                    ),
                )
                for earlier in walk.seed
            ),
        )
        return Exists(Group(walk.table, alias, (), where))

    def _frontier_producers(self, walk: BUntypedRecursive) -> dict[tuple[str, str], PgType]:
        """The one type every frontier component can have been produced with, by identity.

        A component is a node identity: its label plus one text component per key column, each the
        rendering of the column the hop that landed there carried. That type is `_carried_type` of
        the hop's landing column, over every hop that can land on the label; a hop departing from
        the walk's left node also lets the hoisted depth-0 row stand in the frontier, and that row
        renders the left node's own declared key type. A position no hop produced, one a hop left
        undeclared, or one two hops disagree about has no single type and is absent here: the
        departing hop keeps its pinned text comparison there.
        """
        left = self._nodes[walk.left].node_type
        producers: dict[tuple[str, str], PgType | None] = {}

        def produced(position: tuple[str, str], kind: PgType | None) -> None:
            """One more hop's type for a position: two kinds, or an undeclared one, prove none."""
            if position in producers and producers[position] != kind:
                producers[position] = None
            else:
                producers[position] = kind

        for hop in (*walk.base, *walk.steps):
            leaving, _ = _hop_leaving(hop.edge_type, hop.orientation)
            landing, columns = _hop_landing(hop.edge_type, hop.orientation)
            for column, key in zip(columns, landing.key, strict=True):
                produced(
                    (landing.label, key),
                    _carried_type(hop.edge_type, column, landing, key),
                )
            if leaving.label == left.label:
                for key in left.key:
                    produced((left.label, key), declared_pg_type(left, key))
        return {position: kind for position, kind in producers.items() if kind is not None}

    def _walk_hop(
        self, alias: str, hop: BHop, producers: Mapping[tuple[str, str], PgType]
    ) -> WalkHop:
        """One declared edge as the plan reads it: both ends, its row key and its trail tag.

        Each end's columns say whether they compare as text, from the edge's own property
        declarations or from the node key an undeclared foreign key points at, so the emitter
        pins exactly the hop joins that need it. `from_types` casts a component back only when
        `producers` names exactly one type for it and the departing column carries that same type
        (see `_frontier_type`); the producer type itself is resolved once by `_frontier_producers`.
        """
        edge = hop.edge_type
        leaving, from_columns = _hop_leaving(edge, hop.orientation)
        landing, to_columns = _hop_landing(edge, hop.orientation)
        return WalkHop(
            alias=alias,
            table=edge.table,
            from_label=leaving.label,
            from_columns=from_columns,
            from_text=tuple(
                edge_side_text(edge, column, leaving, key)
                for column, key in zip(from_columns, leaving.key, strict=True)
            ),
            from_types=tuple(
                _frontier_type(
                    _carried_type(edge, column, leaving, key),
                    producers.get((leaving.label, key)),
                )
                for column, key in zip(from_columns, leaving.key, strict=True)
            ),
            to_label=landing.label,
            to_columns=to_columns,
            to_text=tuple(
                edge_side_text(edge, column, landing, key)
                for column, key in zip(to_columns, landing.key, strict=True)
            ),
            landing_table=landing.table,
            landing_key=landing.key,
            key=edge.key,
            tag=hop.tag,
        )

    def elements(self, owners: set[BOwner]) -> set[_Element]:
        """The elements of a mandatory group a set of column owners names.

        The target is the outer `FROM` and a lateral scope's element is read through its exposed
        columns, so neither is an element a group can decide on its own: a predicate naming one
        stays in the outer `WHERE`.
        """
        elements: set[_Element] = set()
        for owner in owners:
            match owner:
                case BNodeRef(id=node_id):
                    if node_id != self._target and ("node", node_id) not in self._unit_owner:
                        elements.add(("node", node_id))
                case BRelRef(id=rel_id):
                    if ("rel", rel_id) not in self._unit_owner:
                        elements.add(("rel", rel_id))
        return elements
