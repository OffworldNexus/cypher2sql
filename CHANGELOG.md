# Changelog

All notable changes to this project are documented in this file. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## 0.1.0 — 2026-11-29

First usable release: describe your PostgreSQL tables and foreign keys once, write a Cypher
pattern, and get back one parameterized SQL query that selects the primary keys you asked for.
Zero runtime dependencies; Python ≥ 3.12; PostgreSQL ≥ 15.

### Added

- **Schema protocol and reference classes.** `Node`, `Edge`, `Column`, `Schema` and `Limits`
  describe tables, primary keys, foreign keys, join tables and property types in plain Python
  dataclasses; `Schema.to_sql(cypher, params=None)` compiles one query. A node's key may be a tuple
  (composite keys), a property may rename its column, and an edge names the columns on each side
  of a foreign key or join table — one declaration covers join inference, direction and key shape.
- **`MATCH` / `WHERE` / `RETURN`.** Label and relationship-type selectors, unnamed nodes such as
  `(:Order)`, property maps, `AND` / `OR` / `XOR` / `NOT`, `=`, `<>`, `<`, `<=`, `>`, `>=`,
  `IS NULL`, three-valued (Cypher) null semantics, and an untyped `--` that infers the shortest
  declared path between two node types.
- **Bound parameters.** Every literal and every `$param` travels as a bound parameter, never SQL
  text; a value the declared property type cannot represent — a huge integer, a NUL in a string, a
  wrong-typed or non-`int` page value, a scalar where a list is expected — raises `ParameterError`
  naming the parameter and the declared type, never the value.
- **`OPTIONAL MATCH` and `WITH`.** Missing variables behave as in Cypher (`o IS NULL` keeps the
  rows the optional side missed); `WITH` starts a new scope, optionally renames, accepts
  `DISTINCT`, and takes a `WHERE` that filters the rows produced so far. Only whole variables are
  accepted here; aggregation, projections, `WITH *` and paging inside `WITH` raise
  `UnsupportedCypherError` with a hint.
- **Variable-length paths.** Bounded `[:TYPE*a..b]` — typed or untyped, `*..b`, `*n`, `*0..0` as
  the identity — compile to joins while their hops fit the join budget; open-ended `*` / `*a..`
  and over-budget bounds compile to `WITH RECURSIVE` walks that carry the rows they read and never
  reuse one on the same path — the trail compares row identities by code point, so a
  case-insensitive or ICU-nondeterministic collation cannot hide a legitimate row. An untyped
  bound walks every declared edge the arrow allows.
- **`EXISTS { … }` and pattern predicates.** `WHERE (c)-[:PLACED]->()` and
  `WHERE EXISTS { MATCH … WHERE … }` ask a question without fetching rows: one correlated
  `EXISTS`, never a `DISTINCT` on the outer query, with `NOT` and NULL-over-optional semantics
  matching Cypher.
- **Lists and text.** `IN` with a query list or a `$param` array (one array parameter,
  `= ANY(%s::type[])`; an empty list matches nothing, never everything), `STARTS WITH`,
  `ENDS WITH`, `CONTAINS` as PostgreSQL functions rather than `LIKE` (so `%`, `_` and `\` stay
  ordinary characters), and `=~` against PostgreSQL's POSIX regular expressions, anchored and
  bound as a parameter. Every string comparison and text ordering is code-point order
  (`COLLATE "C"`), so a case-insensitive or ICU-nondeterministic column collation cannot change
  the returned keys; a non-`C` column keeps its index through an expression index instead.
- **Query-level ordering and paging.** `ORDER BY <variable>` (composite keys in key order,
  `DESC` flipping every key column, text keys compared under `COLLATE "C"`), `SKIP` and `LIMIT`
  as bound `bigint` parameters, and `DISTINCT` key sets.
- **t-string queries.** On Python ≥ 3.14, `to_sql(t"MATCH (c:Customer {country: {country}}) …")`
  binds each interpolation as a value with no params dict, and `SQLQuery.to_template()` splices a
  compiled query into another t-string or a psycopg query.
- **Limits.** `Limits` bounds query length, parser nesting, pattern size, edge branches,
  inferred-path length and count, path length and the depth of an open-ended walk; exceeding one
  raises `LimitExceededError` naming the limit and the fix instead of emitting partial SQL.
- **Error contract.** Every failure derives from `Cypher2SQLError`; syntax errors point at the
  token with a caret and a line/column, unknown names suggest a declared name ("did you mean
  :Customer?"), names are never truncated into an identifier, and messages never repeat values.
- **Typing.** Ships `py.typed` and is `mypy --strict` clean.
- **openCypher TCK adapter.** The official TCK is vendored and every scenario is accounted for in
  `tests/tck/scope.toml`: 56 `in` (must pass), 31 `planned` (run and must not pass until
  promoted) and 3,810 out of scope by category, of 3,897 scenario instances. `make tck` prints the
  live split, and the in-scope count is a ratchet.

### Packaging and CI

- Wheel and source distribution built by `uv build` (`cypher2sql-0.1.0-py3-none-any.whl`,
  `cypher2sql-0.1.0.tar.gz`) with no `Requires-Dist`; CI runs `make check`, `make tck`,
  `make check-py314` (Python 3.14 mandatory, no block skipped) and a clean-venv wheel smoke test
  of the tutorial's first query.
- A `workflow_dispatch`-only PyPI publish workflow (`.github/workflows/publish.yml`) builds the
  sdist and wheel and uploads them with trusted publishing (OIDC, environment `release`). A human
  runs it after the release PR merges; agents never publish. `docs/release.md` carries the exact
  fallback and the post-publish install gate.

### Documentation site and benchmark

- **Documentation site.** Markdown docs are built with Zensical and published to GitHub Pages by
  a SHA-pinned workflow on a merge to `develop`; a hand-run is allowed from `develop` only.
  `make docs` builds with `--strict`, and `make docs-check` builds `--strict` again and proves
  every source heading and fenced block reaches the built HTML, every internal link and anchor
  resolves, every page is in the nav, and two builds are byte-identical. `make check` executes the
  same pages as 50 code blocks (47 Python, 3 SQL); the four Python-3.14-only blocks run under
  `make check-py314`.
- **Benchmark.** `make bench` times six shop query shapes against a real `neo4j:5-community`
  pinned by image digest, reporting compile-only, PostgreSQL end-to-end, Neo4j end-to-end, plus
  the one-time ingest and index build on both engines; `make bench-check` loads the small dataset
  into both and asserts identical keys for every shape. It needs Docker and a network pull, so it
  never runs in `make check`. At the recorded sizes PostgreSQL answers all six shapes faster,
  every Neo4j number includes its HTTP round trip, and cypher2sql adds no ingest cost to a
  database you already own.

### Known limits (0.1.0)

- One target node type per query: `RETURN` takes one node variable, optionally ordered, paged and
  distinct; properties, relationships, paths and several columns are refused.
- Every construct this release refuses — all of them valid Cypher — is listed once, with the
  reason and an alternative for each, in the API reference's
  [Not supported in 0.1.0](https://github.com/OffworldNexus/cypher2sql/blob/develop/docs/api.md#not-supported-in-010)
  table. The changelog does not keep a second copy of that list.
- PostgreSQL only, and no runtime schema introspection: the schema is declared once in Python.
- Limits do not bound execution; set `statement_timeout` (and a row cap) where untrusted queries
  run.

[0.1.0]: https://github.com/OffworldNexus/cypher2sql/releases/tag/v0.1.0
