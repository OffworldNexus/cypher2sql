"""Which elements one scope declared, and which of them an expression reads.

A subquery body is collected into its own body with the scope elements it reads. None of these
read a plan node: they answer questions about the bound query the planner would otherwise
recompute per alias."""

from __future__ import annotations

from collections.abc import Iterable, Iterator

from cypher2sql._ir import (
    BAnd,
    BArray,
    BCmp,
    BCol,
    BConst,
    BExists,
    BExpr,
    BFold,
    BIn,
    BIsNull,
    BNaN,
    BNot,
    BNullWhen,
    BOr,
    BOwner,
    BPresent,
    BRegex,
    BRel,
    BScope,
    BString,
    BValue,
    BXor,
    ConstValue,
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
    match expr:
        case BCol(owner=owner):
            return {owner}
        case BCmp(left=left, right=right):
            return _referenced(left) | _referenced(right)
        case BIn(column=column):
            return _referenced(column)
        case BString(column=column, operand=operand):
            return _referenced(column) | _referenced(operand)
        case BRegex(column=column):
            return _referenced(column)
        case BAnd(items=items) | BOr(items=items) | BXor(items=items):
            owners: set[BOwner] = set()
            for item in items:
                owners |= _referenced(item)
            return owners
        case BNot(operand=operand) | BIsNull(operand=operand):
            return _referenced(operand)
        case BFold(guard=guard):
            return _referenced(guard)
        case BNullWhen(guard=guard, operand=operand):
            return _referenced(guard) | _referenced(operand)
        case BExists(refs=refs):
            return set(refs)
        case BValue() | BArray() | BConst() | BPresent() | BNaN():
            return set()


def _optional_references(expr: BExpr) -> set[int]:
    """Every `OPTIONAL MATCH` group whose presence an expression reads."""
    match expr:
        case BPresent(index=index):
            return {index}
        case BCmp(left=left, right=right):
            return _optional_references(left) | _optional_references(right)
        case BIn(column=column):
            return _optional_references(column)
        case BString(column=column, operand=operand):
            return _optional_references(column) | _optional_references(operand)
        case BRegex(column=column):
            return _optional_references(column)
        case BAnd(items=items) | BOr(items=items) | BXor(items=items):
            found: set[int] = set()
            for item in items:
                found |= _optional_references(item)
            return found
        case BNot(operand=operand) | BIsNull(operand=operand):
            return _optional_references(operand)
        case BFold(guard=guard):
            return _optional_references(guard)
        case BNullWhen(guard=guard, operand=operand):
            return _optional_references(guard) | _optional_references(operand)
        case BExists(groups=groups):
            return set(groups)
        case BCol() | BValue() | BArray() | BConst() | BNaN():
            return set()


def _collect_bodies(expressions: Iterable[tuple[BExpr, ...]]) -> tuple[BExists, ...]:
    """Every `EXISTS` body an expression tree holds, outer before nested, in written order."""
    bodies: list[BExists] = []

    def walk(expr: BExpr) -> None:
        match expr:
            case BExists() as body:
                bodies.append(body)
                walk_all((*body.properties, body.where))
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
                walk_all(items)
            case BNot(operand=operand) | BIsNull(operand=operand):
                walk(operand)
            case BFold(guard=guard):
                walk(guard)
            case BNullWhen(guard=guard, operand=operand):
                walk(guard)
                walk(operand)
            case BCol() | BValue() | BArray() | BConst() | BPresent() | BNaN():
                pass

    def walk_all(items: Iterable[BExpr]) -> None:
        for item in items:
            walk(item)

    for group in expressions:
        walk_all(group)
    return tuple(bodies)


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
