# Design

Internals for contributors; the user contract is `docs/tutorial.md` + `docs/api.md`.

## Pipeline
```text
to_sql(str | Template) → parse → AST with spans → bind (+ Schema) → IR → plan → relational plan → emit → SQLQuery
```

`to_sql` accepts `str | Template`. A Template is consumed structurally via a private `@runtime_checkable`
Protocol over `.strings`/`.interpolations` (never a static `string.templatelib` import; floor 3.12): each
interpolation becomes one AST `Param` in source order. Interpolations are a structural token list (strings plus
`Param` indices), never a sentinel in the text and never joined values; errors render `{expr}`, never the value.
Before the AST, the front-end checks `len(.strings) == len(.interpolations) + 1` (else `TypeError`) and
`len(text) + interpolation count <= max_query_length` (else `LimitExceededError`); values follow the `$param` rules.

| Module | Owns | Never |
|---|---|---|
| `__init__.py` | re-exports + `__all__` | logic |
| `_schema.py`, `_limits.py` | `Node`, `Edge`, `Column`, `Schema`, protocols, `Limits`, validation, `to_sql` orchestration | SQL text |
| `_errors.py` | exceptions, caret formatting, "did you mean" (edit distance ≤ 3, ties by name; suggested names within 63 bytes), escaped query line | — |
| `_lexer.py`, `_parser.py`, `_ast.py` | text → AST, syntax errors, `max_query_length`, `max_nesting` | schema lookups |
| `_bind.py`, `_ir.py` | name resolution, type inference, param typing, semantic errors, `max_pattern_size` | SQL text |
| `_infer.py` | inferred untyped paths: label BFS distance, shortest-path DAG count and walk, `max_path_length`/`max_inferred_paths` diagnostics | SQL text |
| `_compare.py` | value-vs-value numeric comparison, fitting and folds | SQL text |
| `_plan.py` | IR → relational plan: aliases, `EXISTS` groups, join order, predicate placement (the recursion tier is not built, #5) | SQL text |
| `_emit.py` | plan → text + params; the **only** identifier quoting and `%s` producer | decisions |

Stages are pure functions over frozen, slotted dataclasses dispatched with `match`; `a AND b AND c` parses to n-ary nodes and every recursive descent is counted, so tree depth is ≤ `max_nesting`.

- **AST** (`_ast.py`), each node has `span: Span` (0-based `[start, end)`): `Query(clauses)`; `Match(paths, where, optional)`,
  `Return(var, distinct)`, `Create(paths)` (TCK fixtures only; binder rejects; later `With`); `Path(elements)` of `NodePat(var,
  labels, props)` / `RelPat(var, types, direction, length, props)`, where `length` is a `Length(min, max, span)` hop
  bound (`max` is `None` for an open-ended `*a..`); expressions `Lit`, `Param`, `Var`, `Prop`, `Cmp`, `And`,
  `Or`, `Xor`, `Not`, `IsNull`, `HasLabel`; other keywords → `UnsupportedCypherError`.
- **Bound IR** (`_ir.py`): `Bound(target, nodes, rels, inferred, trails, where: BExpr, values: tuple[object, ...])`; `BNode(id, node_type)`;
  `BRel(id, edge_type, left, right, orientations ⊆ {forward, backward}, carrier, declared)`; `BInferred(left, right,
  alternatives: tuple[BPath, ...])` is a relationship with no single declared edge of its own — an untyped `--`'s
  shortest declared paths, or a bounded `[*a..b]`'s one chain per length (an empty chain is the zero-hop
  alternative); `BTrail(rels, expansions)` is one path's relationship occurrences — relationship uniqueness is
  per path, and two occurrences in one trail may not bind the same row; `BExpr` = `Col(owner, column, pg_type)`,
  `Value(index, pg_type)`, `Const(TRUE | FALSE | NULL | NAN)`, `Cmp`, `And`, `Or`, `Xor`, `Not`, `IsNull`; literals and
  `$params` are `Value`s, `n:Label` is already `Const`, `And`/`Or` n-ary.
- **Plan** (`_plan.py`): `Select(columns, table, alias, where)`; `where` = conjunction of `SqlExpr` and
  `Exists(from_, joins, where)`; `Join(table, alias, on)`, `CrossJoin`; `SqlExpr` =
  `ColRef(alias, column)`, `Placeholder(value_index, pg_type)`, operators, `Bool`; grows (`Optional`, `With`,
  `Exists`) with no public change. The `WITH RECURSIVE` tier (see [SQL emission](#sql-emission)) has no plan
  node yet: it is not built (#5), and only an open-ended `*` would reach it, which the binder refuses (#17).

## Schema model
- **Label ↔ node type ↔ one table.** Zero or one label; `(n:A:B)` is a `CypherSemanticError`; labels, types and property
  names match exactly (case-sensitive). Each property has a Python type; *fits* means its cast type can represent it
  (api.md table). A misfit `$param` → `ParameterError` naming parameter and declared type; an out-of-range number literal → `CypherSyntaxError`; comparisons Cypher decides alone fold.
- **Uniform edge model:** `(table, source_columns → source.key, target_columns → target.key)`; an FK names one side, `Edge`
  resolves the other, and the planner reuses that node's alias; covers FK edges, join tables, FKs inside composite keys and
  self-references. Identity is `(type, source label, target label)`; `key` (default source + target columns) identifies a row for uniqueness.
- **Type inference:** declared candidates are constrained by direction to a fixpoint (≤ pattern size
  rounds); one candidate per element, else `cannot tell which node type n is: :Customer or :Order` with
  `hint: add a label`.
- **Reachability:** a named type must resolve to exactly one declared edge between the endpoints
  (either direction when undirected), else `CypherSemanticError`. An untyped relationship between
  labeled endpoints asks the schema graph: a single declared edge joining them in the pattern's
  direction (either direction when undirected) wins, a deliberate extension of Cypher's
  single-relationship `--`; only when none joins them, a node-level BFS over labels follows the
  declared edges the same way (directed follows the arrow, undirected either), expanding each
  label once. Two label-level BFS runs, forward from the start and backward from the goal, give
  the shortest distance and the layered DAG every shortest path runs through; the "shortest path
  is longer than `max_path_length`" diagnostic is that distance alone, so no path is walked to
  report it. The shortest simple paths are counted exactly on the DAG by a dynamic program over
  its layers (a shortest path uses each label only at its BFS distance, and labels that reach no
  goal are skipped); the scan is linear in the layers and Python big ints keep the count exact,
  so the error names the exact number — until CPython's `str(int)` digit cap, where it names a
  `10**N` bound instead. Above `Limits.max_inferred_paths` the binder raises `LimitExceededError`
  naming that limit and the count instead of truncating, because a dropped alternative would drop
  rows. Within the cap the paths are walked inside the same DAG: each path is at most
  `max_path_length` hops, the step table is schema-sized (one declare-order scan of the edges
  holds every label's steps, so the label BFS costs labels + edges, not a scan per label), and the
  walk expands at most one prefix per hop of each emitted path; the tie-break is shortest, then
  declaration order. Emit one `EXISTS` per inferred path and OR them (no `UNION`, no `DISTINCT`).
  No path at all → `CypherSemanticError` whose hint lists the FKs that would relate them; a
  shortest path longer than the limit → `LimitExceededError` naming `max_path_length`.

## SQL emission
Two tiers are designed; only the first is built. Hops `1..K` (K = `Limits.max_pattern_size`,
the join budget) are a join/`EXISTS` expansion, and a bounded `[*a..b]` whose summed hops fit
`max_pattern_size` compiles to it today — one alternative per length, each hop a join. Every
length's hops are charged, not just the longest: the plan emits one `EXISTS` per length, so the
budget is `Σ(2k-1)` over the lengths it allows (zero hops adding nothing). A bounded
upper end above the join budget is refused today (`LimitExceededError`), and a self-referencing
expansion that would need more hops than K is exactly what the second tier in #17 will compile
instead. Only an open-ended `*` (or `*a..`) always asks for more, and the binder refuses that until
the second tier exists.
**Not built yet (#17):** above K, a self-referencing/transitive edge or an
open-ended `*` would use `WITH RECURSIVE` bounded by `max_path_length`, with a new `Limits` field resolving an
open-ended `*` first (and `LimitExceededError` when it is unset). Cycle safety there is a depth counter, never
row revisiting; depth integers are validated ints, clamped and INLINED, never strings from query text.
Truncation at that bound would be silent because a rewrite would change results; a requested bound above the
configured one raises. Output is the pks of exactly one target type; SQL stays byte-identical for identical
input.

Shape: the target's table is the only outer `FROM`, selecting its key columns; every other element is an
`EXISTS` group (each key once, no `DISTINCT`, a semi-join). Elements linked other than through the target
(relationship, `WHERE` conjunct, uniqueness check) share a group; groups are separate `EXISTS`; pieces linked
only by predicates are `CROSS JOIN`ed. Relationship rows are compared once, where both aliases are visible:
declared occurrences in their group, and an expansion hop against the path's declared occurrences inside each
alternative's `EXISTS` (an outer alias is visible in a correlated subquery). Two inferred relationships of one
type in one path have no such common scope without the recursive tier, so the binder refuses them.

- **Order inside a group:** `FROM` the first non-target element in pattern order, then greedily `JOIN` the
  next linked element (`ON` = that link, new alias on the left). `WHERE`: links to the outer alias, inline
  property predicates in pattern order, then other conjuncts; target-only conjuncts stay in the outer
  `WHERE`, before `EXISTS`.
- **Aliases** come from positions, never query text: `n<i>` = i-th node, `r<i>` = i-th edge needing its own
  alias; an edge stored in an end's own table reuses that end's alias, unless it is undirected between two
  different nodes and in a uniqueness check: either end's row may be the edge, so it gets its own `r<i>`.
  `_schema.quote_ident` always quotes table/column names (`"` doubled), even `customer`; only `[nr][0-9]+` is bare.
- **Values** are `%s::<pg_type>` placeholders appended while writing (textual order, `len(params) ==
  sql.count("%s")`). Cast = the compared property's pg_type, else api.md's Python-type table (lists:
  `%s::<type>[]`); unfit values raise `ParameterError` first, with the hint "pass an int in int64 range or a
  float" for an `int`/`float` property and "pass an int or Decimal" for a `Decimal` property, which takes no
  `float` (a literal folds, a `$param` raises). Cypher's `int` and `float` are one domain for a value: an
  integral `float` inside int64 against an `int` property binds as that `int` and `%s::bigint` (exact and
  index-friendly), a *finite* fractional or out-of-int64 one as `Decimal(value)` (the double's exact binary
  value) and `%s::numeric`, so the `bigint` column is never rounded; NaN/±infinity fold with no placeholder.
  An `int` against a `float` property is written `%s::double precision` as `float(value)`; an integer no
  double equals folds `=`/`<>` and orders against its neighbouring double. `true`/`false`/`null` are keywords.
- **Semantics:** SQL's three-valued logic matches Cypher for `AND/OR/NOT`, `IS NULL` and comparisons (see
  folds, NaN); `XOR` is `<>`; strings order `COLLATE "C"`. An undirected same-type edge emits `(fwd) OR
  (bwd)`; `(a)-[r]->(a)` links both ends; two patterns of one edge get `(keys of r1) <> (keys of r2)`, once, in the group
  holding both rows (outer `WHERE` when both are the target's row). A `float` property never compares with an
  `int` or `Decimal` property in 0.1.0: PostgreSQL's common type for either pair is `double precision`, which
  rounds values that need more than 53 bits, and no exact float8→numeric cast exists (PostgreSQL rounds to 15
  significant digits), so such a comparison raises `UnsupportedCypherError` at bind, naming both Cypher
  properties and the fix: compare each property with a value, or store both in columns of one exact numeric
  type (e.g. `numeric`) — a DDL change, since no cast is emitted for a property-vs-property comparison.
  Same-type numeric pairs and `int`/`Decimal` still compare exactly in PostgreSQL.
- **Folds** (no placeholder), with `N` = OR of `<col> IS NULL`: a literal of another type has `=` → `(N AND NULL)`
  (false on non-null rows, NULL on a NULL row), `<>` → `(NOT N OR NULL)`, ordering → plain `NULL`; a NaN value has
  `=`/ordering → `(N AND NULL)`, `<>` → `(NOT N OR NULL)`; a NUL/surrogate string has `=`/`<>` the same
  N-preserving false/true, ordering → `UnsupportedCypherError`; so `NOT (c.country = 5)` skips only Alan's NULL.
  A `float` value against an `int` property is not a type mismatch: it binds as an exact number (Values), and ±infinity
  there is beyond every int64, so ordering folds to its definite answer with only the null-ness kept
  (`< +inf` → `(NOT N OR NULL)`, `> +inf` → `(N AND NULL)`); a float NaN against an `int` property folds as NaN does,
  and so does an `int` no double equals against a `float` property (`=`/`<>` only).
- **NaN** (`double precision`/`numeric`): PostgreSQL makes NaN equal itself and above all numbers; Cypher
  makes comparisons FALSE (`<>` TRUE). A NaN `$param`/value has no placeholder (folds above). For a NaN
  **column**, `col op v`: `=`, `<>`, `<`, `<=` are right; `>`/`>=` must preserve NULL — add
  `(v IS NULL OR col <> 'NaN'::<type>)`, or fold a NaN value per the Folds rule.
  Column vs column: `=`/ordering add `AND (a <> 'NaN' OR b IS NULL) AND (b <> 'NaN' OR a IS NULL)`, `<>`
  adds `OR (a = 'NaN' AND b IS NOT NULL) OR (b = 'NaN' AND a IS NOT NULL)`; these NULL cases stay NULL.
  `'NaN'` is `Const(NAN)` text.
- **Format:** keywords upper case; one clause per line; `AND` continuation indented two spaces; an `EXISTS (`
  body indented two more, `)` aligned. Same input → byte-identical text (no set/dict dependence; schema order
  = declaration order).

| Limit | Enforced in | Why |
|---|---|---|
| `max_query_length` | before lexing; for a Template, before AST assembly (joined text + interpolation slots) | bounds all later work |
| `max_nesting` | parser (depth counter in every recursive rule) | stack safety for every stage |
| `max_pattern_size` | binder | bounds joins, inference rounds and the join budget K; the declared pattern plus every hop of every length an expansion stands for (`Σ(2k-1)`), and every alternative's hops of an inferred untyped path, summed over the whole query |
| `max_path_length` | binder (`_infer.py`) | the longest upper bound `[*a..b]` may name, and the longest inferred untyped path between two labels (either arrow); a shortest path above it raises, naming the distance. A bound past it raises too, but the join budget is checked first |
| `max_inferred_paths` | binder | one untyped relationship's alternative cap (either arrow); the layer DP counts it exactly before any path is walked, and exceeding it raises because keeping only the first N would drop rows |

## Security model
1. Values (literals, `$params`, interpolations) only travel in `params`, checked to fit first; errors never
   include them and quote only the user's query line, escaped and capped at 120 chars. Names taken from the
   query — a selector's rejected value included — are echoed cut to 63 UTF-8 bytes with `…`; declared names are
   escaped and shown within the same hint budget (a long list ends with `…`). An unknown label, relationship
   type or property hint lists the declarations or, past 63 bytes, the size clause; a missing variable or
   parameter gets a static hint.
2. Identifiers only come from `NodeType`/`EdgeType`, validated (non-empty; ≤ 63 bytes, never truncated into a
   collision; no NUL; no `%`) and quoted by one function.
3. Query names are lookup keys only (unknown = compile error); suggestions come from the declared schema, so
   a `Schema` per audience scopes them; no `eval`/`exec`, no backtracking scanner.
4. Outputs feed access control: real-PostgreSQL tests prove rows that must not match are excluded (nulls,
   direction, label, uniqueness, optionality); a multi-`EXISTS` test pins `params` order.

## Executable docs

`tests/test_docs.py` runs `docs/tutorial.md`, `docs/api.md` and `README.md`, one fresh database and one shared
Python namespace per document, one pytest item per block in order.
- ` ```sql ` blocks run on the document's database via the harness's own autocommit connection;
  ` ```python ` blocks `exec` in the namespace, and `PG*` variables make the tutorial's connect real.
- A block whose info string ends in `output` (`sql output`, `text output`) must equal the stdout of the
  preceding Python block (trailing whitespace stripped). Other languages are illustrative.
- A fence's info string may carry `requires: py3.14` (language line `python requires: py3.14`), parsed not
  decoration, combinable with `<!-- pending: #N -->`. On < 3.14 the harness skips the block and its output fence but prints a
  visible count line (`skipped N blocks requiring python 3.14 (running X)`); on ≥ 3.14 it executes it like any
  block, so a wrong block fails loudly. `make check-py314` runs `tests/test_docs.py` on 3.14 (the target is added by #10; #6/CI wires it in).
- `<!-- pending: #N -->` directly above a Python fence marks it and its output unbuilt: it must still fail
  ("remove the marker" otherwise), and `tracker.py set N done` refuses while any remain.

<a id="tck"></a>
## TCK

The TCK assumes a schemaless graph and full projections; we return keys over a static schema. The corpus is
220 features, 3,897 scenario instances (1,615 declarations; outlines expand to 3,897);
`tests/tck/scope.toml` answers for every instance. [VISION](VISION.md#correctness-bar-the-opencypher-tck)
records the live split of `in`, `planned` and out-of-scope instances — the one place those numbers are
written — and `make tck` prints it. The adapter (`tests/tck/`) derives per scenario the schema
a developer would declare and compares node identities.

1. **Read** features with a purpose-built Gherkin reader; key = `features/` path + title (` #<row>` for outlines).
2. **Build the graph** from setup `having executed:` plain `CREATE` into nodes `(id, labels, props)` and
   relationships `(id, type, src, dst, props)` via the parser's `Create` AST; anything else (named graphs,
   `MERGE`, parameters, a computed value) → `setup-unsupported`.
3. **Derive the schema:** one node type per label (table = label, key `id`), `_Unlabeled` for label-less nodes; columns =
   property keys on the label or in the query, typed from values (none → `text`); one join-table edge (`id`, `src`, `dst` +
   properties, `key="id"`) per (type, source, target label); query-only names get empty tables; multi-label nodes or
   mixed key types → `schemaless-only`; so is an untyped/undirected pattern that would infer a multi-hop path the TCK
   graph does not contain (the adapter never invents an edge).
4. **Run** each scenario in a rolled-back transaction of one session database: create, insert,
   `Schema.to_sql(query, parameters)`, execute.
5. **Compare identities:** expected rows are node literals (expected `null` dropped; a returned NULL key fails) described
   by (labels, properties); one matching node is checked exactly; look-alikes (`CREATE (), ()`) must return a count in
   `[1, min(look-alikes, expected)]`; order and multiplicity are not checked (the product returns sets); unexpected
   descriptions fail.
6. **Errors:** a compile-time error scenario passes only when both the TCK's expected error `Type` (mapped to
   our public class) and its `Detail` (mapped to a predicate on `reason`) match. Every TCK compile-time-error
   step names a detail, so there is no class-only path; see [Compile-error expectations](#compile-error-expectations).

`tests/tck/scope.toml` (generated and maintained by `tools/tck_scope.py`):

```toml
[ratchet]
in_scope_floor = 12   # must equal the number of "in" entries; lowering it needs review
["clauses/match/Match1.feature"]
"[1] Match non-existent nodes returns empty" = "in"
"[2] Matching all nodes" = "planned"
```

| Category | Meaning | Ever in scope? |
|---|---|---|
| `in` | runs in `make check` and `make tck`, must pass | — |
| `planned` | needs a feature promised for 0.1.0 and expects rows; runs, and **fails if it passes** (promote it); reported on its own line, never as out-of-scope | yes; none left at release |
| `write-query` | the query mutates (`CREATE`, `MERGE`, `SET`, `DELETE`, `REMOVE`) | no |
| `projection` | returns anything but one node variable (properties, relationships, paths, several columns) | no |
| `aggregation` | depends on aggregates (`count`, `collect`, …) | not in 0.1.0 |
| `ordering-paging` | depends on `ORDER BY`, `SKIP`, `LIMIT` | no (keys are a set) |
| `unsupported-clause` | `UNWIND`, `UNION`, `CALL`, `FOREACH`, procedures and a named path (`MATCH p = …`) are not in 0.1.0. A second `MATCH` and `WITH` are promised, as are variable-length paths whose ends are open-ended (`*`, `*a..`) or untyped (`-[*1..2]-`): a row-returning query using one is `planned`, while an *error-expecting* one is here only when its construct is the first thing that stops compilation; a query that also needs an out-of-scope feature (an aggregate, ordering, a write, an unsupported setup) lands in that category. A query that returns something other than one node variable is `projection` even when it also has one of those, e.g. `MATCH (a)-[r*1..1]->(b) RETURN r` | no while the construct is uncompiled |
| `unsupported-expression` | functions/operators outside our expression language that 0.1.0 does not promise (temporal, maps, `CASE`, comprehensions, type conversion), and an *error-expecting* scenario on a promised string/list predicate, `EXISTS` or a pattern predicate, whose construct is not compiled so the expected error is never reached. A row-returning query using one of those promised features is `planned` | no while the construct is uncompiled |
| `schemaless-only` | the graph or query has no static-schema equivalent (multi-label nodes, mixed property types, ambiguous or untyped unlabeled matches, runtime `labels()`/`type()`) | no |
| `runtime-error` | expects an error raised at run time | no |
| `setup-unsupported` | setup is not plain `CREATE` | no |

`planned` is a row-returning scenario whose feature is promised for 0.1.0 but not compiled yet — `WITH`, a second
`MATCH`, open-ended variable-length paths, string/list predicates, `EXISTS`, the remaining pattern forms; it runs, and
must not pass. A *bounded* `[*a..b]` is compiled, so its row-returning scenarios are classified on their own
semantics instead. An *error-expecting* scenario whose construct is not compiled is out of scope in that construct's
category instead, because the expected error is never reached: that is why some second-`MATCH` and open-ended
variable-length error scenarios are `unsupported-clause` while the row-returning ones are `planned`.

The classifier is a first-match ladder over one scenario, in this order: `runtime-error`,
`setup-unsupported`, `write-query`, `unsupported-clause` (a clause keyword or a named path),
`schemaless-only`, `aggregation`, `ordering-paging`, `projection`, `unsupported-expression`,
`planned`. It reads the query with comments and string literals blanked, so `RETURN 'CREATE'`
is not a write query. Its `unsupported-clause` rule sees the clause keywords listed above and a
named path written directly after `MATCH`/`OPTIONAL MATCH` (`MATCH p = …`); a row whose query
needs a second `MATCH` or `WITH`, or whose single returned identifier is not a node, is refined
by hand in `scope.toml`, and the generator keeps a hand classification. The generator only ever
emits `planned` and the never-categories; a human sets `in`.

The 0.1.0 scope correction moved most `planned` rows to `unsupported-clause` (named paths, and error
scenarios whose detail the runner cannot verify) and the rest to `projection` (a relationship or a
computed value) or `unsupported-expression` (pattern predicates and expressions). Separately, dropping
the named-graph setup moved some `projection` and `schemaless-only` rows to `setup-unsupported`. `in`
and `in_scope_floor` were not lowered.

**Ratchet:** `tests/tck/test_scope.py` fails on a missing scenario, stale key, unknown category, or
`in_scope_floor` ≠ the `in` count, so a coverage decrease is a visible, reviewed diff; `make tck`
prints `in-scope passing: N / N, out-of-scope: M (by category)` on its first line, then
`planned: P (must not pass)` and one `category: count` line per category other than `planned`,
which runs and so is not out of scope.

A scenario that expects a compile-time error is `in` or `planned` only when both its `Type` and its
`Detail` are in the two tables below (`test_every_running_error_expectation_is_verifiable` covers
both categories). Anything else can never pass and is out of scope, in the category of what its
query needs before the error check is even reached — never `planned`.

### Compile-error expectations

A `Then a <Type> should be raised at compile time: <Detail>` step asserts an error type *and* a detail code.
We verify both, from two tables in `tests/tck/test_tck.py`; a step without a detail is a runner error, and a
scenario whose type or detail is absent from the tables is out of scope. Matching the class alone was the old
rule and inflated the ratchet, so the floor was lowered from 172 to 12 as a correction, not a regression. The
floor's value and the reason for every moved scenario live in this subsection: `scope.toml` stays the
canonical classification, and its header is generated from `tests/tck/_scope.py`, so hand-written reasons
there would be lost on the next `tck_scope.py` run.

| TCK `Type` | the class we raise | why it is the counterpart |
|---|---|---|
| `SyntaxError` | `CypherSyntaxError` or `CypherSemanticError` | the TCK's `SyntaxError` is every compile-time error that is not a type error; our finer split calls unparseable text a syntax error and unknown names a semantic one |

| TCK `Detail` | predicate on `reason` | why it is the counterpart |
|---|---|---|
| `UndefinedVariable` | starts with `unknown variable` | the binder's undefined-name rejection *is* that assertion |

Only what a running scenario asserts is mapped. `MissingParameter` (the binder's `missing
parameter $name`) and the `TypeError` scenarios are kept out of scope by a procedure setup, a
projection, or an error raised at run time, so their mappings would be unreachable; a type or
detail we do map is one the runner can actually reach.

A detail we do not reproduce keeps its scenarios out of `planned` as well as out of `in`: they could never
pass, so the manifest records the category of the construct their query needs first. The `UndefinedVariable`
predicate only covers a bare name; on a pattern predicate the compiler rejects the expression itself, so
those scenarios are `unsupported-expression` even though the detail code is mapped.

The details we do not reproduce, and where their scenarios live:

| detail codes | category | why we cannot verify them |
|---|---|---|
| `VariableTypeConflict` when the query uses a named path, a second `MATCH`, `WITH` or an open-ended/untyped variable-length relationship; `VariableAlreadyBound` on a named path (including one written in a second `MATCH` or after `WITH`) | `unsupported-clause` | the clause construct is not compiled, so the type or reuse check is never reached: the compiler raises `UnsupportedCypherError` (second `MATCH`, `WITH`, an open-ended or untyped variable-length path) or `CypherSyntaxError` "expected '(', found 'p'" (the named path does not parse) |
| Same-pattern reuse of one name as a node and a relationship (`MATCH ()-[r]-(r)`), `VariableTypeConflict` | `schemaless-only`; `unsupported-clause` when the pattern is an open-ended variable-length one | the unlabeled endpoints stop the binder at the derived schema (`CypherSemanticError` "no relationship connects :_Unlabeled and :_Unlabeled", or "cannot tell which node type …" when the graph has several labels); `MATCH ()-[r*]-(r)` raises `UnsupportedCypherError` first |
| `InvalidArgumentType` on a property of a named path (`MATCH r = … WHERE r.name = …`) | `unsupported-clause` | named paths and path-typed values are not supported, so it is rejected while parsing `MATCH r = …` |
| `VariableTypeConflict` on an untyped relationship between unlabeled nodes (directed ones included) | `schemaless-only` | the derived schema has no such edge; the binder rejects before the variable-reuse check |
| `InvalidParameterUse` on a pattern predicate; `InvalidArgumentType`/`UndefinedVariable` on a pattern predicate or a bare-identifier operand | `unsupported-expression` | pattern predicates and bare-identifier operands are outside our expression language |
| `UnexpectedSyntax` on a pattern expression in a `WITH` projection | `unsupported-expression` | pattern expressions are outside our expression language |
| `InvalidArgumentType` on `RETURN NOT <literal>`; `RelationshipUniquenessViolation` when the query projects a relationship; `ColumnNameConflict` when it projects a computed value | `projection` | the query projects something other than one node variable |
| every other code (`InvalidAggregation`, `IntegerOverflow`, …) | its feature's category | the feature (aggregation, writes, ordering, …) is out of scope on its own |

A scenario whose query needs an unimplemented construct fails loudly (`UnsupportedCypherError` for
a second `MATCH`, `WITH`, or an open-ended or untyped variable-length path, `CypherSyntaxError` for
a named path), so it can never be mistaken for the expected error and promoted early.

## Decisions

1. **Schema:** protocols + reference classes + one validated `Schema`; uniform edge model; tuple keys; typed
   properties. Rejected: one class per table with class attributes (metaclass tricks).
2. **Entry point:** `to_sql(cypher: str | Template, params)`, target = the `RETURN` variable; not `target=`.
   Template acceptance is additive; `SQLQuery.to_template()` (Python ≥ 3.14) rebuilds the emitted text as a
   `Template` with one `Interpolation` per bound parameter, and `SQLQuery.sql` stays `str`: schema-derived text,
   not a literal, so the pyright `LiteralString` cast at the `execute` call is the documented trust boundary. Reachability and emission tiers are inferred from the schema, never a query hint.
3. **Parameters:** positional `%s::type`; not `%(name)s` (breaks `RawSQL`, collides when composed).
4. **Limits** are declared once on `Schema`, beside what they protect; rejected: per-call overrides (a
   second way).
5. **Emission:** target in `FROM` + `EXISTS` groups, positional aliases; hops `1..K` join/`EXISTS`, which
   is what a bounded `[*a..b]` compiles to. The `WITH RECURSIVE` tier above K and for an open-ended `*` is
   not built yet (#17), so it is not reachable today: only an open-ended path would reach it, and the
   binder refuses that; there, depth is validated and inlined.
   Rejected: flat joins + `DISTINCT` (duplicate work, composes badly with `OPTIONAL`/`NOT`). Inferred paths
   use a label-level BFS distance plus a deterministic layered-DAG walk; symmetry no longer arises
   structurally (the DAG fixes each label's layer, and the old reversal dedupe is gone), so pks-only output
   makes OR-of-`EXISTS` safe; rejected: requiring every pattern to name an edge type.
6. **Docs harness:** pending markers plus fence-level `requires:`, never a silent skip.
7. **TCK:** per-scenario derived schema; rejected a generic `jsonb` schema (a path no user has).
