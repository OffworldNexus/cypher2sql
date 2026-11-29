"""Planner-only working types: how one scope plans its rows, never a SQL construct itself.

`_Link` is one equality the planner emits for an edge row; `_Expansion` and `_WalkPlan` are an
inferred path or a recursive walk as one scope plans it, paired with the trail its hops must not
repeat; `_Unit` is one row scope of a lateral plan. The emitter never sees any of them: it renders
the `_nodes` tree these types were only used to build."""

from __future__ import annotations

from dataclasses import dataclass

from cypher2sql._ir import (
    BExpr,
    BInferred,
    BRel,
    BTrail,
    BWalk,
    Orientation,
)

from ._nodes import ColRef, Eq, SqlExpr, _keyed


@dataclass(frozen=True, slots=True)
class _Link:
    """One equality of an edge's row column with an end's key column.

    `row` is the edge row's column and `key` the pattern node's; `row_text` and `key_text` say
    which of them is declared text, so each is pinned to code points when the link is rendered.
    """

    rel: int
    orientation: Orientation
    index: int
    row: ColRef
    key: ColRef
    row_text: bool = False
    key_text: bool = False

    def row_expr(self) -> SqlExpr:
        """The edge row's side of the link, collated when it is text."""
        return _keyed(self.row, self.row_text)

    def key_expr(self) -> SqlExpr:
        """The pattern node's side of the link, collated when it is text."""
        return _keyed(self.key, self.key_text)

    def equality(self) -> SqlExpr:
        """`row = key`, row side first."""
        return Eq(self.row_expr(), self.key_expr())

    def reversed(self) -> SqlExpr:
        """`key = row`, for a join that puts the new row on the left."""
        return Eq(self.key_expr(), self.row_expr())


type _Element = tuple[str, int]


@dataclass(frozen=True, slots=True)
class _Expansion:
    """One inferred relationship as a scope plans it, with the path its hops must not repeat."""

    relation: BInferred
    trail: BTrail


@dataclass(frozen=True, slots=True)
class _WalkPlan:
    """One recursive walk as a scope plans it: its query-wide number, the walk and its path.

    `number` names the walk's SQL (`reach<n>`, `e<n>`, `step<n>`): the pattern's walks keep their
    own positions and each scope's continue after them, so no two walks of one query share a name.
    """

    number: int
    walk: BWalk
    trail: BTrail


@dataclass(slots=True)
class _Unit:
    """One row scope of a lateral plan: a component of the pattern, or one `BScope`.

    `scope` is the `Bound.scopes` index, or `None` for a component of the pattern every row has.
    `required` units must match (their `found` column is required in the outer `WHERE`); an
    optional scope's unit may yield its null row.
    """

    alias: str
    scope: int | None
    required: bool
    node_ids: list[int]
    rels: list[BRel]
    inferred: list[_Expansion]
    recursive: list[_WalkPlan]
    trails: list[BTrail]
    properties: tuple[BExpr, ...]
    predicates: tuple[BExpr, ...]
