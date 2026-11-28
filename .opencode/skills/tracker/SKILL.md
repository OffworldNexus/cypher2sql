---
name: tracker
description: How cypher2sql work is tracked in GitHub issues via tools/tracker.py - tracker vs human-filed issues, sub-issue tree, blocked-by dependencies, status labels, ask-human questions, escalation, and the dispatch/report templates. Load before reading or changing any issue.
---

# GitHub-issue tracker

Always: `uv run --no-project tools/tracker.py --agent <your-role> <command>`. Prefer it over raw
`gh issue` so markers and labels stay consistent. Read-only `gh issue view/list` is fine.

## Two kinds of issues — never confuse them

| | Tracker issue (ours) | Human-filed issue |
|---|---|---|
| Marker | body has `<!-- c2s:tracker -->`, label `tracker` | no marker |
| Who mutates | agents, via `tracker.py` | the human; agents only `triage` + comment |
| In `next` as | `execute` / `review` / `decompose` / `gate` | `triage` until labelled `triaged` |

`tracker.py show N` prints `[tracker]` or `[HUMAN-FILED]`. Comments are shown as `agent:<role>`
or `HUMAN:<login>` (a human comment has no `<!-- c2s:agent=... -->` marker — everyone shares one
GitHub account, so the marker is the only reliable signal).

## Tree, dependencies, status

- `kind:milestone` → `kind:epic` → `kind:task`, linked as GitHub **sub-issues** (`--parent`).
- Ordering: native **blocked-by** links (`--blocked-by 12,13`). A node is blocked while any
  blocker is open, or any ancestor is blocked.
- Status labels: `status:ready | active | review | blocked`; done = closed (completed);
  superseded = closed (not planned) + `status:superseded`.
- Tasks carry `owner:<agent>` and `p1|p2|p3`. Bodies hold `## Goal`, `## Context`,
  `## Acceptance`, and a `Paths:` line.
- The active milestone is the first open, unblocked `kind:milestone` root.

## Commands

```bash
T=uv run --no-project tools/tracker.py --agent <role>
$T state                         # one-screen summary
$T next [--under N] [--limit 15] # triage / human-answered / review / gate / execute / decompose
$T tree [--under N] [--all]
$T show N [--comments 5]
$T new --kind task --parent N --owner implementer --title "..." [--blocked-by 3,4] \
       [--priority 1] [--origin <human issue>] --body-file - <<'EOF'
## Goal
...
## Context
...
## Acceptance
- `make check`
Paths: src/cypher2sql/_parser.py, tests/test_parser.py
EOF
$T set N ready|active|review|blocked|done|superseded [--note "..."]
$T log N "message"               # agent comment (base SHA, REVIEW FAIL findings, commit SHA)
$T bump N                        # new attempt; prints ESCALATE when > max_attempts
$T escalate N --to architect|expert --reason "..."   # ALWAYS before spawning an Opus agent
$T human add "question + options + recommendation" --kind missing-input|direction-challenge|release-gate|question [--node N]
$T human open | answered
$T human close H --note "how it was applied"
$T triage N --into <tracker issue> | --note "answer"
$T stuck
$T autopilot on|off|status [--reason "..."]
```

## Dispatch (parent → worker)

```text
ROLE: <implementer|writer|researcher|...> for cypher2sql
ISSUE: #<n>  (read it: tracker.py show <n> --comments 4)
BASE: <sha>
ATTEMPT: <k>/<max>  <on retry: consolidated ≤40-line fix list from REVIEW FAIL>
SCOPE: touch only the files in `Paths:`; never commit; never mutate issues.
REPORT: ≤ 20 lines in the report template below.
```

## Report (worker → parent)

```text
STATUS: done | needs_split | blocked | failed
BLOCK_KIND: none | missing-input | direction-challenge
ISSUE: #<n>
SUMMARY: <2-4 lines>
EVIDENCE: <commands + results>
FILES: <paths>
BLOCKER/SPLIT: <if any>
```

## Expensive tier

`architect` and `expert` run on Claude Opus 5.5 and are capped by `.harness/BUDGET.json`
(the autopilot plugin denies the spawn once exhausted; then `human add --kind missing-input`
asking for a higher cap, and keep doing cheap work). Escalate only when: a reviewer returns
`DIRECTION`, a new public API surface needs designing, attempts are exhausted, or the same
review finding repeats after one fix pass.
