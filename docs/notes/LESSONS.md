# Lessons

One or two lines per non-obvious trap (Cypher semantics, PostgreSQL behaviour, typing).
- Relationship uniqueness compares the *rows* two occurrences bind: an undirected FK edge between two different nodes is one of two rows (either end's), so it needs its own `r<i>` alias pinned by key; never pick `orientations[0]`'s end (`_plan._uniqueness._row_varies`).
- A uniqueness `TupleNe` names two aliases, so both occurrences must land in one `EXISTS` (union their elements, including join-table rows whose ends are both the target) or it is invalid SQL (`missing FROM-clause entry`).
- Multi-clause scoping: trail indices (`BTrail.expansions`/`recursions`) index *their owner's* tuple (the merged pattern or one `BScope`) — shift them when merging clauses and never key planner state by bare index across scopes; alias checks must go through `_Planner.visible_alias` (an element of an earlier scope is read as `o<i>`, not `n<i>`), and a path no group can render is an internal error, never a `continue`.
- Cypher relationship uniqueness is per `MATCH` clause (pair rels by `BTrail.clause`), a later clause may rebind the same relationship; every clause from the first `OPTIONAL MATCH` on is its own scope in clause order, which is what keeps the lateral order acyclic.
