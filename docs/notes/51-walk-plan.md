# #51 — where the depth-3 untyped walk's 452 ms goes

Probe: PostgreSQL 18.7 (bench `_pg_bindir`), private socket cluster, defaults (`jit=on`, `jit_above_cost=100000`, `jit_optimize_above_cost=500000`, `shared_buffers=128MB`, `work_mem=4MB`), collation `en_US.UTF-8`. Fixture from the bench's own code — `postgres.database()` + `postgres.load(conn, "large", 20_261_129)` (ends in `ANALYZE`), SQL from `postgres.compile_query(SHAPES[3])`.

## Emitted plan (200k orders / 400k lines, `EXPLAIN (ANALYZE, BUFFERS)`)

```
Recursive Union (cost=7.65..2666585.76 rows=25242858) (actual time=254.804..566.742 rows=1200.00 loops=1)
  -> Nested Loop (0.069..0.528 rows=400)          -- anchor: PLACED only, order_customer_id, 402 bufs
  -> Merge Join (cost=50824.66..241340.10) (actual time=104.331..155.218 rows=400.00 loops=2)
       Merge Cond: (reach1_1.current = ((ARRAY['Order',(e12.order_id)::text])::text)::text)
       Join Filter: ('1:' || ARRAY[...]) <> ALL (reach1_1.trail)
       -> Sort (WorkTable Scan on reach1 ... rows=200.00 loops=2)  Filter: (depth < 2), Removed 400
       -> Materialize (actual time=202.251..273.930 rows=399723.00 loops=1)
            -> Sort (rows=400000, Key: (ARRAY['Order',order_id]::text)::text COLLATE "C",
                     external, temp read=1983 written=1990)            -- 15.9 MB spilled
                 -> Seq Scan on order_line e12 (0.016..114.876 rows=400000 loops=1) hit=2608
  ... CTE reach1 -> CTE Scan (rows=1200) -> HashAggregate (rows=1064, 310.881 ms, jit=off run) -> Hash
Seq Scan on product n2 (0.008..0.104 rows=2000 loops=1) Buffers: shared hit=14
JIT: Inlining 53.289, Optimization 122.650, Emission 84.763, Total 261.601 ms
Execution Time: 582.140 ms   (same statement, `SET jit=off`: 312.163 ms)
```

3 warm-ups + 25 runs: **451.786 / 464.951 ms** p50/p95 with JIT — the bench-recorded figures in `docs/performance.md` — and **262.9 / 280.5 ms** with `jit=off` in this note's own probe. The ~190 ms of every run is LLVM compilation of *this* plan, already inside `Execution Time` (582.140 − 312.163 = 269.9 ≈ 261.6 ms, each a single `EXPLAIN (ANALYZE)` run above, not a percentile) and firing only because the plan's cost (3.3 M) crosses `jit_optimize_above_cost`.

## Which cause is real

- **(a) stale statistics — FALSE.** `pg_stat_user_tables.last_analyze` = the load timestamp on all five tables; `reltuples` = 200000 / 400000 exactly; `order_line.product_sku` `n_distinct` = 2000 exactly; estimates hit actuals (398 vs 400, 2000 vs 2000). Nor could `ANALYZE` change the choice: `enable_seqscan=off` leaves only an `Index Only Scan` of all 400000 lines + the same Sort (605.841 ms) — **no index can serve `ARRAY['Order',order_id]::text = current`**.
- **(b) dedupe key too wide — REAL BUT SECONDARY.** `reach1` = 1200 rows: depth 1 = 400 rows / 400 distinct (Order), depth 2 = 800 rows / 664 distinct (Product) ⇒ 1064 distinct keys, 136 extra rows (12.8%), 32 B/row of trail, ~0.6 ms (F3 3.7 vs F2 3.1 p50). The `…25242858` estimate is never printed at this fixture.
- **(c) recursive term scans the edge table — REAL AND DOMINANT.** The step side is a derived table over *every* `order_line` row (`product_sku IS NOT NULL` → 399723 rows), sorted on a constructed text key and materialised, then merge-joined to a 400-row frontier: seq scan 2608 buffers (115 ms) + sort spilling 1990 temp blocks (203–245 ms), 0 rows removed by an FK predicate. `order_line_pkey (order_id, product_sku)` exists and the frontier is 400 rows; it is unreachable through the rendered cursor. Root cause `_walk_step` (`src/cypher2sql/_emit/_walks.py:495`, `JOIN ( … ) ON step.cursor_key = cte.current`); the typed walk next door already emits `FROM cte JOIN edge ON condition` (`src/cypher2sql/_emit/_walks.py:284` / `:344`).
- **(d) no target pushdown — FALSE.** Anchor restricted to `order.customer_id`, recursion pruned to `depth < 2` (a depth-3 row can never be a Product here), outer side a semi-join over 2000 products at 0.104 ms / 14 buffers.

## Floor (same rows, identical 664-key set, 3 warm-ups + 25 runs, idle host)

| hand-written SQL | p50 | p95 | seq scans |
|---|---|---|---|
| F1 = `customer→order→order_line→product`, `SELECT DISTINCT p.sku` | 1.5 ms | 2.1 ms | 1 (`product`, 2000 rows) |
| F2 = frontier-driven recursive CTE on `(tag,key)` text keys | 3.1 ms | 6.1 ms | 1 (`product`) |
| F3 = the *emitted* SQL with only the recursive step side replaced | 3.7 ms | 4.0 ms | 1 (`product`) |
| emitted as-is / `jit=off` | 451.786 / 262.9 ms | 464.951 / 280.5 ms | 2 (`order_line` 400k, `product`) |

The emitted row's JIT figures are the bench-recorded percentiles in `docs/performance.md`; its `jit=off` pair and the three floors are this note's probe.

F3's step side — plan `Nested Loop (0.020..0.958 rows=400.00 loops=2)`, edge side `Index Only Scan using order_line_pkey … Index Searches: 400, Heap Fetches: 0`, no sort, no temp:

```sql
FROM reach1 CROSS JOIN LATERAL (
  SELECT ARRAY['Product', e12."product_sku"::text]::text COLLATE "C" AS next_key,
         '1:' || ARRAY[e12."order_id"::text, e12."product_sku"::text]::text COLLATE "C" AS identity
  FROM "order_line" AS e12
  WHERE (reach1.current::text[])[1] = 'Order'
    AND e12."order_id" = ((reach1.current::text[])[2])::bigint
) AS step1
```

## Smallest change that reaches the target

Emit the untyped walk's step side as one `CROSS JOIN LATERAL` per hop, guarded by the frontier's label tag, with the *edge table's own key columns* on the indexed side of the equality (F3; generalised, `(current::text[])[n]::<edge column type>`): **3.7 / 4.0 ms**, 27× under 100 ms, still one `WITH RECURSIVE` / one `Recursive Union`. Must not change: the trail (edge-identity recursion whenever an edge or path variable is observed), `COLLATE "C"` pinning, `depth_max`/`max_pattern_size` limits, cycle safety, deterministic emitted text, the key set (verified: same 664 rows).

Dedupe on `(start,node)` *is* exact for pure reachability — the layered recursion only re-arrives at a node at a depth ≥ its first arrival, so the later copy discovers nothing new — but the target needs it not (F3 keeps the edge trail at 3.7 ms), and it must never replace trail-exact recursion when an edge/path variable or relationship identity is observed.

UNVERIFIED: whether the planner keeps the 400-lookup nested loop for a frontier orders of magnitude larger (plan-time risk, not measured); the pinned-target walk form, untouched because `_recursive_step` is already frontier-driven.
