# cypher2sql — Agent Constitution

cypher2sql is a zero-dependency Python library: static node/edge schema classes + a Cypher
pattern → one parameterized PostgreSQL query selecting the primary keys of a chosen node type.
Read `docs/VISION.md` once per session; it is the product contract.

## Who does what

DeepSeek V4.1 Flash runs almost everything. Claude Opus 5.5 (`architect`, `expert`) is a rare,
budgeted escalation (`.harness/BUDGET.json`), always recorded with `tracker.py escalate` first.

| Agent | Model | Job |
|---|---|---|
| `conductor` (primary) | DeepSeek | Drives the active milestone, triages human-filed issues, applies human answers, opens release PRs. Never edits code. |
| `lead` | DeepSeek | Runs one epic/milestone subtree: dispatch → checks → review gate → commit. |
| `planner` | DeepSeek | Decomposes a milestone/epic into 2–6 vertical sub-issues. |
| `implementer` | DeepSeek | Code + tests for one task. |
| `writer` | DeepSeek | Tutorial, API reference, README — executable docs. |
| `researcher` | DeepSeek | Cypher semantics, TCK details, PostgreSQL behaviour. Read-only except notes. |
| `review-cruft` / `review-dx` / `review-security` | DeepSeek | The **Review Gate**, read-only, run in parallel on every task. |
| `architect` | **Opus** | Public API, tutorial shape, compiler architecture, TCK adapter design, direction challenges. |
| `expert` | **Opus** | Last resort after cheap attempts are exhausted on a hard bug. |

## Work tracking = GitHub issues

All planning state lives in GitHub issues of `OffworldNexus/cypher2sql`, driven through
`uv run --no-project tools/tracker.py --agent <role> ...` (load skill `tracker`).

- **Tracker issues** (ours) carry the `tracker` label and the hidden `<!-- c2s:tracker -->` body
  marker. Milestone → epic → task is expressed with **sub-issues**; ordering constraints with
  **blocked-by** relationships; status with `status:*` labels; done = closed.
- **Human-filed issues** have no marker. Agents never mutate them except to triage
  (`tracker.py triage`) and comment. Real work for them is a new tracker issue with `--origin`.
- **Questions for the human** are `ask-human` tracker issues assigned to the maintainer; they
  block the node they concern via blocked-by. Never guess around a missing decision.
- Agent comments carry `<!-- c2s:agent=<role> -->`; a comment without it is a human speaking.

## Engineering laws

1. **Docs-first DX.** Tutorial and API docs exist before the code they describe, and every
   tutorial code block runs in `make check`. Awkward tutorial = wrong API.
2. **Zero runtime dependencies**; Python ≥ 3.12; full type hints; `mypy --strict` clean.
3. **Small public surface.** Everything not re-exported from `cypher2sql/__init__.py` is private
   (`_`-prefixed modules). One canonical way to do each thing; no aliases, no compat shims
   (pre-1.0: delete superseded code outright).
4. **Pipeline with owned stages**: parse (Cypher text → AST) → bind (AST + schema → typed logical
   pattern) → plan → emit SQL. Each stage lives in one module and nothing re-parses text
   downstream. Frozen dataclasses for AST/IR, `match` statements over them.
5. **Security by construction**: values are always bound parameters; identifiers only from the
   schema, always quoted; explicit limits on recursion/pattern size/path length; no `eval`,
   no f-strings building SQL from query text.
6. **Real tests only**: real PostgreSQL via the `db` fixture, real TCK scenarios, snapshot the
   emitted SQL where readability matters. No mocks of our own code. Unit tests only for subtle
   pure logic (parser edge cases, null semantics, name resolution).
7. **TCK ratchet**: `tests/tck/scope.toml` lists every scenario; in-scope ones must pass; never
   `skip`/`xfail` an in-scope scenario; the in-scope count only grows.

## Commands

```bash
make check      # ruff format --check + ruff check + mypy --strict + pytest (real PostgreSQL)
make tck        # TCK conformance only
make fmt        # autoformat
```

Run Python only via `uv run` (`uv run --no-project tools/<script>.py` for repo tools).

## Git

- Work on `release/<version>` branches cut from `develop`; never commit to `develop` directly.
- Only `lead` and `conductor` commit, staging explicit paths: `[#<issue>] <imperative summary>`.
- Only `conductor` pushes `release/*` and opens/updates the PR into `develop`. Humans merge.
- Never force-push, tag, rebase, amend, or merge PRs.
