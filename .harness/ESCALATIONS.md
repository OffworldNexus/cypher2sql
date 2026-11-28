# Escalations to the Opus tier

- 2026-11-28 #2 -> architect by conductor: Sole Opus-tier design pass of 0.1.0: tutorial + public API + architecture + TCK adapter strategy must be fixed before implementation sub-issues exist. Previous run was aborted by owner, nothing written.
- 2026-11-28 #2 -> architect by lead: review gate FAIL on docs: Edge.table defaulting is an API-signature decision; also PropertyType public alias and incompatible-param behaviour; plus positional-%s composition rules and 9 doc fixes
- 2026-11-28 #2 -> architect by conductor: Owner direction: the Cypher entry point must accept t-string templates with interpolations bound as parameters, alongside str+$params. Public API surface decision affecting api.md, tutorial and #11/#12 acceptance.
- 2026-11-28 #13 -> expert by lead: relationship uniqueness is unsound/invalid for undirected FK-carried edges (wrong row identity) and across groups (TupleNe names aliases of another EXISTS); same finding class failed twice after one fix
