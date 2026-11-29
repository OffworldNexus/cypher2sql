"""IR → relational plan: aliases, `EXISTS` groups, join order and predicate placement.

The target's table is the only element in the outer `FROM`; every other connected piece is one
`EXISTS` group (a semi-join), so the output is the target's keys and nothing else. Inside a group
the first non-target element is the `FROM`, then every linked element is joined greedily, `ON` the
link to what is already there; links to the outer alias become `WHERE` conjuncts, then inline
property predicates in pattern order, then the `WHERE` conjuncts that touch the group.

A `WHERE` conjunct that names elements of two groups is the link between them: they are merged
into one group so the comparison sees both aliases; a conjunct naming only the target stays in the
outer `WHERE`, before every `EXISTS`.

Aliases come from pattern positions, never query text: `n<i>` is the i-th node, `r<i>` the i-th
edge that needs a row of its own (a join table). An edge stored in an end's own table is that
row, so it reuses the end's alias, except when that row depends on the orientation (an undirected
foreign-key edge between two different nodes) and uniqueness must name it: then the row gets an
`r<i>` alias of its own, pinned to the end by its key, so `(r1 keys) <> (r2 keys)` compares the
rows the occurrences actually use.

Uniqueness compares two rows, so it is evaluated exactly once, where both aliases are in scope:
the two occurrences' elements share one group, and a pair whose rows are both the target's own
row is an outer conjunct. It holds between the occurrences of one `MATCH` clause only (Cypher lets
a later clause bind a relationship an earlier one bound), so each pair is of one clause.

Within a path, no occurrence in one trail (`_ir.BTrail`) may bind a row another occurrence of the
same declared edge binds. The declared occurrences are compared in their
group; an expansion's hop is compared against the path's declared occurrences inside each
alternative's `EXISTS`, because those outer aliases are visible there. A walk's declared rows and
both endpoints share one group, so every alias it names is in scope. A recursive walk seeds its
trail with the row each such occurrence actually binds: the occurrence's own detached alias when
uniqueness gave it one, else its single carrying end's row. Seeding both ends of an undirected edge
would forbid a row the path never read. A walk only ever goes as deep as a hop leaves the node it
arrived at: a directed edge between two labels is walkable once, and a bound that stops at the
first hop reads no second row, so such a walk is planned as that one join and no recursive term
is written for a step that does not exist. Two expansions of one edge type in one path
cannot share one scope in either tier, so the binder refuses them.

A bounded variable-length relationship is a `BInferred` whose alternatives are its lengths: each
non-empty alternative is an `EXISTS` over that many joins, an empty one is the zero-hop equality
of the two endpoints, and the alternatives are ORed.

A walk whose right end is the target is hoisted out of every row scope: one materialized
`WITH RECURSIVE` entry computes its endpoint set once for the statement, and the target's `WHERE`
asks whether its key is in that set. The walk's own anchor — its left end and the edge rows its
trail already read — becomes one non-recursive entry selecting just those columns, so the walk is
evaluated once per query instead of once per candidate target. A walk anchored *at* the target, or
inside a subquery that correlates with something the anchor cannot reproduce, keeps the inline
correlated form, which is always correct.

A query with an `OPTIONAL MATCH` cannot use that semi-join shape: a row the optional pattern
matches nothing for has to survive, with its variables NULL. So every row scope becomes one
`LEFT JOIN LATERAL` in the same `FROM` as the target: first the components of the pattern every
row has, then each `_ir.BScope` in clause order. A clause can only name what earlier clauses
declared, so that order puts every scope after the ones it reads; a scope reads an earlier one's
element through the columns it exposes, and renders all of its own relationships, expansions and
walks itself — nothing of a scope is ever left for another to pick up. A required scope's (and a
component's) `found` column is required in the outer `WHERE`, which keeps its semi-join meaning;
an optional scope adds no requirement, and its columns are NULL when it matched nothing. A later
clause that names an optional variable requires that scope to be present. A scope whose every
element an earlier one declared reads no row of its own: its body has no `FROM`. An optional
scope nothing outside it names is pruned before planning: it cannot change the key set, so it
adds neither a join nor `DISTINCT`. One target row may meet several rows of a surviving unit, so
the keys are selected `DISTINCT` unless no required unit survives and every optional one is
pinned to its null row.
"""

from __future__ import annotations

from ._nodes import (
    And,
    AnyEq,
    AnyOf,
    Bool,
    CaseNull,
    Cmp,
    Collate,
    ColRef,
    Conjunct,
    CrossJoin,
    Eq,
    Exists,
    Group,
    IsNull,
    Join,
    Lateral,
    Nan,
    Not,
    Or,
    OrderColumn,
    Parity,
    Placeholder,
    Projection,
    Recursive,
    Regex,
    Select,
    SqlExpr,
    StringCall,
    TupleNe,
    UntypedWalk,
    Walk,
    WalkHop,
    WalkIn,
    WalkSource,
)
from ._planner import plan

__all__ = [
    "And",
    "AnyEq",
    "AnyOf",
    "Bool",
    "CaseNull",
    "Cmp",
    "ColRef",
    "Collate",
    "Conjunct",
    "CrossJoin",
    "Eq",
    "Exists",
    "Group",
    "IsNull",
    "Join",
    "Lateral",
    "Nan",
    "Not",
    "Or",
    "OrderColumn",
    "Parity",
    "Placeholder",
    "Projection",
    "Recursive",
    "Regex",
    "Select",
    "SqlExpr",
    "StringCall",
    "TupleNe",
    "UntypedWalk",
    "Walk",
    "WalkHop",
    "WalkIn",
    "WalkSource",
    "plan",
]
