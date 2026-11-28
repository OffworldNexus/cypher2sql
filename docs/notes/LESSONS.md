# Lessons

One or two lines per non-obvious trap (Cypher semantics, PostgreSQL behaviour, typing).
- Relationship uniqueness compares the *rows* two occurrences bind: an undirected FK edge between two different nodes is one of two rows (either end's), so it needs its own `r<i>` alias pinned by key; never pick `orientations[0]`'s end (`_plan._row_varies`).
- A uniqueness `TupleNe` names two aliases, so both occurrences must land in one `EXISTS` (union their elements, including join-table rows whose ends are both the target) or it is invalid SQL (`missing FROM-clause entry`).
