---
name: git-workflow
description: cypher2sql git rules - release/<version> branches off develop, explicit-path staging, [#issue] commit messages, who may commit/push, and the human-merged release PR.
---

# Git workflow

1. **Branches:** work happens on `release/<version>` cut from `develop` (`develop` is the default
   branch on GitHub). Never commit directly to `develop`.
2. **Who commits:** only `lead` and `conductor`. Workers never `git add`/`git commit`.
3. **Explicit staging:** `git status --short`, then `git add -- <exact paths>`. Never
   `git add .`, `-A`, or directory globs. Never commit `.cache/`, `.harness/state/`, scratch files.
4. **Gate before every commit:** `make check` green (plus `make tck` if `src/` or `tests/tck/`
   changed) and the Review Gate passed.
5. **Message:** `[#<issue>] <imperative summary>` (e.g. `[#14] Compile WHERE comparisons to bound
   parameters`). Harness/plan-only commits: `[conductor] <summary>`.
6. **Forbidden for everyone:** force-push, `git tag`, `rebase`, `commit --amend`, `reset --hard`,
   `clean`, `gh pr merge`, pushing `develop`.
7. **Release:** only the conductor pushes `release/<version>` and opens the PR into `develop` with
   `Fixes #N` for each human-filed issue resolved. A human reviews and merges.
