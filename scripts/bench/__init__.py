"""The cypher2sql-versus-Neo4j benchmark harness.

`make bench` loads the same deterministic shop into PostgreSQL and a pinned `neo4j:5-community`
container, times six query shapes on both engines and prints the Markdown table that
`docs/performance.md` publishes. `make bench-check` runs the small dataset only and fails when
the two engines disagree on any shape's keys.

The harness is repo tooling, not part of the library: it may use Docker, `psycopg` and the test
suite's throwaway-cluster helpers. It never changes what the library ships or what it depends on.
"""
