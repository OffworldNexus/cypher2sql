"""Packaging contract: the metadata, zero runtime dependencies, and what ships.

The metadata and document tests read files only. The artifact tests build the wheel and the
sdist locally with `uv build --offline` (hatchling is already in the uv cache because `uv sync`
built the editable project) and inspect them with `zipfile`/`tarfile`, so `make check` never
touches the network. Every version, wheel name and dist-info path is read from
`pyproject.toml`, so a bump needs no edit here.

Run this file directly — `python tests/test_packaging.py` — for the clean-venv wheel smoke that
CI performs: with only the built wheel installed, it executes the tutorial's §2 schema block and
§3 compile block and compares the emitted SQL against the text `docs/tutorial.md` shows beside
it. No database is involved here; the tutorial blocks themselves run on real PostgreSQL in
`tests/test_docs.py`.
"""

from __future__ import annotations

import contextlib
import datetime
import io
import re
import subprocess
import sys
import tarfile
import tempfile
import tomllib
import zipfile
from pathlib import Path
from typing import Any, cast

from cypher2sql import SQLQuery

REPO = Path(__file__).resolve().parent.parent
if str(REPO) not in sys.path:
    sys.path.insert(0, str(REPO))

from tests._markdown import Info, fences, headings, parse_info  # noqa: E402  # repo, smoke

PYPROJECT = REPO / "pyproject.toml"
CHANGELOG = REPO / "CHANGELOG.md"
README = REPO / "README.md"
TUTORIAL = REPO / "docs" / "tutorial.md"
PUBLISH_WORKFLOW = REPO / ".github" / "workflows" / "publish.yml"
# PyPI's pending trusted publisher is registered externally against these bindings; a rename here
# fails at publish time, so the test fails at review time instead.
TRUSTED_WORKFLOW = ".github/workflows/publish.yml"
TRUSTED_ENVIRONMENT = "release"
TRUSTED_PROJECT = "cypher2sql"
TRUSTED_REPOSITORY = "https://github.com/OffworldNexus/cypher2sql"
PERMISSIONS_ID_TOKEN = re.compile(
    r"^[ \t]*permissions:\n(?:[ \t]+[^\n]*\n)*?[ \t]+id-token: write$", re.MULTILINE
)
STEP = re.compile(r"^(?P<number>\d+)\.")
DATED_ENTRY = re.compile(r"^## (?P<version>\S+) — (?P<date>\d{4}-\d{2}-\d{2})$", re.MULTILINE)
LINK = re.compile(r"\]\((?P<target>[^)]+)\)")
DOC_BASE = "https://github.com/OffworldNexus/cypher2sql/blob/develop/"
DEV_TREES = ("tests", "tools", "vendor")


def _pyproject() -> dict[str, Any]:
    with PYPROJECT.open("rb") as file:
        return tomllib.load(file)


def _project() -> dict[str, Any]:
    """The `[project]` table of `pyproject.toml`."""
    return cast("dict[str, Any]", _pyproject()["project"])


def _version() -> str:
    """The version `pyproject.toml` declares; every artifact name is derived from it."""
    return cast("str", _project()["version"])


VERSION = _version()
DIST_INFO = f"cypher2sql-{VERSION}.dist-info"
WHEEL_NAME = f"cypher2sql-{VERSION}-py3-none-any.whl"
SDIST_NAME = f"cypher2sql-{VERSION}.tar.gz"
METADATA_PATH = f"{DIST_INFO}/METADATA"
WHEEL_METADATA_PATH = f"{DIST_INFO}/WHEEL"


def _step_sections(lines: list[str]) -> list[tuple[int, int]]:
    """`(line index, number)` for the tutorial's numbered `## N.` headings, outside fences."""
    sections: list[tuple[int, int]] = []
    for heading in headings(lines, TUTORIAL):
        match = STEP.match(heading.text)
        if heading.level == 2 and match is not None:
            sections.append((heading.line, int(match.group("number"))))
    return sections


def _step_fences(number: int) -> list[tuple[Info, str]]:
    """`(parsed info, body)` for every fence of numbered tutorial section `number`, in order."""
    lines = TUTORIAL.read_text(encoding="utf-8").splitlines()
    sections = _step_sections(lines)
    selected: list[tuple[Info, str]] = []
    for fence in fences(lines, TUTORIAL):
        owner = None
        for index, heading_number in sections:
            if index < fence.start:
                owner = heading_number
        if owner == number:
            info = parse_info(fence.info, f"{TUTORIAL}:{fence.start + 1}")
            selected.append((info, fence.body))
    return selected


def _python_block(number: int) -> str:
    for info, body in _step_fences(number):
        if info.language == "python":
            return body
    raise AssertionError(f"{TUTORIAL}: §{number} has no ```python fence")


def _documented_output(number: int) -> str:
    for info, body in _step_fences(number):
        if info.value("title") == "output":
            return body
    raise AssertionError(f'{TUTORIAL}: §{number} has no ```text title="output" fence')


def tutorial_first_query() -> tuple[str, str, tuple[object, ...]]:
    """`(emitted SQL, documented SQL, params)` for the tutorial's §3 first query.

    The §3 block ends with `print(q.params, keys(q))`; `keys` needs a database, so it returns
    an empty list here and only the SQL and the parameters are checked. The tutorial's own
    blocks run unchanged against PostgreSQL in `tests/test_docs.py`.
    """

    def no_keys(query: object) -> list[object]:
        return []

    namespace: dict[str, Any] = {"keys": no_keys}
    exec(compile(_python_block(2), f"{TUTORIAL} §2", "exec"), namespace)  # noqa: S102  # own docs
    printed = io.StringIO()
    with contextlib.redirect_stdout(printed):
        exec(compile(_python_block(3), f"{TUTORIAL} §3", "exec"), namespace)  # noqa: S102  # docs
    query = cast("SQLQuery", namespace["q"])
    stdout = printed.getvalue().splitlines()
    documented = _documented_output(3).splitlines()
    assert len(stdout) >= 2, stdout
    assert len(documented) >= 2, documented
    emitted = "\n".join(stdout[:-1])
    documented_sql = "\n".join(documented[:-1])
    assert emitted == documented_sql, f"§3 SQL drifted from {TUTORIAL}:\n{emitted}"
    assert stdout[-1].startswith(f"{query.params} "), stdout[-1]
    return emitted, documented_sql, query.params


def _build(kind: str, directory: Path) -> Path:
    """Build the `wheel` or the `sdist` offline and return the artifact named by the metadata."""
    result = subprocess.run(
        ["uv", "build", f"--{kind}", "--offline", "--out-dir", str(directory)],  # noqa: S607  # PATH
        cwd=REPO,
        check=False,
        capture_output=True,
        text=True,
    )
    assert result.returncode == 0, f"uv build --{kind} failed:\n{result.stdout}\n{result.stderr}"
    name = WHEEL_NAME if kind == "wheel" else SDIST_NAME
    artifact = directory / name
    assert artifact.is_file(), (
        f"expected {name}, got {sorted(path.name for path in directory.iterdir())}"
    )
    return artifact


def test_pyproject_declares_the_release_metadata() -> None:
    project = _project()
    assert project["name"] == "cypher2sql"
    assert re.fullmatch(r"\d+\.\d+\.\d+", VERSION), f"release version expected, got {VERSION!r}"
    assert project["license"] == "Apache-2.0"
    assert project["requires-python"] == ">=3.12"
    assert project["dependencies"] == []
    assert project["readme"] == "README.md"
    assert _pyproject()["build-system"]["build-backend"] == "hatchling.build"
    classifiers = set(cast("list[str]", project["classifiers"]))
    assert {
        "License :: OSI Approved :: Apache Software License",
        "Operating System :: OS Independent",
        "Programming Language :: Python :: 3.12",
        "Programming Language :: Python :: 3.13",
        "Programming Language :: Python :: 3.14",
        "Topic :: Database",
        "Typing :: Typed",
    } <= classifiers


def test_changelog_entry_is_dated_and_covers_what_shipped() -> None:
    text = CHANGELOG.read_text(encoding="utf-8")
    entries = [match for match in DATED_ENTRY.finditer(text) if match.group("version") == VERSION]
    assert entries, f"{CHANGELOG} has no dated {VERSION} entry"
    for entry in entries:
        datetime.date.fromisoformat(entry.group("date"))
    assert "unreleased" not in text.lower()
    lowered = text.lower()
    for feature in (
        "schema",
        "match",
        "parametererror",
        "optional match",
        "variable-length",
        "exists",
        "in",
        "starts with",
        "ends with",
        "contains",
        "t-string",
        "limits",
        "tck",
    ):
        assert feature in lowered, f"{CHANGELOG} does not mention {feature!r}"


def test_readme_states_the_stable_install_line() -> None:
    readme = README.read_text(encoding="utf-8")
    assert "pip install cypher2sql" in readme
    assert "in development towards" not in readme


def test_publish_workflow_is_dispatch_only_and_pins_every_action() -> None:
    assert PUBLISH_WORKFLOW.relative_to(REPO).as_posix() == TRUSTED_WORKFLOW
    assert PUBLISH_WORKFLOW.is_file(), (
        f"the PyPI trusted publisher is bound to {TRUSTED_WORKFLOW} in environment "
        f"`{TRUSTED_ENVIRONMENT}`; {TRUSTED_WORKFLOW} is missing — update the publisher "
        "before renaming the workflow"
    )
    text = PUBLISH_WORKFLOW.read_text(encoding="utf-8")
    lines = text.splitlines()
    start = lines.index("on:")
    trigger: list[str] = []
    for line in lines[start + 1 :]:
        if line and not line.startswith((" ", "\t")):
            break
        trigger.append(line)
    block = "\n".join(trigger)
    assert "workflow_dispatch:" in block, f"{PUBLISH_WORKFLOW}: no workflow_dispatch trigger"
    for automatic in ("push:", "pull_request:", "schedule:", "tags:", "branches:"):
        assert automatic not in block, f"{PUBLISH_WORKFLOW}: {automatic} is an automatic trigger"
    assert "environment: release" in text
    assert PERMISSIONS_ID_TOKEN.search(text), (
        f"{PUBLISH_WORKFLOW}: `id-token: write` must be under a `permissions:` block"
    )
    uses = re.compile(
        r"^\s*(?:-\s*)?uses:\s*(?P<action>[^@\s]+)@(?P<sha>[0-9a-f]{40})\s+#\s+v\d", re.M
    )
    matches = list(uses.finditer(text))
    assert matches, f"{PUBLISH_WORKFLOW}: no pinned action"
    action_lines = sum(1 for line in lines if "uses:" in line)
    assert len(matches) == action_lines, (
        f"{PUBLISH_WORKFLOW}: every action must be a full commit SHA with a version comment"
    )
    project = _project()
    urls = cast("dict[str, Any]", project["urls"])
    bound = f"{project['name']}/{urls['Repository']}"
    binding = (
        f"the PyPI trusted publisher is bound to {TRUSTED_PROJECT}/{TRUSTED_REPOSITORY}; "
        f"update it before renaming (pyproject.toml says {bound})"
    )
    assert project["name"] == TRUSTED_PROJECT, binding
    assert urls["Repository"] == TRUSTED_REPOSITORY, binding


def test_readme_links_are_absolute_for_pypi() -> None:
    targets = [match.group("target") for match in LINK.finditer(README.read_text(encoding="utf-8"))]
    assert targets, f"{README} links to nothing"
    relative = [target for target in targets if not target.startswith(("https://", "#"))]
    assert not relative, f"{README}: PyPI cannot resolve relative links: {relative}"
    doc_links = [target for target in targets if "/docs/" in target]
    assert doc_links, f"{README} does not link to the documents"
    assert [target for target in doc_links if not target.startswith(DOC_BASE)] == []


def test_tutorial_first_query_matches_the_documented_sql() -> None:
    emitted, documented, params = tutorial_first_query()
    assert emitted == documented
    assert params == ("FR",)


def test_wheel_ships_only_the_package_and_its_metadata() -> None:
    with tempfile.TemporaryDirectory(prefix="c2s-wheel-") as directory:
        wheel = _build("wheel", Path(directory))
        with zipfile.ZipFile(wheel) as archive:
            names = archive.namelist()
            metadata = archive.read(METADATA_PATH).decode("utf-8")
            wheel_metadata = archive.read(WHEEL_METADATA_PATH).decode("utf-8")
    top_level = {name.split("/", 1)[0] for name in names}
    assert top_level == {"cypher2sql", DIST_INFO}, f"unexpected wheel contents: {sorted(top_level)}"
    assert "cypher2sql/py.typed" in names
    assert "cypher2sql/__init__.py" in names
    headers = metadata.split("\n\n", 1)[0].splitlines()
    assert "Name: cypher2sql" in headers
    assert f"Version: {VERSION}" in headers
    assert "Requires-Python: >=3.12" in headers
    assert not [header for header in headers if header.startswith("Requires-Dist:")]
    assert "Tag: py3-none-any" in wheel_metadata.splitlines()


def test_sdist_ships_the_library_and_docs_but_no_dev_trees() -> None:
    with tempfile.TemporaryDirectory(prefix="c2s-sdist-") as directory:
        sdist = _build("sdist", Path(directory))
        with tarfile.open(sdist) as archive:
            names = [member.name for member in archive.getmembers() if member.isfile()]
    assert names, f"{sdist} is empty"
    prefix = f"{SDIST_NAME.removesuffix('.tar.gz')}/"
    assert [name for name in names if not name.startswith(prefix)] == []
    relative = {name.removeprefix(prefix) for name in names}
    assert {
        "pyproject.toml",
        "README.md",
        "CHANGELOG.md",
        "LICENSE",
        "src/cypher2sql/__init__.py",
        "src/cypher2sql/py.typed",
    } <= relative
    leaked = sorted(name for name in relative if name.split("/", 1)[0] in DEV_TREES)
    assert not leaked, f"{sdist} ships development trees: {leaked}"


if __name__ == "__main__":
    sql, documented, params = tutorial_first_query()
    assert sql == documented
    print(sql)
    print(params)
    print(f"OK: the installed wheel emits the {TUTORIAL.name} §3 SQL with params {params!r}")
