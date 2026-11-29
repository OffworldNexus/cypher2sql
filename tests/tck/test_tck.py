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
match the documented tables in ``_cases.py``: matching the class alone is weaker than what the TCK
asserts and does not count. Both `in` and `planned` error scenarios must therefore name a mapped
type and detail; one expecting an unmapped detail can never pass and stays out of scope.

The pure derivation, comparison, report and expectation rules are unit-tested in
``test_tck_units.py``: they need no PostgreSQL.
"""

from __future__ import annotations

import json
from collections.abc import Sequence
from dataclasses import dataclass

import psycopg
import pytest

from cypher2sql import Cypher2SQLError, QueryError, UnsupportedCypherError

from ._cases import (
    CASES,
    Case,
    CompileErrorExpectation,
    compile_error_expectation,
    matches_expected_error,
)
from ._compare import CompareError, NodeIdentity, compare_identities, expected_identities
from ._derive import DerivationError, Statement, derive
from ._gherkin import Scenario, parse_feature
from ._graph import (
    GraphError,
    SetupStatementError,
    bounded_first_line,
    build_setup,
    parse_parameter_value,
)
from ._scope import Category
from .conftest import TckReport


@dataclass(frozen=True, slots=True)
class Outcome:
    """What running one scenario produced; ``reclassify`` is the category a failure implies."""

    passed: bool
    detail: str = ""
    reclassify: Category | None = None


def pytest_generate_tests(metafunc: pytest.Metafunc) -> None:
    """Run every in-scope and planned scenario, one item each, named by its manifest key."""
    if "scenario_case" not in metafunc.fixturenames:
        return
    metafunc.parametrize("scenario_case", CASES, ids=[case.key for case in CASES])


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


def _query_side_blocker(
    setup_before: Sequence[str], cypher: str, parameters: dict[str, object]
) -> str | None:
    """The query's own `UnsupportedCypherError`, if compiling against the setup prefix has one.

    A setup failure used to be the only diagnosis even when the query needed an unimplemented
    construct too; compiling against the setup prefix keeps that second blocker visible. A
    semantic or parameter error is not an unimplemented construct, so it is not reported as a
    query-side blocker and is never mis-attributed to setup. The result is one bounded line, so
    it joins the setup failure's line.
    """
    try:
        schema = derive(build_setup(setup_before), cypher).schema
        schema.to_sql(cypher, parameters)
    except UnsupportedCypherError as error:
        return bounded_first_line(str(error))
    except (GraphError, DerivationError, Cypher2SQLError):
        return None
    return None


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
        parameters = _parameters(scenario)
        plan = derive(build_setup(setup), cypher)
    except SetupStatementError as error:
        blocker = _query_side_blocker(setup[: error.index - 1], cypher, parameters)
        reason = str(error)
        if blocker is not None:
            reason = f"{reason}; query-side blocker: {blocker}"
        failure = _failure(case, cypher, reason)
        return Outcome(False, failure.detail, reclassify=error.category)
    except (GraphError, DerivationError) as error:
        failure = _failure(case, cypher, str(error))
        return Outcome(False, failure.detail, reclassify=error.category)

    expectation = compile_error_expectation(scenario)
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
            if matches_expected_error(error, expectation):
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


def test_a_failed_setup_statement_names_its_index_and_the_query_blocker(
    tck_database: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A second `having executed:` failure names itself and the query's separate blocker."""
    feature = parse_feature(
        '''Feature: Setup diagnostics
  Scenario: the second setup statement fails
    Given an empty graph
    And having executed:
      """
      CREATE (:A {name: 'ok'})
      """
    And having executed:
      """
      CREATE (:A {tags: [1, 2]})
      """
    When executing query:
      """
      MATCH (n:A) RETURN n.name
      """
    Then the result should be, in any order:
      | n |
'''
    )
    (scenario,) = feature.scenarios
    case = Case(path="fixture/SetupDiagnostics.feature", scenario=scenario, category=Category.IN)

    outcome = run_scenario(tck_database, case)

    assert not outcome.passed
    assert "having executed #2" in outcome.detail
    assert "CREATE (:A {tags: [1, 2]})" in outcome.detail
    assert "query-side blocker: returning a property is not supported yet" in outcome.detail
    reason = next(line for line in outcome.detail.splitlines() if line.startswith("reason: "))
    assert "query-side blocker" in reason
    assert outcome.detail.count("scenario:") == 1


def test_a_non_unsupported_query_error_is_not_reported_as_a_query_side_blocker(
    tck_database: psycopg.Connection[tuple[object, ...]],
) -> None:
    """A semantic error is not an unimplemented construct, so setup keeps the blame."""
    feature = parse_feature(
        '''Feature: Setup diagnostics
  Scenario: the second setup statement fails and the query is invalid
    Given an empty graph
    And having executed:
      """
      CREATE (:A {name: 'ok'})
      """
    And having executed:
      """
      CREATE (:A {tags: [1, 2]})
      """
    When executing query:
      """
      MATCH (n:Missing) RETURN n
      """
    Then the result should be, in any order:
      | n |
'''
    )
    (scenario,) = feature.scenarios
    case = Case(path="fixture/SetupDiagnostics.feature", scenario=scenario, category=Category.IN)

    outcome = run_scenario(tck_database, case)

    assert not outcome.passed
    assert "having executed #2" in outcome.detail
    assert "query-side blocker" not in outcome.detail
    assert "unknown label :Missing" not in outcome.detail


def test_a_failed_setup_statement_text_is_bounded() -> None:
    huge = "z" * 4_096

    with pytest.raises(SetupStatementError) as caught:
        build_setup(["CREATE (:A)", f"MATCH ({huge}) RETURN {huge}"])

    message = str(caught.value)
    assert caught.value.index == 2
    assert huge not in message
    assert message.count("z") <= 200
    assert "\n" not in message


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
