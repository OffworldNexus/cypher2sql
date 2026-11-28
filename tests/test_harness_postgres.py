import psycopg


def test_each_test_gets_an_isolated_real_postgres(
    db: psycopg.Connection[tuple[object, ...]],
) -> None:
    db.execute("CREATE TABLE person (id serial PRIMARY KEY, name text NOT NULL)")
    db.execute("INSERT INTO person (name) VALUES (%s), (%s)", ("ada", "alan"))
    rows = db.execute("SELECT id FROM person ORDER BY id").fetchall()
    assert rows == [(1,), (2,)]
