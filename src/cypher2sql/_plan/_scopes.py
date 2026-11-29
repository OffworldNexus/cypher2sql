"""Which elements one scope declared, and which of them an expression reads.

A subquery body is collected into its own body with the scope elements it reads. None of these
read a plan node: they answer questions about the bound query the planner would otherwise
recompute per alias."""

from __future__ import annotations

from collections.abc import Iterable, Iterator

from cypher2sql._ir import (
    BAnd,
    BCol,
    BConst,
    BExists,
    BExpr,
    BIsNull,
    BOwner,
    BPresent,
    BRel,
    BScope,
    ConstValue,
    expr_children,
    walk_expr,
)

from ._working import _Element


def _element_set(members: list[int], rels: list[BRel]) -> set[_Element]:
    return {("node", node_id) for node_id in members} | {("rel", rel.id) for rel in rels}


def _scope_elements(scope: BScope) -> frozenset[_Element]:
    """Every element one scope declared: nodes, edges, and its alternative paths' hops.

    A walk's endpoints are pattern nodes, declared by this scope (and then in `nodes`) or by an
    earlier one, so they never make an element this scope's.
    """
    elements = _element_set([node.id for node in scope.nodes], list(scope.rels))
    for inferred in scope.inferred:
        for path in inferred.alternatives:
            elements |= _element_set([node.id for node in path.nodes], list(path.rels))
    return frozenset(elements)


def _absent_groups(where: BExpr) -> frozenset[int]:
    """The optional scopes the outer `WHERE` pins to their null row, so they cannot multiply."""
    groups: set[int] = set()
    for conjunct in _conjuncts(where):
        if (
            isinstance(conjunct, BIsNull)
            and not conjunct.negated
            and isinstance(conjunct.operand, BPresent)
        ):
            groups.add(conjunct.operand.index)
    return frozenset(groups)


def _referenced(expr: BExpr) -> set[BOwner]:
    """Every *outer* column owner an expression names; empty for a constant or a NaN literal.

    A correlated subquery names only what it reads from outside itself: its own rows are not
    elements the enclosing pattern may be grouped by.
    """
    if isinstance(expr, BExists):
        return set(expr.refs)
    owners: set[BOwner] = {expr.owner} if isinstance(expr, BCol) else set()
    for child in expr_children(expr):
        owners |= _referenced(child)
    return owners


def _optional_references(expr: BExpr) -> set[int]:
    """Every `OPTIONAL MATCH` group whose presence an expression reads."""
    if isinstance(expr, BExists):
        return set(expr.groups)
    found: set[int] = {expr.index} if isinstance(expr, BPresent) else set()
    for child in expr_children(expr):
        found |= _optional_references(child)
    return found


def _collect_bodies(expressions: Iterable[tuple[BExpr, ...]]) -> tuple[BExists, ...]:
    """Every `EXISTS` body an expression tree holds, outer before nested, in written order."""
    return tuple(
        body
        for group in expressions
        for expr in group
        for body in walk_expr(expr)
        if isinstance(body, BExists)
    )


def _conjuncts(expr: BExpr) -> Iterator[BExpr]:
    """Flatten `AND`, dropping the empty predicate's `TRUE`."""
    match expr:
        case BAnd(items=items):
            for item in items:
                yield from _conjuncts(item)
        case BConst(value=ConstValue.TRUE):
            return
        case _:
            yield expr
