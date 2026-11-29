"""One `EXISTS` group: the `FROM`, the greedy joins and the conjuncts left for its `WHERE`.

A group starts from the element that is not the target, then joins every element linked to what is
already there, `ON` the link; a link to an enclosing alias becomes a `WHERE` conjunct instead, and
the group's own property predicates follow in pattern order. A group the target alone cannot reach
is built against the target's alias and rendered as one `EXISTS` per outer row."""

from __future__ import annotations

from collections.abc import Iterable
from typing import TYPE_CHECKING

from cypher2sql._ir import (
    BExpr,
    BRel,
    Orientation,
)

from ._nodes import (
    Conjunct,
    CrossJoin,
    Group,
    Join,
    Or,
    SqlExpr,
    WalkIn,
    _and,
)
from ._uniqueness import _orientations
from ._working import (
    _Element,
    _Expansion,
    _Link,
    _WalkPlan,
)

if TYPE_CHECKING:
    from ._planner import _Planner


class _GroupBuilder:
    """One `EXISTS` body under construction: what is joined, and what is left to `WHERE`."""

    def __init__(
        self,
        planner: _Planner,
        node_ids: list[int],
        rels: list[BRel],
        outer: Iterable[str] | None = None,
        properties: list[BExpr] | None = None,
        predicates: list[BExpr] | None = None,
        inferred: list[_Expansion] | None = None,
        recursive: list[_WalkPlan] | None = None,
        uniqueness: list[SqlExpr] | None = None,
        rowless: bool = False,
        hoist: bool = False,
    ) -> None:
        self._planner = planner
        self._node_ids = sorted(node_ids)
        self._rels = sorted(rels, key=lambda rel: rel.id)
        self._properties = properties or []
        self._predicates = predicates or []
        self._inferred = inferred or []
        self._recursive = recursive or []
        self._uniqueness = uniqueness or []
        self._rowless = rowless
        self._hoist = hoist
        # The walks this body asked the planner to lift: they need no row scope of their own.
        self.lifted: list[WalkIn] = []
        self._outer = frozenset(outer) if outer is not None else frozenset({planner.target_alias()})
        self._present: set[tuple[str, int]] = set()
        self._aliases: set[str] = set()
        self._table: str | None = None
        self._alias = ""
        self._joins: list[Join | CrossJoin] = []
        self._where: list[Conjunct] = []
        self._emitted: set[tuple[int, Orientation, int]] = set()
        self._whole: set[int] = set()

    def build(self) -> Group | None:
        """The body; `None` when it has no row to read, unless built `rowless`.

        A rowless body (a lateral scope whose every element an earlier scope declared, or whose
        relationships are all stored in those rows) has no `FROM`: `SELECT … WHERE …` decides it
        from the columns already in scope.
        """
        if self._node_ids:
            self._start(("node", self._node_ids[0]))
        else:
            first = next((rel for rel in self._rels if self._planner.own_row(rel)), None)
            if first is not None:
                self._start(("rel", first.id))
            elif not self._rowless:
                return None
        for rel in self._rels:
            self._consider(rel)
        for node_id in self._node_ids:
            if ("node", node_id) not in self._present:
                self._cross(("node", node_id))
        self._leftovers()
        # The body's own rows are joined now, so its predicates — and the subqueries they hold —
        # see them as well as everything that encloses the body.
        saved = self._planner.visible
        self._planner.visible = frozenset(self._aliases | self._outer)
        try:
            self._where.extend(self._planner.predicate(expr) for expr in self._properties)
            self._where.extend(self._planner.predicate(expr) for expr in self._predicates)
        finally:
            self._planner.visible = saved
        for expansion in self._inferred:
            self._check_visible(expansion.relation.left, expansion.relation.right)
            rendered = self._planner.inferred_expr(expansion)
            if rendered is not None:
                self._where.append(rendered)
        # The anchor a hoisted walk reads: this body as it stands, uniqueness included, but
        # without any walk (a walk asks the planner to lift it with this scope as its anchor).
        anchor = Group(
            self._table, self._alias, tuple(self._joins), (*self._where, *self._uniqueness)
        )
        lifted_here: list[WalkIn] = []
        for plan in self._recursive:
            self._check_visible(plan.walk.left, plan.walk.right)
            lifted = self._planner.hoist(plan, anchor) if self._hoist else None
            if lifted is not None:
                lifted_here.append(lifted)
                self._where.append(lifted)
                continue
            rendered = self._planner.recursive_expr(plan)
            if rendered is not None:
                self._where.append(rendered)
        # A body whose every walk was lifted is only those walks' anchor: the membership tests go
        # to the statement's `WHERE` and this body is dropped. A body that keeps another walk has
        # its lifted walk already inside its own `WHERE`, so testing it outside too would repeat it.
        if lifted_here and len(lifted_here) == len(self._recursive):
            self.lifted.extend(lifted_here)
        self._where.extend(self._uniqueness)
        return Group(self._table, self._alias, tuple(self._joins), tuple(self._where))

    @property
    def fully_lifted(self) -> bool:
        """Whether every walk this body owns was hoisted, so the body is only their anchor."""
        return bool(self._recursive) and len(self.lifted) == len(self._recursive)

    def _check_visible(self, left: int, right: int) -> None:
        """Both endpoints of an expansion or walk this group renders must be readable here.

        The group's own rows, the target and every earlier lateral scope are; the planner hands a
        walk only to the group that owns it, so anything else is a planning bug. It is raised,
        never skipped: a skipped walk would silently drop a required pattern and leak rows.
        """
        scope = self._aliases | self._outer
        for node_id in (left, right):
            if self._planner.visible_alias(("node", node_id)) not in scope:
                raise AssertionError(
                    f"internal error: a variable-length path reads n{node_id + 1} "
                    "outside the group that renders it"
                )

    # ---------------------------------------------------------------- joining

    def _start(self, element: _Element) -> None:
        self._table, self._alias = self._planner.element_table(element)
        self._present.add(element)
        self._aliases.add(self._alias)

    def _cross(self, element: tuple[str, int]) -> None:
        table, alias = self._planner.element_table(element)
        self._joins.append(CrossJoin(table, alias))
        self._present.add(element)
        self._aliases.add(alias)

    def _consider(self, rel: BRel) -> None:
        orientations = _orientations(rel)
        own = self._planner.own_row(rel)
        if own and len(orientations) > 1:
            for node_id in self._endpoints(rel):
                self._join_node(node_id, rel)
            self._join_rel(rel)
            return
        if own:
            self._join_rel(rel)
        for node_id in self._endpoints(rel):
            self._join_node(node_id, rel)

    def _join_rel(self, rel: BRel) -> None:
        element = ("rel", rel.id)
        if element in self._present:
            return
        condition = self._condition(rel, self._planner.element_alias(element))
        if condition is None:
            self._cross(element)
            return
        table, alias = self._planner.element_table(element)
        self._joins.append(Join(table, alias, condition))
        self._present.add(element)
        self._aliases.add(alias)

    def _join_node(self, node_id: int, rel: BRel) -> None:
        element = ("node", node_id)
        if node_id not in self._node_ids or element in self._present:
            return
        condition = self._condition(rel, self._planner.alias(node_id))
        if condition is None:
            self._cross(element)
            return
        table, alias = self._planner.element_table(element)
        self._joins.append(Join(table, alias, condition))
        self._present.add(element)
        self._aliases.add(alias)

    def _endpoints(self, rel: BRel) -> list[int]:
        ordered: list[int] = []
        for orientation in _orientations(rel):
            source, target = (
                (rel.left, rel.right)
                if orientation is Orientation.FORWARD
                else (rel.right, rel.left)
            )
            for node_id in (source, target):
                if node_id not in ordered:
                    ordered.append(node_id)
        return ordered

    def _condition(self, rel: BRel, alias: str) -> SqlExpr | None:
        orientations = _orientations(rel)
        if len(orientations) > 1:
            links = tuple(
                link
                for orientation in orientations
                for link in self._planner.links(rel, orientation)
            )
            scope = self._aliases | self._outer
            if any(self._other(link, alias) not in scope for link in links):
                # An endpoint alias is not joined yet: leave the OR to the group's WHERE.
                return None
            branches = tuple(self._all(rel, orientation) for orientation in orientations)
            self._whole.add(rel.id)
            return Or(branches)
        links = self._planner.links(rel, orientations[0])
        candidates = [
            link
            for link in links
            if alias in (link.row.alias, link.key.alias)
            and (link.rel, link.orientation, link.index) not in self._emitted
        ]
        inside = [link for link in candidates if self._other(link, alias) in self._aliases]
        chosen = inside or [link for link in candidates if self._other(link, alias) in self._outer]
        if not chosen:
            return None
        for link in chosen:
            self._emitted.add((link.rel, link.orientation, link.index))
        return _and(tuple(self._join_eq(link, alias) for link in chosen))

    def _join_eq(self, link: _Link, alias: str) -> SqlExpr:
        """New alias on the left of `ON`, as in the tutorial."""
        if link.key.alias == alias:
            return link.reversed()
        return link.equality()

    def _all(self, rel: BRel, orientation: Orientation) -> SqlExpr:
        links = self._planner.links(rel, orientation)
        for link in links:
            self._emitted.add((link.rel, link.orientation, link.index))
        return _and(tuple(link.equality() for link in links))

    def _other(self, link: _Link, alias: str) -> str:
        return link.key.alias if link.row.alias == alias else link.row.alias

    # ---------------------------------------------------------------- leftovers

    def _leftovers(self) -> None:
        for rel in self._rels:
            if rel.id in self._whole:
                continue
            orientations = _orientations(rel)
            if len(orientations) > 1:
                # One undirected edge between two ends is (forward) OR (backward).
                self._where.append(Or(tuple(self._all(rel, item) for item in orientations)))
                continue
            for link in self._planner.links(rel, orientations[0]):
                if (link.rel, link.orientation, link.index) not in self._emitted:
                    self._where.append(link.equality())
