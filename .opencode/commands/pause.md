---
description: Pause the cypher2sql autonomous loop after the current step
agent: conductor
---

1. Run `uv run --no-project tools/tracker.py --agent conductor autopilot off --reason "paused by owner"`.
2. Let running subagents finish without starting new work.
3. Reply with a 5-line status summary and end your turn.
