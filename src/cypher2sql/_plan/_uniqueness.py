"""Which rows a plan must compare, and which it can skip.

An expansion's alternatives and a walk's hops are identified by the declared edge they read, so
uniqueness can tell two occurrences of one edge apart. None of these read a plan node: they answer
questions about the bound query the planner would otherwise recompute per alias."""

from __future__ import annotations

from collections.abc import Iterable

from cypher2sql._ir import (
    BInferred,
    BRel,
    BTrail,
    BWalk,
    Carrier,
    Orientation,
    edge_identity,
    walk_identities,
)


def _orientations(rel: BRel) -> tuple[Orientation, ...]:
    return tuple(
        orientation
        for orientation in (Orientation.FORWARD, Orientation.BACKWARD)
        if orientation in rel.orientations
    )


def _row_varies(rel: BRel) -> bool:
    """An end-row edge that holds both ways between two nodes is one of two rows."""
    return rel.carrier is not Carrier.OWN and len(rel.orientations) > 1 and rel.left != rel.right


def _detached_rows(
    groups: list[
        tuple[tuple[BRel, ...], tuple[BTrail, ...], tuple[BInferred, ...], tuple[BWalk, ...]]
    ],
) -> frozenset[int]:
    """End-row edges whose row depends on the orientation, so uniqueness must name it.

    An edge stored in an end's own table can be either end's row when it is undirected and joins
    two different nodes. Comparing it with another occurrence of the same declared edge, or seeding
    a walk from it, needs an alias pinned to the row the chosen orientation binds. A recursive
    walk is one such occurrence even though it carries no `BRel` of its own: its edge identity
    detaches the declared rel, and an untyped walk detaches every declared edge it can read.
    Each group (the mandatory part, then one per `OPTIONAL MATCH`) is its own set of trails.
    """
    scopes: list[tuple[list[BRel], frozenset[tuple[str, str, str]]]] = []
    for rels, trails, inferred, recursive in groups:
        scopes.append((list(rels), frozenset()))
        for trail in trails:
            for index in trail.expansions:
                for path in inferred[index].alternatives:
                    scopes.append(([*trail.rels, *path.rels], frozenset()))
            if trail.recursions:
                walks = frozenset(
                    identity
                    for index in trail.recursions
                    for identity in walk_identities(recursive[index])
                )
                scopes.append((list(trail.rels), walks))
    detached: set[int] = set()
    for row_rels, walks in scopes:
        identities = [edge_identity(rel.edge_type) for rel in row_rels]
        for rel in row_rels:
            if not _row_varies(rel):
                continue
            identity = edge_identity(rel.edge_type)
            if identity in walks or identities.count(identity) > 1:
                detached.add(rel.id)
    return frozenset(detached)


def _identity_pairs(rels: Iterable[BRel]) -> list[tuple[BRel, BRel]]:
    """Every pair of occurrences that stand for the same declared edge, in written order."""
    items = list(rels)
    return [
        (first, second)
        for index, first in enumerate(items)
        for second in items[index + 1 :]
        if edge_identity(first.edge_type) == edge_identity(second.edge_type)
    ]
