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
import tarfile
import tempfile
import tomllib
import zipfile
from pathlib import Path
from typing import Any, cast

from cypher2sql import SQLQuery

REPO = Path(__file__).resolve().parent.parent
PYPROJECT = REPO / "pyproject.toml"
CHANGELOG = REPO / "CHANGELOG.md"
README = REPO / "README.md"
TUTORIAL = REPO / "docs" / "tutorial.md"
FENCE = re.compile(r"^[ \t]*```(?P<info>.*)$")
STEP = re.compile(r"^## (?P<number>\d+)\.")
DATED_ENTRY = re.compile(r"^## (?P<version>\S+) — (?P<date>\d{4}-\d{2}-\d{2})$", re.MULTILINE)
LINK = re.compile(r"\]\((?P<target>[^)]+)\)")
RELEASE = "0.1.0"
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


def _fences(lines: list[str]) -> list[tuple[int, str, str]]:
    """`(first line index, info string, body)` for every fenced block of a document."""
    fences: list[tuple[int, str, str]] = []
    index = 0
    while index < len(lines):
        opening = FENCE.match(lines[index])
        if opening is None:
            index += 1
            continue
        closing = index + 1
        while closing < len(lines) and lines[closing].strip() != "```":
            closing += 1
        fences.append((index, opening.group("info").strip(), "\n".join(lines[index + 1 : closing])))
        index = closing + 1
    return fences


def _step_fences(number: int) -> list[tuple[str, str]]:
    """`(info, body)` for every fence of numbered tutorial section `number`, in order."""
    lines = TUTORIAL.read_text(encoding="utf-8").splitlines()
    headings = [
        (index, int(match.group("number")))
        for index, line in enumerate(lines)
        if (match := STEP.match(line)) is not None
    ]
    selected: list[tuple[str, str]] = []
    for start, info, body in _fences(lines):
        owner = None
        for index, heading_number in headings:
            if index < start:
                owner = heading_number
        if owner == number:
            selected.append((info, body))
    return selected


def _python_block(number: int) -> str:
    for info, body in _step_fences(number):
        if info == "python":
            return body
    raise AssertionError(f"{TUTORIAL}: §{number} has no ```python fence")


def _documented_output(number: int) -> str:
    for info, body in _step_fences(number):
        if info.endswith("output"):
            return body
    raise AssertionError(f"{TUTORIAL}: §{number} has no ```text output fence")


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
    assert f"in development towards {RELEASE}" not in readme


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
