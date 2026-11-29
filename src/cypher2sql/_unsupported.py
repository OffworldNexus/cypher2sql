"""The one canonical list of valid Cypher that 0.1.0 refuses.

Each entry carries the construct as a reader writes it, why the compiler cannot compile it, the
alternative that is usually one query away, and the hint the parser or binder attaches when it
refuses the construct. `docs/api.md`'s "Not supported in 0.1.0" table is generated from this
tuple and asserted equal by `tests/test_unsupported.py`; the changelog and the vision link to that
table instead of enumerating the list a second time.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Unsupported:
    """One construct, its reason, its alternative and the hint a refusal attaches."""

    key: str
    construct: str
    why: str
    alternative: str
    hint: str


#: Every refused construct, in the order the API table lists it. The ``why`` and ``alternative``
#: cells are Markdown; a ``|`` in either would break the table, so none is written.
UNSUPPORTED: tuple[Unsupported, ...] = (
    Unsupported(
        "projection",
        "`RETURN *`, `RETURN n.name`, `RETURN n, m`, a relationship or a path",
        "the result is one node type's key set, not a projection",
        "return the node variable alone; its key columns are selected for you",
        "return the variable; its key columns are selected for you",
    ),
    Unsupported(
        "aggregation",
        "`RETURN count(*)`, `RETURN sum(o.total)`",
        "the result is a key set, not a number",
        "return the node variable and count its keys around the SQL "
        "(`len(rows)`, or `SELECT count(*) FROM (...)`)",
        "return the variable; its key columns are selected for you",
    ),
    Unsupported(
        "function-call",
        "`size(p.sku)`, `date()`, `datetime()`, `duration()`",
        "a function call builds a value, and temporal values are not part of the query language "
        "here",
        "filter with comparisons, `AND`/`OR`/`NOT`, `IS [NOT] NULL` and pattern predicates; "
        "compare a stored temporal column with a value",
        "filter with comparisons, AND/OR/NOT, IS [NOT] NULL and pattern predicates; "
        "function calls and aggregates are not supported",
    ),
    Unsupported(
        "list-index",
        "`RETURN p[0]`, `RETURN p[0..2]`",
        "a key set has no elements or length",
        "return the variable; read the pieces you need alongside its keys",
        "return the variable; its key columns are selected for you",
    ),
    Unsupported(
        "comprehension",
        "`[x IN xs \\| x]`, `[(a)-->(b) \\| b]`",
        "it builds a value, and the result is keys",
        "ask the question with a pattern predicate or `EXISTS { MATCH ... }` in `WHERE`, "
        "then return the variable",
        "ask the question with a pattern predicate or EXISTS { MATCH ... } in WHERE; "
        "then return the variable",
    ),
    Unsupported(
        "with-projection",
        "a property, aggregate or function in `WITH`; `WITH *`",
        "`WITH` keeps exactly the whole variables you list",
        "name them: `WITH a, b`, and filter with `WHERE`",
        "WITH keeps whole variables: list them, optionally renaming one with AS",
    ),
    Unsupported(
        "with-order",
        "`ORDER BY`, `SKIP` or `LIMIT` inside `WITH`",
        "the result is an unordered key set until `RETURN` orders and pages it",
        "filter with `WHERE`; order and page after `RETURN`",
        "filter with WHERE instead; a key set has no order or page in this compiler",
    ),
    Unsupported(
        "order-by",
        "`ORDER BY o.name`, `ORDER BY o + 1`, `ORDER BY o, p`",
        "the result is a key set, not a projection",
        "order by the returned variable alone, e.g. `ORDER BY o`",
        "the result is a key set: order by the variable RETURN names, e.g. ORDER BY o",
    ),
    Unsupported(
        "named-path",
        "`MATCH p = (\u2026)->()`, `RETURN p`",
        "a path is not a key set; path values are not supported in 0.1.0",
        "return the node variable; ask path questions with a pattern predicate or "
        "`EXISTS { MATCH ... }`",
        "return the node variable; ask path questions with a pattern predicate or "
        "EXISTS { MATCH ... }",
    ),
    Unsupported(
        "case",
        "`CASE WHEN \u2026 THEN \u2026 ELSE \u2026 END`",
        "the result is a key set, so there is no value to compute",
        "filter with comparisons and `AND`/`OR`/`NOT`, or compute the `CASE` around the SQL",
        "filter with comparisons and boolean operators; compute CASE around the SQL",
    ),
    Unsupported(
        "map-literal",
        "`{a: 1}` as a value",
        "a map is not one of the declared property types, and the result is keys",
        "compare one property at a time (`n.a = 1`), or query a JSON column in your own SQL",
        "compare properties one by one; a map is not a value in 0.1.0",
    ),
    Unsupported(
        "unwind",
        "`UNWIND $rows AS row`",
        "`UNWIND` emits rows, not one node type's keys",
        "filter a property with `IN` (a list literal or one list `$param`), or compile one "
        "query per value",
        "filter a property with IN (a list literal or one list $parameter), or compile one "
        "query per value",
    ),
    Unsupported(
        "union",
        "`UNION`, `UNION ALL`",
        "two result sets are not one key set",
        "compile one query per pattern and union their keys in your own SQL",
        "compile one query per pattern and union their keys in your own SQL",
    ),
    Unsupported(
        "call",
        "`CALL { ... }`, `CALL db.labels()`",
        "procedures and subqueries change the row stream",
        "compile the question as one pattern; run procedures with your own SQL",
        "compile the question as one pattern; run procedures with your own SQL",
    ),
    Unsupported(
        "foreach",
        "`FOREACH (x IN xs \\| SET ...)`",
        "writes are not compiled",
        "run the write loop with your own SQL",
        "run the write loop with your own SQL",
    ),
    Unsupported(
        "write",
        "`CREATE`, `MERGE`, `SET`, `DELETE`, `REMOVE`",
        "the compiler reads one node type's keys: it never writes",
        "run writes with your own SQL",
        "run writes with your own SQL",
    ),
)

_BY_KEY = {entry.key: entry for entry in UNSUPPORTED}


def entry(key: str) -> Unsupported:
    """The one entry for `key`; an unknown key is an internal programming error."""
    return _BY_KEY[key]


def hint_for(key: str) -> str:
    """The refusal hint documented for `key`; every refused construct has one."""
    return entry(key).hint


def markdown_table() -> str:
    """The complete "Not supported in 0.1.0" table, exactly as `docs/api.md` shows it."""
    lines = ["| You write | Why it cannot compile | Do this instead |", "|---|---|---|"]
    lines.extend(f"| {item.construct} | {item.why} | {item.alternative} |" for item in UNSUPPORTED)
    return "\n".join(lines)
