# API reference
Compile a Cypher pattern over your PostgreSQL schema into one parameterized `SELECT` that returns the primary keys of one node type.

```python
from cypher2sql import Edge, Node, Schema

customer = Node("Customer", table="customer", key="id", properties={"country": str})
order = Node("Order", table="order", key="id")
shop = Schema(
    nodes=[customer, order],
    edges=[Edge("PLACED", customer, order, source_columns="customer_id")],
)
q = shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c", {"country": "FR"})
print(q.sql)
print(q.params)
```
```text title="output"
SELECT n1."id"
FROM "customer" AS n1
WHERE n1."country" COLLATE "C" = %s::text
('FR',)
```
**Status: 0.1.0 (pre-1.0)** — the API may still change; every example below runs in the test suite, except the four t-string blocks across these docs, which run in CI on Python 3.14 (on 3.13 they are skipped with a visible count, never silently).

## The Python API

### Declare once
```text
Node(label: str, *, table: str, key: str | tuple[str, ...],
     properties: Mapping[str, PropertyType | Column] | None = None)
Edge(type: str, source: NodeType, target: NodeType, *,
     source_columns: str | tuple[str, ...] | None = None,
     target_columns: str | tuple[str, ...] | None = None, table: str | None = None,
     properties: Mapping[str, PropertyType | Column] | None = None,
     key: str | tuple[str, ...] | None = None)
Column(name: str, type: PropertyType)
Schema(*, nodes: Iterable[NodeType], edges: Iterable[EdgeType] = (),
       limits: Limits = Limits())
Limits(*, max_query_length: int = 10_000, max_nesting: int = 32,
       max_pattern_size: int = 32, max_path_length: int = 8,
       max_inferred_paths: int = 32, max_edge_branches: int = 32,
       open_path_length: int | None = None)
```
Declare once, infer the rest. A `Node` names its table, primary key and queryable properties; a `Column` renames one (`{"price": Column("price_cents", int)}`). A key column does not need to be listed in `properties` to be selected or joined; list it when you want `n.key` in a predicate. An `Edge` names the columns that hold each end's key: `source_columns` alone is a foreign key in the target's table, `target_columns` alone the reverse, and both plus `table` a join table. `Schema` validates every declaration, copies it, and stays immutable.

`Edge(key=...)` names one edge row (default: the distinct source then target columns, so no edge matches twice); `Edge.properties` are columns of its table; a `type` may recur between different label pairs.

| Name | Kind |
|---|---|
| `Schema` | class |
| `Node`, `Edge`, `Column` | classes |
| `NodeType`, `EdgeType` | protocols |
| `PropertyType` | type alias |
| `Limits` | class |
| `SQLQuery` | frozen dataclass |
| `TemplateLike` | protocol |
| `Cypher2SQLError` | base exception |

`Schema` is the only compiler: it accepts any objects with the read-only attributes of `NodeType` and `EdgeType` (structural `typing.Protocol`s, so an ORM adapter can satisfy them), and `Node`/`Edge` are the shipped implementations. `NodeType` needs `label`, `table`, `key` and `properties`; `EdgeType` requires `type`, `source`, `target`, `table`, `source_columns`, `target_columns`, `key` and `properties`. `PropertyType` is the eight Python types a property may have: [`str`, `int`, `float`, `bool`, `decimal.Decimal`, `datetime.date`, `datetime.datetime` and `uuid.UUID`](#mixing-property-types). `Limits` bounds compilation of untrusted queries ([details](#limits)).

### Schema.to_sql
```text
Schema.to_sql(cypher: str | TemplateLike, params: Mapping[str, object] | None = None) -> SQLQuery
```
`to_sql` is pure: it never opens a connection, and the same input always produces byte-identical SQL. `params` supplies `$name` values (extras are ignored); every value is bound, never placed in the SQL text. The result is the returned node's key set, each key once, and is unordered unless the query orders it. A `$param` must fit the declared property type, or `ParameterError` names the parameter and the type — never the value. The exception is a label/type selector: a rejected `$kind`/`$rel` value is echoed truncated to 63 bytes so the error can name the declaration it should have been; it never enters SQL text.

```python
q = shop.to_sql("MATCH (c:Customer) RETURN c")
print(q.sql)
print(q.params, q.columns)
```
```text title="output"
SELECT n1."id"
FROM "customer" AS n1
() ('id',)
```

### SQLQuery
```text
SQLQuery.to_template() -> Template  # needs Python >= 3.14
```

| Attribute | Meaning |
|---|---|
| `sql` | one `SELECT`, no trailing semicolon, positional `%s` placeholders |
| `params` | one value per `%s`, in textual order |
| `columns` | the target node's key columns, in key order |

`len(q.params) == q.sql.count("%s")`, and `sql` is generated text, never caller input. Pass `q.params` even when empty: it runs with psycopg 3 `conn.execute`, psycopg 2 `cur.execute`, Django `RawSQL` and SQLAlchemy `exec_driver_sql`.

`to_template()` builds a PEP 750 `Template` from the same SQL and params, for nesting into a psycopg ≥ 3.3 t-string; it needs Python 3.14.
```python {requires="py3.14"}
q = shop.to_sql("MATCH (c:Customer {country: $country}) RETURN c", {"country": "FR"})
print(q.to_template().values, q.params)
```
```text title="output"
('FR',) ('FR',)
```

### Selector parameters
A `$param` may stand where a label or relationship type is written: `(x:$kind)` and `-[:$rel]->`. The selector is resolved against the `Schema` while compiling; the result is exactly the SQL for the named label or type, so prepare one statement per declared name. Only declared names are accepted, and one name per pattern element: a list raises `UnsupportedCypherError`. Property values remain ordinary `%s` parameters. A rejected selector value is echoed truncated to 63 bytes and escaped, so the error can name the declaration it should have been; it never enters SQL text.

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
`QueryError` attributes: `reason: str` (one line), `line`/`column: int` (1-based), `span: tuple[int, int]` (0-based `[start, end)` offsets into the query), `hint: str | None`. `str(error)` is the reason and position, the offending line with carets under the span, and the hint. The [error catalog](#error-catalog) pins one representative trigger per documented message and covers every concrete exception type.

## Feature parity with Neo4j
cypher2sql reads the same graph patterns as Neo4j but compiles them against a relational schema and returns keys, not records. The bands below separate what means the same, what is deliberately different, and what 0.1.0 refuses.

### Supported (same meaning)
| Capability | Notes |
|---|---|
| `MATCH` | labels, relationship types, direction, property maps |
| `WHERE` | comparisons, `AND`/`OR`/`XOR`/`NOT`, `IS [NOT] NULL`, `n:Label` |
| `RETURN` a node variable | its key columns are selected; see the Output shape row under [Different flavor](#different-flavor) |
| `EXISTS { ... }`, pattern predicates | correlated existence checks; the body is `MATCH`/`WHERE` (a trailing `RETURN <literal>` changes nothing), with no `OPTIONAL MATCH`, `WITH` or aggregation |
| `IN` | list literal or one list `$param`, Cypher NULL rules |
| `STARTS WITH`, `ENDS WITH`, `CONTAINS` | case-sensitive substring predicates, never `LIKE` |
| `DISTINCT` | deduplicates the key list |
| Null semantics | three-valued logic |
| Relationship uniqueness | one path never reuses a relationship row |
| Bounded variable-length | `[*a..b]`, `*n`, `*..b`, `*0..0` |
| `SKIP`, `LIMIT` | integer literal or `$param`, bound as `%s::bigint` |
| `$parameters` | values are bound, never SQL text |

### Supported, different flavor
| Capability | Notes |
|---|---|
| Output shape | a primary-key set, not records |
| Schema | static Python declarations, no server-stored labels or introspection |
| Untyped `--` | any declared edge, else the shortest inferred path (an extension) |
| `=~` | PostgreSQL POSIX ARE, not Java |
| String comparison and ordering | code point via `COLLATE "C"` |
| Path depth and uniqueness | trail-based, bounded by `max_path_length`/`open_path_length` |
| Parameters | compile-time selectors for names, server parameters for values |
| t-string queries | `str` or a t-string on Python 3.14 |
| `WITH` | whole variables only |
| `OPTIONAL MATCH` | missing variables read as NULL, but cannot be returned |
| `ORDER BY` | the returned variable's keys only |
| Open-ended paths | need `Limits(open_path_length=N)` |

### Not supported in 0.1.0
Each construct below is valid Cypher that this compiler refuses with `UnsupportedCypherError` and a hint, never a bare syntax error; the alternative is usually one query away.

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

Multi-label nodes `(n:A:B)` are not in the catalog but are also refused: a second label raises `CypherSemanticError` naming the label, because each node has exactly one label here. Write one label per pattern element.

## Different flavor
| Capability | What it does differently, why, and what to do |
|---|---|
| Output shape | Returns one row per primary-key tuple of the returned node, not records with properties. The SQL is one `SELECT` of keys and composes with your own SQL: filter with `WHERE`, then read the columns you need around the query. Cost: no `RETURN n.name`, `count(*)`, `CASE`, map or list values. |
| Schema | Labels, types and properties live in your Python declarations, not in the database, and there is no server introspection. That is what keeps compilation pure and every identifier checked: change the declaration when the DDL changes. Cost: schema drift is yours to manage, and `CALL db.labels()` has no equivalent. |
| Untyped `--` | Neo4j's `--` is one relationship; here it first matches any declared edge joining the two endpoints, then falls back to the shortest declared path up to `max_path_length` (an extension). A relational schema often has no direct foreign key between the nodes you care about. Name the type for a single hop; the emitted SQL shows the path, and `max_inferred_paths` bounds ambiguous ones. |
| `=~` | Patterns are PostgreSQL's native POSIX ARE, not Java regex: `\d`, `\w`, classes and alternation work, while Java-only constructs such as `\Q…\E` do not. PostgreSQL evaluates the pattern where the data is. Escape metacharacters with a backslash and test on PostgreSQL; a pattern it cannot parse raises `InvalidRegularExpression` at execution, never in the SQL text. |
| String comparison and ordering | Cypher specifies Unicode code-point order; cypher2sql pins it with `COLLATE "C"`, so PostgreSQL's locale collation cannot change results. Neo4j's JVM implementation can differ outside the BMP for astral characters. Add a matching `COLLATE "C"` expression index or declare the column `COLLATE "C"`; otherwise a plain btree cannot serve the pinned comparison. |
| Path depth and uniqueness | One path never reuses a relationship row, as in Cypher; recursive walks carry the rows they read in a trail. Every path is finite: a bound is capped by `max_path_length`, and an open-ended `*` resolves to `open_path_length` before planning. Set `open_path_length` when you write `*`/`*a..`; raise `max_path_length` for longer walks. Cost: a chain beyond the bound is cut silently, and two variable-length occurrences of one declared edge are refused. |
| Parameters | `$kind`/`$rel` are compile-time selectors resolved against the schema; only values stay server parameters. This keeps identifiers inside your declarations. Prepare one statement per label/type; a list of names is refused. A plan cache therefore sees one statement per shape, as it would for separate literal queries. |
| t-string queries | A query is a `str` with a `params` dict, or on Python ≥ 3.14 a t-string whose `{expr}` values are bound with no dict. t-strings keep values from being confused with query text, and `to_template()` lets the compiled SQL be nested in another t-string. Use `$param` on older Pythons; execute a template with psycopg ≥ 3.3. Cost: the `t"..."` syntax itself needs 3.14, and `{x!r}`/`{x:>5}` are refused. |
| `WITH` | `WITH` re-scopes and renames whole variables only, because the result is a key set and there is nothing to project. List the variables (`WITH a, b`, `WITH a AS x`) and filter with `WHERE`. Cost: no aggregation, property projection, `WITH *`, or `ORDER BY`/`SKIP`/`LIMIT` inside `WITH`. |
| `OPTIONAL MATCH` | It keeps required rows, and later predicates read the optional side as NULL, but a variable it introduces cannot be returned: a NULL row is not a key set. Return the required variable and test with `IS NULL`, a pattern predicate or `EXISTS`. Why: the result is one node type's key set. Cost: no `RETURN b` for an optional `(a)-[:PLACED]->(b)`. |
| `ORDER BY` | Sorts by the returned variable's key columns, and `DESC` reverses all of them. Ordering a key set is well-defined, while ordering by a value would require returning it. Use `ORDER BY o`, then page after `RETURN`. Cost: no property, expression or multiple-variable ordering, and rows are non-deterministic without it. |
| Open-ended paths | `*` and `*a..` are not unbounded: they resolve to `Limits(open_path_length=N)`, because a walk that never stops is not a query. Set the limit and read the result as "reachable within N hops". Cost: longer chains are cut silently rather than returning every depth. |

## Details

### Strings and collation
Cypher compares and orders strings by Unicode code point, never by your column's or database's collation. Every comparison that looks at characters pins that order with `COLLATE "C"`.

| You write | How the strings are compared |
|---|---|
| `c.country = $x`, `<>`, `<`, `<=`, `>`, `>=` | code point, pinned with `COLLATE "C"` |
| `c.country IN $codes`, `IN ['FR', 'DE']` | each element compared under `COLLATE "C"` |
| `STARTS WITH`, `ENDS WITH`, `CONTAINS` | PostgreSQL string functions on the pinned column |
| `=~` | POSIX ARE, whole string, pinned |
| a pattern link | code point when either key column is declared `str` |
| a variable-length walk | state, endpoint and trail pinned for declared text keys |

A pattern link compares by code point when either of its key columns is declared a `str` property: one declared side pins the comparison, and a declared node key pins both sides. A column you do not declare has no declared type, so when nothing else pins it its own collation decides. A `str` property in a case-insensitive, ICU or nondeterministic collation therefore cannot change which rows match or the order keys return in: `c.country = 'FR'` matches `FR` and never `fr`.

A plain btree index on a non-`C` text column cannot serve `country COLLATE "C" = %s`. Keep those comparisons index-served with a matching expression index (`CREATE INDEX customer_country_c ON customer (country COLLATE "C")`) or declare the column `COLLATE "C"`; a pinned pattern link may need both sides indexed. See [the collation trap](performance.md#the-collation-trap).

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

### Ordering and paging
`ORDER BY v` orders the returned variable's key columns in key order; a bare item is ascending, and `DESC` reverses every key column. The result is unordered unless the query says otherwise. `ORDER BY` on a property, another variable or an expression raises `UnsupportedCypherError`, because the result is a key set, not a projection. `DISTINCT` deduplicates the keys first, then the order and the page apply to that list.

`SKIP` and `LIMIT` take an integer literal or a `$param`, and either binds as one `%s::bigint` parameter. `SKIP` becomes `OFFSET`, `LIMIT` becomes `FETCH FIRST … ROWS ONLY`, and neither value enters the SQL text. `LIMIT 0` returns no row. A negative or out-of-`bigint` literal is a `CypherSyntaxError`; a negative, oversized or non-`int` `$param` is a `ParameterError` naming the parameter and never its value.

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
`OFFSET`'s cast needs no parentheses because it takes a full expression; `FETCH FIRST` takes only a `c_expr`, so its `%s::bigint` is parenthesised. Both clauses bind one `%s::bigint`.

### Mixing property types
| Type | PostgreSQL type and binding |
|---|---|
| `str` | `text` |
| `int` | `bigint`; a finite fractional or out-of-int64 `float` value binds as `numeric` |
| `float` | `double precision` |
| `bool` | `boolean` |
| `decimal.Decimal` | `numeric` |
| `datetime.date` | `date` |
| `datetime.datetime` | `timestamptz` |
| `uuid.UUID` | `uuid` |

A `$param` must fit the property's type (and `None` always fits): a `str` with no NUL or surrogate; an `int` that is not `bool` and fits int64 (a finite `float` also fits); a `float` or fitting `int` for a `float`, including ±infinity and NaN as in Cypher; a `bool`; a fitting `int`, NaN or finite `Decimal` for a `Decimal` (≤ 131072 digits before the point and ≤ 16383 after — PostgreSQL's limits; no infinities); a `date` (not a `datetime`); a `datetime` (aware or naive, read in the session zone); or a `UUID`. A finite `float` compared with an `int` property binds as its exact `int` when integral and in int64, else a `Decimal`; an `int` compared with a `float` property binds its nearest `float`, and `=`/`<>` bind no placeholder when no double equals it. A `$param` for `IN` is a `list`/`tuple` of those values and binds as one array (`%s::text[]`); a scalar where a list is expected raises `ParameterError`.

A `float` property never compares with an `int` or `Decimal` property in 0.1.0: PostgreSQL rounds the pair through `double precision`, and no exact cast exists. Compare each property with a value, or store both in one exact numeric type. The error names the Cypher properties, even when their columns are renamed:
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

### t-string queries
On Python ≥ 3.14 a query may be a t-string: a stdlib `string.templatelib.Template`, or any object satisfying the public `TemplateLike` protocol (`.strings`/`.interpolations`; structural, no import). Each interpolation becomes a bound parameter, text comes from `.strings` (never re-parsed from values), and the query takes no `params`. A `$name` left in template text is a `ParameterError` whose hint says use `{name}`. The structural object works on every version; only the `t"..."` syntax needs 3.14. An interpolation in a label, type, property-name or variable position is refused; a conversion (`!r`) or format spec (`:>5`) is refused at its position. Double literal braces (`{{`/`}}`) are text.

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

### Limits
| Field | Default and meaning |
|---|---|
| `max_query_length` | `10_000`; characters of Cypher text (a template's joined text plus interpolation slots) |
| `max_nesting` | `32`; depth of parentheses, `NOT`s, operators and subqueries |
| `max_pattern_size` | `32`; node + relationship patterns, summed over a join-tier `[*a..b]`; a recursive walk or an untyped bound is not charged |
| `max_path_length` | `8`; longest upper bound `[*a..b]`, typed or untyped, and longest inferred untyped path |
| `max_inferred_paths` | `32`; shortest declared paths inferred for one untyped `--` |
| `max_edge_branches` | `32`; declared-edge branches one untyped `[*a..b]` walk may union |
| `open_path_length` | `None`; depth an open-ended `*`/`*a..` resolves to; unset raises, and it must not exceed `max_path_length` |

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

### Error catalog
Every message below is pinned by `tests/test_error_catalog.py`: the type, a stable case id (its pytest id), the hint shape (`none`, or a regular expression), and an example that also runs in the test suite. The examples share the schema declared at the top of this page.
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
`SchemaError` messages start with the declaration (`Schema`, `Node Customer`, `Edge PLACED (Customer -> Order)`, `Column price` or `Limits`). Every declared name in one is escaped and cut to the same 63-byte budget, and the whole message is one line of at most 200 characters. `Node`, `Edge` and `Column` raise it for: an edge naming neither side, both without `table`, or one plus `table`; column counts differing from the referenced key; an empty key, label or type; an unsupported property type; a table/column name that is empty, over 63 UTF-8 bytes, has NUL or `%`, or is not valid UTF-8 text; and a label or type name held to those same identifier rules. `Schema` re-checks it all and adds duplicate labels, a duplicate edge `type` between the same node types, an endpoint not in `nodes`, and a non-positive or missing limit (every `Limits` field, `max_edge_branches` included).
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
