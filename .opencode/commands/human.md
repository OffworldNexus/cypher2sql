---
description: Tell the conductor the owner answered ask-human issues (or filed new ones), and resume
agent: conductor
---

The owner has answered `ask-human` issues and/or filed new issues. Extra message (may be empty): $ARGUMENTS

!`uv run --no-project tools/tracker.py human answered`

1. Load skills `tracker`, `dx-first`, `git-workflow`.
2. Apply each answered item (Main loop step 1), triage any new human-filed issues (step 2).
3. Switch autopilot `on` and resume your Main loop.
