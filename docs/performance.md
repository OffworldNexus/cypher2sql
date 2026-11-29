# Performance: what a compiled query costs
Compiling is pure Python over your declarations; running the result is one parameterized `SELECT`. This page records both for four representative query shapes on a real shop database — the recursive walk measured once with the target unpinned and once with it pinned — and states the plan properties the emitted SQL relies on. Numbers move with hardware and cache warmth — the commands below and the invariants in `tests/test_explain.py` are the contract, the table is one honest sample.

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
All five rows were measured 2026-11-29 in one run against the fixture above — 10,000 customers, 50,000 orders, 100,000 order lines, 10,000 products, 20,000 reviews and 20,000 substitution rows — on an Intel Core i7-8700 (6 cores / 12 threads) at 3.20 GHz with 32 GiB of RAM, Linux 6.12, and **PostgreSQL 18.7** with database collation `en_US.UTF-8`, from one client, after a warm-up execution, with the server's default `work_mem`, JIT and parallelism settings. The five numbers have not been re-measured since they were recorded. The table was measured before join links were pinned: the emitted SQL now pins a relationship join to code points whenever either key column is declared `str` (see [Strings and collation](api.md#strings-and-collation)), so treat the execution numbers as a pre-pin sample. The shapes, names and plan properties in the last column are still asserted on every run by `tests/test_explain.py`.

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

## Keeping this page true
`tests/test_explain.py` builds this fixture through `tests/perf_fixture.py` and asserts the plan properties above on every run; `docs/performance.md` is executed by `make check` as well, so its Python blocks cannot drift. Change the emitted SQL and rerun the command to refresh the numbers — a plan regression fails the test long before the table looks wrong.

Back to the [tutorial](tutorial.md) or the [API reference](api.md).
