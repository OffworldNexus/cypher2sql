---
description: Show cypher2sql progress (tracker state, tree, stuck items, open questions) without changing anything
agent: conductor
---

Summarize the project status in ≤ 20 lines using only the output below: active milestone and phase, what is actionable next, what is blocked and why, and what the owner should do (answer an `ask-human` issue, merge a release PR). Do NOT start the loop, spawn subagents, or modify anything.

!`uv run --no-project tools/tracker.py state`

!`uv run --no-project tools/tracker.py tree --depth 2`

!`uv run --no-project tools/tracker.py stuck`

!`uv run --no-project tools/tracker.py human open`
