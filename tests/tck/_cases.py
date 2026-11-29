"""The scenarios a TCK run executes and what a compile-error scenario asserts.

The runner in ``test_tck.py`` parametrizes one item per :data:`CASES` entry; the pure unit tests
in ``test_tck_units.py`` exercise the expectation parsing and the corpus-wide invariants. Both
need :class:`Case` and the compile-error tables, so they live here instead of in one test module.

Nothing here touches PostgreSQL.
"""

from __future__ import annotations

import re
from dataclasses import dataclass

from cypher2sql import (
    Cypher2SQLError,
    CypherSemanticError,
    CypherSyntaxError,
    QueryError,
)

from ._compare import CompareError
from ._gherkin import Scenario
from ._scope import FEATURES_PATH, Category, discover, load_manifest, natural_key


@dataclass(frozen=True, slots=True)
class Case:
    """One scenario and the manifest category that decides what passing means."""

    path: str
    scenario: Scenario
    category: Category

    @property
    def key(self) -> str:
        return f"{self.path}::{self.scenario.title}"


def collect_cases() -> tuple[Case, ...]:
    """Every in-scope and planned scenario, in manifest order."""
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


CASES = collect_cases()


#: ``Then a <Type> should be raised at compile time: <Detail>``; the detail is mandatory: every
#: TCK compile-time-error step names one, and asserting the class alone is not conformance.
COMPILE_ERROR_STEP = re.compile(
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
ERROR_CLASSES: dict[str, tuple[type[Cypher2SQLError], ...]] = {
    # The TCK's SyntaxError is every compile-time error that is not a type error; our finer split
    # reports those as CypherSyntaxError (unparseable text) or CypherSemanticError (names).
    "SyntaxError": (CypherSyntaxError, CypherSemanticError),
}

#: The TCK's ``Detail`` → a predicate on ``QueryError.reason``. A detail we cannot reproduce is
#: absent on purpose: its scenarios are out of scope, never accepted on the class alone.
ERROR_DETAILS: dict[str, re.Pattern[str]] = {
    # `_bind` rejects a name that no MATCH binds and no parameter supplies with
    # "unknown variable <name>", which is the UndefinedVariable assertion itself.
    "UndefinedVariable": re.compile(r"^unknown variable \S"),
}


def compile_error_expectation(scenario: Scenario) -> CompileErrorExpectation | None:
    """The scenario's compile-time error assertion, or ``None`` when it expects rows."""
    for step in scenario.steps:
        text = step.text.strip()
        if "raised at compile time" not in text:
            continue
        match = COMPILE_ERROR_STEP.match(text)
        if match is None:
            raise CompareError(
                f"compile-time error step without a `<Type>: <Detail>` assertion: {text!r}; "
                "the TCK always names a detail code and we never accept the class alone"
            )
        return CompileErrorExpectation(kind=match["kind"], detail=match["detail"])
    return None


def matches_expected_error(error: Cypher2SQLError, expectation: CompileErrorExpectation) -> bool:
    """Both the TCK's error type and its detail code must be reproduced."""
    expected_classes = ERROR_CLASSES.get(expectation.kind)
    if expected_classes is None or not isinstance(error, expected_classes):
        return False
    predicate = ERROR_DETAILS.get(expectation.detail)
    return (
        predicate is not None
        and isinstance(error, QueryError)
        and predicate.search(error.reason) is not None
    )
