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

from cypher2sql._ast import Query
from cypher2sql._ir import Bound
from cypher2sql._lexer import QuerySource
from cypher2sql._schema import Schema

from ._binder import _Binder


def bind(query: Query, source: QuerySource, schema: Schema) -> Bound:
    """Resolve one parsed query against `schema`, `source` supplying the value tokens."""
    return _Binder(source, schema).bind(query)
