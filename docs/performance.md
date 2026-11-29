# Performance: what a compiled query costs
Compiling is pure Python over your declarations; running the result is one parameterized `SELECT`. This page records both for four representative query shapes on a real shop database — the recursive walk measured once with the target unpinned and once with it pinned — and states the plan properties the emitted SQL relies on. [Against Neo4j](#against-neo4j) at the end loads the same shop into a real graph database and measures six query kinds side by side, plus the one-time load each engine paid to get the rows in. Numbers move with hardware and cache warmth — the commands below and the invariants in `tests/test_explain.py` are the contract, the table is one honest sample.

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
All five rows were measured 2026-11-29 in one run against the fixture above — 10,000 customers, 50,000 orders, 100,000 order lines, 10,000 products, 20,000 reviews and 20,000 substitution rows — on an Intel Core i7-8700 at 3.20 GHz (6 cores / 12 threads; this run had 8 logical CPUs available) with 32 GiB of RAM, Linux 6.12, and **PostgreSQL 18.7** with database collation `en_US.UTF-8`, from one client, after a warm-up execution, with the server's default `work_mem`, JIT and parallelism settings. The emitted SQL pins a relationship join to code points whenever either key column is declared `str` (see [Strings and collation](api.md#strings-and-collation)); this run measured that pinned SQL. The shapes, names and plan properties in the last column are asserted on every run by `tests/test_explain.py`.

- **Compile** — `Schema.to_sql(...)` wall time, median of 5 calls, in microseconds.
- **Planning / Execution** — median of 5 `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` runs, in milliseconds.
- **Rows** — primary keys returned.
- **Shared buffers** — shared blocks hit plus read for the whole query, taken from the plan root; a node's own counters already include its children's, so summing every node would count the same blocks many times.

| Shape | Compile (µs, median of 5) | Planning | Execution | Rows | Shared buffers | Plan (top of tree) |
|---|---|---|---|---|---|---|
| simple match, selective filter | 394 µs | 0.023 ms | 0.066 ms | 100 | 66 hit + 0 read | Bitmap Heap Scan → Bitmap Index Scan |
| two typed hops (join tier) | 620 µs | 0.247 ms | 7.168 ms | 201 | 2,843 hit + 0 read | Hash Join → Seq Scan |
| untyped inferred path, 32 alternatives (`max_inferred_paths`) | 2,536 µs | 5.035 ms | 0.221 ms | 1 | 15 hit + 0 read | Nested Loop → Index Only Scan |
| recursive `[*1..3]` walk (`WITH RECURSIVE`) | 399 µs | 0.167 ms | 4.912 ms | 14 | 429 hit + 0 read | Nested Loop → Recursive Union → Nested Loop → Index Only Scan |
| recursive walk, pinned target (`WITH RECURSIVE`) | 432 µs | 0.143 ms | 0.035 ms | 1 | 8 hit + 0 read | Nested Loop → Recursive Union → Nested Loop → Index Only Scan |

Print the same table on your own server:
```python
from tests.perf_report import report

print(report(conn))
```
Compilation is sub-millisecond except for the 32-alternative shape, where the emitted `OR EXISTS` list is 32 times the SQL: 394 µs to 2,536 µs across these rows. Execution is where the differences live, and they are plan differences, not SQL-text differences.

## What the plans do — and what the test asserts
- **The selective match is index-served.** `customer.country` is filtered through the expression index below; the plan is a bitmap index scan, no sequential scan. `tests/test_explain.py` fails if this shape stops being reached through an index that applies the pinned collation.
- **The two-hop shape's `EXISTS` is a semi-join, not a per-row re-scan.** Its plan is one hashed semi-join whose hash is built once (`Actual Loops` = 1). Its target, `product`, is sequentially scanned: the emitted SQL keeps the target in `FROM` and the correlated key inside `EXISTS`, so PostgreSQL hashes the 1,000 matching order lines and reads `product` once. The test accepts a target seq scan only when the plan's own `Plan Rows` for that scan expects to read at least half the table — an estimate, never a text match.
- **The alternative cap multiplies branches, not loops.** The inferred-path plan holds 32 sibling subplans; no alternative is nested inside another, and doubling the alternative count roughly doubles the plan instead of squaring it. The target is pinned here so the row measures one answer; the 32 branches are emitted either way.
- **The recursive walk is one CTE, evaluated once per query.** The statement opens with `WITH RECURSIVE`: a non-recursive entry selects the start product's key, the recursive entry computes every reachable product, and the outer `SELECT` tests each candidate key against that one endpoint set. The plan therefore contains exactly one `Recursive Union`, never one per hop, and it reports one loop: the number of candidate products does not multiply the walk's cost. A pre-pin sample of the old, correlated plan — the target key threaded into the walk, so the CTE re-ran per candidate product — took 488.152 ms for the same answer on the same fixture; it predates the join-pin change, so read it as a sample of the old plan, not a clean A/B against the 4.912 ms row above. What proves the change is the shape: one statement-level CTE and one loop, asserted by `tests/test_explain.py` for both rows, with the emitted SQL asserted by `tests/test_var_length_walk.py`. Pinning the target (the last row) still runs it once, for 0.035 ms of execution.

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

Measured 2026-11-29 on an Intel Core i7-8700 at 3.20 GHz (6 cores / 12 threads; this run had 8 logical CPUs available), 32 GiB of RAM, Linux 6.12.118, with **PostgreSQL 18.7** (database collation `en_US.UTF-8`) and **Neo4j 5.26.34** from `neo4j:5-community` (heap 2G, pagecache 1G) pinned by index digest `sha256:c5fd91e41d44858ea678813fd53f8e60602e771a7656c502385247ffbcb0aec0`. Dataset seed `20261129`: 500 customers, 2,000 products, 1,000 reviews, 200,000 orders and 400,000 order lines.

| Shape | Rows | cypher2sql compile only (µs, p50/p95) | cypher2sql compile + execute, PostgreSQL (ms, p50/p95) | Neo4j end to end, HTTP included (ms, p50/p95) |
|---|---|---|---|---|
| 1. single hop: one customer's orders | 400 | 468 / 529 | 1.005 / 1.282 | 8.486 / 9.898 |
| 2. join-table hop: an order's products (quantity >= 2) | 1 | 394 / 582 | 0.555 / 0.846 | 2.836 / 3.428 |
| 3. inferred A-C-B: products bought by one country | 2,000 | 510 / 558 | 32.734 / 41.984 | 52.990 / 60.983 |
| 4. untyped walk: depth 3 from one customer | 664 | 456 / 554 | 4.288 / 7.372 (0/25 cancelled) | 71.755 / 83.517 |
| 5. property filter: one category under a price bound | 95 | 222 / 236 | 0.370 / 0.427 | 2.682 / 2.888 |
| 6. paging: 20 customers by key, SKIP/LIMIT | 20 | 212 / 228 | 0.373 / 0.427 | 2.685 / 3.508 |

**Rows** is the key count the shape returns at the timing size. p50/p95 are over 25 runs per measurement after 3 discarded warm-ups, linearly interpolated over every run — no minimum, no discarded outlier. **Compile-only** is the pure-Python compile of our Cypher in microseconds: it touches no database and is not comparable with either execution column. **PostgreSQL** is `Schema.to_sql(...)` plus `psycopg` execute and fetch over a local Unix socket; **Neo4j** is the whole HTTP transactional round trip (`POST /db/neo4j/tx/commit`, JSON in and out), which puts a floor of roughly 3 ms under even a one-row answer.

**The walk, through three plans.** The first plan threaded the target key into the walk, so the statement re-ran the recursive CTE once per candidate product: every timed run hit the harness's 15-second ceiling, and the shape could only be reported as a lower bound. The second made it one statement-level CTE over the start customer — `WITH RECURSIVE anchor1 …, reach1 … AS MATERIALIZED`, then one semi-join against the target — so it ran once, at **451.786 ms** p50 with 0 of 25 runs cancelled, but every recursive step still built its candidates from a full read of the edge table, sorted on a constructed key. The step is now frontier-driven: one `CROSS JOIN LATERAL` per recursive term holds a `UNION ALL` branch per hop, each branch reading the frontier row's label and key and looking its edge table up by its own key columns, so the plan shows `Index Only Scan using order_line_pkey`, 400 index searches, no sort and no temporary file — **4.288 ms** p50 / 7.372 ms p95, 16.7× faster than Neo4j's 71.755 ms. That once-per-query promise holds whenever the walk's right end is the returned node and its start is a row scope the statement can read once — including a start an earlier clause bound and `WITH` carried forward; a walk stays inline, evaluated per candidate row, when the returned node is the walk's own left end or when it is written inside a pattern-predicate group. No run of any shape was cancelled: every shape shares the harness's 15-second ceiling.

### Ingest (one-time)
The same dataset loaded from an empty store, median of three loads, same host, seed and sizes as the table above. Every engine gets 603,500 rows; Neo4j also creates 601,000 relationships.

| Engine | Rows | Raw load | Rows/s | Relationships/s | Indexes/constraints |
|---|---|---|---|---|---|
| PostgreSQL | 603,500 | 8.886 s | 67,915 | — | 0.245 s |
| Neo4j | 603,500 | 25.694 s | 23,488 | 23,391 | 0.026 s |

- **Excluded from the timed regions, but measured:** PostgreSQL table DDL (drop and create) 10 ms and `ANALYZE` 136 ms; Neo4j graph wipe 6.92 s. The first of the three loads starts from an empty store.
- **Neo4j's floor is the HTTP round trip.** Its raw load is 604 batched HTTP `UNWIND` requests of 1,000 rows; that round trip is the loader's floor, not Neo4j's storage cost.
- **The index figures are not the same work.** Neo4j creates its constraints and indexes on the empty graph before loading; PostgreSQL builds its indexes over the loaded rows, so each number covers a different phase.
- **Both loaders drive rows from Python.** PostgreSQL's uses `COPY` over a Unix socket; Neo4j's sends JSON over HTTP.

**Ingest is where the two setups differ most.** cypher2sql adds **no** ingest cost to a database you already own: no migration, no duplication, no sync job, because the rows are already in PostgreSQL and the compiler only reads your schema declarations. Neo4j needs the opposite: a full load of the graph from your system of record, then ongoing synchronisation to keep the two copies together. The numbers above cover the one-time benchmark load only; the sync cost is not measured here, and on a live system it is the larger bill.

### Where each wins
PostgreSQL now answers all six shapes faster than Neo4j's HTTP round trip: by 1.6–8.4× on the five non-walk shapes, and by 16.7× on the depth-3 walk at 4.288 ms against 71.755 ms. Each win comes from the plan — a bitmap index scan for the selective filter, hashed semi-joins for the hops and the inferred path, and 400 indexed lookups on the edge table's own key for the walk — while every Neo4j number includes a JSON round trip that costs about 3 ms before any traversal starts. Compilation is not part of either comparison — 212–510 µs of pure Python at p50 (582 µs at p95), paid once, whatever the result size.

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
