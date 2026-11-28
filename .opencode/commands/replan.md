---
description: Ask the architect (Opus tier) to rework a subtree or the public API with the owner's instructions
agent: conductor
---

The owner requests a replan. Instructions: $ARGUMENTS

1. Pick the closest tracker issue (milestone or epic) and run `uv run --no-project tools/tracker.py --agent conductor escalate <n> --to architect --reason "owner-requested replan"`.
2. Spawn `architect` with the owner's instructions verbatim, the issue number, and `tracker.py tree --under <n>` output. It updates docs, supersedes obsolete issues (`set <n> superseded`), and creates replacements.
3. Resume the Main loop if autopilot is on.
