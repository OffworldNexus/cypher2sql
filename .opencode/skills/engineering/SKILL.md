---
name: engineering
description: cypher2sql engineering standards - Python style, compiler pipeline ownership, testing on real PostgreSQL and the openCypher TCK (scope manifest ratchet), and the security model for compiling untrusted Cypher. Mandatory before writing or reviewing code.
---

# Engineering standards

## Python

- Python ≥ 3.12, **zero runtime dependencies**. Dev tools via `uv` (`make check`, `make fmt`).
- `mypy --strict` and `ruff` clean; never loosen `pyproject.toml` lint/type config. A
  `# type: ignore[...]` or `# noqa: ...` needs a one-line reason on the same line.
- Frozen, slotted dataclasses for AST/IR/value objects; `enum.StrEnum` for closed sets;
  `typing.Protocol` for the schema protocol the user implements; `match` over IR nodes.
- Public names are re-exported from `src/cypher2sql/__init__.py` with `__all__`; everything else
  lives in `_`-prefixed modules. No module-level mutable state.
- Library exceptions derive from one documented base class; never leak `KeyError`/`IndexError`
  from internals for user mistakes.

## Pipeline ownership (one stage, one module family)

`parse` (text → AST, with source spans) → `bind` (AST + schema → typed logical pattern; all
name resolution and schema errors happen here) → `plan` (logical → relational plan: joins,
EXISTS, recursive CTEs) → `emit` (plan → SQL text + params; the **only** place SQL text is
produced and identifiers are quoted). Downstream stages never look at raw text; upstream stages
never produce SQL.

## Security model (compiling untrusted Cypher)

1. Every literal and `$param` value → a bound parameter (`%(p1)s`-style for psycopg). Never in
   SQL text, never in error messages.
2. Every SQL identifier comes from the declared schema objects and goes through the single
   quoting function in the emitter. Query-provided names are only lookup keys.
3. Explicit, documented limits that raise the library error: parser nesting depth, number of
   pattern elements / joins, variable-length path upper bound (unbounded `*` requires an
   explicit configured maximum), query text length.
4. No `eval`/`exec`, no regex with nested quantifiers in the lexer, no recursion proportional to
   input size without a depth guard.
5. Wrong semantics can leak rows (outputs feed access control): every predicate feature gets a
   real-PostgreSQL test proving rows that must NOT match are excluded (nulls, direction,
   label mismatch, OPTIONAL semantics).

## Testing

- **Real PostgreSQL** through the `db` fixture in `tests/conftest.py` (private socket-only
  cluster on disk under `.cache/pg/`, fresh database per test). Create the schema, insert rows,
  compile, execute, and assert the **exact set** of primary keys. No SQLite, no mocked cursors.
- **openCypher TCK** (`vendor/opencypher-tck/`, never edited) through the adapter in
  `tests/tck/`. `tests/tck/scope.toml` accounts for every scenario: `in-scope` (must pass) or
  `out-of-scope` with a reason category. No `skip`/`xfail` for in-scope scenarios. The in-scope
  pass count is a ratchet — report it in every TCK-relevant task.
- **SQL snapshots** for representative queries (readability and determinism are features).
- **Unit tests** only for subtle pure logic: lexer/parser edge cases, null semantics, name
  resolution, limit enforcement. No getter/constructor fluff, no mocks of our own code.
- **Adversarial tests** for every new syntax: injection payloads in strings/params/property
  names, unknown names, deep nesting at and beyond the limit.
