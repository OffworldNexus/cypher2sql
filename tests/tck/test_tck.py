"""The openCypher TCK runner: every scenario, derived schema, compiled query, compared keys.

Two kinds of items run (``docs/design.md#tck``):

* ``in`` — must pass; a failure reports the scenario key, the Cypher, the expected and actual
  identities and the emitted SQL;
* ``planned`` — must run and must NOT pass; one that passes fails with
  ``promote to in: <feature path>::<title>`` so the ratchet only ever grows, and one whose
  setup, graph or query breaks a derivation rule fails with
  ``reclassify as <category>: <feature path>::<title>`` until the manifest is fixed, never
  skipped. Both failures print the exact manifest edit and the exact nodeid to rerun.

Other categories are never executed (they are counted in the printed report). No in-scope
scenario is ever skipped or xfailed.

A compile-time error scenario passes only when the raised class *and* the TCK's detail code both
match the documented tables below: matching the class alone is weaker than what the TCK asserts
and does not count.

The pure derivation and comparison rules also have unit tests here: they need no PostgreSQL.
"""

from __future__ import annotations

import json
import re
from collections.abc import Sequence
from dataclasses import dataclass

import psycopg
import pytest

from cypher2sql import (
    Cypher2SQLError,
    CypherSemanticError,
    CypherSyntaxError,
    ParameterError,
    QueryError,
)

from ._compare import CompareError, NodeIdentity, compare_identities, expected_identities
from ._derive import UNLABELED, DerivationError, Statement, derive
from ._gherkin import Scenario, parse_feature
from ._graph import GraphError, build_graph, parse_parameter_value
from ._scope import (
    FEATURES_PATH,
    Category,
    discover,
    load_manifest,
    natural_key,
)
from .conftest import TckReport


@dataclass(frozen=True, slots=True)
class Case:
    """One scenario and the manifest category that decides what passing means."""

    path: str
    scenario: Scenario
    category: Category

    @property
    def key(self) -> str:
        return f"{self.path}::{self.scenario.title}"


@dataclass(frozen=True, slots=True)
class Outcome:
    """What running one scenario produced; ``reclassify`` is the category a failure implies."""

    passed: bool
    detail: str = ""
    reclassify: Category | None = None


def _collect_cases() -> tuple[Case, ...]:
    manifest = load_manifest()
    features = discover(FEATURES_PATH)
    cases: list[Case] = []
    for path in sorted(manifest.scenarios, key=natural_key):
        by_title = {scenario.title: scenario for scenario in features[path].scenarios}
        for title in sorted(manifest.scenarios[path], key=natural_key):
            category = manifest.scenarios[path][title]
            if category not in (Category.IN, Category.PLANNED):
                continue
            cases.append(Case(path=path, scenario=by_title[title], category=category))
    return tuple(cases)


_CASES = _collect_cases()


def pytest_generate_tests(metafunc: pytest.Metafunc) -> None:
    """Run every in-scope and planned scenario, one item each, named by its manifest key."""
    if "scenario_case" not in metafunc.fixturenames:
        return
    metafunc.parametrize("scenario_case", _CASES, ids=[case.key for case in _CASES])


# ---------------------------------------------------------------- the runner


def _doc_string(scenario: Scenario, text: str) -> str | None:
    for step in scenario.steps:
        if step.text.strip().lower() == text and step.doc_string is not None:
            return step.doc_string
    return None


def _parameters(scenario: Scenario) -> dict[str, object]:
    values: dict[str, object] = {}
    for step in scenario.steps:
        if step.text.strip().lower() != "parameters are:":
            continue
        for row in step.table:
            if len(row) != 2:
                raise GraphError(
                    f"parameter row {row!r} is not a name/value pair",
                    Category.SETUP_UNSUPPORTED,
                )
            values[row[0]] = parse_parameter_value(row[1])
    return values


# ---------------------------------------------------------------- compile-error expectations

#: ``Then a <Type> should be raised at compile time: <Detail>``; the detail is mandatory: every
#: TCK compile-time-error step names one, and asserting the class alone is not conformance.
_COMPILE_ERROR_STEP = re.compile(
    r"^(?:a|an) (?P<kind>[A-Za-z]+) should be raised at compile time: (?P<detail>[A-Za-z]+)$"
)


@dataclass(frozen=True, slots=True)
class CompileErrorExpectation:
    """What one error scenario asserts: the TCK's error ``Type`` and its ``Detail`` code."""

    kind: str
    detail: str

    @property
    def label(self) -> str:
        """The expectation as the report prints it, e.g. ``SyntaxError: UndefinedVariable``."""
        return f"{self.kind}: {self.detail}"


#: The TCK's error ``Type`` → the public classes we may raise for it. Only honest counterparts
#: are listed; every scenario whose type is absent is out of scope (``docs/design.md#tck``).
_ERROR_CLASSES: dict[str, tuple[type[Cypher2SQLError], ...]] = {
    # The TCK's SyntaxError is every compile-time error that is not a type error; our finer split
    # reports those as CypherSyntaxError (unparseable text) or CypherSemanticError (names).
    "SyntaxError": (CypherSyntaxError, CypherSemanticError),
    # openCypher's static type checks happen while binding, where CypherSemanticError comes from.
    "TypeError": (CypherSemanticError,),
    # A `$param` the query uses and `to_sql` did not receive is our `ParameterError`.
    "ParameterMissing": (ParameterError,),
}

#: The TCK's ``Detail`` → a predicate on ``QueryError.reason``. A detail we cannot reproduce is
#: absent on purpose: its scenarios are out of scope, never accepted on the class alone.
_ERROR_DETAILS: dict[str, re.Pattern[str]] = {
    # `_bind` rejects a name that no MATCH binds and no parameter supplies with
    # "unknown variable <name>", which is the UndefinedVariable assertion itself.
    "UndefinedVariable": re.compile(r"^unknown variable \S"),
    # `_bind` raises `ParameterError("missing parameter $name")` for a `$param` `to_sql` did
    # not receive, which is exactly the MissingParameter assertion.
    "MissingParameter": re.compile(r"^missing parameter \$"),
}


def _compile_error_expectation(scenario: Scenario) -> CompileErrorExpectation | None:
    """The scenario's compile-time error assertion, or ``None`` when it expects rows."""
    for step in scenario.steps:
        text = step.text.strip()
        if "raised at compile time" not in text:
            continue
        match = _COMPILE_ERROR_STEP.match(text)
        if match is None:
            raise CompareError(
                f"compile-time error step without a `<Type>: <Detail>` assertion: {text!r}; "
                "the TCK always names a detail code and we never accept the class alone"
            )
        return CompileErrorExpectation(kind=match["kind"], detail=match["detail"])
    return None


def _matches_expected_error(error: Cypher2SQLError, expectation: CompileErrorExpectation) -> bool:
    """Both the TCK's error type and its detail code must be reproduced."""
    expected_classes = _ERROR_CLASSES.get(expectation.kind)
    if expected_classes is None or not isinstance(error, expected_classes):
        return False
    predicate = _ERROR_DETAILS.get(expectation.detail)
    return (
        predicate is not None
        and isinstance(error, QueryError)
        and predicate.search(error.reason) is not None
    )


def _error_mismatch(expectation: CompileErrorExpectation, error: Cypher2SQLError) -> str:
    """``expected <Type>: <Detail>, got <class>: <reason>``, the report's one-line diagnosis."""
    reason = error.reason if isinstance(error, QueryError) else str(error)
    return f"expected {expectation.label}, got {type(error).__name__}: {reason}"


def _result_cells(scenario: Scenario) -> tuple[str, ...] | None:
    for step in scenario.steps:
        if not step.text.strip().lower().startswith("the result should be"):
            continue
        if not step.table:
            return ()
        header, *rows = step.table
        if len(header) != 1:
            raise CompareError(
                f"the expected result has {len(header)} columns; the compiler returns one node"
            )
        return tuple(row[0] for row in rows)
    return None


def _failure(
    case: Case,
    cypher: str,
    reason: str,
    *,
    sql: str | None = None,
    comparison: str = "",
    expected: Sequence[NodeIdentity] | None = None,
) -> Outcome:
    lines = [f"scenario: {case.key}", "cypher:", cypher, f"reason: {reason}"]
    if comparison:
        lines.append(comparison)
    elif expected is not None:
        lines.append(
            "expected identities: " + (", ".join(sorted(i.render() for i in expected)) or "(none)")
        )
    if sql is not None:
        lines.extend(["sql:", sql])
    return Outcome(False, "\n".join(lines))


def run_scenario(connection: psycopg.Connection[tuple[object, ...]], case: Case) -> Outcome:
    """Run one scenario in a rolled-back transaction of the session database."""
    scenario = case.scenario
    cypher = _doc_string(scenario, "executing query:")
    if cypher is None:
        return _failure(case, "", "the scenario has no `executing query:` step")
    setup = [
        step.doc_string
        for step in scenario.steps
        if step.text.strip().lower() == "having executed:" and step.doc_string is not None
    ]
    try:
        plan = derive(build_graph(setup), cypher)
        parameters = _parameters(scenario)
    except (GraphError, DerivationError) as error:
        failure = _failure(case, cypher, str(error))
        return Outcome(False, failure.detail, reclassify=error.category)

    expectation = _compile_error_expectation(scenario)
    expected: tuple[NodeIdentity, ...] | None = None
    expectation_problem = "the scenario has no expected result"
    if expectation is None:
        try:
            cells = _result_cells(scenario)
            if cells is not None:
                expected = expected_identities(cells)
        except CompareError as error:
            expectation_problem = str(error)

    try:
        compiled = plan.schema.to_sql(cypher, parameters)
    except Cypher2SQLError as error:
        if expectation is not None:
            if _matches_expected_error(error, expectation):
                return Outcome(True)
            return _failure(
                case, cypher, _error_mismatch(expectation, error), comparison=str(error)
            )
        return _failure(
            case,
            cypher,
            "the compiler rejected a scenario that expects rows",
            comparison=str(error),
            expected=expected,
        )

    if expectation is not None:
        return _failure(
            case,
            cypher,
            f"expected {expectation.label}, but the query compiled",
            sql=compiled.sql,
        )
    if expected is None:
        return _failure(case, cypher, expectation_problem, sql=compiled.sql)

    if compiled.columns != ("id",):
        return _failure(
            case,
            cypher,
            f"the query returns {compiled.columns!r}, not the key of one node type",
            sql=compiled.sql,
        )
    failed_setup: tuple[int, Statement] | None = None
    try:
        with connection.transaction(force_rollback=True):
            for index, statement in enumerate(plan.statements, start=1):
                failed_setup = (index, statement)
                connection.execute(statement.sql, statement.params)
            failed_setup = None
            rows = connection.execute(compiled.sql, compiled.params).fetchall()
    except psycopg.Error as error:
        if failed_setup is None:
            reason = f"the compiled query failed: {error}"
        else:
            index, statement = failed_setup
            reason = (
                f"setup statement {index}: {statement.sql} "
                f"(params={len(statement.params)}) failed: {error}"
            )
        return _failure(case, cypher, reason, sql=compiled.sql)

    comparison = compare_identities(expected, [row[0] for row in rows], plan.nodes)
    if comparison.ok:
        return Outcome(True)
    return _failure(
        case, cypher, "identities differ", sql=compiled.sql, comparison=comparison.detail
    )


def _manifest_edit(case: Case, category: Category, nodeid: str) -> str:
    """The exact ``scope.toml`` edit and the exact pytest nodeid that reruns one scenario."""
    return "\n".join(
        (
            "edit tests/tck/scope.toml:",
            f"  [{json.dumps(case.path, ensure_ascii=False)}]",
            f"  {json.dumps(case.scenario.title, ensure_ascii=False)} = "
            f"{json.dumps(category.value)}",
            "run: uv run --no-project tools/tck_scope.py",
            f"rerun: {nodeid}",
        )
    )


@pytest.mark.tck
def test_tck_scenario(
    scenario_case: Case,
    tck_database: psycopg.Connection[tuple[object, ...]],
    tck_report: TckReport,
    request: pytest.FixtureRequest,
) -> None:
    """An in-scope scenario must pass; a planned one must not (a passing one is promoted)."""
    outcome = run_scenario(tck_database, scenario_case)
    tck_report.record(scenario_case.category, outcome.passed)
    nodeid = request.node.nodeid
    match scenario_case.category:
        case Category.IN:
            if not outcome.passed:
                pytest.fail(f"{outcome.detail}\nrerun: {nodeid}")
        case Category.PLANNED:
            if outcome.passed:
                pytest.fail(
                    f"promote to in: {scenario_case.key}\n"
                    + _manifest_edit(scenario_case, Category.IN, nodeid)
                )
            if outcome.reclassify is not None:
                # A scenario the adapter cannot build or type is a misclassification, not a
                # skip: fail it until the manifest says what the scenario really needs.
                pytest.fail(
                    f"reclassify as {outcome.reclassify.value}: {scenario_case.key}\n"
                    + _manifest_edit(scenario_case, outcome.reclassify, nodeid)
                    + "\n"
                    + outcome.detail
                )


# ---------------------------------------------------------------- derivation units


def test_derive_types_columns_from_values_and_shares_unlabeled_nodes() -> None:
    graph = build_graph(["CREATE (:A {name: 'x'}), (:B {n: 1}), ({flag: true})"])

    plan = derive(graph, "MATCH (n) RETURN n")

    tables = {spec.table: spec for spec in plan.node_specs}
    assert sorted(tables) == ["A", "B", UNLABELED]
    assert [(c.property, c.python_type) for c in tables["A"].columns] == [("name", str)]
    assert [(c.property, c.python_type) for c in tables["B"].columns] == [("n", int)]
    assert [(c.property, c.python_type) for c in tables[UNLABELED].columns] == [("flag", bool)]
    assert plan.schema.nodes[0].key == ("id",)


def test_derive_makes_one_join_table_per_type_and_label_pair() -> None:
    graph = build_graph(["CREATE (a:A)-[:R {w: 1}]->(b:B), (b)-[:R]->(c:C)"])

    plan = derive(graph, "MATCH (a:A) RETURN a")

    identities = {(e.type, e.source_label, e.target_label) for e in plan.edge_specs}
    assert identities == {("R", "A", "B"), ("R", "B", "C")}
    by_identity = {(e.type, e.source_label, e.target_label): e for e in plan.edge_specs}
    assert [c.property for c in by_identity[("R", "A", "B")].columns] == ["w"]
    assert by_identity[("R", "A", "B")].edge.key == ("id",)
    assert by_identity[("R", "A", "B")].edge.source_columns == ("src",)
    assert len(by_identity[("R", "A", "B")].relationships) == 1


def test_derive_creates_empty_tables_for_names_only_the_query_uses() -> None:
    plan = derive(build_graph([]), "MATCH (a:Only)-[:KNOWS]->(b:TheQuery) RETURN b")

    assert [spec.label for spec in plan.node_specs] == ["Only", "TheQuery"]
    assert all(not spec.nodes for spec in plan.node_specs)
    (edge,) = plan.edge_specs
    assert (edge.type, edge.source_label, edge.target_label) == ("KNOWS", "Only", "TheQuery")
    assert edge.relationships == ()
    assert any("CREATE TABLE" in statement.sql for statement in plan.statements)


def test_derive_reports_a_multi_label_node() -> None:
    graph = build_graph(["CREATE (:A:B {x: 1}), (:A {x: 2})"])

    with pytest.raises(DerivationError, match="multi-label nodes"):
        derive(graph, "MATCH (n) RETURN n")


def test_derive_reports_mixed_property_types() -> None:
    graph = build_graph(["CREATE (:A {x: 1}), (:A {x: 'one'})"])

    with pytest.raises(DerivationError, match="mixed property types"):
        derive(graph, "MATCH (n:A) RETURN n")


def test_derive_reports_a_typed_pattern_it_cannot_place() -> None:
    with pytest.raises(DerivationError, match="ambiguous unlabeled") as raised:
        derive(build_graph([]), "MATCH (a)-[:KNOWS]->(b) RETURN a")

    assert raised.value.category is Category.SCHEMALESS_ONLY


def test_derive_keeps_a_placed_typed_pattern_with_an_unlabeled_endpoint() -> None:
    # The type is declared, so the binder resolves it; nothing is dropped that matters.
    graph = build_graph(["CREATE (:A)-[:KNOWS]->(:B)"])

    plan = derive(graph, "MATCH ()-[:KNOWS]->(b:B) RETURN b")

    assert [(edge.type, edge.source_label, edge.target_label) for edge in plan.edge_specs] == [
        ("KNOWS", "A", "B")
    ]


def test_graph_errors_carry_the_category_they_imply() -> None:
    with pytest.raises(GraphError) as list_property:
        build_graph(["CREATE ({numbers: [1, 2, 3]})"])
    with pytest.raises(GraphError) as map_property:
        build_graph(["CREATE ({numbers: {a: 1}})"])
    with pytest.raises(GraphError) as unsupported_setup:
        build_graph(["CREATE (a) WITH a UNWIND [1] AS i CREATE (b)"])
    with pytest.raises(GraphError) as computed_value:
        build_graph(["CREATE (a {id: 0}), (b {num: a.id})"])
    with pytest.raises(GraphError) as subquery:
        build_graph(["CREATE (a) MATCH (a) WHERE EXISTS { MATCH (a)-->() }"])

    assert list_property.value.category is Category.SCHEMALESS_ONLY
    assert map_property.value.category is Category.SCHEMALESS_ONLY
    assert unsupported_setup.value.category is Category.SETUP_UNSUPPORTED
    assert computed_value.value.category is Category.SETUP_UNSUPPORTED
    assert subquery.value.category is Category.SETUP_UNSUPPORTED


def test_derive_reports_an_invented_multi_hop_path() -> None:
    graph = build_graph(["CREATE (a:A)-[:T]->(m:M), (m)-[:T]->(b:B)"])

    with pytest.raises(DerivationError, match="inferred multi-hop path"):
        derive(graph, "MATCH (a:A)-->(b:B) RETURN a")


def test_derive_keeps_the_key_column_and_renames_a_property_named_id() -> None:
    graph = build_graph(["CREATE (:A {id: 7})"])

    plan = derive(graph, "MATCH (n:A {id: 7}) RETURN n")
    (spec,) = plan.node_specs
    (column,) = spec.columns

    assert spec.node.key == ("id",)
    assert column.column != "id"
    assert spec.node.properties["id"].name == column.column
    query = plan.schema.to_sql("MATCH (n:A {id: 7}) RETURN n")
    assert '"id_"' in query.sql
    assert query.columns == ("id",)


def test_derive_never_shadows_the_join_columns() -> None:
    graph = build_graph(["CREATE (a:A)-[:R {src: 1, dst: 2}]->(b:B)"])

    plan = derive(graph, "MATCH (a:A) RETURN a")
    (edge,) = plan.edge_specs

    assert {column.property: column.column for column in edge.columns} == {
        "src": "src_",
        "dst": "dst_",
    }


def test_derive_reuses_named_nodes_across_setup_statements() -> None:
    graph = build_graph(["CREATE (a:A)", "CREATE (a)-[:T]->(b:B)"])

    assert [node.labels for node in graph.nodes] == [("A",), ("B",)]
    (relationship,) = graph.relationships
    assert (relationship.source, relationship.target) == (1, 2)


def test_derive_drops_null_properties_like_cypher_does() -> None:
    graph = build_graph(["CREATE (:A {x: null})"])

    (node,) = graph.nodes
    (spec,) = derive(graph, "MATCH (n:A) RETURN n").node_specs

    assert dict(node.properties) == {}
    assert spec.columns == ()


def test_derive_reads_a_reversed_setup_direction() -> None:
    graph = build_graph(["CREATE (a:A)<-[:T]-(b:B)"])

    (relationship,) = graph.relationships
    assert (relationship.source, relationship.target) == (2, 1)


def test_derive_keeps_hostile_values_in_parameters_and_quotes_names() -> None:
    payload = "x'); DROP TABLE nodes; --"
    escaped = payload.replace("'", "\\'")
    graph = build_graph([f"CREATE (:A {{note: '{escaped}'}})"])

    plan = derive(graph, "MATCH (n:A) RETURN n")
    (spec,) = plan.node_specs

    assert spec.create.sql == 'CREATE TABLE "A" ("id" bigint PRIMARY KEY, "note" text)'
    (insert,) = [statement for statement in plan.statements if statement.sql.startswith("INSERT")]
    assert payload not in insert.sql
    assert payload in insert.params

    hostile = build_graph(['CREATE (:`a"b` {x: 1})'])
    (hostile_spec,) = derive(hostile, "MATCH (n) RETURN n").node_specs
    assert '"a""b"' in hostile_spec.create.sql


def test_derive_still_reads_the_graph_when_the_query_does_not_parse() -> None:
    plan = derive(build_graph(["CREATE (:A {name: 'x'})"]), "MATCH (n:A) RETURN n.name")

    assert [spec.label for spec in plan.node_specs] == ["A"]


def test_derive_gives_an_empty_graph_a_shape_for_a_label_less_match() -> None:
    plan = derive(build_graph([]), "MATCH (n) RETURN n")

    assert [spec.label for spec in plan.node_specs] == [UNLABELED]
    assert plan.statements


# ---------------------------------------------------------------- comparison units


def _cypher_literal(value: object) -> str:
    match value:
        case bool():
            return "true" if value else "false"
        case str():
            return f"'{value}'"
        case _:
            return repr(value)


def _identity(name: str | None = None) -> NodeIdentity:
    return NodeIdentity(
        labels=("A",),
        properties=() if name is None else (("name", "str", name),),
    )


def test_compare_checks_a_unique_node_exactly() -> None:
    graph = build_graph(["CREATE (:A {name: 'x'}), (:A {name: 'y'})"])
    first = graph.nodes[0]

    assert compare_identities([_identity("x")], [first.id], graph.by_id).ok
    assert not compare_identities([_identity("x")], [graph.nodes[1].id], graph.by_id).ok
    assert not compare_identities([_identity("x")], [first.id, first.id], graph.by_id).ok


def test_compare_drops_an_expected_null_row() -> None:
    graph = build_graph(["CREATE (:A {name: 'x'})"])

    expected = expected_identities(["(:A {name: 'x'})", "null"])

    assert expected == (_identity("x"),)
    assert compare_identities(expected, [graph.nodes[0].id], graph.by_id).ok


def test_compare_fails_a_returned_null_key() -> None:
    graph = build_graph(["CREATE (:A {name: 'x'})"])

    comparison = compare_identities([_identity("x")], [None, graph.nodes[0].id], graph.by_id)

    assert not comparison.ok
    assert "NULL" in comparison.detail


@pytest.mark.parametrize(("stored", "expected"), [(1, 1), (True, True), (1.0, 1.0), ("x", "x")])
def test_compare_matches_a_value_of_the_same_cypher_type(stored: object, expected: object) -> None:
    graph = build_graph([f"CREATE (:A {{n: {_cypher_literal(stored)}}})"])
    identities = expected_identities([f"(:A {{n: {_cypher_literal(expected)}}})"])

    assert compare_identities(identities, [graph.nodes[0].id], graph.by_id).ok


@pytest.mark.parametrize("stored", [True, 1.0])
def test_compare_keeps_integer_apart_from_bool_and_float(stored: object) -> None:
    graph = build_graph([f"CREATE (:A {{n: {_cypher_literal(stored)}}})"])
    identities = expected_identities(["(:A {n: 1})"])

    assert not compare_identities(identities, [graph.nodes[0].id], graph.by_id).ok


def test_compare_rejects_an_empty_expectation_with_actual_rows() -> None:
    graph = build_graph(["CREATE (:A {name: 'x'})"])

    comparison = compare_identities((), [graph.nodes[0].id], graph.by_id)

    assert not comparison.ok
    assert "unexpected" in comparison.detail


def test_compare_bounds_look_alike_nodes() -> None:
    graph = build_graph(["CREATE (), (), ()"])
    keys = [node.id for node in graph.nodes]

    assert compare_identities([NodeIdentity((), ())], keys[:1], graph.by_id).ok
    assert compare_identities([NodeIdentity((), ())] * 2, keys[:2], graph.by_id).ok
    assert not compare_identities([NodeIdentity((), ())] * 2, keys[:3], graph.by_id).ok


def test_compare_fails_an_unexpected_description() -> None:
    graph = build_graph(["CREATE (:A {name: 'x'})"])

    comparison = compare_identities([_identity("y")], [graph.nodes[0].id], graph.by_id)

    assert not comparison.ok
    assert "unexpected (:A {name: 'x'})" in comparison.detail


def test_expected_identities_rejects_a_non_node_cell() -> None:
    with pytest.raises(CompareError, match="not a node literal"):
        expected_identities(["[:T1]"])


# ---------------------------------------------------------------- the report units


def _report(in_total: int = 2, planned_total: int = 3) -> TckReport:
    categories = dict.fromkeys(Category, 0)
    categories[Category.IN] = in_total
    categories[Category.PLANNED] = planned_total
    categories[Category.PROJECTION] = 5
    return TckReport(categories=categories, in_total=in_total, planned_total=planned_total)


def test_report_first_line_is_exact_when_everything_ran() -> None:
    report = _report()
    for _ in range(2):
        report.record(Category.IN, True)
    for _ in range(3):
        report.record(Category.PLANNED, False)

    lines = report.summary_lines()

    assert lines[0] == "in-scope passing: 2 / 2, out-of-scope: 5 (by category)"
    assert lines[1] == "planned: 3 (must not pass)"
    assert not any(line.endswith("(filtered or stopped early)") for line in lines)
    assert lines[2:] == [
        "in: 2",
        "write-query: 0",
        "projection: 5",
        "aggregation: 0",
        "ordering-paging: 0",
        "unsupported-clause: 0",
        "unsupported-expression: 0",
        "schemaless-only: 0",
        "runtime-error: 0",
        "setup-unsupported: 0",
    ]


def test_report_says_how_many_items_a_filtered_run_left_out() -> None:
    report = _report(in_total=12, planned_total=220)
    report.record(Category.IN, True)

    lines = report.summary_lines()

    assert lines[0] == "in-scope passing: 1 / 12, out-of-scope: 5 (by category)"
    assert lines[1] == "planned: 220 (must not pass)"
    assert lines[2] == "in-scope not run: 11 / 12 (filtered or stopped early)"
    assert lines[3] == "planned not run: 220 / 220 (filtered or stopped early)"


# ---------------------------------------------------------------- error expectation units


def _scenarios(feature: str) -> tuple[Scenario, ...]:
    return parse_feature("Feature: Demo\n" + feature).scenarios


def test_compile_error_step_reads_the_type_and_the_detail() -> None:
    with_detail, expected_rows = _scenarios(
        '''  Scenario: [1] Detail
    When executing query:
      """
      MATCH (n) RETURN n
      """
    Then a SyntaxError should be raised at compile time: UndefinedVariable

  Scenario: [2] Rows
    When executing query:
      """
      MATCH (n) RETURN n
      """
    Then the result should be, in any order:
      | n |
'''
    )

    expectation = _compile_error_expectation(with_detail)

    assert expectation == CompileErrorExpectation(kind="SyntaxError", detail="UndefinedVariable")
    assert expectation is not None
    assert expectation.label == "SyntaxError: UndefinedVariable"
    assert _compile_error_expectation(expected_rows) is None


def test_compile_error_step_without_a_detail_is_a_runner_error() -> None:
    (class_only,) = _scenarios(
        '''  Scenario: [1] Class only
    When executing query:
      """
      MATCH (n) RETURN n
      """
    Then a TypeError should be raised at compile time
'''
    )

    with pytest.raises(CompareError, match="without a `<Type>: <Detail>` assertion"):
        _compile_error_expectation(class_only)


def test_expected_error_needs_the_mapped_class_and_the_detail_predicate() -> None:
    undefined = CompileErrorExpectation(kind="SyntaxError", detail="UndefinedVariable")

    assert _matches_expected_error(CypherSemanticError("unknown variable foo"), undefined)
    assert not _matches_expected_error(CypherSyntaxError("expected a value"), undefined)
    assert not _matches_expected_error(CypherSemanticError("expected a value"), undefined)

    # The class alone must not pass: `MissingParameter` needs its reason predicate.
    missing = CompileErrorExpectation(kind="ParameterMissing", detail="MissingParameter")
    assert _matches_expected_error(ParameterError("missing parameter $p1"), missing)
    assert not _matches_expected_error(ParameterError("parameter $p1 has the wrong type"), missing)


def test_every_in_scope_error_expectation_is_verifiable() -> None:
    unverifiable: list[str] = []
    for case in _CASES:
        if case.category is not Category.IN:
            continue
        expectation = _compile_error_expectation(case.scenario)
        if expectation is None:
            continue
        if expectation.kind not in _ERROR_CLASSES:
            unverifiable.append(f"{case.key}: no class for {expectation.kind}")
        elif expectation.detail not in _ERROR_DETAILS:
            unverifiable.append(f"{case.key}: no predicate for {expectation.detail}")

    assert unverifiable == []


def test_every_compile_error_step_in_the_corpus_has_the_documented_shape() -> None:
    for path, feature in discover(FEATURES_PATH).items():
        for scenario in feature.scenarios:
            for step in scenario.steps:
                if "raised at compile time" in step.text:
                    assert _COMPILE_ERROR_STEP.match(step.text.strip()) is not None, (
                        f"{path}::{scenario.title}: {step.text!r}"
                    )
