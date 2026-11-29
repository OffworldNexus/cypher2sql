"""Unit tests for the TCK adapter: derivation, comparison, the report and error expectations.

These need no PostgreSQL: they pin the pure rules the runner relies on, and the corpus-wide
invariants every scenario in ``scope.toml`` must satisfy.
"""

from __future__ import annotations

import pytest

from cypher2sql import CypherSemanticError, CypherSyntaxError

from ._cases import (
    CASES,
    COMPILE_ERROR_STEP,
    ERROR_CLASSES,
    ERROR_DETAILS,
    CompileErrorExpectation,
    compile_error_expectation,
    matches_expected_error,
)
from ._compare import CompareError, NodeIdentity, compare_identities, expected_identities
from ._derive import UNLABELED, DerivationError, derive
from ._gherkin import Scenario, parse_feature
from ._graph import GraphError, build_setup
from ._scope import FEATURES_PATH, Category, discover
from .conftest import TckReport

# ---------------------------------------------------------------- derivation units


def test_derive_types_columns_from_values_and_shares_unlabeled_nodes() -> None:
    graph = build_setup(["CREATE (:A {name: 'x'}), (:B {n: 1}), ({flag: true})"])

    plan = derive(graph, "MATCH (n) RETURN n")

    tables = {spec.table: spec for spec in plan.node_specs}
    assert sorted(tables) == ["A", "B", UNLABELED]
    assert [(c.property, c.python_type) for c in tables["A"].columns] == [("name", str)]
    assert [(c.property, c.python_type) for c in tables["B"].columns] == [("n", int)]
    assert [(c.property, c.python_type) for c in tables[UNLABELED].columns] == [("flag", bool)]
    assert plan.schema.nodes[0].key == ("id",)


def test_derive_makes_one_join_table_per_type_and_label_pair() -> None:
    graph = build_setup(["CREATE (a:A)-[:R {w: 1}]->(b:B), (b)-[:R]->(c:C)"])

    plan = derive(graph, "MATCH (a:A) RETURN a")

    identities = {(e.type, e.source_label, e.target_label) for e in plan.edge_specs}
    assert identities == {("R", "A", "B"), ("R", "B", "C")}
    by_identity = {(e.type, e.source_label, e.target_label): e for e in plan.edge_specs}
    assert [c.property for c in by_identity[("R", "A", "B")].columns] == ["w"]
    assert by_identity[("R", "A", "B")].edge.key == ("id",)
    assert by_identity[("R", "A", "B")].edge.source_columns == ("src",)
    assert len(by_identity[("R", "A", "B")].relationships) == 1


def test_derive_creates_empty_tables_for_names_only_the_query_uses() -> None:
    plan = derive(build_setup([]), "MATCH (a:Only)-[:KNOWS]->(b:TheQuery) RETURN b")

    assert [spec.label for spec in plan.node_specs] == ["Only", "TheQuery"]
    assert all(not spec.nodes for spec in plan.node_specs)
    (edge,) = plan.edge_specs
    assert (edge.type, edge.source_label, edge.target_label) == ("KNOWS", "Only", "TheQuery")
    assert edge.relationships == ()
    assert any("CREATE TABLE" in statement.sql for statement in plan.statements)


def test_derive_reports_a_multi_label_node() -> None:
    graph = build_setup(["CREATE (:A:B {x: 1}), (:A {x: 2})"])

    with pytest.raises(DerivationError, match="multi-label nodes"):
        derive(graph, "MATCH (n) RETURN n")


def test_derive_reports_mixed_property_types() -> None:
    graph = build_setup(["CREATE (:A {x: 1}), (:A {x: 'one'})"])

    with pytest.raises(DerivationError, match="mixed property types"):
        derive(graph, "MATCH (n:A) RETURN n")


def test_derive_reports_a_typed_pattern_it_cannot_place() -> None:
    with pytest.raises(DerivationError, match="ambiguous unlabeled") as raised:
        derive(build_setup([]), "MATCH (a)-[:KNOWS]->(b) RETURN a")

    assert raised.value.category is Category.SCHEMALESS_ONLY


def test_derive_keeps_a_placed_typed_pattern_with_an_unlabeled_endpoint() -> None:
    # The type is declared, so the binder resolves it; nothing is dropped that matters.
    graph = build_setup(["CREATE (:A)-[:KNOWS]->(:B)"])

    plan = derive(graph, "MATCH ()-[:KNOWS]->(b:B) RETURN b")

    assert [(edge.type, edge.source_label, edge.target_label) for edge in plan.edge_specs] == [
        ("KNOWS", "A", "B")
    ]


def test_graph_errors_carry_the_category_they_imply() -> None:
    with pytest.raises(GraphError) as list_property:
        build_setup(["CREATE ({numbers: [1, 2, 3]})"])
    with pytest.raises(GraphError) as map_property:
        build_setup(["CREATE ({numbers: {a: 1}})"])
    with pytest.raises(GraphError) as unsupported_setup:
        build_setup(["CREATE (a) WITH a UNWIND [1] AS i CREATE (b)"])
    with pytest.raises(GraphError) as computed_value:
        build_setup(["CREATE (a {id: 0}), (b {num: a.id})"])
    with pytest.raises(GraphError) as subquery:
        build_setup(["CREATE (a) MATCH (a) WHERE EXISTS { MATCH (a)-->() }"])

    assert list_property.value.category is Category.SCHEMALESS_ONLY
    assert map_property.value.category is Category.SCHEMALESS_ONLY
    assert unsupported_setup.value.category is Category.SETUP_UNSUPPORTED
    assert computed_value.value.category is Category.SETUP_UNSUPPORTED
    assert subquery.value.category is Category.SETUP_UNSUPPORTED


def test_derive_reports_an_invented_multi_hop_path() -> None:
    graph = build_setup(["CREATE (a:A)-[:T]->(m:M), (m)-[:T]->(b:B)"])

    with pytest.raises(DerivationError, match="inferred multi-hop path"):
        derive(graph, "MATCH (a:A)-->(b:B) RETURN a")


def test_derive_keeps_the_key_column_and_renames_a_property_named_id() -> None:
    graph = build_setup(["CREATE (:A {id: 7})"])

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
    graph = build_setup(["CREATE (a:A)-[:R {src: 1, dst: 2}]->(b:B)"])

    plan = derive(graph, "MATCH (a:A) RETURN a")
    (edge,) = plan.edge_specs

    assert {column.property: column.column for column in edge.columns} == {
        "src": "src_",
        "dst": "dst_",
    }


def test_derive_reuses_named_nodes_across_setup_statements() -> None:
    graph = build_setup(["CREATE (a:A)", "CREATE (a)-[:T]->(b:B)"])

    assert [node.labels for node in graph.nodes] == [("A",), ("B",)]
    (relationship,) = graph.relationships
    assert (relationship.source, relationship.target) == (1, 2)


def test_derive_drops_null_properties_like_cypher_does() -> None:
    graph = build_setup(["CREATE (:A {x: null})"])

    (node,) = graph.nodes
    (spec,) = derive(graph, "MATCH (n:A) RETURN n").node_specs

    assert dict(node.properties) == {}
    assert spec.columns == ()


def test_derive_reads_a_reversed_setup_direction() -> None:
    graph = build_setup(["CREATE (a:A)<-[:T]-(b:B)"])

    (relationship,) = graph.relationships
    assert (relationship.source, relationship.target) == (2, 1)


def test_derive_keeps_hostile_values_in_parameters_and_quotes_names() -> None:
    payload = "x'); DROP TABLE nodes; --"
    escaped = payload.replace("'", "\\'")
    graph = build_setup([f"CREATE (:A {{note: '{escaped}'}})"])

    plan = derive(graph, "MATCH (n:A) RETURN n")
    (spec,) = plan.node_specs

    assert spec.create.sql == 'CREATE TABLE "A" ("id" bigint PRIMARY KEY, "note" text)'
    (insert,) = [statement for statement in plan.statements if statement.sql.startswith("INSERT")]
    assert payload not in insert.sql
    assert payload in insert.params

    hostile = build_setup(['CREATE (:`a"b` {x: 1})'])
    (hostile_spec,) = derive(hostile, "MATCH (n) RETURN n").node_specs
    assert '"a""b"' in hostile_spec.create.sql


def test_derive_still_reads_the_graph_when_the_query_does_not_parse() -> None:
    plan = derive(build_setup(["CREATE (:A {name: 'x'})"]), "MATCH (n:A) RETURN n.name")

    assert [spec.label for spec in plan.node_specs] == ["A"]


def test_derive_gives_an_empty_graph_a_shape_for_a_label_less_match() -> None:
    plan = derive(build_setup([]), "MATCH (n) RETURN n")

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
    graph = build_setup(["CREATE (:A {name: 'x'}), (:A {name: 'y'})"])
    first = graph.nodes[0]

    assert compare_identities([_identity("x")], [first.id], graph.by_id).ok
    assert not compare_identities([_identity("x")], [graph.nodes[1].id], graph.by_id).ok
    assert not compare_identities([_identity("x")], [first.id, first.id], graph.by_id).ok


def test_compare_drops_an_expected_null_row() -> None:
    graph = build_setup(["CREATE (:A {name: 'x'})"])

    expected = expected_identities(["(:A {name: 'x'})", "null"])

    assert expected == (_identity("x"),)
    assert compare_identities(expected, [graph.nodes[0].id], graph.by_id).ok


def test_compare_fails_a_returned_null_key() -> None:
    graph = build_setup(["CREATE (:A {name: 'x'})"])

    comparison = compare_identities([_identity("x")], [None, graph.nodes[0].id], graph.by_id)

    assert not comparison.ok
    assert "NULL" in comparison.detail


@pytest.mark.parametrize(("stored", "expected"), [(1, 1), (True, True), (1.0, 1.0), ("x", "x")])
def test_compare_matches_a_value_of_the_same_cypher_type(stored: object, expected: object) -> None:
    graph = build_setup([f"CREATE (:A {{n: {_cypher_literal(stored)}}})"])
    identities = expected_identities([f"(:A {{n: {_cypher_literal(expected)}}})"])

    assert compare_identities(identities, [graph.nodes[0].id], graph.by_id).ok


@pytest.mark.parametrize("stored", [True, 1.0])
def test_compare_keeps_integer_apart_from_bool_and_float(stored: object) -> None:
    graph = build_setup([f"CREATE (:A {{n: {_cypher_literal(stored)}}})"])
    identities = expected_identities(["(:A {n: 1})"])

    assert not compare_identities(identities, [graph.nodes[0].id], graph.by_id).ok


def test_compare_rejects_an_empty_expectation_with_actual_rows() -> None:
    graph = build_setup(["CREATE (:A {name: 'x'})"])

    comparison = compare_identities((), [graph.nodes[0].id], graph.by_id)

    assert not comparison.ok
    assert "unexpected" in comparison.detail


def test_compare_bounds_look_alike_nodes() -> None:
    graph = build_setup(["CREATE (), (), ()"])
    keys = [node.id for node in graph.nodes]

    assert compare_identities([NodeIdentity((), ())], keys[:1], graph.by_id).ok
    assert compare_identities([NodeIdentity((), ())] * 2, keys[:2], graph.by_id).ok
    assert not compare_identities([NodeIdentity((), ())] * 2, keys[:3], graph.by_id).ok


def test_compare_fails_an_unexpected_description() -> None:
    graph = build_setup(["CREATE (:A {name: 'x'})"])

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
        "regex-dialect: 0",
        "schemaless-only: 0",
        "runtime-error: 0",
        "setup-unsupported: 0",
    ]


def test_report_says_how_many_items_a_filtered_run_left_out() -> None:
    report = _report(in_total=4, planned_total=7)
    report.record(Category.IN, True)

    lines = report.summary_lines()

    assert lines[0] == "in-scope passing: 1 / 4, out-of-scope: 5 (by category)"
    assert lines[1] == "planned: 7 (must not pass)"
    assert lines[2] == "in-scope not run: 3 / 4 (filtered or stopped early)"
    assert lines[3] == "planned not run: 7 / 7 (filtered or stopped early)"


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

    expectation = compile_error_expectation(with_detail)

    assert expectation == CompileErrorExpectation(kind="SyntaxError", detail="UndefinedVariable")
    assert expectation is not None
    assert expectation.label == "SyntaxError: UndefinedVariable"
    assert compile_error_expectation(expected_rows) is None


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
        compile_error_expectation(class_only)


def test_expected_error_needs_the_mapped_class_and_the_detail_predicate() -> None:
    undefined = CompileErrorExpectation(kind="SyntaxError", detail="UndefinedVariable")

    assert matches_expected_error(CypherSemanticError("unknown variable foo"), undefined)
    assert not matches_expected_error(CypherSyntaxError("expected a value"), undefined)
    assert not matches_expected_error(CypherSemanticError("expected a value"), undefined)

    # The class alone must not pass: an unmapped detail never matches, whatever the reason.
    unmapped = CompileErrorExpectation(kind="SyntaxError", detail="VariableTypeConflict")
    assert not matches_expected_error(CypherSemanticError("unknown variable foo"), unmapped)


def test_every_running_error_expectation_is_verifiable() -> None:
    unverifiable: list[str] = []
    for case in CASES:
        expectation = compile_error_expectation(case.scenario)
        if expectation is None:
            continue
        if expectation.kind not in ERROR_CLASSES:
            unverifiable.append(
                f"{case.key} ({case.category.value}): no class for {expectation.kind}"
            )
        elif expectation.detail not in ERROR_DETAILS:
            unverifiable.append(
                f"{case.key} ({case.category.value}): no predicate for {expectation.detail}"
            )

    assert unverifiable == []


def test_every_compile_error_step_in_the_corpus_has_the_documented_shape() -> None:
    for path, feature in discover(FEATURES_PATH).items():
        for scenario in feature.scenarios:
            for step in scenario.steps:
                if "raised at compile time" in step.text:
                    assert COMPILE_ERROR_STEP.match(step.text.strip()) is not None, (
                        f"{path}::{scenario.title}: {step.text!r}"
                    )
