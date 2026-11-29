# Performance: what a compiled query costs
Compiling is pure Python over your declarations; running the result is one parameterized `SELECT`. This page records both for four representative query shapes on a real shop database — the recursive walk measured once with the target unpinned and once with it pinned — and states the plan properties the emitted SQL relies on. [Against Neo4j](#against-neo4j) at the end loads the same shop into a real graph database and measures six query kinds side by side. Numbers move with hardware and cache warmth — the commands below and the invariants in `tests/test_explain.py` are the contract, the table is one honest sample.

Two things are *pinned* below, and they are unrelated: a text comparison is **code-point pinned** when the emitted SQL adds `COLLATE "C"` (see [the collation trap](#the-collation-trap)), while a recursive walk is **pinned** when a key filter fixes its target and **unpinned** when the target is left open. The *pinned image* in the Neo4j section is the container digest — nothing to do with either.

## Build the fixture
The fixture is the tutorial's shop at scale. The `tests.*` imports and the module command below need a repo checkout: the sdist ships the library and its docs, not the test suite. One command builds it in a scratch database and prints the table on this page — it drops and recreates its six tables, so point it somewhere disposable:
```bash
createdb shop_perf
PGDATABASE=shop_perf uv run python -m tests.perf_fixture
```
The builder is also importable, which is how that command, this page and the test share it:
```python
import psycopg
from tests.perf_fixture import SIZES, build_fixture

conn = psycopg.connect(autocommit=True)
build_fixture(conn)
print(", ".join(f"{table} {count:,}" for table, count in SIZES.items()))
```
```text title="output"
customer 10,000, order 50,000, order_line 100,000, product 10,000, review 20,000, substitute 20,000
```
`build_fixture` creates the tutorial's tables through `tests/_shop.py` and `tests/ddl.py`, loads deterministic rows with `generate_series`, creates the indexes the shapes need, and runs `ANALYZE`, so the planner works from real statistics rather than guesses.

## The four shapes
- **Simple match, selective filter** — `MATCH (c:Customer {country: $country}) RETURN c`: one table, one equality. The emitted query is the whole story:
```python
from tests.perf_fixture import SHAPES

simple = SHAPES[0]
q = simple.schema.to_sql(simple.cypher, simple.params)
print(q.sql)
```
```text title="output"
SELECT n1."id"
FROM "customer" AS n1
WHERE n1."country" COLLATE "C" = %s::text
```
- **Two typed hops** — `MATCH (c:Customer {country: $country})-[:PLACED]->(:Order)-[:CONTAINS]->(p:Product) RETURN p`: the target in `FROM`, the rest of the path in one correlated `EXISTS`.
- **Untyped, inferred, at the alternative cap** — `MATCH (c:Customer {country: $country})--(p:Product {sku: $sku}) RETURN p`: no single edge joins `:Customer` and `:Product`, so the compiler infers the shortest path and the schema used here declares 32 equally short ones — exactly [`max_inferred_paths`](api.md#limits). A 33rd is refused with a `LimitExceededError`.
- **Recursive walk** — `MATCH (p:Product {sku: $sku})-[:SUBSTITUTE*1..3]->(alt:Product) RETURN alt`: `*1..3` stands for nine joins, above this schema's five-join [`max_pattern_size`](api.md#limits), so it compiles to one `WITH RECURSIVE` walk. The table measures it without a target filter and again with the target pinned, `MATCH (p:Product {sku: $sku})-[:SUBSTITUTE*1..3]->(alt:Product {sku: $to}) RETURN alt`.

The declarations are the tutorial's: `SHOP` in `tests/_shop.py`, and the inferred-path and walk schemas with their two limits are `CAP_SHOP` and `SHELF` in `tests/perf_fixture.py`.

## Measured numbers
All five rows were measured 2026-11-29 in one run against the fixture above — 10,000 customers, 50,000 orders, 100,000 order lines, 10,000 products, 20,000 reviews and 20,000 substitution rows — on an Intel Core i7-8700 at 3.20 GHz (6 cores / 12 threads; this run had 8 logical CPUs available) with 32 GiB of RAM, Linux 6.12, and **PostgreSQL 18.7** with database collation `en_US.UTF-8`, from one client, after a warm-up execution, with the server's default `work_mem`, JIT and parallelism settings. The five numbers have not been re-measured since they were recorded. The table was measured before join links were pinned: the emitted SQL now pins a relationship join to code points whenever either key column is declared `str` (see [Strings and collation](api.md#strings-and-collation)), so treat the execution numbers as a pre-pin sample. The shapes, names and plan properties in the last column are still asserted on every run by `tests/test_explain.py`.

- **Compile** — `Schema.to_sql(...)` wall time, median of 5 calls, in microseconds.
- **Planning / Execution** — median of 5 `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` runs, in milliseconds.
- **Rows** — primary keys returned.
- **Shared buffers** — shared blocks hit plus read for the whole query, taken from the plan root; a node's own counters already include its children's, so summing every node would count the same blocks many times.

| Shape | Compile (µs, median of 5) | Planning | Execution | Rows | Shared buffers | Plan (top of tree) |
|---|---|---|---|---|---|---|
| simple match, selective filter | 171 µs | 0.021 ms | 0.045 ms | 100 | 66 hit + 0 read | Bitmap Heap Scan → Bitmap Index Scan |
| two typed hops (join tier) | 355 µs | 0.284 ms | 7.273 ms | 201 | 2,843 hit + 0 read | Hash Join → Seq Scan |
| untyped inferred path, 32 alternatives (`max_inferred_paths`) | 1,985 µs | 5.112 ms | 0.242 ms | 1 | 18 hit + 0 read | Nested Loop → Index Only Scan |
| recursive `[*1..3]` walk (`WITH RECURSIVE`) | 321 µs | 0.217 ms | 488.152 ms | 14 | 279,883 hit + 0 read | Nested Loop → Index Only Scan |
| recursive walk, pinned target (`WITH RECURSIVE`) | 393 µs | 0.184 ms | 0.033 ms | 1 | 9 hit + 0 read | Nested Loop → Index Only Scan |

Print the same table on your own server:
```python
from tests.perf_report import report

print(report(conn))
```
Compilation is sub-millisecond except for the 32-alternative shape, where the emitted `OR EXISTS` list is 32 times the SQL. Execution is where the differences live, and they are plan differences, not SQL-text differences.

## What the plans do — and what the test asserts
- **The selective match is index-served.** `customer.country` is filtered through the expression index below; the plan is a bitmap index scan, no sequential scan. `tests/test_explain.py` fails if this shape stops being reached through an index that applies the pinned collation.
- **The two-hop shape's `EXISTS` is a semi-join, not a per-row re-scan.** Its plan is one hashed semi-join whose hash is built once (`Actual Loops` = 1). Its target, `product`, is sequentially scanned: the emitted SQL keeps the target in `FROM` and the correlated key inside `EXISTS`, so PostgreSQL hashes the 1,000 matching order lines and reads `product` once. The test accepts a target seq scan only when the plan's own `Plan Rows` for that scan expects to read at least half the table — an estimate, never a text match.
- **The alternative cap multiplies branches, not loops.** The inferred-path plan holds 32 sibling subplans; no alternative is nested inside another, and doubling the alternative count roughly doubles the plan instead of squaring it. The target is pinned here so the row measures one answer; the 32 branches are emitted either way.
- **The recursive walk is one CTE that re-runs per candidate target.** The plan contains exactly one `Recursive Union`, never one per hop; over a CTE scan a nested loop drives it. The emitted walk is filtered by the target key, so the walk is evaluated once per candidate target — at most once per product row, which is where the 488 ms goes. Pin the target (the last row) and it runs once: 0.033 ms of execution for its one-row answer. The test asserts the single recursive union, its loop count bounded by the candidate rows, and a single evaluation when the target is pinned.

## The collation trap
Every comparison against a value is emitted with `COLLATE "C"` so results follow code points, not your database's collation (see [Strings and collation](api.md#strings-and-collation)). A btree index on a `text` column with another collation cannot serve `column COLLATE "C" = $1`, so the fixture adds the matching expression indexes:
```python
from tests.perf_fixture import collation_c_indexes

collation_c_indexes(conn)
```
The helper is idempotent and runs the equivalent of `CREATE INDEX IF NOT EXISTS customer_country_c ON customer ((country COLLATE "C"))` and `CREATE INDEX IF NOT EXISTS product_sku_c ON product ((sku COLLATE "C"))`.

The numbers above were measured **with these expression indexes** on a database whose default collation is `en_US.UTF-8`. With only the plain `CREATE INDEX customer_country ON customer (country)` the same selective match falls back to a sequential scan; `tests/test_explain.py` measures that case too. Declaring the columns `text COLLATE "C"` in your DDL makes their primary-key indexes serve the comparison with no extra index. A join link is pinned when either of its two key columns is declared `str`, and a walk pins its state, endpoint and trail the same way. The pin may be written on one operand or on both, but an explicit `COLLATE "C"` decides the collation of the whole comparison: **both** sides are compared by code point, so both text columns of a pinned link need a matching expression index or a `COLLATE "C"` declaration. A declared node key pins the edge's undeclared foreign-key or join-table column too; a declared edge column still leaves the node key compared under `COLLATE "C"`. When neither key column is declared, both keep their own collation and the plain index serves the link. So an index on the pinned side alone is not enough, and on a non-`C` text column the plain index does not serve the pinned comparison: give the link both, `CREATE INDEX order_line_product_sku_c ON order_line (product_sku COLLATE "C")` and `CREATE INDEX product_sku_c ON product (sku COLLATE "C")`, or declare both columns `COLLATE "C"` in the DDL. `collation_c_indexes()` currently creates only `customer_country_c` and `product_sku_c`; add the same `(column COLLATE "C")` pattern for every text column of every pinned link your shapes read, both sides.

## Against Neo4j
The obvious alternative for these shapes is a graph database, so the same shop was loaded into a pinned `neo4j:5-community` container and the same six query kinds were measured on both. `make bench` does the whole thing: it needs Docker and a network pull the first time, boots its own throwaway PostgreSQL cluster, loads 2,000 orders for the equality check and 200,000 for the timings, and prints this section's table.
```bash
make bench
```
Both engines get identical rows, with the same keys and filter properties indexed on both sides: PostgreSQL's primary keys, foreign-key indexes and `COLLATE "C"` expression indexes on one side, Neo4j's uniqueness constraints and indexes on the same key and filter properties on the other. After each load — at 2,000 orders and again at 200,000 — the harness counts every PostgreSQL table and every Neo4j label and relationship type, and fails unless all of them equal the generator's counts; the run above verified 603,500 table rows, 203,500 nodes and 601,000 relationships at the large size. `make bench-check` loads only the 2,000-order dataset, verifies the same counts, and fails loudly unless both engines return the same keys for all six shapes; it passed, 6 of 6.

Measured 2026-11-29 on an Intel Core i7-8700 at 3.20 GHz (6 cores / 12 threads; this run had 8 logical CPUs available), 32 GiB of RAM, Linux 6.12.118, with **PostgreSQL 18.7** (database collation `en_US.UTF-8`) and **Neo4j 5.26.34** from `neo4j:5-community`, pinned by index digest `sha256:c5fd91e41d44858ea678813fd53f8e60602e771a7656c502385247ffbcb0aec0`. Dataset seed `20261129`: 500 customers, 2,000 products, 1,000 reviews, 200,000 orders and 400,000 order lines.

| Shape | Rows | cypher2sql compile only (µs, p50/p95) | cypher2sql compile + execute, PostgreSQL (ms, p50/p95) | Neo4j end to end, HTTP included (ms, p50/p95) |
|---|---|---|---|---|
| 1. single hop: one customer's orders | 400 | 287 / 302 | 0.684 / 0.819 | 8.470 / 9.843 |
| 2. join-table hop: an order's products (quantity >= 2) | 1 | 567 / 648 | 0.767 / 1.055 | 3.069 / 3.460 |
| 3. inferred A-C-B: products bought by one country | 2,000 | 536 / 778 | 37.733 / 57.962 | 63.047 / 91.231 |
| 4. untyped walk: depth 3 from one customer | 664 | 508 / 699 | > 15,000 (25/25 cancelled) | 58.328 / 76.366 |
| 5. property filter: one category under a price bound | 95 | 232 / 273 | 0.386 / 0.465 | 3.518 / 4.672 |
| 6. paging: 20 customers by key, SKIP/LIMIT | 20 | 281 / 339 | 0.396 / 0.514 | 3.274 / 4.056 |

**Rows** is the key count the shape returns at the timing size. p50/p95 are over 25 runs per measurement after 3 discarded warm-ups, linearly interpolated over every run — no minimum, no discarded outlier. **Compile-only** is the pure-Python compile of our Cypher in microseconds: it touches no database and is not comparable with either execution column. **PostgreSQL** is `Schema.to_sql(...)` plus `psycopg` execute and fetch over a local Unix socket; **Neo4j** is the whole HTTP transactional round trip (`POST /db/neo4j/tx/commit`, JSON in and out), which puts a floor of roughly 3 ms under even a one-row answer.

**The walk ceiling.** The compiled walk is evaluated once per candidate target — 2,000 products, each re-reading the 400,000-line join table — so every PostgreSQL run was cancelled at a 15-second ceiling. That cell is a lower bound, not a percentile, and its Rows figure comes from Neo4j's execution of the same statement, which answered in 58.3 ms (p50); the two key sets are proven identical on the 2,000-order dataset.

### Where each wins
PostgreSQL wins the five shapes its planner turns into index scans and hashed semi-joins: selective filters and paging in about 0.4 ms, single hops in about 0.7–0.8 ms, and the inferred three-hop at 37.7 ms against Neo4j's 63.0 ms. Neo4j wins the depth-3 walk with no target filter by orders of magnitude: its traversal never re-scans a table, while the compiled SQL re-runs the recursive walk for every candidate product. Compilation is not part of either comparison — 232–567 µs of pure Python, paid once, whatever the result size.

PostgreSQL indexes, from the run:
- `customer_country_c`: `CREATE INDEX customer_country_c ON public.customer USING btree (country COLLATE "C")`
- `customer_pkey`: `CREATE UNIQUE INDEX customer_pkey ON public.customer USING btree (id)`
- `order_customer_id`: `CREATE INDEX order_customer_id ON public."order" USING btree (customer_id)`
- `order_pkey`: `CREATE UNIQUE INDEX order_pkey ON public."order" USING btree (id)`
- `order_line_pkey`: `CREATE UNIQUE INDEX order_line_pkey ON public.order_line USING btree (order_id, product_sku)`
- `order_line_product_sku_c`: `CREATE INDEX order_line_product_sku_c ON public.order_line USING btree (product_sku COLLATE "C")`
- `product_category_price_c`: `CREATE INDEX product_category_price_c ON public.product USING btree (category COLLATE "C", price_cents)`
- `product_pkey`: `CREATE UNIQUE INDEX product_pkey ON public.product USING btree (sku)`
- `product_sku_c`: `CREATE INDEX product_sku_c ON public.product USING btree (sku COLLATE "C")`
- `review_pkey`: `CREATE UNIQUE INDEX review_pkey ON public.review USING btree (customer_id, product_sku)`

Neo4j indexes and constraints, from the same run (the two built-in `LOOKUP` indexes have no label or properties, which the server reports as `None(None)`):
- `constraint customer_id_unique: UNIQUENESS NODE Customer(id)`
- `constraint order_id_unique: UNIQUENESS NODE Order(id)`
- `constraint product_sku_unique: UNIQUENESS NODE Product(sku)`
- `constraint review_key_unique: UNIQUENESS NODE Review(customer_id, product_sku)`
- `index customer_country: RANGE NODE Customer(country)`
- `index customer_id_unique: RANGE NODE Customer(id) constraint=customer_id_unique`
- `index index_343aff4e: LOOKUP NODE None(None)`
- `index index_f7700477: LOOKUP RELATIONSHIP None(None)`
- `index order_id_unique: RANGE NODE Order(id) constraint=order_id_unique`
- `index product_category_price: RANGE NODE Product(category, price)`
- `index product_sku_unique: RANGE NODE Product(sku) constraint=product_sku_unique`
- `index review_key_unique: RANGE NODE Review(customer_id, product_sku) constraint=review_key_unique`

The graph holds exactly the declared edges (PLACED, CONTAINS with a `quantity` property, WROTE), so the untyped walk explores the same relationships on both sides and the A-C-B shape needs no declared Customer-Product edge.

## Keeping this page true
`tests/test_explain.py` builds this fixture through `tests/perf_fixture.py` and asserts the plan properties above on every run; `docs/performance.md` is executed by `make check` as well, so its Python blocks cannot drift. Change the emitted SQL and rerun the command to refresh the numbers — a plan regression fails the test long before the table looks wrong. The Neo4j comparison is refreshed by `make bench` and its equality gate by `make bench-check`; both need Docker and a network pull, so `make check` never runs them.

Back to the [tutorial](tutorial.md) or the [API reference](api.md).
