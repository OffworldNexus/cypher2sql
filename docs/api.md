# API reference
Everything public is importable from `cypher2sql`; anything else is private and may change.
**Status: 0.1.0 (pre-1.0)** — the API may still change; every example below runs in the test suite, except the four t-string blocks across these docs, which run in CI on Python 3.14 (on 3.13 they are skipped with a visible count, never silently).

| Name | Kind | Purpose |
|---|---|---|
| `Schema` | class | Your validated graph view of the database; compiles queries with `to_sql` |
| `Node`, `Edge`, `Column` | classes | Ready-made declarations of node types, edge types, renamed columns |
| `PropertyType` | type alias | The eight Python types a property may have (see [`Node`](#node-and-column)) |
| `NodeType`, `EdgeType` | protocols | What `Schema` accepts, if you prefer your own classes |
| `TemplateLike` | protocol | The structural shape of a t-string (`.strings`, `.interpolations`), accepted on every Python version |
| `Limits` | class | Resource limits for untrusted queries |
| `SQLQuery` | frozen dataclass | The result: SQL text, parameters, key column names |
| `Cypher2SQLError` and subclasses | exceptions | See [Errors](#errors) |

The examples below share this schema:
```python
from cypher2sql import Edge, Node, Schema

customer = Node("Customer", table="customer", key="id", properties={"country": str})
order = Node("Order", table="order", key="id", properties={"id": int})
shop = Schema(
    nodes=[customer, order], edges=[Edge("PLACED", customer, order, source_columns="customer_id")]
)
```

## `Schema`
```text
Schema(*, nodes: Iterable[NodeType], edges: Iterable[EdgeType] = (), limits: Limits = Limits())
Schema.to_sql(cypher: str | TemplateLike, params: Mapping[str, object] | None = None) -> SQLQuery
```
`TemplateLike` is the public structural protocol with read-only `.strings` and `.interpolations` (a stdlib `string.templatelib.Template`, available on Python ≥ 3.14, satisfies it, but so does any object with those two attributes). `Schema(...)` validates every declaration, raising `SchemaError` on the first problem; it copies every declaration at construction, then is immutable and thread-safe.
`to_sql` is pure (no database access; same input, byte-identical SQL) and raises a `QueryError` subclass when it cannot compile; the query ends in
`RETURN [DISTINCT] v [ORDER BY v [ASC|DESC]] [SKIP operand] [LIMIT operand]` — the keys of every matching row of `v`'s
table, each once. The result is **unordered** unless the query orders it.

`params` supplies `$name` values (extras ignored). A `$param` must fit the property's declared type
([table](#node-and-column)), so PostgreSQL never rejects or echoes it; a missing one raises `ParameterError` naming
`$name`, a misfit one naming `$name` and the declared type, never the value; the one exception is a label/type selector, whose rejected text is echoed so the message can name the declaration it should have been. A `SKIP`/`LIMIT` parameter is an `int` (not `bool`) in 0 … 2⁶³−1 and binds as `%s::bigint`; a negative, oversized or non-`int` one raises `ParameterError` naming it, never its value. A caller `$param` of another non-numeric type is
rejected (a silently empty result is a bug); `c.country = 5` is false (null when `country` is null), `<>` true on non-null
and null on null, ordering with a different type is null, so `NOT` skips only the NULL row; NaN compares false (`<>`: true)
whether the NaN is in the column or the value. Cypher's `int` and `float` are one domain for a *value* compared
with a property, never for two properties that mix `float` with `int` or `Decimal`: a `float` value compared with
an `int` property matches by value (`score = 5.0` matches 5, `<> 5.0` excludes it) exactly, and an `int` value
compared with a `float` property is exact too (`9007199254740993` never matches the double
`9007199254740992.0`); an
integer no double can equal makes `=` false on every non-null row (NULL on a NULL row) and `<>` true, and orders
against the neighbouring double (`rating < 9007199254740993` emits `"rating" <= %s::double precision` with
`9007199254740992.0`). ±infinity and NaN exist only as a `$param` (`float("inf")`), never as a Cypher literal;
±infinity against an `int` property is above / below every integer (`< +inf` is true on every non-null row). A
`decimal.Decimal` property takes an `int` or a `Decimal` value only: a `float` is a type mismatch
(`m.balance = 5.0` is false on every non-null row, NULL on a NULL row; a `$param` raises `ParameterError`).
Same-type numeric pairs (`int`/`int`, `float`/`float`, `Decimal`/`Decimal`) and `int` versus `Decimal`
compare exactly in PostgreSQL; a `float` property never compares with an `int` or `Decimal` property in
0.1.0 (see [Mixing property types](#mixing-property-types)). Values never enter Cypher text: use `$param`.

### Strings and collation
Cypher compares and orders strings by Unicode code point, never by your column's or database's
collation. Every comparison that looks at characters pins that order in the SQL with
`COLLATE "C"`: equality, inequality, range, `IN`, `STARTS WITH`, `ENDS WITH`, `CONTAINS`, `=~`,
and `ORDER BY` on a declared `str` key.

| You write | How the strings are compared | Code-point pinned |
|---|---|---|
| `c.country < $x`, `<=`, `>`, `>=` | code point; every text column operand is compared through `COLLATE "C"` | yes |
| `c.country = $code`, `<>` | code point; every text column operand is compared through `COLLATE "C"` | yes |
| `c.country IN $codes`, `IN ['FR', 'DE']` | code point; the column is compared through `COLLATE "C"` with each element | yes |
| `ENDS WITH` | suffix matching, `right((col COLLATE "C"), length($x)) = $x` | yes |
| `CONTAINS` | substring search, `position($x in (col COLLATE "C")) > 0` | yes |
| `STARTS WITH` | prefix matching, `starts_with((col COLLATE "C"), $x)` | yes |
| `=~` | regular expression, `(col COLLATE "C") ~ ('^(?:' \|\| $x \|\| ')$')` | yes |
| `(o:Order)-[:CONTAINS]->(p:Product)` (a pattern link) | join equality on the link: when either key column is declared `str`, code point — a declared node key pins both sides, a declared edge column pins its own side; with neither declared, the columns' own collations decide. With `Product.sku` declared (as in the tutorial's shop), `r1."product_sku" COLLATE "C" = n2."sku" COLLATE "C"` though the edge declares nothing | when declared |
| `-[:SUBSTITUTE*1..3]->` (a variable-length walk) | the walk's state, endpoint and trail identity, `(<key> COLLATE "C")` on every declared-text key column | yes |

A pattern link compares by code point when either of its two key columns — the edge row's
column or the node's key — is declared as a `str` property: one declared side pins the
comparison, and a node key declared `str` pins both sides of it. A key column you do not declare
has no declared type, so when nothing else pins the comparison its own column collation decides;
declare the key column as a `str` property to pin it. With `Product.sku` declared a `str`
property (as in the tutorial's shop), `(o:Order)-[:CONTAINS]->(p:Product)` emits `r1."product_sku"
COLLATE "C" = n2."sku" COLLATE "C"` even though the edge declares no `product_sku` property. A
variable-length walk pins its state, its endpoint comparison and its trail (the rows it has
already read) for every declared-text key column, so a nondeterministic collation can neither add
a node to a walk nor merge or drop two edge rows.

So a `str` property declared in a plain case-insensitive collation, an ICU collation, or a
nondeterministic one cannot change which rows match, which rows a link pairs, or the order the
keys come back in:
`c.country = 'FR'` matches `FR` and never `fr`, and `ENDS WITH 'FR'` matches `ABC-FR` and never
`abc-fr`. The pin applies to a nondeterministic collation (an ICU collation with
`deterministic = false`) exactly as to any other: the declared type, not the collation, decides.

```python
q = shop.to_sql("MATCH (c:Customer) WHERE c.country < 'G' RETURN c")
print(q.sql)
print(q.params)
```
```text title="output"
SELECT n1."id"
FROM "customer" AS n1
WHERE n1."country" COLLATE "C" < %s::text
('G',)
```
The value is still a `%s::text` parameter; only the column's order is pinned, in the SQL. `ORDER BY`
on a declared `str` key uses the same code-point order, so one query never mixes two notions of
"before".

**Index consequence.** A column declared with a non-`C` collation (most text columns: `en_US.utf8`,
`ICU`, …) is compared through `COLLATE "C"` by every pinned comparison (`=`, `<>`, `<`, `<=`, `>`,
`>=`, `IN`, `STARTS WITH`, `ENDS WITH`, `CONTAINS`, `=~`, and `ORDER BY` on a declared `str` key),
which PostgreSQL does not match against a plain btree index on the column. Keep those index-served
with a matching expression index — `CREATE INDEX customer_country_code_point ON customer (country
COLLATE "C")` — or declare the column `COLLATE "C"` in the first place (`country text COLLATE
"C"`). A pattern link is pinned when either of its key columns is declared `str`, and the pin may be
written on one operand or on both — but an explicit `COLLATE "C"` on either one decides the
collation of the whole comparison, so **both** sides compare by code point, including a column
the declaration leaves untyped. The index consequence is therefore two-sided: give every text
column of a pinned link either a matching expression index or a `COLLATE "C"` declaration. When
the node key is declared `str`, the edge's foreign-key or join-table column is compared through
`COLLATE "C"` even when the edge does not declare it, so index both —
`CREATE INDEX order_line_product_sku_c ON order_line (product_sku COLLATE "C")` and
`CREATE INDEX product_sku_c ON product (sku COLLATE "C")`. When the edge column alone
is declared `str` it is the same: the node key is still compared under `COLLATE "C"`, so an
index on the pinned side alone leaves the other side on a sequential scan. When
neither side is declared, the link compares with no pin and the plain foreign-key index still
serves it.

### Ordering and paging
`ORDER BY v` orders the returned variable's key columns, in key order; a bare item is ascending and `DESC`
reverses every key column, so `ORDER BY o DESC` on a composite key sorts by all of them, each reversed. The
result is unordered unless the query says otherwise; `ORDER BY` on anything but the returned variable — a
property (`ORDER BY o.id`), another variable or an expression — raises `UnsupportedCypherError` with a hint,
because the result is a key set, not a projection.

`SKIP` and `LIMIT` take an integer literal or a `$param`, and either binds as one `%s::bigint` parameter:
`SKIP` becomes `OFFSET`, `LIMIT` becomes `FETCH FIRST … ROWS ONLY`, and neither value ever enters the SQL
text. Both are allowed without `ORDER BY`; the rows PostgreSQL then picks (and drops) are not deterministic.
`LIMIT 0` returns no row. A negative or out-of-`bigint` literal is a `CypherSyntaxError` naming
`SKIP`/`LIMIT`; a negative, out-of-`bigint` or non-`int` `$param` is a `ParameterError` naming the
parameter and never its value. A negative page value says so before any SQL is written:
```python
from cypher2sql import ParameterError

try:
    shop.to_sql("MATCH (c:Customer) RETURN c SKIP $skip", {"skip": -1})
except ParameterError as e:
    print(e)
```
```text title="output"
parameter $skip must be non-negative (line 1, column 34)
  MATCH (c:Customer) RETURN c SKIP $skip
                                   ^^^^^
hint: a page value is zero or more
```

`DISTINCT` dedupes the key list first, then the order applies to the final keys, and `SKIP`/`LIMIT` page
that ordered, deduplicated list. A key column declared as a `str` property orders by code point
([Strings and collation](#strings-and-collation)) and is projected as that same collated expression,
so `SELECT DISTINCT` and its `ORDER BY` agree; a key column you did not
declare as a property has no declared type, so its own column collation decides.
```python
q = shop.to_sql(
    "MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN o ORDER BY o DESC SKIP $skip LIMIT $limit",
    {"skip": 10, "limit": 5},
)
print(q.sql)
print(q.params, q.columns)
```
```text title="output"
SELECT n2."id"
FROM "order" AS n2
WHERE EXISTS (
  SELECT 1
  FROM "customer" AS n1
  WHERE n2."customer_id" = n1."id"
)
ORDER BY n2."id" DESC
OFFSET %s::bigint
FETCH FIRST (%s::bigint) ROWS ONLY
(10, 5) ('id',)
```
`OFFSET` is written before `FETCH FIRST`, so `q.params` follows the query's own `SKIP` then `LIMIT`
order; PostgreSQL's `FETCH FIRST` takes only a `c_expr`, so the cast is parenthesised there. `OFFSET`
takes a full expression and carries none. Both clauses are `%s::bigint`: a page value is a bound
parameter like every other value.

### Mixing property types
A `float` property never compares with an `int` or `Decimal` property in 0.1.0 (PostgreSQL rounds the pair
through `double precision`; no exact cast exists) — compare each property with a value, or store both
properties in columns of one exact numeric type (e.g. `numeric`).
The error names the Cypher properties, even when their columns are renamed; comparing with values compiles
exactly:
```python
from cypher2sql import Column, Node, Schema, UnsupportedCypherError

product = Node(
    "Product",
    table="product",
    key="sku",
    properties={"price": Column("price_cents", int), "weight": Column("weight_grams", float)},
)
mixed_types = Schema(nodes=[product])

try:
    mixed_types.to_sql("MATCH (p:Product) WHERE p.price = p.weight RETURN p")
except UnsupportedCypherError as error:
    print(error)

print(mixed_types.to_sql("MATCH (p:Product) WHERE p.price = 900 AND p.weight = 0.9 RETURN p").sql)
```
```text title="output"
cannot compare float property weight with int property price exactly (line 1, column 25)
  MATCH (p:Product) WHERE p.price = p.weight RETURN p
                          ^^^^^^^^^^^^^^^^^^
hint: PostgreSQL compares the pair through double precision, which rounds values that need more than 53 bits; compare each property with a value, or store both in columns of one exact numeric type (e.g. numeric)
SELECT n1."sku"
FROM "product" AS n1
WHERE n1."price_cents" = %s::bigint
  AND n1."weight_grams" = %s::double precision
```
Re-declaring a column does not help: a property-vs-property comparison emits no cast (`n1."a" = n1."b"`), so
PostgreSQL still uses the columns' real types. To compare the two properties with each other, change the table
(`ALTER TABLE ... TYPE numeric` or a new column) so both properties live in one exact numeric type, then declare
both with that type — a DDL change, not a declaration edit.

## t-string queries
On Python ≥ 3.14 a query may be a t-string: stdlib `string.templatelib.Template`, or any object satisfying the public
`TemplateLike` protocol (`.strings`/`.interpolations`; structural, no import). A Template carries every value: each interpolation is bound as a parameter, text comes from `.strings`
(never re-parsed from values), and the query takes no `params` (that is only for `str`); `q.params` follows the emitted SQL's
textual order, not the interpolations' order. A `$name` left in template text is a `ParameterError` whose hint says use `{name}`.
The structural object is accepted on every version; only the `t"..."` syntax needs 3.14. An interpolation is any object with
`value`, `expression`, `conversion` and `format_spec` (stdlib `Interpolation`). Before parsing, the front-end checks
`len(.strings) == len(.interpolations) + 1` (else `TypeError`) and `len("".join(.strings)) + len(.interpolations) <= max_query_length` (else `LimitExceededError`).

- `to_sql(template, params)` raises `TypeError`: pass no `params`; `{x!r}` or `{x:>5}` → `CypherSyntaxError` at the `!r`/`:>5`.
  An interpolation in a label, type, property-name or variable position → `CypherSyntaxError` ("interpolations are values; names come from the query text").
- Double literal braces (`{{`/`}}`), property maps included; errors show the interpolation as written and name it, never the value.

```python
q = shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c", {"country": "FR"})
print(q.params, q.columns)
```
```text title="output"
('FR',) ('id',)
```
```python {requires="py3.14"}
country = "FR"
q = shop.to_sql(t"MATCH (c:Customer {{country: {country}}}) RETURN c")
print(q.params, q.columns)
```
```text title="output"
('FR',) ('id',)
```

## `SQLQuery`
```text
SQLQuery.to_template() -> Template  # needs Python >= 3.14
```
| Attribute | Type | Meaning |
|---|---|---|
| `sql` | `str` | One `SELECT`, no trailing semicolon, positional `%s` placeholders |
| `params` | `tuple[object, ...]` | One value per `%s` occurrence, in textual order; a *finite* `float` compared with an `int` property is its exact `int` when integral and inside int64 (`5.0` -> `5`) and its exact `decimal.Decimal` otherwise (`5.5` -> `Decimal('5.5')`), while NaN/±infinity bind no placeholder; an `int` compared with a `float` property binds its nearest `float` for ordering, and `=`/`<>` bind no placeholder when no double equals it |
| `columns` | `tuple[str, ...]` | Output column names = the target node's key columns, in key order |

`len(q.params) == q.sql.count("%s")`, with no other `%` and a cast on every placeholder; `sql` is our own generated text, never
caller input — a plain `str`, not `LiteralString`; pyright users cast it where they pass it on (`cast(LiteralString, q.sql)`), that call being the trust boundary. It runs with psycopg 3 `conn.execute`, psycopg 2 `cur.execute`, Django `RawSQL`, SQLAlchemy `exec_driver_sql`; pass `q.params` even when empty.

To embed it, best first — only `q.sql`/`to_template()` is spliced, never a value:

1. t-string (Python ≥ 3.14, psycopg ≥ 3.3 to execute it): `{q.to_template():q}` nests the fragment and continues `$n`; only a nested Template composes — a `%s` string can never enter a t-string.
2. `psycopg.sql` (or any wrapper): splices `q.sql` unchanged, but the final statement still doubles your own literal `%` as `%%`; params in textual order.
3. f-string splice (portable, available now): params in textual order, your own `%` as `%%`, best as a parenthesised CTE ([tutorial §7](tutorial.md#7-use-the-keys-in-a-bigger-query)).

`to_template()` returns a Template built only from `sql` and `params`: each `%s` becomes one `Interpolation` carrying `params[i]` in order, so every value stays a server parameter and the same `SQLQuery` always yields the same strings and values. Today's SQL has no literal `%` at all; if the emitter ever writes one as `%%`, it becomes `%` here. It needs Python 3.14 (below it the call raises `RuntimeError` naming 3.14) and psycopg ≥ 3.3 to execute `{q.to_template():q}`; the library itself still runs on 3.12 with zero dependencies.
```python {requires="py3.14"}
q = shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c", {"country": "FR"})
print(q.to_template().values, q.params)
```
```text title="output"
('FR',) ('FR',)
```

## Parameters in label and type positions
A `$param` may stand where a node label or a relationship type is written: `(x:$kind)` and `-[:$rel]->`. It is a compile-time selector, resolved against the `Schema` before any SQL is written; the result is exactly the SQL for the named label or type, with every identifier taken from your declarations. Only these two positions take a name parameter.
```python
template = "MATCH (x:$kind) RETURN x"
for kind in ("Customer", "Order"):
    print(shop.to_sql(template, {"kind": kind}).sql)
```
```text title="output"
SELECT n1."id"
FROM "customer" AS n1
SELECT n1."id"
FROM "order" AS n1
```
Because the selector is resolved at compile time, each label/type has its own SQL: prepare one statement per label and type. The same `(template, params)` still compiles byte-identically. A label written literally is compiled directly, and property values are still ordinary `%s` parameters.

Only declared names are accepted: a selector resolves to exactly one declared name — one label per pattern element — and a rejected value raises `ParameterError` naming the value (truncated to 63 bytes) and a bounded hint (a suggestion, the declared names, or the size clause). A declared name that does not fit the pattern is the same `CypherSemanticError` a literal would raise; a list or tuple is not a single declared name: it raises `UnsupportedCypherError` (one label per pattern element; matching several labels at once is not supported). The value never becomes SQL text: it only selects among the identifiers you declared, and inference, limits and ambiguity errors are unchanged.

## `Node` and `Column`
```text
Node(label: str, *, table: str, key: str | tuple[str, ...],
     properties: Mapping[str, PropertyType | Column] | None = None)
Column(name: str, type: PropertyType)
```
One table whose rows are nodes with one label; `key` is its primary key (a tuple if composite). Key columns are properties only if
listed: a key you leave out still identifies the node, still joins its foreign keys and is still selected by `RETURN`, but
`n.that_key` is an `unknown property` error and an untyped walk compares its rendered text instead of casting it back to its type. A property is a `PropertyType` (same-named column) or a `Column` (renamed: `{"price": Column("price_cents", int)}`). Every name that becomes a SQL identifier (a table, column or key) follows the identifier rules in [Errors](#errors) and is quoted in the emitted SQL; a label or type is held to the same rules, and a property key is only a lookup name — a `Column`-renamed key is not validated at all. `PropertyType` is exactly:

| Type | Cast | A `$param` fits if it is (`None` always fits) |
|---|---|---|
| `str` | `text` | a `str` with no NUL and no surrogate code point (it must `encode("utf-8")`) |
| `int` | `bigint`; `numeric` for a finite fractional or out-of-int64 `float` | an `int`, not `bool`, in −2⁶³ … 2⁶³−1 (Cypher integers are 64-bit), or a `float` |
| `float` | `double precision` | a `float`, including ±inf and NaN as in Cypher, or a fitting `int` (an exact comparison) |
| `bool` | `boolean` | a `bool` |
| `decimal.Decimal` | `numeric` | a fitting `int`, NaN, or a finite `Decimal` with ≤ 131072 digits before the point and ≤ 16383 after (PostgreSQL's limits; no infinities: PostgreSQL < 14 lacks them) |
| `datetime.date` | `date` | a `date` that is not a `datetime` |
| `datetime.datetime` | `timestamptz` | a `datetime`, aware or naive (read in the session time zone) |
| `uuid.UUID` | `uuid` | a `UUID` |

A `$param` for `IN` is a Python `list` or `tuple` of those values (`None` allowed) and binds as
one array parameter cast to the element type (`%s::text[]`); every element must satisfy the row
for the compared property, or `ParameterError` names the parameter and that type. A scalar where
a list is expected is the same error. A list or tuple in a label or type selector position is
still `UnsupportedCypherError` (one label per pattern element).

## `Edge`
```text
Edge(type: str, source: NodeType, target: NodeType, *,
     source_columns: str | tuple[str, ...] | None = None,
     target_columns: str | tuple[str, ...] | None = None, table: str | None = None,
     properties: Mapping[str, PropertyType | Column] | None = None,
     key: str | tuple[str, ...] | None = None)
```
`(source)-[:type]->(target)`: `source_columns` hold the source's key, `target_columns` the target's. Only `source_columns` means a
foreign key in the target's table (`table` is `target.table`, `target_columns` its key); only `target_columns` the reverse (`table` then implied and an error if given). A join table names both sides and `table`. A self-reference is a foreign key:
`Edge("MANAGES", employee, employee, source_columns="manager_id")` is `(manager)-[:MANAGES]->(report)`; the named side sets
direction. `properties` are columns of `table`. `key` names one edge row (default: distinct source then target columns, `WROTE` → `("customer_id", "product_sku")`), so no edge matches twice; a `type` may recur between labels (`[:TAGGED]` from `:Product` and
from `:Order` are two edges, picked by the labels around them).

## `NodeType` and `EdgeType`
`Schema` accepts any objects with these read-only attributes (structural `typing.Protocol`s), e.g. ORM adapters; `Node`/`Edge` implement them; edge endpoints must be objects in `nodes`.

| Protocol | Attributes |
|---|---|
| `NodeType` | `label: str`, `table: str`, `key: tuple[str, ...]`, `properties: Mapping[str, Column]` |
| `EdgeType` | `type: str`, `source: NodeType`, `target: NodeType`, `table: str`, `source_columns: tuple[str, ...]`, `target_columns: tuple[str, ...]`, `key: tuple[str, ...]`, `properties: Mapping[str, Column]` |

## `Limits`
Frozen, keyword-only: `Schema(..., limits=Limits(max_pattern_size=8))`; see `LimitExceededError`.

| Field | Default | Bounds |
|---|---|---|
| `max_query_length` | `10_000` | characters of Cypher text (for a Template: joined text plus interpolation slots, checked before parsing) |
| `max_nesting` | `32` | depth of nested parentheses, `NOT`s, operators and subqueries (a flat `a AND b AND c` is one level) |
| `max_pattern_size` | `32` | node + relationship patterns in the whole query (≈ joins), summed: the declared pattern plus every hop of every non-zero length a join-tier `[*a..b]` stands for (`Σ(2k-1)`, so `*1..3` is `1+3+5`; zero hops add nothing), and every alternative of an inferred untyped path. A pattern predicate or an `EXISTS { ... }` body is charged where it is bound, once per body, and each body of a nested subquery is charged in turn. A bound whose own hops are over it is compiled with `WITH RECURSIVE` instead and is not charged, and a non-zero untyped bound is one walk and is never charged either; the total is what raises `LimitExceededError`, whose span is the bound that pushes it over |
| `max_path_length` | `8` | the longest upper bound `[*a..b]` may name, typed or untyped, and the longest inferred untyped path between two labels (either arrow). A bound past it raises `LimitExceededError`, join tier or recursive walk |
| `max_inferred_paths` | `32` | shortest relationship paths inferred for one untyped relationship (either arrow; a typed relationship never infers); more raise `LimitExceededError` naming this limit and the count — a `10**N` bound once CPython's int-to-string cap is reached (declare an `Edge` instead) |
| `max_edge_branches` | `32` | the declared-edge branches one untyped `[*a..b]` walk may union, where a branch is one declared edge traversed one way, emitted as one `SELECT`: its first hops leaving the left node plus the hops each following step may take, pruned to the hops that can still reach the target within the remaining depth. An edge that can leave both the left label and an intermediate label contributes to both, and forward and backward of one undirected edge are two. More raise `LimitExceededError` naming this limit and the count; name a relationship type or raise it. A walk needing fewer emits fewer |
| `open_path_length` | `None` | the depth an open-ended `*`/`*a..` resolves to before anything else is planned, typed or untyped; it has no default — unset, an open-ended path raises `LimitExceededError` naming this field, because a path that never stops is not a query — and it must be a positive integer no larger than `max_path_length` (else `SchemaError`). An open-ended `*a..` whose lower end exceeds the resolved depth raises `LimitExceededError` too, naming the depth, rather than returning no rows. Truncation at this depth is silent — a rewrite would change results — and a chain longer than N is cut there: keys beyond N hops are not returned |

The hint names the field to raise; raise it on the same `Schema` and the same query compiles:
```python
from cypher2sql import LimitExceededError, Limits

nested_query = "MATCH (c:Customer) WHERE (((c.country = 'FR'))) RETURN c"
tight = Schema(nodes=[customer, order], limits=Limits(max_nesting=2))
try:
    tight.to_sql(nested_query)
except LimitExceededError as error:
    print(error)

roomier = Schema(nodes=[customer, order], limits=Limits(max_nesting=3))
print(roomier.to_sql(nested_query).sql)
```
```text title="output"
nesting is deeper than max_nesting (2) (line 1, column 28)
  MATCH (c:Customer) WHERE (((c.country = 'FR'))) RETURN c
                             ^
hint: raise Limits(max_nesting=...) or simplify the parentheses
SELECT n1."id"
FROM "customer" AS n1
WHERE n1."country" COLLATE "C" = %s::text
```

Measured compile, planning and execution numbers for representative shapes, the plans they produce, and the index a non-`C` collation needs are in [Performance](performance.md).

## Supported Cypher
`MATCH` with comma-separated paths; nodes with zero or one label and a property map; relationships
`-[r:TYPE {..}]->`, `<-`, undirected, untyped; a relationship may be a variable-length expansion
`-[r:TYPE*a..b]->` or `-[*a..b]-` (`*2` is `*2..2`, `*..3` is `*1..3`, `*0..0` is zero hops: both sides are
the node itself). A property map is exactly the `WHERE` it stands for: `MATCH (n:N {k: $v})` matches what
`MATCH (n:N) WHERE n.k = $v` matches, and `{k: null}` matches no row, because NULL equals nothing.

A typed bound's every length is one join/`EXISTS` alternative while its hops fit `max_pattern_size`; an
open-ended `*`/`*a..` or a bound whose hops exceed that budget is one cycle-safe `WITH RECURSIVE` walk
instead, stopping at `open_path_length` (`*` resolved first) or at the bound; a chain longer than that is cut
there, so keys beyond it are not returned.

A non-zero untyped bound is one `WITH RECURSIVE` walk over the declared edge set: `->` reads every declared
edge forward, `<-` every declared edge backward, and an undirected `-` both ways. Only the hops that can still
reach the target within the remaining depth are emitted; each reads any row of its declared edge whose leaving
key equals the current node's key, and one path never reads the same edge row twice.

The hop casts the frontier text back to the key's type —
`e12."order_id" = (reach1.current::text[])[2]::bigint`, which lets the edge column's own index serve the
lookup — only when every hop that can produce that frontier key agrees on one type, the departing column carries
that same type (its own declaration, or the key's type when the edge leaves it undeclared), and that type is one
of `bigint`, `boolean`, `uuid`, `date` and `timestamptz`. Declaring the node key and the foreign-key or
join-table column that carries it with that same exact type makes it hold; a `str`, `numeric` or `float` key, a
key left undeclared, or two edges that disagree about its type keep the pinned code-point comparison instead —
`((e12."order_id")::text COLLATE "C") = ((reach1.current::text[])[2] COLLATE "C")` for a column that is not
itself text, the column's own `COLLATE "C"` when it is — and give up that index.

The walk stops at the last hop that can land on the target, never past `b` (or `open_path_length` for `*`/`*a..`), each
declared-edge branch it unions is capped by `max_edge_branches`, and keys come back once each; `*0..0` is the
identity — both sides are the node itself and no edge row is read. An endpoint no walk of the bound reaches
matches nothing.

A walk whose right end is the returned node is computed once per statement whenever its start is a row scope
the statement can read once — the common `MATCH (x {..})-[*]->(target)` shape, and equally one whose start an
earlier clause bound and `WITH` carried forward: the start row is one `anchor<i> AS NOT MATERIALIZED` entry, its
state, step and endpoint are one `reach<i> AS MATERIALIZED` `WITH RECURSIVE` entry, and the target's `WHERE`
matches its keys against that endpoint set. The number of candidate target rows then never multiplies the
walk's work. A walk stays inline, inside the `EXISTS` that tests it and evaluated per candidate row, when the
returned node is the walk's own left end (`MATCH (c:Customer)-[*1..2]->(o:Order) RETURN c`), and when it is
written inside a pattern-predicate group (`MATCH (c:Customer), (o:Order) WHERE (c)-[*1..2]->(o) RETURN c`).

Two occurrences in one path never bind the same relationship row: a join-tier expansion's hops are compared
with the path's declared relationships inside its `EXISTS`, and a recursive walk starts its trail with the row
each one actually binds (never both ends of an undirected edge) and never re-reads a row. A single declared
relationship — or a `--` that resolves to one — therefore composes with an untyped walk: the walk's trail is
seeded with the row it already read. Only occurrences that each need their own row stream are refused: two
variable-length occurrences sharing a declared edge (two `[*a..b]`, typed or untyped), two inferred multi-hop
`--` sharing one, or one of each. Two occurrences that merely share a type name on different declared edges
are not refused. A property map on a variable-length relationship raises `UnsupportedCypherError` too.

An empty interval (`*2..1`, `*..0`) matches nothing; an open-ended `*a..` whose lower end is past the resolved
`open_path_length` is not an empty interval: it raises `LimitExceededError` naming that depth, because the
bound itself was refused, not satisfied by no path.

`WHERE` over `n.prop` and `r.prop` with `= <> < <= > >=`, `IN`, `STARTS WITH`, `ENDS WITH`,
`CONTAINS`, `=~`, `AND OR XOR NOT`, `IS [NOT] NULL`, `n:Label`;
literals; `$params` (a value, or a declared label or type as a selector); t-string interpolations;
`RETURN [DISTINCT] v [ORDER BY v [ASC|DESC]] [SKIP operand] [LIMIT operand]`.

`ORDER BY` names the returned variable alone — a property, another variable or an expression raises
`UnsupportedCypherError` with a hint — and orders by its key columns in key order; `DESC` reverses every
one of them. `SKIP` and `LIMIT` each take an integer literal or a `$param`, bound as `%s::bigint`: a
negative or out-of-`bigint` literal is a `CypherSyntaxError` naming the clause, a negative, oversized
or non-`int` `$param` is a `ParameterError` naming the parameter and never its value, and `LIMIT 0` is
valid. Both clauses are
allowed without `ORDER BY`, which makes the chosen rows non-deterministic. `DISTINCT` dedupes the keys
first, then the order and the page apply to the final list. A key column declared as a `str` property
orders by code point (`COLLATE "C"`); a key column not declared as a property has no declared type, so
its column's collation decides. See [Ordering and paging](#ordering-and-paging).

`IN` tests a property against a list: `n.prop IN ['a', 'b']` or `n.prop IN $list`. A property
list compiles to one bound array, `n."prop" COLLATE "C" = ANY(%s::text[])`, cast to the
property's type. An empty list matches nothing — never every row. A NULL element never equals
anything on its own: `'MUG' IN ['MUG', NULL]` is TRUE because another element matched, and
`'X' IN ['MUG', NULL]` is NULL (no row) because none did, exactly as Cypher. A list literal holds
only literals and `$params`; an element of a type the property can never equal simply never
equals anything. A
`$param` list must be a list of values the property can equal (NULL elements allowed; Cypher's
one numeric domain means `1.0` fits an `int` property): a scalar, or an element the property can
never equal, raises `ParameterError` naming the parameter and the declared type, never a value.
The left side may also be a literal or a `$param`: membership is decided in Python, the condition
compiles to `TRUE`, `FALSE` or `NULL` with no array placeholder, and a `TRUE` condition drops the
`WHERE` clause entirely. `IN` needs a list literal or a `$param` on its right.

`STARTS WITH`, `ENDS WITH` and `CONTAINS` compare a string property with a string literal, a
`$param` or another string property. They compile to PostgreSQL string functions —
`starts_with((value COLLATE "C"), %s::text)`, `position(%s::text in (value COLLATE "C")) > 0`,
and `right((value COLLATE "C"), length(%s::text)) = %s::text` for `ENDS WITH`, which binds the
needle twice — never `LIKE`, so `%`, `_` and `\` in a value are data and the comparison is
case-sensitive. The column carries `COLLATE "C"`, so a case-insensitive or nondeterministic
collation cannot make any of the three match more than the characters say. `STARTS WITH` needs
PostgreSQL ≥ 15 (`starts_with`); `CONTAINS` and `ENDS WITH` work on older servers. An empty needle
matches every non-NULL string; NULL on either side makes the answer NULL, which `NOT` keeps NULL.
A non-string literal operand makes the answer NULL, as in Cypher; a `$param` that is not a string
raises `ParameterError` naming the parameter.

`=~` matches a string property against a regular expression over the whole string. The pattern
is a bound parameter, emitted as `(value COLLATE "C") ~ ('^(?:' || %s::text || ')$')` (or `!~`
under `NOT`), so `'ab'` matches `ab` but not the `ab` inside `abc`. Anchoring is the whole-string
match Cypher specifies; a `^` or `$` in the pattern is redundant but harmless unless you rely on
Java's multi-line `$`. The column carries the same `COLLATE "C"` pin, so the match is by code
point whatever the column's collation. The engine is PostgreSQL's native
**POSIX regular expressions (ARE), not Java's**: `\d`, `\w`, character classes and alternation
work, while Java-only constructs do not carry over. In particular `\Q…\E` is not an escape in
POSIX ARE; escape each metacharacter with a backslash instead. `%` and `_` are ordinary
characters in a pattern. A NUL or surrogate in the pattern raises `ParameterError`. A pattern
whose unescaped parentheses are unbalanced, or that starts with a `(?flags)` group (PostgreSQL
applies inline options only at the start of the pattern, outside the anchors), is refused at
compile time with a teaching error. Any other pattern PostgreSQL cannot parse raises the
driver's `InvalidRegularExpression` when the SQL executes, and the pattern value is never
echoed. NULL on either side is NULL. A pattern is never `LIKE` text and never enters the SQL
string.

A pattern predicate — `(n)-[:T]->()`, `(n)<-[:T]-(m)`, `(n)-[:T*1..2]->()` — is a condition, not a value:
it may appear wherever a condition may, never as a comparison operand or an `IS NULL` operand (that
raises a `CypherSemanticError` naming the construct; test the variable an `OPTIONAL MATCH` may leave
missing instead). It names only variables already bound; a name it does not know is a
`CypherSemanticError` with a hint to use `EXISTS { MATCH ... }` to introduce one. An unlabeled `()`
is legal only where exactly one declared node type fits — the far end of a named relationship, or the
only type left once the named ends are bound — so name the label anywhere else, or the pattern raises
`CypherSemanticError: cannot tell which node type`. It compiles to one correlated `EXISTS`, and `NOT`
over it to `NOT EXISTS`, which is true
for a node with no match; no row of the pattern is fetched, so the predicate can neither multiply rows nor
leak a row the pattern does not match. Direction, type and label are all part of the question, and an
untyped `--` infers its endpoints exactly as in `MATCH` (the A–C–B rule, `max_inferred_paths` and
`max_path_length` apply unchanged). Over a variable an `OPTIONAL MATCH` may have left unbound it is NULL,
not FALSE, and `NOT` keeps NULL as NULL.

`EXISTS { ... }` asks the same question with a pattern body: one or more `MATCH` clauses (a bare pattern
is shorthand for `MATCH`), each with an optional `WHERE`, and an optional trailing `RETURN <literal>`
that changes no answer and must be the body's last clause. It may declare
variables of its own, and a name it reuses correlates with the outer query; every `MATCH` of the body is a
relationship-uniqueness scope of its own. A body may nest another `EXISTS` in a `WHERE`: each level
correlates to the levels above, and aliases and CTE names are position-based, so the same query compiles
to the same SQL on every run. `EXISTS` is two-valued: FALSE, never NULL, when no row matches.
`OPTIONAL MATCH`, `WITH`, an aggregate/function call and returning a variable inside the body raise
`UnsupportedCypherError` with a hint; an unrelated pattern predicate and a body whose names do not
resolve raise `CypherSemanticError`.

Several `MATCH` clauses chain: a later clause reuses the variables an earlier one declared, and each `MATCH`
filters the rows the previous ones produced. `OPTIONAL MATCH` keeps every row of the required part when its
pattern matches nothing, leaving the variables it introduced NULL; a `WHERE` written inside it filters that
optional expansion only, never the required rows, and a predicate outside it reads an optional variable
through three-valued logic (`b IS NULL`, `b.total > 5`). An `EXISTS { ... }` in that `WHERE` follows the
same rule: it filters the expansion, and nothing outside the scope rejects a row with it.

A later `MATCH` naming an optional variable — a bare `(b)`, `(b:Label)`, or a relationship such as
`(b)-[:CONTAINS]->(p)` — requires that variable to be present, because NULL is not a node; a bare
re-declaration adds no second node and the relationship is checked against the columns the optional group
exposes. `r IS NULL` on a relationship an `OPTIONAL MATCH` declared — variable-length ones included — is true
exactly when that optional side matched nothing. Relationship uniqueness holds within one clause: two `MATCH`
clauses may bind the same relationship, two paths of one clause may not; naming a relationship variable again
in a later clause raises `UnsupportedCypherError`.

An optional group that no predicate or later clause reads is pruned before planning: it cannot change the key
set.

The result is a key set, so `RETURN` of any variable an `OPTIONAL MATCH` introduced raises
`UnsupportedCypherError`, even when a later mandatory `MATCH` requires it to be present: a null row is not a
key set, so return the variable the optional side hangs off.

`WITH` starts a new variable scope: `WITH a, b` keeps exactly those variables, `WITH a AS x` renames one, and
`WITH` may be chained. A later clause referencing a variable the `WITH` did not keep — in `RETURN`,
`WHERE` or a predicate — raises a `CypherSemanticError` naming it, with the span on the use; a later
pattern may still declare a fresh variable of that name. A `WHERE` written after `WITH` filters the
rows the query has produced so far — including rows an earlier `OPTIONAL MATCH` left NULL — and can
name both the projected variables and the ones still bound when the clause starts. It is a real
boundary: the conjunct joins the outer `WHERE` and is never folded into an optional expansion, so
`WITH b WHERE b IS NULL` keeps the rows the optional side missed. `WITH DISTINCT` is accepted and is
a no-op, because the result is already a key set.
Only whole variables are supported: each item is a bound node or relationship variable, optionally `AS` a new
name. Aggregation, a function call, a property projection, `WITH *`, `ORDER BY`, `SKIP` or `LIMIT` inside `WITH`
raises `UnsupportedCypherError` with a hint.

Missing labels and types are inferred (ambiguity is an error). A named relationship type must resolve to
exactly one declared edge between the endpoints (either direction when undirected), else a
`CypherSemanticError`. An untyped relationship first tries any declared edge joining the endpoints in the
pattern's direction (either direction when the relationship is undirected); only when none joins them does it
follow the shortest declared path (`A-C-B`) up to `max_path_length`, a deliberate extension of Cypher's
single-relationship `--`, emitted as OR-of-`EXISTS`; no path at all is a `CypherSemanticError` naming the
foreign keys that would relate them (a longer path, or more than `max_inferred_paths` equally short paths —
declare an `Edge` or raise the limit — is a `LimitExceededError`).

### Not supported in 0.1.0
Each construct below is valid Cypher that this compiler refuses with `UnsupportedCypherError` and a
hint, never a bare syntax error; the alternative is usually one query away.

| You write | Why it cannot compile | Do this instead |
|---|---|---|
| `RETURN *`, `RETURN n.name`, `RETURN n, m`, a relationship or a path | the result is one node type's key set, not a projection | return the node variable alone; its key columns are selected for you |
| `RETURN count(*)`, `RETURN sum(o.total)` | the result is a key set, not a number | return the node variable and count its keys around the SQL (`len(rows)`, or `SELECT count(*) FROM (...)`) |
| `size(p.sku)`, `date()`, `datetime()`, `duration()` | a function call builds a value, and temporal values are not part of the query language here | filter with comparisons, `AND`/`OR`/`NOT`, `IS [NOT] NULL` and pattern predicates; compare a stored temporal column with a value |
| `RETURN p[0]`, `RETURN p[0..2]` | a key set has no elements or length | return the variable; read the pieces you need alongside its keys |
| `[x IN xs \| x]`, `[(a)-->(b) \| b]` | it builds a value, and the result is keys | ask the question with a pattern predicate or `EXISTS { MATCH ... }` in `WHERE`, then return the variable |
| a property, aggregate or function in `WITH`; `WITH *` | `WITH` keeps exactly the whole variables you list | name them: `WITH a, b`, and filter with `WHERE` |
| `ORDER BY`, `SKIP` or `LIMIT` inside `WITH` | the result is an unordered key set until `RETURN` orders and pages it | filter with `WHERE`; order and page after `RETURN` |
| `ORDER BY o.name`, `ORDER BY o + 1`, `ORDER BY o, p` | the result is a key set, not a projection | order by the returned variable alone, e.g. `ORDER BY o` |
| `MATCH p = (…)->()`, `RETURN p` | a path is not a key set; path values are not supported in 0.1.0 | return the node variable; ask path questions with a pattern predicate or `EXISTS { MATCH ... }` |
| `CASE WHEN … THEN … ELSE … END` | the result is a key set, so there is no value to compute | filter with comparisons and `AND`/`OR`/`NOT`, or compute the `CASE` around the SQL |
| `{a: 1}` as a value | a map is not one of the declared property types, and the result is keys | compare one property at a time (`n.a = 1`), or query a JSON column in your own SQL |
| `UNWIND $rows AS row` | `UNWIND` emits rows, not one node type's keys | filter a property with `IN` (a list literal or one list `$param`), or compile one query per value |
| `UNION`, `UNION ALL` | two result sets are not one key set | compile one query per pattern and union their keys in your own SQL |
| `CALL { ... }`, `CALL db.labels()` | procedures and subqueries change the row stream | compile the question as one pattern; run procedures with your own SQL |
| `FOREACH (x IN xs \| SET ...)` | writes are not compiled | run the write loop with your own SQL |
| `CREATE`, `MERGE`, `SET`, `DELETE`, `REMOVE` | the compiler reads one node type's keys: it never writes | run writes with your own SQL |

## Errors
```text
Cypher2SQLError                 base of everything raised on purpose
├── SchemaError                 Schema(...) or a declaration (Node/Edge/Column/Limits) was rejected
└── QueryError                  to_sql(...) rejected a query; .reason .line .column .span .hint
    ├── CypherSyntaxError       the text is not valid Cypher
    ├── CypherSemanticError     unknown label, type, property or variable; ambiguity; misuse
    ├── UnsupportedCypherError  valid Cypher that cypher2sql does not compile (writes, a returned optional variable, `WITH`/an aggregate inside `EXISTS`, ...)
    ├── ParameterError          a $param is missing, has an unsupported property type, misfits its property or its IN list, or is a label/type selector naming an undeclared label/type (in that selector position a list or tuple raises UnsupportedCypherError)
    └── LimitExceededError      a Limits field was exceeded
```
`QueryError` attributes: `reason: str` (one line), `line`/`column: int` (1-based), `span: tuple[int, int]` (0-based
`[start, end)` offsets into the query), `hint: str | None`. `str(error)` is reason and position, the offending line (≤ 120
chars) with carets under the span, and the hint (`` `id` is the primary key of Customer; add it to properties ``).
A name taken from the query is echoed cut to 63 UTF-8 bytes with `…`; declared names are escaped and
shown within the same hint budget (a long list is cut with `…`). An unknown label, relationship type or
property hint lists what the schema declares — or the size clause when the name is over 63 bytes; a
missing variable or parameter gets its own static hint. Control characters in the shown line are
escaped, so the carets stay under the token.

### Error catalog
Every message below is pinned by `tests/test_error_catalog.py`: the type, a stable case id (its
pytest id), the hint shape (`none`, or a regular expression), and an example that also runs in
the test suite. The examples share the schema declared at the top of this page.
<!-- error-catalog -->
| Type | Case | Hint | Example |
|---|---|---|---|
| `CypherSyntaxError` | `expected-token` | none | `shop.to_sql("MATCH (c:Customer RETURN c")` |
| `CypherSemanticError` | `unknown-label` | `^did you mean :Customer\?$` | `shop.to_sql("MATCH (c:Custmer) RETURN c")` |
| `CypherSemanticError` | `unknown-property` | `^did you mean country\?$` | `shop.to_sql("MATCH (c:Customer {countri: 'FR'}) RETURN c")` |
| `CypherSemanticError` | `unknown-variable` | `^declare it in MATCH$` | `shop.to_sql("MATCH (c:Customer) RETURN x")` |
| `CypherSemanticError` | `ambiguous-node-type` | `^add a label$` | `shop.to_sql("MATCH (c) RETURN c")` |
| `CypherSemanticError` | `unknown-relationship` | `^relationship types: :PLACED$` | `edged.to_sql("MATCH (c:Customer)-[:LIKES]->(o:Order) RETURN c")` |
| `UnsupportedCypherError` | `unsupported-write` | `^run writes with your own SQL$` | `shop.to_sql("CREATE (c:Customer {name: 'Ada'})")` |
| `UnsupportedCypherError` | `unsupported-order` | `^the result is a key set: order by` | `shop.to_sql("MATCH (c:Customer) RETURN c ORDER BY c.name")` |
| `UnsupportedCypherError` | `mixed-property-types` | `^PostgreSQL compares the pair through double precision` | `mixed.to_sql("MATCH (p:Product) WHERE p.price = p.weight RETURN p")` |
| `ParameterError` | `missing-parameter` | `^pass it in params: to_sql` | `shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c")` |
| `ParameterError` | `parameter-type` | `^pass a str with no NUL or surrogate$` | `shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c", {"country": b"SECRET"})` |
| `ParameterError` | `selector-unknown-label` | `^labels: :Customer, :Order$` | `shop.to_sql("MATCH (c:$kind) RETURN c", {"kind": "Xyzzy"})` |
| `LimitExceededError` | `query-too-long` | `^raise Limits\(max_query_length=\.\.\.\) or send a shorter query$` | `limited.to_sql("MATCH (c:Customer) RETURN c")` |
| `LimitExceededError` | `nesting-too-deep` | `^raise Limits\(max_nesting=\.\.\.\) or simplify the parentheses$` | `nested.to_sql("MATCH (c:Customer) WHERE (((c.name = 'x'))) RETURN c")` |
| `LimitExceededError` | `pattern-too-large` | `^raise Limits\(max_pattern_size=\.\.\.\) or write a shorter pattern$` | `limited_pattern.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c")` |
| `SchemaError` | `edge-no-side` | none | `Edge("PLACED", customer, order)` |
| `SchemaError` | `invalid-identifier` | none | `Node("a" * 4096, table="t", key="id")` |
| `SchemaError` | `duplicate-label` | none | `Schema(nodes=[customer, customer])` |
| `SchemaError` | `limits-not-positive` | none | `Limits(max_query_length=0)` |
<!-- /error-catalog -->
```python
from cypher2sql import Column, Cypher2SQLError, Edge, Limits, Node, QueryError, Schema


def show_error(run):
    try:
        run()
    except Cypher2SQLError as error:
        reason = error.reason if isinstance(error, QueryError) else str(error)
        print(f"{type(error).__name__}: {reason}")


show_error(lambda: shop.to_sql("MATCH (c:Customer RETURN c"))
show_error(lambda: shop.to_sql("MATCH (c:Custmer) RETURN c"))
show_error(lambda: shop.to_sql("MATCH (c:Customer {countri: 'FR'}) RETURN c"))
show_error(lambda: shop.to_sql("MATCH (c:Customer) RETURN x"))
show_error(lambda: shop.to_sql("MATCH (c) RETURN c"))

placed = Edge("PLACED", customer, order, source_columns="customer_id")
edged = Schema(nodes=[customer, order], edges=[placed])
show_error(lambda: edged.to_sql("MATCH (c:Customer)-[:LIKES]->(o:Order) RETURN c"))

show_error(lambda: shop.to_sql("CREATE (c:Customer {name: 'Ada'})"))
show_error(lambda: shop.to_sql("MATCH (c:Customer) RETURN c ORDER BY c.name"))

product = Node(
    "Product",
    table="product",
    key="sku",
    properties={"price": Column("price_cents", int), "weight": Column("weight_grams", float)},
)
mixed = Schema(nodes=[product])
show_error(lambda: mixed.to_sql("MATCH (p:Product) WHERE p.price = p.weight RETURN p"))

show_error(lambda: shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c"))
show_error(lambda: shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c", {"country": b"SECRET"}))
show_error(lambda: shop.to_sql("MATCH (c:$kind) RETURN c", {"kind": "Xyzzy"}))

limited = Schema(nodes=[customer, order], limits=Limits(max_query_length=10))
nested = Schema(nodes=[customer, order], limits=Limits(max_nesting=2))
limited_pattern = Schema(nodes=[customer, order], limits=Limits(max_pattern_size=1))
show_error(lambda: limited.to_sql("MATCH (c:Customer) RETURN c"))
show_error(lambda: nested.to_sql("MATCH (c:Customer) WHERE (((c.name = 'x'))) RETURN c"))
show_error(lambda: limited_pattern.to_sql("MATCH (c:Customer)-[:PLACED]->(o:Order) RETURN c"))

show_error(lambda: Edge("PLACED", customer, order))
show_error(lambda: Node("a" * 4096, table="t", key="id"))
show_error(lambda: Schema(nodes=[customer, customer]))
show_error(lambda: Limits(max_query_length=0))
```
```python
from cypher2sql import ParameterError

try:
    shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c")
except ParameterError as e:
    print(e)
```
```text title="output"
missing parameter $country (line 1, column 29)
  MATCH (c:Customer {country: $country}) RETURN c
                              ^^^^^^^^
hint: pass it in params: to_sql(cypher, {"country": ...})
```
`SchemaError` messages start with the declaration (`Schema`, `Node Customer`, `Edge PLACED (Customer -> Order)`, `Column price` or `Limits`).
Every declared name in one is escaped and cut to the same 63-byte budget, and the whole message is one line of at most 200 characters.
`Node`, `Edge`, `Column` raise it for: an edge naming neither side, both without `table`, or one plus `table`; column counts
differing from the referenced key; an empty key, label or type; an unsupported property type; a table/column name that is empty,
over 63 UTF-8 bytes, has NUL or `%`, or is not valid UTF-8 text (a surrogate), and a label or type
name held to those same identifier rules. `Schema` re-checks it all and adds duplicate labels,
a duplicate edge `type` between the same node types, an endpoint not in `nodes`, a non-positive or missing limit
(every `Limits` field, `max_edge_branches` included).
```python
from cypher2sql import SchemaError

try:
    Edge("PLACED", customer, order)
except SchemaError as e:
    print(e)
```
```text title="output"
Edge PLACED (Customer -> Order): name source_columns (foreign key in Order's table), target_columns (foreign key in Customer's table), or both with table= (join table)
```
