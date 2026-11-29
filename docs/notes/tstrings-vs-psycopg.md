# t-strings vs psycopg: who may carry `%s` placeholders

Decides whether `Schema.to_sql()` may accept a PEP 750 template and whether `SQLQuery.sql`
may be composed into a larger statement. Probed on CPython 3.12.16/3.13.18/3.14.10/3.15.2,
psycopg 3.3.9 (and 3.2.13), PostgreSQL 18.7. `SQLQuery` and `SQLQuery.to_template()` are built
(#19).

## 1. PEP 750 — Python 3.14+, stdlib only

- `string.templatelib.Template` / `Interpolation`, PEP 750 (`Python-Version: 3.14`, Final);
  stdlib page says "Added in version 3.14".
- Shape: `.strings` has N+1 items, `.interpolations` N, `.values` is
  `tuple(i.value for i in .interpolations)`, and `iter()` yields non-empty strings and
  `Interpolation`s in source order. `Interpolation` carries `.value` (evaluated),
  `.expression` (source text), `.conversion` (`None|'a'|'r'|'s'`), `.format_spec`.
- Construction is **not** literal-only: `Template(*args: str | Interpolation)` exists and
  consecutive strings are concatenated. `Template("SELECT %s")` is inert text — `%s` and
  `{}` inside it are never interpreted. It is the only public way to wrap a `str`.
- Immutable (`AttributeError: readonly attribute`), not a `str` subclass, no `__str__`
  (`str(t)` is the repr), no `.interpolate()`; `+` is Template+Template only.
- On 3.12/3.13 a t-literal is a `SyntaxError` and `import string.templatelib` raises
  `ModuleNotFoundError`. `string.Template` there is the unrelated `$`-substitution class.

## 2. psycopg 3 — from 3.3.0, and it is a different placeholder world

- Added in **3.3.0**: release notes "Add template strings queries (#1054)"; docs
  "Added in version 3.3". 3.2.13 has no `psycopg/_tstrings.py` and no `sql.Template`, so
  no Template can reach `execute()` there.
- Accepted: `Cursor.execute()/executemany()/copy()` (`abc.py:30 Query` union),
  `sql.as_string()/as_bytes()`, and `sql.SQL.join([...])` (returns a `Template`).
- Refused: `sql.SQL(t"…")` → `TypeError: SQL values must be strings`; `execute(t, params)` →
  `TypeError: 'execute()' with string template query doesn't support parameters`
  (`psycopg/_queries.py:173-181`); `SQL("{}").format(t"…")` → `ProgrammingError: cannot
  adapt type 'Template'`.
- Semantics differ from `%s`: a plain interpolation becomes a **server parameter `$n`**
  (`_queries.py:179`, `server_params=True`); `sql.as_string()` inlines client-side Literals
  (`_tstrings.py:151`); `ClientCursor` inlines literals too.
- Format specs: `:s/:b/:t` = param format, `:i` = identifier, `:l` = inline literal,
  `:q` = nested snippet that **must** be `Template`/`sql.SQL`/`Composed` and is mandatory
  for them. Nested templates flatten and continue `$n` numbering correctly.
- On 3.12/3.13 psycopg ships only a typing stub `Template` (`_compat.py:33-46`); `isinstance` is always false.

## 3. Composition options today (floor 3.12, zero runtime deps)

Ordered best-first. psycopg is a dev dep: those options are test-only for us, caller-brought at runtime.

1. **`psycopg.sql.SQL` / `Composed` (+ `Identifier`, `Literal`)** — caller-side. Guarantees:
   `Identifier`/`Literal` quote and cast; `SQL` stays raw text; placeholders are **not**
   renumbered and `%` is **not** escaped (`sql.Literal('100%')` yields a bogus placeholder).
   Param order is textual order; the count check happens only at `execute()`
   (`the query has 2 placeholders but 1 parameters were passed`).
2. **Template / `Composed` interop** — a `%s` fragment cannot enter a Template at all:
   `{q.sql:q}` → `ProgrammingError` (str not allowed), `{sql.SQL(q.sql):q}` → server
   `syntax error at or near "%"`. Only `$n`-producing fragments compose.
3. **f-string splicing** — plain text concatenation; zero deps, works on 3.12; guarantees
   nothing about order or `%`. Acceptable only because the spliced text is *our own*
   generated SQL, never user data, and it contains no literal `%` (values are parameters).
   The outer statement must still double `%` when params are passed: psycopg has no lexical
   awareness, so a `%` inside `"a%b"` counts as a placeholder.
4. **Named `%(name)s`** — reorder-immune, supported by psycopg 2 and 3, but dict-based and
   no longer `%s`+tuple; not free for a library that returns tuples.

## 4. Recommendation

**Keep `SQLQuery(sql: str, params: tuple, columns: tuple)`.** It is the one shape accepted
unchanged by psycopg 2 and 3, Django `RawSQL`, and SQLAlchemy `exec_driver_sql`; it keeps the
runtime dependency count at zero. Composition is the caller's job:
`sql.SQL("… {} …").format(sql.SQL(q.sql))` plus `q.params` in textual order, with the `%` rule.

*Rejected:* making `SQLQuery.sql` a `psycopg.sql.Composable` or returning a `Template`.
A `Template` is `$n`-only and 3.14-only, so it is unusable by every 3.12/3.13 user; a
`Composable` gives no `%` protection and buys nothing over text.

*Could `sql.Composable` be offered without depending on psycopg?* Not usefully. `execute()`
accepts only a real `isinstance` of `psycopg.sql.Composable`; a duck-typed object with
`as_string`/`as_bytes` fails with `TypeError: expected bytes, Duck found`, and subclassing
works only when psycopg is importable. That is an optional extra, not a dependency-free
public type — recommend against.

If owners still want (a): touch only the entry point. Accept `str | Templatelike`, 3.14+
only, detected through a `runtime_checkable` Protocol over read-only `strings` /
`interpolations` (never `type(x).__name__`, never a static `from string.templatelib import …`
— mypy 3.12 rejects it). Rule: **every interpolation is a value** → bound parameter in source
order; reject non-empty `conversion`/`format_spec`; never treat one as Cypher text. On
3.12/3.13 the branch is unreachable, so no 3.12 CI job can cover it.

If owners still want (b) with t-strings, the only working channel is a `to_template()`
conversion (3.14 + psycopg 3.3): rebuild our `%s` text as `Template(str, Interpolation(v)…)`,
`%%`→`%`, then nest with `{fragment:q}` and let psycopg renumber. Keep the Template out of `SQLQuery.sql`; the converter is `SQLQuery.to_template()` (#19).

## 5. Probes (exact)

```
uv run --python 3.14 --with 'psycopg[binary]>=3.3' <script with PEP 723 psycopg dep>
→ python 3.14.10 | psycopg 3.3.9 | PostgreSQL 18.7
```

| # | call | result |
|---|---|---|
| A | `execute("SELECT %s::int + %s::int", (1,2))` | `(3,)` |
| B3 | `SQL("SELECT ({}), %s::text").format(SQL(inner))` | text keeps `%s`; `(1,2,'tag')` → `(3,'tag')` — textual order |
| C3 | `SQL("SELECT {}, %s::int").format(Literal("100%"))` | `ProgrammingError: only '%s','%b','%t' are allowed … got '%''` |
| D | `execute(t"SELECT {1}::int + {2}::int")` | `(3,)`; with params → `TypeError` |
| E | `execute(t"SELECT ({SQL(q_sql):q})")` | `SyntaxError: syntax error at or near "%"` |
| K | `Template("SELECT %s::int")` | inert `strings=('SELECT %s::int',)`; server → `SyntaxError` at `%` |
| M | `execute(SQL("SELECT %s::int, %s::int"), (1,))` | `ProgrammingError: … 2 placeholders but 1 parameters` |
| O | `Duck()` vs `Sub(sql.Composable)` | `TypeError: expected bytes, Duck found` / `(7,)` |
| P | `execute('SELECT 1 AS "a%b", %s::int', (1,))` | `ProgrammingError: … 2 placeholders but 1 parameter` |
| Q | `execute(SQL("… %(a)s … %(b)s"), {'a':1,'b':2})` | `(3,)` |
| T | `execute(t"SELECT '100%%' AS v")` | `('100%%',)` — t-strings have no `%%` rule |
| X | `t"SELECT ({tmpl:q})…, {7}::int"` | `(42, 7)` — nesting renumbers `$n` |
| Y | `SQL(" AND ").join([t"a = {1}", t"b = {2}"])` | returns `Template` |

## Sources

- PEP 750 https://peps.python.org/pep-0750/ · stdlib https://docs.python.org/3.14/library/string.templatelib.html
- psycopg https://www.psycopg.org/psycopg3/docs/basic/tstrings.html · `%%` rule
  https://www.psycopg.org/psycopg3/docs/basic/params.html · notes (3.3.0)
  https://www.psycopg.org/psycopg3/docs/news.html
- psycopg 3.3.9 source: `_queries.py:173-181`, `_tstrings.py:26-140`,
  `sql.py:33,177,347,413,519`, `_compat.py:33-46`, `abc.py:29-30`

UNVERIFIED: pyright/PEP 675 behaviour (not installed); psycopg 3.3.9 on Python 3.12 (only
3.13 exercised for the stub check); psycopg 3.4+ (unreleased).
