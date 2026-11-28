# cypher2sql

**Ask graph questions of your existing PostgreSQL schema.** Describe your tables and foreign keys
once as nodes and edges, write a Cypher pattern, and get back one plain SQL query that selects
the primary keys of the nodes you asked for.

> **Status: pre-alpha, nothing usable yet.** The public API and tutorial are being designed in
> the open. Track progress in [issues](https://github.com/OffworldNexus/cypher2sql/issues).

## The idea

```text
MATCH (c:Customer)-[:PLACED]->(:Order)-[:CONTAINS]->(p:Product {sku: $sku})
RETURN c
```

becomes a single parameterized PostgreSQL `SELECT` over `customer`, `order`, `order_line` and
`product` that returns the matching `customer` primary keys, ready to feed into your ORM,
a `WHERE id IN (...)`, or a CTE.

- Your database stays relational: no graph extension, no data migration.
- Values are always bound parameters, identifiers always come from your declared schema.
- Correctness is checked against the official
  [openCypher TCK](https://github.com/opencypher/openCypher/tree/main/tck) (vendored in
  `vendor/opencypher-tck/`) on a real PostgreSQL.

## License

Apache-2.0. The vendored openCypher TCK and grammar are Apache-2.0 (see `vendor/*/NOTICE`).
