"""The randomized differential matrix behind the walk-tier tests, and their plan-shape helpers.

`test_var_length_walk` generates one deterministic matrix of 220 schemas, row sets and
variable-length queries and checks the emitted SQL's exact key set against an independent
enumeration of the same rows. The generator lives here so that module stays under test code; this
one is data, not tests, so pytest never collects it.

This module also holds the small depth-3 fixture and EXPLAIN walker the hoisted-plan test uses:
one statement-level `AS NOT MATERIALIZED` anchor entry and one `AS MATERIALIZED` walk, which the
matrix's `hoisted` trait is read from.
"""

from __future__ import annotations

import random
from collections.abc import Iterator, Mapping, Sequence
from dataclasses import dataclass
from typing import Any, Final

from cypher2sql import Edge, Limits, Node, Schema
from tests import ddl

# ---------------------------------------------------------------- the hoisted plan shape

_PLAN_NODE: Final = Node("Node", table="node", key="id", properties={"id": int})

#: A chain 1 -> 2 -> ... -> 400, plus 200 more rows pointing back at 1: a depth-3 walk from node 1
#: reaches exactly 2, 3 and 4 while 600 candidate rows are considered.
PLAN_DDL: Final = """
CREATE TABLE node (id int PRIMARY KEY, next_id int REFERENCES node);
INSERT INTO node SELECT i, CASE WHEN i < 400 THEN i + 1 END FROM generate_series(1, 400) AS i;
INSERT INTO node SELECT i, 1 FROM generate_series(401, 600) AS i;
"""

#: `target_columns` puts the foreign key in the source's own row, so row `i` is the edge `i -> j`.
PLAN_SCHEMA: Final = Schema(
    nodes=[_PLAN_NODE],
    edges=[Edge("NEXT", _PLAN_NODE, _PLAN_NODE, target_columns="next_id")],
    limits=Limits(open_path_length=3),
)


def explain_nodes(plan: Mapping[str, Any]) -> Iterator[Mapping[str, Any]]:
    """Every EXPLAIN plan node, pre-order; `EXPLAIN … FORMAT JSON` nests them under `Plans`."""
    yield plan
    for child in plan.get("Plans", ()):
        yield from explain_nodes(child)


#: The two markers of the hoisted walk shape: one non-recursive anchor entry and one materialized
#: walk, both evaluated once per query. A planner change that stops hoisting fails the matrix.
HOISTED_ANCHOR: Final = " AS NOT MATERIALIZED ("
HOISTED_WALK: Final = " AS MATERIALIZED ("

# ---------------------------------------------------------------- the randomized matrix

_INT: Final = "int"
_TEXT: Final = "text"
#: The Python type each generated SQL type declares, so the binder can compare the key's value.
_PYTHON: Final[Mapping[str, type[int] | type[str]]] = {_INT: int, _TEXT: str}
COLLATION: Final = "diff_ci"
_SEED: Final = 20261129
#: How many cases the matrix generates; the fixed seed makes a failure reproducible.
CASE_COUNT: Final = 220


@dataclass(frozen=True, slots=True)
class _Kind:
    """One generated node table: its label, key columns and their SQL types."""

    label: str
    key: tuple[str, ...]
    types: tuple[str, ...]

    @property
    def table(self) -> str:
        """The table the declaration names."""
        return f"t_{self.label}"


_KINDS: Final[tuple[_Kind, ...]] = (
    _Kind("A", ("id",), (_INT,)),
    _Kind("B", ("code",), (_TEXT,)),
    _Kind("C", ("id",), (_INT,)),
    _Kind("D", ("x", "y"), (_INT, _TEXT)),
)

#: `B` holds `a` and `A` as two rows: under a case-insensitive collation only the walk's
#: `COLLATE "C"` pins keep them distinct, so a missing pin changes these answers.
_ROWS: Final[Mapping[str, tuple[tuple[object, ...], ...]]] = {
    "A": ((1,), (2,), (3,), (4,), (5,)),
    "B": (("a",), ("A",), ("b",), ("c",), ("C",)),
    "C": ((1,), (2,), (3,), (4,)),
    "D": ((1, "p"), (1, "q"), (2, "p")),
}

#: The join budget is fixed; the path cap is drawn per case so the same bound is compiled under
#: two caps. A typed bound of three hops needs `max_path_length` 4 and a two-hop bound fits 2, so
#: the matrix reaches a typed walk in both tiers instead of pinning every bound below the cap.
_MAX_PATTERN_SIZE: Final = 3

_JOIN_TABLES: Final = tuple(f"j{index}" for index in range(6))


def _node(kind: _Kind) -> Node:
    """One generated table's declaration: its key columns are its only properties."""
    return Node(
        kind.label,
        table=kind.table,
        key=kind.key,
        properties={
            column: _PYTHON[sql_type] for column, sql_type in zip(kind.key, kind.types, strict=True)
        },
    )


_NODES: Final[Mapping[str, Node]] = {kind.label: _node(kind) for kind in _KINDS}

_DROP: Final = (
    "DROP TABLE IF EXISTS "
    + ", ".join(ddl.quote(name) for name in (*[kind.table for kind in _KINDS], *_JOIN_TABLES))
    + " CASCADE"
)

type _Key = tuple[object, ...]
type _Hop = tuple[_Key, _Key, tuple[object, ...]]


@dataclass(frozen=True, slots=True)
class _Edge:
    """One generated relationship declaration and the rows that instantiate it.

    Each hop is `(source key, target key, trail identity)`: the trail identity is the edge row
    the path would have read, so the reference can refuse to read it twice.
    """

    type: str
    source: str
    target: str
    hops: tuple[_Hop, ...]


@dataclass(frozen=True, slots=True)
class Case:
    """One randomized query, the statements that build its rows, and its reference answer."""

    statements: tuple[tuple[str, tuple[object, ...]], ...]
    schema: Schema
    cypher: str
    params: Mapping[str, object]
    expected: tuple[tuple[object, ...], ...]
    note: str
    traits: frozenset[str]


def _node_statements(kind: _Kind, collation: bool) -> list[tuple[str, tuple[object, ...]]]:
    """Create one node table and insert its key rows; `B` carries the case-insensitive key."""
    columns: list[str] = []
    for column, sql_type in zip(kind.key, kind.types, strict=True):
        declaration = f"{ddl.quote(column)} {sql_type}"
        if collation and kind.label == "B":
            declaration += f" COLLATE {ddl.quote(COLLATION)}"
        columns.append(declaration)
    statements: list[tuple[str, tuple[object, ...]]] = []
    if collation and kind.label == "B":
        # A nondeterministic collation cannot be a primary key: pin code points in the index.
        statements.append((f"CREATE TABLE {ddl.quote(kind.table)} ({', '.join(columns)})", ()))
        statements.append(
            (
                f"CREATE UNIQUE INDEX {ddl.quote(kind.table + '_key')} "
                f'ON {ddl.quote(kind.table)} (({ddl.quote(kind.key[0])} COLLATE "C"))',
                (),
            )
        )
    else:
        keys_clause = ", ".join(ddl.quote(column) for column in kind.key)
        statements.append(
            (
                f"CREATE TABLE {ddl.quote(kind.table)} "
                f"({', '.join(columns)}, PRIMARY KEY ({keys_clause}))",
                (),
            )
        )
    rows = _ROWS[kind.label]
    names = ", ".join(ddl.quote(column) for column in kind.key)
    values = ", ".join("(" + ", ".join("%s" for _ in kind.key) + ")" for _ in rows)
    statements.append(
        (
            f"INSERT INTO {ddl.quote(kind.table)} ({names}) VALUES {values}",  # noqa: S608  # quoted names, bound values
            tuple(value for row in rows for value in row),
        )
    )
    return statements


def _key_where(kind: _Kind) -> str:
    """`WHERE` for one generated row's key, text columns pinned to code points.

    A case-insensitive key column would otherwise make `WHERE code = 'a'` update both `a` and
    `A`, and the fixture would hold rows the reference never modelled.
    """
    parts: list[str] = []
    for column, sql_type in zip(kind.key, kind.types, strict=True):
        name = ddl.quote(column)
        parts.append(f'({name} COLLATE "C") = %s' if sql_type == _TEXT else f"{name} = %s")
    return " AND ".join(parts)


def _cycle_edge() -> tuple[list[tuple[str, tuple[object, ...]]], Edge, _Edge]:
    """A guaranteed `1 -> 2 -> 3 -> 1` cycle and a `4 -> 4` self-loop among `A`'s rows."""
    statements: list[tuple[str, tuple[object, ...]]] = [
        (
            f"ALTER TABLE {ddl.quote('t_A')} ADD COLUMN {ddl.quote('cyc')} int "
            f"REFERENCES {ddl.quote('t_A')} ({ddl.quote('id')})",
            (),
        )
    ]
    hops: list[_Hop] = []
    for source, target in ((1, 2), (2, 3), (3, 1), (4, 4)):
        statements.append(
            (
                f"UPDATE {ddl.quote('t_A')} SET {ddl.quote('cyc')} = %s "  # noqa: S608  # quoted names
                f"WHERE {ddl.quote('id')} = %s",
                (source, target),
            )
        )
        hops.append(((source,), (target,), ("CYCLE", target)))
    declaration = Edge("CYCLE", _NODES["A"], _NODES["A"], source_columns="cyc")
    return statements, declaration, _Edge("CYCLE", "A", "A", tuple(hops))


def _random_edge(
    rng: random.Random, index: int, source: _Kind, target: _Kind, layout: str
) -> tuple[list[tuple[str, tuple[object, ...]]], Edge, _Edge]:
    """One edge in the layout the case drew: a join table, or a foreign key in one end's row."""
    name = f"E{index}"
    column = f"f{index}"
    statements: list[tuple[str, tuple[object, ...]]] = []
    hops: list[_Hop] = []
    if layout == "join":
        table = _JOIN_TABLES[index]
        left = tuple(f"s{position}" for position in range(len(source.key)))
        right = tuple(f"t{position}" for position in range(len(target.key)))
        declared = [
            f"{ddl.quote(column_name)} {sql_type}"
            for column_name, sql_type in zip(
                (*left, *right), (*source.types, *target.types), strict=True
            )
        ]
        constraints = [
            # No foreign-key constraints: the declaration is what the compiler reads, and a key
            # column under a nondeterministic collation cannot be one. The primary key still
            # makes every join row unique, which is what the trail identity compares.
            "PRIMARY KEY ("
            + ", ".join(ddl.quote(column_name) for column_name in (*left, *right))
            + ")",
        ]
        statements.append(
            (f"CREATE TABLE {ddl.quote(table)} ({', '.join([*declared, *constraints])})", ())
        )
        pairs = {
            (rng.choice(_ROWS[source.label]), rng.choice(_ROWS[target.label])) for _ in range(4)
        }
        params: list[object] = []
        rows: list[str] = []
        for source_key, target_key in sorted(pairs):
            rows.append("(" + ", ".join("%s" for _ in (*source_key, *target_key)) + ")")
            params.extend([*source_key, *target_key])
            hops.append((source_key, target_key, (name, *source_key, *target_key)))
        names = ", ".join(ddl.quote(column_name) for column_name in (*left, *right))
        statements.append(
            (
                f"INSERT INTO {ddl.quote(table)} ({names}) "  # noqa: S608  # quoted names
                f"VALUES {', '.join(rows)}",
                tuple(params),
            )
        )
        declaration = Edge(
            name,
            _NODES[source.label],
            _NODES[target.label],
            source_columns=left,
            target_columns=right,
            table=table,
        )
    elif layout == "fk_target":
        # The foreign key to the source lives in the target's own row.
        statements.append(
            (
                f"ALTER TABLE {ddl.quote(target.table)} ADD COLUMN {ddl.quote(column)} "
                f"{source.types[0]}",
                (),
            )
        )
        where = _key_where(target)
        for row in _ROWS[target.label]:
            if rng.random() < 0.65:
                source_key = rng.choice(_ROWS[source.label])
                statements.append(
                    (
                        f"UPDATE {ddl.quote(target.table)} SET {ddl.quote(column)} = %s "  # noqa: S608  # quoted names
                        f"WHERE {where}",
                        (*source_key, *row),
                    )
                )
                hops.append((source_key, row, (name, *row)))
        declaration = Edge(name, _NODES[source.label], _NODES[target.label], source_columns=column)
    else:
        # The foreign key to the target lives in the source's own row.
        statements.append(
            (
                f"ALTER TABLE {ddl.quote(source.table)} ADD COLUMN {ddl.quote(column)} "
                f"{target.types[0]}",
                (),
            )
        )
        where = _key_where(source)
        for row in _ROWS[source.label]:
            if rng.random() < 0.65:
                target_key = rng.choice(_ROWS[target.label])
                statements.append(
                    (
                        f"UPDATE {ddl.quote(source.table)} SET {ddl.quote(column)} = %s "  # noqa: S608  # quoted names
                        f"WHERE {where}",
                        (*target_key, *row),
                    )
                )
                hops.append((row, target_key, (name, *row)))
        declaration = Edge(name, _NODES[source.label], _NODES[target.label], target_columns=column)
    return statements, declaration, _Edge(name, source.label, target.label, tuple(hops))


def _reachable(
    edges: Sequence[_Edge],
    start: str,
    start_key: _Key,
    target: str,
    low: int,
    high: int,
    direction: str,
    typed: str | None,
) -> tuple[tuple[object, ...], ...]:
    """Every target key a trail of `low`..`high` hops from the anchor can reach.

    A trail is a sequence of edge rows, no row read twice (relationship uniqueness), and the
    depth bound is the only stopping rule. This is the independent answer the emitted SQL must
    reproduce: it reads the fixture rows, never the compiler's output.
    """
    usable = [edge for edge in edges if typed is None or edge.type == typed]
    found: set[_Key] = set()
    if low == 0 and start == target:
        # Zero hops are the identity, and the binder keeps them only between one node type.
        found.add(start_key)
        floor = 0
    else:
        floor = max(low, 1)
    frontier: set[tuple[tuple[str, _Key], frozenset[tuple[object, ...]]]] = {
        ((start, start_key), frozenset())
    }
    for depth in range(1, high + 1):
        reached: set[tuple[tuple[str, _Key], frozenset[tuple[object, ...]]]] = set()
        for (here, here_key), trail in frontier:
            for edge in usable:
                for source, destination, row in edge.hops:
                    ways: list[tuple[tuple[str, _Key], tuple[str, _Key]]] = []
                    if direction in ("forward", "both"):
                        ways.append(((edge.source, source), (edge.target, destination)))
                    if direction in ("backward", "both"):
                        ways.append(((edge.target, destination), (edge.source, source)))
                    for (from_label, from_key), (to_label, to_key) in ways:
                        if (from_label, from_key) == (here, here_key) and row not in trail:
                            reached.add(((to_label, to_key), trail | {row}))
        frontier = reached
        if depth >= floor:
            found |= {
                reached_key
                for (reached_label, reached_key), _ in frontier
                if reached_label == target
            }
    return tuple(sorted(found))


def _case(rng: random.Random, index: int) -> Case:
    """One randomized schema, row set, walk and its reference answer."""
    collation = rng.random() < 0.5
    statements: list[tuple[str, tuple[object, ...]]] = [(_DROP, ())]
    for kind in _KINDS:
        statements.extend(_node_statements(kind, collation))
    cycle_statements, cycle_declaration, cycle = _cycle_edge()
    statements.extend(cycle_statements)
    declarations: list[Edge] = [cycle_declaration]
    edges: list[_Edge] = [cycle]
    traits: set[str] = {"cycle", "self-loop"}
    if collation:
        traits.add("collation")
    for position in range(rng.randint(3, 4)):
        source = rng.choice(_KINDS)
        target = rng.choice(_KINDS)
        layouts = ["join"]
        if len(source.key) == 1:
            layouts.append("fk_target")
        if len(target.key) == 1:
            layouts.append("fk_source")
        layout = rng.choice(layouts)
        traits.add("join" if layout == "join" else "foreign-key")
        made, declaration, edge = _random_edge(rng, position, source, target, layout)
        statements.extend(made)
        declarations.append(declaration)
        edges.append(edge)

    typed_edge = rng.choice(declarations) if rng.random() < 0.4 else None
    direction = rng.choice(("forward", "backward", "both"))
    if typed_edge is None:
        start = rng.choice(_KINDS)
        far = rng.choice(_KINDS)
        typed_name = None
        traits.add("untyped")
    else:
        if direction == "backward":
            first, second = typed_edge.target.label, typed_edge.source.label
        else:
            first, second = typed_edge.source.label, typed_edge.target.label
        start = next(item for item in _KINDS if item.label == first)
        far = next(item for item in _KINDS if item.label == second)
        typed_name = typed_edge.type
        traits.add("typed")
    path_length = rng.choice((2, 4))
    limits = Limits(
        max_path_length=path_length,
        max_pattern_size=_MAX_PATTERN_SIZE,
        open_path_length=path_length,
    )
    if typed_edge is None:
        drawn = [(1, 2), (1, 3), (2, 3), (0, 2), (1, 1)]
    else:
        # A typed bound must offer a one-hop alternative: the binder infers the intermediate
        # labels and refuses a bound whose every length needs a chain the schema cannot form.
        # `*1..1` would also be charged against `max_pattern_size`, so it is left out.
        drawn = [(1, 2), (1, 3), (0, 2)]
    # A bound above this case's `max_path_length` is refused, so only the cap's own bounds apply.
    bounds = [bound for bound in drawn if bound[1] <= path_length]
    low, high = rng.choice(bounds + ([(0, 0)] if start.label == far.label else []))
    traits.add(f"path-{path_length}")
    if low == 0:
        traits.add("zero")
    traits.add(direction)
    if start.label == "B" and collation:
        traits.add("text-key")

    anchor_key = rng.choice(_ROWS[start.label])
    params: dict[str, object] = {}
    pin: list[str] = []
    for position, (column, value) in enumerate(zip(start.key, anchor_key, strict=True)):
        params[f"k{position}"] = value
        pin.append(f"{column}: $k{position}")
    anchor = f"(a:{start.label} {{{', '.join(pin)}}})"
    node = f"(p:{far.label})"
    inside = f"*{low}..{high}" if typed_name is None else f":{typed_name}*{low}..{high}"
    arrows = {
        "forward": (f"-[{inside}]->", f"<-[{inside}]-"),
        "backward": (f"<-[{inside}]-", f"-[{inside}]->"),
        "both": (f"-[{inside}]-", f"-[{inside}]-"),
    }
    written, flipped = arrows[direction]
    reversed_order = rng.random() < 0.5
    if reversed_order:
        traits.add("target-first")
        cypher = f"MATCH {node}{flipped}{anchor} RETURN p"
    else:
        cypher = f"MATCH {anchor}{written}{node} RETURN p"
    expected = _reachable(
        edges, start.label, anchor_key, far.label, low, high, direction, typed_name
    )
    if expected:
        traits.add("answered")
    schema = Schema(nodes=list(_NODES.values()), edges=declarations, limits=limits)
    document = schema.to_sql(cypher, params)
    if HOISTED_ANCHOR in document.sql and HOISTED_WALK in document.sql:
        traits.add("hoisted")
    if "WITH RECURSIVE" in document.sql:
        traits.add("recursive")
    walk_kind = "typed" if typed_name is not None else "untyped"
    note = (
        f"{index}:{start.label}{direction}{far.label}:{low}..{high}:{walk_kind}:"
        f"{'reversed' if reversed_order else 'written'}"
    )
    return Case(
        tuple(statements),
        schema,
        cypher,
        params,
        expected,
        note,
        frozenset(traits),
    )


def _generate() -> tuple[Case, ...]:
    """`CASE_COUNT` deterministic randomized cases; the fixed seed reproduces any failure."""
    rng = random.Random(_SEED)  # noqa: S311  # a seeded fixture generator, not a secret
    return tuple(_case(rng, index) for index in range(CASE_COUNT))


CASES: Final[tuple[Case, ...]] = _generate()

#: How many of the cases emit the hoisted walk (`AS NOT MATERIALIZED` anchor + `AS MATERIALIZED`
#: walk). Measured from this matrix; it is the floor a planner change must not fall below.
HOISTED_CASES: Final = 39
