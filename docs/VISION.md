# cypher2sql — Vision

## The promise

A developer with an ordinary PostgreSQL schema (tables, primary keys, foreign keys, join tables)
describes it **once, statically, in Python** as node types and edge types. They then write a
Cypher graph pattern and name the node they want. cypher2sql returns **one parameterized SQL
query** that selects the primary keys of every matching row of that node's table.

```text
schema (static Python classes)  +  Cypher pattern  +  target node  ──►  SQL text + params
                                                                         SELECT <pk cols> FROM ...
```

That output composes with everything: an ORM `filter(id__in=RawSQL(...))`, a CTE, a view,
a permission system ("which documents can this user reach?"), a recommendation query.

## Non-negotiables

1. **DX is the product.** The tutorial (`docs/tutorial.md`) and the public API reference are
   written *first*, reviewed as if by a newcomer, and are **executable**: every code block in
   the tutorial runs in the test suite against a real PostgreSQL. If the tutorial is awkward,
   the API is wrong — fix the API, not the prose.
2. **Schema is static and explicit.** The input is "a couple of classes implementing a protocol
   that lets the library introspect the schema as nodes and edges" (node types ↔ tables with a
   primary key and property→column mapping; edge types ↔ foreign keys or join tables). No live
   database introspection for now. The protocol must be small enough that hand-writing it is
   pleasant, and a reference implementation (e.g. dataclasses) ships with the library.
3. **Output = primary keys of one node type.** Not rows, not projections. Composite primary keys
   are supported. The SQL is deterministic, readable, and stable across runs (snapshot-testable).
4. **PostgreSQL only.** One dialect, done well. Tests run on a real PostgreSQL (`tests/conftest.py`
   boots a throwaway socket-only cluster). No SQLite stand-ins, no mocked cursors.
5. **Zero runtime dependencies.** The library emits SQL text + a parameter mapping. It never opens
   connections. Drivers (psycopg) are dev-only.
6. **Secure by construction.**
   - Every value from the Cypher query (literals *and* `$params`) becomes a bound parameter;
     no value is ever interpolated into SQL text.
   - Every identifier in the SQL comes from the declared schema and is quoted; nothing from the
     query text is ever used as an identifier. Unknown labels/types/properties are compile errors.
   - Untrusted query text cannot exhaust resources: bounded parser recursion, bounded pattern
     size, bounded variable-length expansion (explicit, documented limits).
7. **Errors teach.** A compile error says what is wrong, points at the exact span of the Cypher
   text, and suggests the fix (e.g. "unknown label `:Custmer` — did you mean `:Customer`?").

## Correctness bar: the openCypher TCK

`vendor/opencypher-tck/` is the official openCypher Technology Compatibility Kit (1617 scenarios).
It is our regression suite. Because the TCK assumes a schemaless graph and full result
projections, while we compile against a static relational schema and return primary keys, a
**TCK adapter** is required (design owned by the architect, issue-tracked):

- For each scenario, the adapter derives a static schema + PostgreSQL fixture data from the
  scenario's setup (`having executed: CREATE ...`), compiles the scenario query, runs it, and
  compares the returned node identities with the expected result.
- `tests/tck/scope.toml` accounts for **every** scenario: either `in-scope` (must pass) or
  `out-of-scope` with a named reason category (e.g. `write-clause`, `projection`, `aggregation`,
  `schemaless-only`). Silent skips and `xfail` on in-scope scenarios are forbidden.
- The in-scope pass count is a ratchet: it may only go up. Moving a scenario out of scope needs a
  reason a reviewer accepts.

## Milestones

| Milestone | Outcome |
|---|---|
| **0.1.0 — The tutorial works** | Tutorial + API designed first; schema protocol + reference impl; MATCH patterns (labels, directions, multi-hop, property maps), WHERE (comparisons, boolean logic, null semantics, params), RETURN of one node; real-PG tests; TCK adapter + scope manifest. |
| **0.2.0 — Real-world Cypher** | Multiple MATCH, OPTIONAL MATCH, WITH chaining, variable-length paths (recursive CTEs, bounded), pattern predicates / EXISTS subqueries, IN / lists / string predicates. TCK in-scope count grows. |
| **0.3.0 — Ship it** | PyPI release workflow, published docs site, explicit resource limits, error-message polish, performance notes (indexes the generated SQL wants). |

## Out of scope (for now)

Writes (CREATE/MERGE/SET/DELETE as user queries), returning anything other than one node's
primary keys, other SQL dialects, runtime schema introspection, a query-execution layer.
