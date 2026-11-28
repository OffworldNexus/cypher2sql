# Vendored: openCypher TCK

- Upstream: https://github.com/opencypher/openCypher (`tck/`)
- Commit: `677cbafabb8c3c5eed458fd3b1ec0daec8d67d23` (2026-03-20)
- License: Apache-2.0 (`LICENSE`, `NOTICE`)
- Contents: 220 `.feature` files, 1,615 scenario declarations (276 `Scenario Outline`s) expanding to 3,897 scenario instances, plus `graphs/`.

Never edit files in this directory. To upgrade: replace `features/` and `graphs/` from a newer
upstream commit, update this file, and re-run `make tck` so the scope manifest
(`tests/tck/scope.toml`) accounts for every new or renamed scenario.

`vendor/opencypher-grammar/openCypher.bnf` comes from the same commit.
