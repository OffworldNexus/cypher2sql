"""The documentation site: config, nav, built HTML, and the GitHub Pages workflow.

The site is built from the same Markdown `tests/test_docs.py` executes. Zensical 0.1.4 exits 0
after silently dropping a fenced block whose info string has a bare second word or a bare
attribute it does not know (#48), so a successful build is not evidence the content survived:
these tests inventory every source heading and every fenced block in the built HTML, resolve every
internal link and anchor, compare two consecutive builds byte for byte, and prove the build does
not need the network.

`make docs-check` runs the same build with `--strict`, which turns a broken link, a broken anchor
or a page missing from the nav into a failed run.
"""

from __future__ import annotations

import hashlib
import html
import os
import re
import shutil
import subprocess
import sys
import tomllib
from collections import Counter
from pathlib import Path
from typing import Any, cast
from urllib.parse import urlsplit

import pytest

from tests._markdown import fences, headings

REPO = Path(__file__).resolve().parent.parent
CONFIG = REPO / "zensical.toml"
SITE = REPO / "site"
DOCS = REPO / "docs"
WORKFLOW = REPO / ".github" / "workflows" / "docs.yml"
SITE_URL = "https://offworldnexus.github.io/cypher2sql/"
CHECKOUT = "actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2"
SETUP_UV = "astral-sh/setup-uv@d0cc045d04ccac9d8b7881df0226f9e82c39688e # v6.8.0"
HTML_HEADING = re.compile(r"<h(?P<level>[1-6])[^>]*>(?P<body>.*?)</h(?P=level)>", re.DOTALL)
REFERENCE = re.compile(r'(?:href|src)="(?P<target>[^"]+)"')
FRAGMENT_ID = re.compile(r'\bid="(?P<id>[^"]+)"')
PRE_BLOCK = re.compile(r"<pre>(?P<body>.*?)</pre>", re.DOTALL)
TABLE_DELIMITER = re.compile(r"(?m)^\s*\|?(?:\s*:?-{1,}:?\s*\|)+(?:\s*:?-{1,}:?\s*)?$")
TAG = re.compile(r"<[^>]+>")
EXTERNAL = re.compile(r"^(?:[A-Za-z][A-Za-z0-9+.-]*:|//)")
USES = re.compile(
    r"^\s*(?:-\s*)?uses:\s*(?P<action>[^@\s]+)@(?P<sha>[0-9a-f]{40})\s+#\s+v\d", re.MULTILINE
)
BRANCHES = re.compile(r"^\s*branches:\s*\[(?P<branches>[^\]]*)\]", re.MULTILINE)
TRIGGER_KEY = re.compile(r"^  (?P<key>[a-z_]+):$", re.MULTILINE)
PERMISSIONS_BLOCK = re.compile(r"^permissions:\n(?P<entries>(?:  [^\n]*\n)+)", re.MULTILINE)


def _load_config() -> dict[str, Any]:
    with CONFIG.open("rb") as file:
        return tomllib.load(file)


def _project() -> dict[str, Any]:
    """The `[project]` table of `zensical.toml`."""
    return cast("dict[str, Any]", _load_config()["project"])


def _pages() -> list[Path]:
    """Every page of the site: the Markdown files directly under `docs/`."""
    pages = sorted(DOCS.glob("*.md"))
    assert pages, f"{DOCS} has no page"
    return pages


def _nav_paths(entries: Any) -> list[str]:
    """Every page path of a Zensical `nav` list, in order, flattening sections."""
    paths: list[str] = []
    for entry in cast("list[Any]", entries):
        if isinstance(entry, str):
            paths.append(entry)
        elif isinstance(entry, dict):
            paths.extend(_nav_paths(list(cast("dict[str, Any]", entry).values())))
        elif isinstance(entry, list):
            paths.extend(_nav_paths(entry))
        else:
            raise AssertionError(f"unsupported nav entry: {entry!r}")
    return paths


def _built_page(page: Path) -> Path:
    return SITE / "index.html" if page.stem == "index" else SITE / page.stem / "index.html"


def _normalise(text: str) -> str:
    return " ".join(html.unescape(text).replace("`", "").split())


def _source_headings(page: Path) -> list[tuple[int, str]]:
    """Every heading of one source page, in order, outside fenced blocks."""
    lines = page.read_text(encoding="utf-8").splitlines()
    return [(heading.level, _normalise(heading.text)) for heading in headings(lines, page)]


def _built_headings(page: Path) -> list[tuple[int, str]]:
    return [
        (int(match.group("level")), _normalise(TAG.sub("", match.group("body"))))
        for match in HTML_HEADING.finditer(page.read_text(encoding="utf-8"))
    ]


def _normalise_code(text: str) -> str:
    """Rendered code keeps its inner spacing; only trailing whitespace and blank edges differ."""
    return "\n".join(line.rstrip() for line in text.splitlines()).strip("\n")


def _source_code(page: Path) -> Counter[str]:
    """The body of every fenced block of one source page, counted."""
    lines = page.read_text(encoding="utf-8").splitlines()
    return Counter(_normalise_code(fence.body) for fence in fences(lines, page))


def _built_code(page: Path) -> Counter[str]:
    """The text of every `<pre>` block of one built page, counted."""
    blocks: Counter[str] = Counter()
    for match in PRE_BLOCK.finditer(page.read_text(encoding="utf-8")):
        blocks[_normalise_code(html.unescape(TAG.sub("", match.group("body"))))] += 1
    return blocks


# Only what the build subprocess needs: the deploy job's environment also carries GITHUB_TOKEN and
# the OIDC request variables, which a third-party build has no business seeing.
BUILD_ENV = (
    "PATH",
    "HOME",
    "TMPDIR",
    "TMP",
    "LANG",
    "LC_ALL",
    "VIRTUAL_ENV",
    "HTTP_PROXY",
    "HTTPS_PROXY",
    "NO_PROXY",
)


def _build_environment(overrides: dict[str, str] | None) -> dict[str, str]:
    """The allow-listed environment for the build subprocess, plus `overrides`."""
    environment = {
        key: value for key, value in os.environ.items() if key in BUILD_ENV or key.startswith("UV_")
    }
    if overrides is not None:
        environment.update(overrides)
    return environment


def _build(env: dict[str, str] | None = None) -> subprocess.CompletedProcess[str]:
    """Build the site with `--strict`; `env` is layered over the allow-listed environment."""
    return subprocess.run(
        [sys.executable, "-m", "zensical", "build", "--strict"],
        cwd=REPO,
        env=_build_environment(env),
        check=False,
        capture_output=True,
        text=True,
    )


def _build_ok(env: dict[str, str] | None = None) -> None:
    result = _build(env)
    assert result.returncode == 0, (
        f"zensical build --strict failed:\n{result.stdout}\n{result.stderr}"
    )


def _digest(root: Path) -> dict[str, str]:
    """`relative path -> sha256` for every file of a built tree."""
    return {
        path.relative_to(root).as_posix(): hashlib.sha256(path.read_bytes()).hexdigest()
        for path in sorted(root.rglob("*"))
        if path.is_file()
    }


def _site_base() -> str:
    """The path prefix GitHub Pages serves under, e.g. `/cypher2sql`."""
    return urlsplit(cast("str", _project()["site_url"])).path.rstrip("/")


def _resolve(document: Path, target: str) -> Path:
    """The file a link in `document` addresses, relative or root-absolute under the site."""
    path = urlsplit(target).path
    if path.startswith("/"):
        base = _site_base()
        assert path == base or path.startswith(f"{base}/"), f"{document}: {target} leaves the site"
        path = path[len(base) :]
        candidate = SITE / path.lstrip("/")
    else:
        candidate = document.parent / path
    candidate = candidate.resolve()
    assert candidate == SITE or SITE in candidate.parents, f"{document}: {target} leaves the site"
    return candidate / "index.html" if candidate.is_dir() else candidate


@pytest.fixture(scope="session")
def site() -> Path:
    """The site, built once with `--strict` for the whole run."""
    _build_ok()
    assert SITE.is_dir()
    return SITE


def test_site_config_names_the_published_url_and_directories() -> None:
    project = _project()
    assert project["site_name"] == "cypher2sql"
    assert project["site_url"] == SITE_URL
    assert project["docs_dir"] == "docs"
    assert project["site_dir"] == "site"
    assert "site/" in (REPO / ".gitignore").read_text(encoding="utf-8")


def test_every_docs_page_is_in_the_nav() -> None:
    nav = _nav_paths(_project()["nav"])
    assert nav[0] == "index.md", f"{CONFIG}: the landing page must be the first nav entry"
    assert set(nav) == {page.name for page in _pages()}, (
        f"{CONFIG}: nav and docs/ disagree: nav={nav}"
    )


def test_maintainer_notes_are_not_published() -> None:
    project = _project()
    assert project.get("exclude_docs") == "notes/*", f"{CONFIG}: notes/ must not be published"


def test_the_landing_page_is_a_short_released_install() -> None:
    page = (DOCS / "index.md").read_text(encoding="utf-8")
    assert "[Tutorial](tutorial.md)" in page
    assert "[API reference](api.md)" in page
    assert "pip install cypher2sql" in page
    assert "uv add cypher2sql" in page
    for hedge in ("from a checkout", "not on PyPI", "release day", "git clone"):
        assert hedge not in page, f"{DOCS / 'index.md'}: the install line must pitch the release"


def test_every_source_heading_survives_the_build(site: Path) -> None:
    """Silent content loss with exit 0 is the failure mode; the inventory is the guard."""
    for page in _pages():
        source = _source_headings(page)
        built = _built_headings(_built_page(page))
        assert source == built, (
            f"{_built_page(page).relative_to(REPO)}: headings differ from {page.name} "
            f"(lost or reordered content)"
        )
        assert source, f"{page}: has no heading"


def test_every_fenced_block_renders_as_code(site: Path) -> None:
    """A fence the site build does not understand leaks as raw text and exits 0 (#48)."""
    for page in _pages():
        source = _source_code(page)
        built = _built_code(_built_page(page))
        missing = {
            body: count - built[body] for body, count in source.items() if built[body] < count
        }
        assert not missing, (
            f"{_built_page(page).relative_to(REPO)}: {sum(missing.values())} fenced "
            f"block(s) of {page.name} did not render as code: {sorted(missing)[:1]}"
        )


def test_no_table_leaks_as_raw_pipe_text(site: Path) -> None:
    """A table directly after a code block with no blank line renders as raw pipe text.

    One or more dashes per cell is a delimiter.
    """
    leaked: list[str] = []
    for page in sorted(site.rglob("*.html")):
        text = PRE_BLOCK.sub("", page.read_text(encoding="utf-8"))
        for match in TABLE_DELIMITER.finditer(text):
            leaked.append(f"{page.relative_to(site).as_posix()}: {match.group(0).strip()}")
    assert not leaked, "a Markdown table rendered as raw pipe text: " + "; ".join(leaked)


def test_the_table_scroll_stylesheet_is_built_and_linked(site: Path) -> None:
    """Every page loads the CSS that gives wide tables a horizontal scroll affordance."""
    stylesheet = site / "assets" / "stylesheets" / "extra.css"
    assert stylesheet.is_file(), "assets/stylesheets/extra.css is not in the built site"
    text = stylesheet.read_text(encoding="utf-8")
    assert ".md-typeset table" in text
    assert "overflow-x: auto" in text
    pages = sorted(site.rglob("*.html"))
    for page in pages:
        html_text = page.read_text(encoding="utf-8")
        assert "assets/stylesheets/extra.css" in html_text, (
            f"{page.relative_to(site).as_posix()} does not link the stylesheet"
        )


def test_the_home_page_offers_light_and_dark_palettes(site: Path) -> None:
    page = (site / "index.html").read_text(encoding="utf-8")
    assert 'data-md-color-scheme="default"' in page
    assert 'data-md-color-scheme="slate"' in page
    assert "assets/stylesheets/extra.css" in page


def test_every_internal_link_and_anchor_resolves(site: Path) -> None:
    checked = 0
    for document in sorted(site.rglob("*.html")):
        for match in REFERENCE.finditer(document.read_text(encoding="utf-8")):
            target = match.group("target")
            if EXTERNAL.match(target):
                continue
            relative = document.relative_to(site).as_posix()
            path, _, fragment = target.partition("#")
            resolved = _resolve(document, path) if path else document
            assert resolved.is_file(), f"{relative}: link `{target}` does not resolve"
            if fragment:
                anchors = {
                    item.group("id")
                    for item in FRAGMENT_ID.finditer(resolved.read_text(encoding="utf-8"))
                }
                assert html.unescape(fragment) in anchors, (
                    f"{relative}: anchor `#{fragment}` is missing from "
                    f"{resolved.relative_to(site).as_posix()}"
                )
            checked += 1
    assert checked > 100, f"only {checked} internal links found in the built site"


def test_two_consecutive_builds_are_byte_identical(site: Path, tmp_path: Path) -> None:
    """Build #1 (the fixture) is copied aside; build #2 must produce the same bytes."""
    first = tmp_path / "first"
    shutil.copytree(site, first)
    _build_ok()
    assert _digest(first) == _digest(site), "two consecutive builds produced different files"


def test_the_build_does_not_touch_the_network(site: Path) -> None:
    """A dead proxy must not change the outcome; recorded in docs/release.md."""
    unreachable = "http://127.0.0.1:9"
    _build_ok(
        {
            "HTTP_PROXY": unreachable,
            "HTTPS_PROXY": unreachable,
            "NO_PROXY": "",
        }
    )


def test_the_build_subprocess_does_not_inherit_the_deploy_environment(
    monkeypatch: pytest.MonkeyPatch, tmp_path: Path
) -> None:
    cache = str(tmp_path / "uv-cache")
    monkeypatch.setenv("GITHUB_TOKEN", "a-deploy-token")
    monkeypatch.setenv("ACTIONS_ID_TOKEN_REQUEST_TOKEN", "an-oidc-token")
    monkeypatch.setenv("ACTIONS_ID_TOKEN_REQUEST_URL", "https://example.invalid/token")
    monkeypatch.setenv("UV_CACHE_DIR", cache)
    environment = _build_environment(None)
    assert "GITHUB_TOKEN" not in environment
    assert "ACTIONS_ID_TOKEN_REQUEST_TOKEN" not in environment
    assert "ACTIONS_ID_TOKEN_REQUEST_URL" not in environment
    assert environment["UV_CACHE_DIR"] == cache


def _workflow_lines() -> list[str]:
    return WORKFLOW.read_text(encoding="utf-8").splitlines()


def _trigger_block(lines: list[str]) -> str:
    start = lines.index("on:")
    block: list[str] = []
    for line in lines[start + 1 :]:
        if line and not line.startswith((" ", "\t")):
            break
        block.append(line)
    return "\n".join(block)


def test_the_pages_workflow_runs_on_develop_or_by_hand_only() -> None:
    block = _trigger_block(_workflow_lines())
    keys = TRIGGER_KEY.findall(block)
    assert keys == ["push", "workflow_dispatch"], (
        f"{WORKFLOW}: `on:` keys are {keys}, not exactly push/workflow_dispatch"
    )
    for forbidden in (
        "pull_request",
        "pull_request_target",
        "workflow_run",
        "merge_group",
        "schedule",
        "tags",
        "workflow_call",
    ):
        assert not re.search(rf"^\s+{forbidden}:", block, re.MULTILINE), (
            f"{WORKFLOW}: `{forbidden}` is not a docs-site trigger"
        )
    branches = [match.group("branches") for match in BRANCHES.finditer(block)]
    assert branches == ["develop"], f"{WORKFLOW}: push branches are {branches}, not [develop]"
    for branch in ("release/", "main", "master"):
        assert branch not in block, f"{WORKFLOW}: `{branch}` is not a docs-site push branch"


def test_the_pages_workflow_refuses_a_non_develop_ref() -> None:
    """A hand-run `workflow_dispatch` on a release or feature ref must not publish."""
    text = WORKFLOW.read_text(encoding="utf-8")
    assert "if: github.ref_name == 'develop'" in text, (
        f"{WORKFLOW}: the deploy job has no develop ref guard"
    )


def test_the_pages_workflow_is_pages_permissioned_and_environment_pinned() -> None:
    text = WORKFLOW.read_text(encoding="utf-8")
    assert text.count("permissions:") == 1, f"{WORKFLOW}: declare permissions exactly once"
    block = PERMISSIONS_BLOCK.search(text)
    assert block is not None, f"{WORKFLOW}: no top-level permissions block"
    entries = [line.strip() for line in block.group("entries").splitlines()]
    assert entries == ["contents: read", "pages: write", "id-token: write"], (
        f"{WORKFLOW}: permissions are {entries}"
    )
    assert "environment:" in text
    assert "name: github-pages" in text, f"{WORKFLOW}: not the github-pages environment"


def test_the_pages_workflow_pins_every_action_and_uploads_before_deploying() -> None:
    text = WORKFLOW.read_text(encoding="utf-8")
    uses = [line for line in text.splitlines() if "uses:" in line]
    matches = list(USES.finditer(text))
    assert matches, f"{WORKFLOW}: no pinned action"
    assert len(matches) == len(uses), (
        f"{WORKFLOW}: every action must be a full commit SHA with a version comment"
    )
    assert any(CHECKOUT in line for line in uses), f"{WORKFLOW}: checkout is not pinned as CI"
    assert any(SETUP_UV in line for line in uses), f"{WORKFLOW}: setup-uv is not pinned as CI"
    assert "run: make docs-check" in text, f"{WORKFLOW}: the deploy must run the content guard"
    assert re.search(r"uses: actions/upload-pages-artifact@[0-9a-f]{40} # v\d", text)
    assert re.search(r"uses: actions/deploy-pages@[0-9a-f]{40} # v\d", text)
    assert re.search(r"^          path: site$", text, re.MULTILINE), (
        f"{WORKFLOW}: the uploaded artifact must be `site`"
    )
    assert text.index("make docs-check") < text.index("upload-pages-artifact")
    assert text.index("upload-pages-artifact") < text.index("deploy-pages")
