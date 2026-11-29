"""Tests for the Gherkin reader, the scope manifest and the checked-in TCK inventory.

These run under the default ``pytest`` (no PostgreSQL, no ``tck`` marker): the reader and the
manifest are pure data logic. The real manifest is checked twice: every vendored scenario is
classified, and re-rendering the manifest is byte-identical to the committed file.
"""

from __future__ import annotations

import re
import time
from pathlib import Path

import pytest

from ._gherkin import Feature, GherkinError, Scenario, _split_row, parse_feature
from ._scope import (
    FEATURES_PATH,
    SCOPE_PATH,
    Category,
    Manifest,
    ProblemKind,
    ScopeError,
    classify,
    diff_manifest,
    discover,
    load_manifest,
    parse_manifest,
    render_manifest,
    update_manifest,
    validate,
)


def _scenario(body: str) -> Scenario:
    feature = parse_feature("Feature: Demo\n  Scenario: [1] S\n" + body)
    (scenario,) = feature.scenarios
    return scenario


def _inventory(titles: dict[str, tuple[str, ...]]) -> dict[str, Feature]:
    return {
        path: Feature(
            name=path,
            tags=(),
            background=(),
            scenarios=tuple(Scenario(title=title, tags=(), steps=(), line=1) for title in names),
        )
        for path, names in titles.items()
    }


# --- Gherkin reader -----------------------------------------------------------------------


def test_reader_expands_outline_rows_and_substitutes_values() -> None:
    feature = parse_feature(
        '''Feature: Demo
  Scenario: [1] A node
    When executing query:
      """
      MATCH (n:A) RETURN n
      """
  Scenario Outline: [2] Every label
    When executing query:
      """
      MATCH (n:<label>) RETURN n
      """
    Examples:
      | label |
      | A     |
      | B     |
'''
    )

    assert [scenario.title for scenario in feature.scenarios] == [
        "[1] A node",
        "[2] Every label #1",
        "[2] Every label #2",
    ]
    first, second = feature.scenarios[1:]
    assert first.outline
    assert first.row == 1
    assert first.steps[0].doc_string == "MATCH (n:A) RETURN n"
    assert second.row == 2
    assert second.steps[0].doc_string == "MATCH (n:B) RETURN n"


def test_reader_prepends_background_and_keeps_tags() -> None:
    feature = parse_feature(
        '''Feature: Demo
  Background:
    Given an empty graph
    And having executed:
      """
      CREATE (:A)
      """

  @ignore @skipStyleCheck
  Scenario: [1] Tagged
    When executing query:
      """
      MATCH (n) RETURN n
      """
'''
    )

    assert [step.text for step in feature.background] == ["an empty graph", "having executed:"]
    (scenario,) = feature.scenarios
    assert scenario.tags == ("@ignore", "@skipStyleCheck")
    assert [step.text for step in scenario.steps] == [
        "an empty graph",
        "having executed:",
        "executing query:",
    ]


def test_reader_parses_tables_and_escapes() -> None:
    feature = parse_feature(
        r"""Feature: Demo
  Scenario: [1] Quotes
    Then the result should be, in any order:
      | n          | v       |
      | 'a\|b'     | 'a\\b'  |
      | 'a\'b'     | ""      |
"""
    )

    (scenario,) = feature.scenarios
    assert scenario.steps[0].table == (
        ("n", "v"),
        (r"'a|b'", r"'a\b'"),
        (r"'a\'b'", '""'),
    )


@pytest.mark.parametrize(
    ("row", "expected"),
    [
        ("|a|b|", ("a", "b")),
        ("|label|", ("label",)),
        ("| a | b |", ("a", "b")),
        ("|", ()),
    ],
)
def test_split_row_keeps_every_cell(row: str, expected: tuple[str, ...]) -> None:
    assert _split_row(row, source="F.feature", line=1) == expected


def test_split_row_rejects_a_row_without_a_trailing_pipe() -> None:
    with pytest.raises(GherkinError, match="table row must end with"):
        _split_row("|a|b", source="F.feature", line=1)


def test_reader_handles_crlf_and_tabs() -> None:
    text = (
        "Feature: Demo\r\n"
        "  Scenario: [1] Tabbed\r\n"
        "    When executing query:\r\n"
        '\t"""\r\n'
        "\tMATCH (n) RETURN n\r\n"
        '\t"""\r\n'
    )
    (scenario,) = parse_feature(text).scenarios
    assert scenario.steps[0].doc_string == "MATCH (n) RETURN n"


@pytest.mark.parametrize(
    ("text", "message"),
    [
        (
            "Feature: Demo\n  Scenario: [1] X\n    When executing query:\n"
            '      """\n      RETURN 1\n',
            "unterminated doc string",
        ),
        (
            "Feature: Demo\n  Scenario Outline: [1] X\n    Given an empty graph\n",
            "without Examples:",
        ),
        (
            "Feature: Demo\n  Scenario: [1] X\n    Examples:\n      | a |\n      | b |\n",
            "Examples: on a plain Scenario",
        ),
        ("Feature: Demo\n  Scenario: [1] X\n    Frobnicate: nope\n", "unsupported Gherkin line"),
        (
            "Feature: Demo\n  Scenario: [1] X\n    Then rows:\n      | a | b |\n      | c |\n",
            "table row has 1 cells, header has 2",
        ),
        ("Feature: Demo\n  Scenario Outline: [1] X\n    Examples:\n", "Examples: without a table"),
    ],
)
def test_reader_rejects_malformed_input(text: str, message: str) -> None:
    with pytest.raises(GherkinError, match=message):
        parse_feature(text)


def test_discover_rejects_duplicate_titles(tmp_path: Path) -> None:
    root = tmp_path / "features"
    root.mkdir()
    (root / "Dup.feature").write_text(
        "Feature: Dup\n  Scenario: [1] Same\n    Given an empty graph\n"
        "  Scenario: [1] Same\n    Given any graph\n",
        encoding="utf-8",
    )

    with pytest.raises(ScopeError, match="duplicate scenario title") as raised:
        discover(root)

    assert str(raised.value).startswith("tests/tck/scope.toml: Dup.feature: ")


# --- Manifest validation ------------------------------------------------------------------


def test_unknown_category_is_rejected() -> None:
    with pytest.raises(
        ScopeError,
        match=r"^tests/tck/scope\.toml: demo/F\.feature: '\[1\] One' has unknown category",
    ):
        parse_manifest('[ratchet]\nin_scope_floor = 0\n["demo/F.feature"]\n"[1] One" = "maybe"\n')


def test_unknown_ratchet_key_names_the_manifest_file() -> None:
    with pytest.raises(
        ScopeError, match=r"^tests/tck/scope\.toml: \[ratchet\] has unknown keys: minimum"
    ):
        parse_manifest("[ratchet]\nin_scope_floor = 0\nminimum = 3\n")


def test_missing_scenario_is_reported_with_the_file_and_the_fix() -> None:
    manifest = parse_manifest('[ratchet]\nin_scope_floor = 0\n["demo/F.feature"]\n')
    features = _inventory({"demo/F.feature": ("[1] One",)})

    (problem,) = validate(manifest, features)

    assert problem.kind is ProblemKind.MISSING
    assert problem.message == (
        "tests/tck/scope.toml: demo/F.feature: '[1] One' is missing; "
        "run `uv run --no-project tools/tck_scope.py` to add it"
    )


def test_stale_key_is_reported_with_the_file_and_the_fix() -> None:
    manifest = parse_manifest(
        '[ratchet]\nin_scope_floor = 0\n["demo/F.feature"]\n"[9] Gone" = "planned"\n'
    )
    features = _inventory({"demo/F.feature": ()})

    (problem,) = validate(manifest, features)

    assert problem.kind is ProblemKind.STALE
    assert problem.message == (
        "tests/tck/scope.toml: demo/F.feature: '[9] Gone' is stale; "
        "run `uv run --no-project tools/tck_scope.py` to drop it"
    )


def test_stale_feature_table_is_reported() -> None:
    manifest = parse_manifest(
        '[ratchet]\nin_scope_floor = 0\n["demo/Gone.feature"]\n"[1] One" = "planned"\n'
    )
    features = _inventory({"demo/F.feature": ()})

    assert [problem.message for problem in validate(manifest, features)] == [
        "tests/tck/scope.toml: demo/Gone.feature: '[1] One' is stale; "
        "run `uv run --no-project tools/tck_scope.py` to drop it"
    ]


def test_floor_mismatch_is_reported_with_the_file_and_the_fix() -> None:
    manifest = parse_manifest(
        '[ratchet]\nin_scope_floor = 1\n["demo/F.feature"]\n"[1] One" = "planned"\n'
    )
    features = _inventory({"demo/F.feature": ("[1] One",)})

    (problem,) = validate(manifest, features)

    assert problem.kind is ProblemKind.FLOOR
    assert problem.message == (
        "tests/tck/scope.toml: [ratchet] in_scope_floor is 1 but 0 scenarios are 'in'; "
        "set `in_scope_floor = 0` there (lowering it needs review)"
    )


def test_validate_names_the_manifest_file_it_is_given() -> None:
    manifest = parse_manifest('[ratchet]\nin_scope_floor = 0\n["demo/F.feature"]\n')
    features = _inventory({"demo/F.feature": ("[1] One",)})

    (problem,) = validate(manifest, features, source="elsewhere/scope.toml")

    assert problem.message.startswith("elsewhere/scope.toml: ")


def test_manifest_round_trip_is_exact() -> None:
    manifest = Manifest(
        scenarios={
            "clauses/match/Match10.feature": {"[10] Ten": Category.PLANNED},
            "clauses/match/Match2.feature": {'[2] Quote " and Malmö': Category.IN},
        },
        in_scope_floor=1,
    )

    assert parse_manifest(render_manifest(manifest)) == manifest
    rendered = render_manifest(manifest)
    assert rendered.index("Match2.feature") < rendered.index("Match10.feature")


def test_manifest_round_trip_escapes_del_and_never_loses_a_title() -> None:
    manifest = Manifest(
        scenarios={
            "demo/F.feature": {
                '[1] Bell\x7f and\tnew\nline \\ "quoted"': Category.PLANNED,
            }
        },
        in_scope_floor=0,
    )

    rendered = render_manifest(manifest)

    assert "\\u007f" in rendered
    assert render_manifest(parse_manifest(rendered)) == rendered


def test_diff_manifest_logs_additions_removals_and_reclassifications_in_order() -> None:
    before = Manifest(
        scenarios={
            "demo/F.feature": {
                "[0] Gone": Category.PLANNED,
                "[2] Kept": Category.IN,
                "[3] Was": Category.PLANNED,
            },
            "demo/Gone.feature": {"[1] Orphan": Category.PLANNED},
        },
        in_scope_floor=1,
    )
    after = Manifest(
        scenarios={
            "demo/F.feature": {
                "[2] Kept": Category.IN,
                "[3] Was": Category.PROJECTION,
                "[4] New": Category.PLANNED,
            }
        },
        in_scope_floor=1,
    )

    assert [change.line() for change in diff_manifest(before, after)] == [
        "- demo/F.feature: [0] Gone",
        "~ demo/F.feature: [3] Was: planned -> projection",
        "+ demo/F.feature: [4] New -> planned",
        "- demo/Gone.feature: [1] Orphan",
    ]


def test_diff_manifest_is_empty_when_nothing_changes() -> None:
    manifest = parse_manifest(
        '[ratchet]\nin_scope_floor = 0\n["demo/F.feature"]\n"[1] One" = "planned"\n'
    )
    features = _inventory({"demo/F.feature": ("[1] One",)})

    assert diff_manifest(manifest, update_manifest(manifest, features)) == ()


def test_update_keeps_classifications_drops_stale_and_fixes_floor() -> None:
    existing = parse_manifest(
        '[ratchet]\nin_scope_floor = 1\n["demo/F.feature"]\n'
        '"[1] Kept" = "in"\n"[9] Gone" = "planned"\n'
    )
    features = _inventory({"demo/F.feature": ("[1] Kept", "[2] New")})

    updated = update_manifest(existing, features)

    assert updated.scenarios["demo/F.feature"] == {
        "[1] Kept": Category.IN,
        "[2] New": Category.PLANNED,
    }
    assert updated.in_scope_floor == 1


def test_update_refuses_to_lower_the_stored_floor() -> None:
    demoted = parse_manifest(
        '[ratchet]\nin_scope_floor = 2\n["demo/F.feature"]\n'
        '"[1] Kept" = "in"\n"[2] Demoted" = "planned"\n'
    )
    demoted_features = _inventory({"demo/F.feature": ("[1] Kept", "[2] Demoted")})

    with pytest.raises(ScopeError, match="in_scope_floor would drop from 2 to 1") as raised:
        update_manifest(demoted, demoted_features)

    assert str(raised.value).startswith("tests/tck/scope.toml: [ratchet] ")
    assert "lowering it needs review, so edit in_scope_floor by hand" in str(raised.value)

    # A hand-lowered floor must not let a demotion through either: the baseline is the larger
    # of the stored floor and the existing manifest's `in` count.
    hand_lowered = parse_manifest(
        '[ratchet]\nin_scope_floor = 1\n["demo/F.feature"]\n'
        '"[1] Kept" = "in"\n"[2] Dropped" = "in"\n'
    )
    shrunk_features = _inventory({"demo/F.feature": ("[1] Kept",)})

    with pytest.raises(ScopeError, match="in_scope_floor would drop from 2 to 1") as raised:
        update_manifest(hand_lowered, shrunk_features)

    assert "lowering it needs review" in str(raised.value)


# --- Classifier rule ladder ---------------------------------------------------------------


def _executing(cypher: str) -> str:
    return f'    When executing query:\n      """\n      {cypher}\n      """\n'


@pytest.mark.parametrize(
    ("body", "expected"),
    [
        ("    Given an empty graph\n" + _executing("MATCH (n) RETURN n"), Category.PLANNED),
        (_executing("MATCH (n) RETURN n, n.name"), Category.PROJECTION),
        (_executing("MATCH (n) RETURN n LIMIT 1"), Category.ORDERING_PAGING),
        (_executing("MATCH (n) RETURN count(n)"), Category.AGGREGATION),
        (_executing("MATCH (n:A:B) RETURN n"), Category.SCHEMALESS_ONLY),
        (_executing("UNWIND [1] AS x RETURN x"), Category.UNSUPPORTED_CLAUSE),
        (_executing("MATCH p = (a)-->(b) RETURN p"), Category.UNSUPPORTED_CLAUSE),
        (_executing("OPTIONAL MATCH p = (a)-->(b) RETURN p"), Category.UNSUPPORTED_CLAUSE),
        (_executing("CREATE (n) RETURN n"), Category.WRITE_QUERY),
        (
            _executing("MATCH (n) WHERE date(n.x) = 1 RETURN n"),
            Category.UNSUPPORTED_EXPRESSION,
        ),
        (
            "    Given an empty graph\n    Then a TypeError should be raised at runtime: X\n",
            Category.RUNTIME_ERROR,
        ),
        ("    Given a graph with three nodes\n", Category.SETUP_UNSUPPORTED),
        (
            "    Given the binary-tree-1 graph\n" + _executing("MATCH (n) RETURN n"),
            Category.SETUP_UNSUPPORTED,
        ),
        (
            _executing("MATCH (n) WHERE n.name = 'CREATE' RETURN n // DELETE n"),
            Category.PLANNED,
        ),
        (
            _executing("MATCH (n) WHERE n.name = 'MATCH p = (' RETURN n"),
            Category.PLANNED,
        ),
        (
            _executing("MATCH (n) WHERE n.x = (1) RETURN n"),
            Category.PLANNED,
        ),
    ],
)
def test_classifier_rule_ladder(body: str, expected: Category) -> None:
    assert classify(_scenario(body)) is expected


def test_classifier_stays_fast_on_a_quadratic_regex_trap() -> None:
    # An unbounded ``[^\]]*`` repeated three times in the union-type rule is quadratic here.
    scenario = _scenario(_executing("[" * 200_000))

    started = time.perf_counter()
    category = classify(scenario)
    elapsed = time.perf_counter() - started

    assert category is Category.PLANNED
    assert elapsed < 0.5


# --- The checked-in inventory -------------------------------------------------------------


@pytest.fixture(scope="module")
def real_inventory() -> tuple[Manifest, dict[str, Feature]]:
    return load_manifest(SCOPE_PATH), discover(FEATURES_PATH)


def test_real_manifest_covers_every_vendored_scenario(
    real_inventory: tuple[Manifest, dict[str, Feature]],
) -> None:
    manifest, features = real_inventory

    assert validate(manifest, features) == ()
    assert manifest.in_scope_floor == manifest.in_scope
    assert sum(manifest.categories().values()) == sum(
        len(feature.scenarios) for feature in features.values()
    )


def test_real_manifest_is_exactly_what_the_generator_produces(
    real_inventory: tuple[Manifest, dict[str, Feature]],
) -> None:
    manifest, features = real_inventory

    assert render_manifest(update_manifest(manifest, features)) == SCOPE_PATH.read_text(
        encoding="utf-8"
    )


def test_design_document_quotes_the_manifest_floor() -> None:
    """The fenced `[ratchet]` example in design.md states the manifest's own floor."""
    design = Path(__file__).resolve().parents[2] / "docs" / "design.md"
    fences = re.findall(r"```toml\n(.*?)```", design.read_text(encoding="utf-8"), re.DOTALL)
    ratchet = [block for block in fences if re.search(r"(?m)^\[ratchet\]$", block)]

    assert len(ratchet) == 1
    match = re.search(r"(?m)^\s*in_scope_floor\s*=\s*(\d+)\s*(?:#.*)?$", ratchet[0])
    assert match is not None
    assert int(match.group(1)) == load_manifest(SCOPE_PATH).in_scope_floor


def test_auto_classifier_never_promotes_a_scenario(
    real_inventory: tuple[Manifest, dict[str, Feature]],
) -> None:
    _, features = real_inventory

    assert all(
        classify(scenario) is not Category.IN
        for feature in features.values()
        for scenario in feature.scenarios
    )


def test_regex_dialect_is_a_real_hand_set_category() -> None:
    # `=~` compiles to POSIX ARE, so a scenario whose expected answer only Java's engine gives is
    # out of scope by hand: the classifier never emits this category, and the manifest keeps it.
    manifest = parse_manifest(
        '[ratchet]\nin_scope_floor = 0\n["demo/F.feature"]\n"[1] Regex" = "regex-dialect"\n'
    )
    features = _inventory({"demo/F.feature": ("[1] Regex",)})

    assert manifest.scenarios["demo/F.feature"]["[1] Regex"] is Category.REGEX_DIALECT
    assert validate(manifest, features) == ()
    assert manifest.categories()[Category.REGEX_DIALECT] == 1
    assert render_manifest(manifest).count('"regex-dialect"') == 1
