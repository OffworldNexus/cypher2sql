---
name: dx-first
description: "cypher2sql's first law - the developer experience is designed first (tutorial + public API), docs are executable, and implementation exists to make the tutorial true. Mandatory for planner, writer, implementer, architect, review-dx, lead, conductor."
---

# DX first

The product is the ten minutes between "I have a PostgreSQL schema" and "this SQL gives me the
ids I wanted". Everything is judged by that.

## Order of work for every feature

1. **Tutorial section** — what the developer types and sees (Python, Cypher, emitted SQL, result).
2. **API reference** — the exact public names, signatures, exception types and messages.
3. **Review** by `review-dx` as a newcomer.
4. **Implementation + tests** that make the docs true, verbatim.

If step 4 discovers the docs are awkward or impossible, change the docs/API (escalating to the
architect if it's a public-surface change) — never ship code that quietly differs from them.

## What good looks like

- **Small surface:** a handful of public names re-exported from `cypher2sql`. One obvious way.
- **Declare once:** the schema is described once; the library infers everything derivable from
  it (join columns, directions, pk shape). No repeated table/column names at call sites.
- **Pure function feel:** compiling a query has no side effects, no connections, no globals;
  same input → byte-identical SQL.
- **Readable SQL:** stable, meaningful aliases; no gratuitous nesting; a DBA could review it.
- **Errors teach:** library exception types; message names the token, shows the query line with
  a caret, gives the reason and a fix ("did you mean ...?"). Never echoes parameter values.
- **Typed:** precise annotations on everything public; `py.typed` shipped.

## Executable docs

`docs/tutorial.md` and `docs/api.md` code blocks run in `make check` via `tests/test_docs.py`.
A block for designed-but-unbuilt API uses the harness's explicit pending marker and must fail
loudly (not skip) once its issue is closed. README examples must be real and runnable.

## Writing style for user docs

Outcome first, full example in the first screen, ≤ 3-sentence paragraphs, tables for options,
a generic domain (shop / docs / teams), zero internal jargon (no stage names, issue numbers,
agent names).
