"""Executable documentation: run every `sql`/`python` fence in the docs on real PostgreSQL.

Documents: `docs/tutorial.md`, `docs/api.md`, `docs/api-semantics.md`, `docs/performance.md`,
`README.md`. Each document
gets one fresh database (the `document_database` fixture) and one shared Python namespace; every
executable fence is one pytest item, in document order, with the id `<path>:<line>` of the
opening fence.

The contract (see "Executable docs" in `docs/design.md`):

- a ```sql fence runs on the document's database through the harness connection (multi-statement
  is fine); a ```python fence `exec`s in the shared namespace with `PGHOST`/`PGUSER`/`PGDATABASE`
  pointing at that database, so the tutorial's own `psycopg.connect(autocommit=True)` is real;
- a ```text title="output" fence must equal the stdout of the preceding python fence (trailing
  whitespace stripped); it belongs to that block's item, and an output fence that does not
  directly follow a python fence is a harness error;
- `python {requires="py3.14"}` in the info string is skipped below Python 3.14 (and counted in a
  visible line, never silently) and executed like any other block on 3.14+;
- `<!-- pending: #N -->` directly above a python fence covers that block and its output fence: it
  passes only while the block still raises or mismatches, and fails loudly the moment it starts
  passing, so the marker cannot outlive its issue. `tracker.py set N done` refuses while a
  `pending: #N` marker remains in `docs/` or `README.md`.

Items rely on document order (the namespace and the database are shared), so run the file whole.
"""

from __future__ import annotations

import contextlib
import importlib.util
import io
import os
import platform
import re
import sys
from collections.abc import Callable, Sequence
from dataclasses import dataclass, replace
from pathlib import Path
from typing import TYPE_CHECKING, Any

import pytest

from tests._markdown import (
    FENCE,
    Fence,
    HarnessError,
    Info,
    fenced_lines,
    fences,
    parse_info,
)

if TYPE_CHECKING:
    from tests.conftest import DocumentDatabase

REPO = Path(__file__).resolve().parent.parent
DOCUMENTS: tuple[Path, ...] = (
    Path("docs/tutorial.md"),
    Path("docs/api.md"),
    Path("docs/api-semantics.md"),
    Path("docs/performance.md"),
    Path("README.md"),
)
PYTHON_3_14: tuple[int, int] = (3, 14)
PENDING = re.compile(r"^[ \t]*<!--[ \t]*pending:[ \t]*#(?P<number>\d+)[ \t]*-->[ \t]*$")
REQUIREMENT = re.compile(r"^py(?P<major>\d+)\.(?P<minor>\d+)$")


@dataclass(frozen=True, slots=True)
class Block:
    """One executable fence and the `output` fence that must match its stdout."""

    path: Path
    line: int
    info: str
    language: str
    body: str
    output: str | None = None
    pending: int | None = None
    requires_py314: bool = False

    @property
    def id(self) -> str:
        return f"{self.path}:{self.line}"


def _normalise(text: str) -> str:
    """Trailing whitespace does not matter; everything else does."""
    return "\n".join(line.rstrip() for line in text.splitlines()).rstrip("\n")


def _parse_fence_info(info: str, where: str) -> tuple[Info, bool]:
    """The parsed info string and whether `{requires="py3.14"}` makes the block 3.14-only."""
    parsed = parse_info(info, where)
    requirement = parsed.value("requires")
    if requirement is None:
        return parsed, False
    if not parsed.language:
        raise HarnessError(f"{where}: `requires=` needs a fence language before it")
    requirements = [item.strip() for item in requirement.split(",") if item.strip()]
    if not requirements:
        raise HarnessError(
            f'{where}: `requires=` with no requirement (e.g. ```python {{requires="py3.14"}})'
        )
    for item in requirements:
        match = REQUIREMENT.match(item)
        if match is None or (int(match.group("major")), int(match.group("minor"))) != PYTHON_3_14:
            raise HarnessError(
                f'{where}: unsupported fence requirement `{item}`; only `{{requires="py3.14"}}`'
            )
    return parsed, True


def _pending_markers(lines: Sequence[str], blocks: Sequence[Fence], path: Path) -> dict[int, int]:
    """Map the line index of each python fence to the issue of the pending marker above it."""
    inside = fenced_lines(blocks)
    markers: dict[int, int] = {}
    for index, line in enumerate(lines):
        if index in inside:
            continue
        match = PENDING.match(line)
        if match is None:
            continue
        where = f"{path}:{index + 1}"
        following = lines[index + 1] if index + 1 < len(lines) else None
        opening = FENCE.match(following) if following is not None else None
        if opening is None:
            raise HarnessError(
                f"{where}: a pending marker must sit directly above a ```python fence"
            )
        fence = next((item for item in blocks if item.start == index + 1), None)
        info = fence.info if fence is not None else opening.group("info").strip()
        parsed, _ = _parse_fence_info(info, f"{path}:{index + 2}")
        if parsed.language != "python":
            raise HarnessError(
                f"{where}: a pending marker must sit directly above a ```python fence, "
                f"not ```{parsed.language}"
            )
        markers[index + 1] = int(match.group("number"))
    return markers


def parse_blocks(text: str, path: Path) -> tuple[Block, ...]:
    """Every executable fence of one markdown document, in order, with its output fence."""
    lines = text.splitlines()
    found = fences(lines, path)
    markers = _pending_markers(lines, found, path)
    blocks: list[Block] = []
    previous: int | None = None
    for fence in found:
        where = f"{path}:{fence.start + 1}"
        parsed, requires_py314 = _parse_fence_info(fence.info, where)
        language = parsed.language
        if parsed.value("title") == "output":
            if requires_py314:
                raise HarnessError(f'{where}: an output fence takes no `{{requires="py3.14"}}`')
            if previous is None:
                raise HarnessError(f"{where}: output fence must follow a python fence")
            blocks[previous] = replace(blocks[previous], output=_normalise(fence.body))
            previous = None
            continue
        previous = None  # only a python fence may carry the next output fence
        if requires_py314 and language != "python":
            raise HarnessError(
                f'{where}: `{{requires="py3.14"}}` is only valid on a ```python fence'
            )
        if language not in ("sql", "python"):
            continue  # illustrative fence
        blocks.append(
            Block(
                path=path,
                line=fence.start + 1,
                info=fence.info,
                language=language,
                body=fence.body,
                pending=markers.get(fence.start),
                requires_py314=requires_py314,
            )
        )
        if language == "python":
            previous = len(blocks) - 1
    return tuple(blocks)


def is_skipped(block: Block) -> bool:
    """A 3.14-only block on a pre-3.14 interpreter is skipped (and reported), never run."""
    return block.requires_py314 and sys.version_info < PYTHON_3_14


def skip_message(count: int) -> str:
    plural = "block" if count == 1 else "blocks"
    return f"skipped {count} {plural} requiring python 3.14 (running {platform.python_version()})"


def unverified_note(block: Block) -> str:
    """A pending 3.14-only block cannot be judged below 3.14; say so instead of claiming it."""
    return f"pending #{block.pending} (requires 3.14, unverified on 3.13)"


def _document_blocks() -> tuple[Block, ...]:
    blocks: list[Block] = []
    for document in DOCUMENTS:
        blocks.extend(parse_blocks((REPO / document).read_text(encoding="utf-8"), document))
    return tuple(blocks)


BLOCKS = _document_blocks()

# Ids of document blocks whose pytest item actually ran; a skipped item never enters here, and
# `test_every_requires_py314_block_ran` uses it to prove the 3.14 blocks execute on 3.14.
_EXECUTED: set[str] = set()


def _note(config: pytest.Config, text: str) -> None:
    """Queue a line for the `pytest_terminal_summary` hook in `tests/conftest.py`."""
    notes = getattr(config, "_c2s_doc_notes", None)
    if notes is None:
        notes = []
        # Read by `pytest_terminal_summary` in tests/conftest.py; Config is not slotted.
        config._c2s_doc_notes = notes  # type: ignore[attr-defined]  # harness report channel
    notes.append(text)


def _describe(error: BaseException) -> str:
    first = str(error).splitlines()[0] if str(error) else ""
    return f"{type(error).__name__}: {first}" if first else type(error).__name__


def _execute(block: Block, database: DocumentDatabase) -> str:
    """Run one fence; return what it printed on stdout."""
    if block.language == "sql":
        database.conn.execute(block.body)
        return ""
    code = compile(block.body, block.id, "exec")
    buffer = io.StringIO()
    with contextlib.redirect_stdout(buffer):
        exec(code, database.namespace)  # noqa: S102  # running our own documented code is the point
    return buffer.getvalue()


def block_failure(block: Block, error: BaseException) -> str:
    """What an in-scope block that raises reports: where, what was written, what went wrong."""
    return f"{block.id}: block raised\n{block.body}\n{_describe(error)}"


def run_block(block: Block, execute: Callable[[], str]) -> str:
    """Run a fence; a raising block fails with its path:line, body and exception."""
    try:
        return execute()
    except Exception as error:
        pytest.fail(block_failure(block, error), pytrace=False)


def pending_outcome(block: Block, execute: Callable[[], str]) -> tuple[bool, str]:
    """`(True, reason)` while a pending block still fails; `(False, "")` once it passes."""
    try:
        stdout = execute()
    except Exception as error:  # any failure keeps a pending block pending
        return True, _describe(error)
    if block.output is not None and _normalise(stdout) != block.output:
        return True, "stdout differs from the output fence"
    return False, ""


def _still_pending(
    block: Block, database: DocumentDatabase, request: pytest.FixtureRequest
) -> bool:
    pending = block.pending
    assert pending is not None
    still, reason = pending_outcome(block, lambda: _execute(block, database))
    if still:
        _note(request.config, f"pending #{pending} {block.id} - {reason}")
    return still


def _parameters() -> list[Any]:
    return [
        pytest.param(
            block,
            id=block.id,
            marks=pytest.mark.skipif(is_skipped(block), reason="requires python 3.14"),
        )
        for block in BLOCKS
    ]


PARAMETERS = _parameters()


@pytest.fixture(scope="session", autouse=True)
def _report_skipped_blocks(request: pytest.FixtureRequest) -> None:
    skipped = [block for block in BLOCKS if is_skipped(block)]
    if skipped:
        _note(request.config, skip_message(len(skipped)))
    for block in skipped:
        if block.pending is not None:
            _note(request.config, unverified_note(block))


@pytest.mark.parametrize("block", PARAMETERS)
def test_document_block(
    block: Block,
    document_database: Callable[[Path], DocumentDatabase],
    monkeypatch: pytest.MonkeyPatch,
    request: pytest.FixtureRequest,
) -> None:
    database = document_database(block.path)
    monkeypatch.setenv("PGHOST", str(database.socket_dir))
    monkeypatch.setenv("PGUSER", "postgres")
    monkeypatch.setenv("PGDATABASE", database.name)
    monkeypatch.delenv("PGPORT", raising=False)
    _EXECUTED.add(block.id)

    if block.pending is not None:
        if _still_pending(block, database, request):
            return
        pytest.fail(
            f"pending block now passes: remove <!-- pending: #{block.pending} --> at {block.id}",
            pytrace=False,
        )

    stdout = run_block(block, lambda: _execute(block, database))
    if block.output is not None and _normalise(stdout) != block.output:
        pytest.fail(
            f"{block.id}: stdout does not match the ```{block.info} fence\n"
            f"--- fence (expected)\n{block.output}\n"
            f"--- stdout (actual)\n{_normalise(stdout)}",
            pytrace=False,
        )


# ---------------------------------------------------------------- harness unit tests


def _parse(markdown: str) -> tuple[Block, ...]:
    return parse_blocks(markdown, Path("doc.md"))


def test_fence_info_strings_are_parsed() -> None:
    blocks = _parse(
        "```sql\nSELECT 1;\n```\n"
        "```python\nx = 1\n```\n"
        '```python {requires="py3.14"}\nx = 2\n```\n'
        "```text\nnot executed\n```\n"
    )
    assert [block.language for block in blocks] == ["sql", "python", "python"]
    assert [block.requires_py314 for block in blocks] == [False, False, True]
    assert [block.line for block in blocks] == [1, 4, 7]


def test_a_bare_second_word_in_a_fence_info_string_is_a_harness_error() -> None:
    """Zensical 0.1.4 silently drops such a fence and the headings after it (#48)."""
    with pytest.raises(HarnessError, match=r"doc\.md:1: `output` is a bare word"):
        _parse("```text output\nhi\n```\n")


def test_an_unknown_fence_attribute_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match=r"doc\.md:1: unknown fence attribute `provider`"):
        _parse('```python provider="shop"\nx = 1\n```\n')


def test_an_unsupported_fence_title_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match=r"doc\.md:1: unsupported fence title `prose`"):
        _parse('```text title="prose"\nhi\n```\n')


def test_a_bare_requires_attribute_must_be_braced() -> None:
    """The site build silently leaks a block with a bare attribute it does not know (#48)."""
    with pytest.raises(HarnessError, match=r"doc\.md:1: `requires=\"...\"` must be braced"):
        _parse('```python requires="py3.14"\nx = 1\n```\n')
    with pytest.raises(HarnessError, match=r"doc\.md:1: the legacy `requires:` colon form is gone"):
        _parse("```python requires: py3.14\nx = 1\n```\n")
    assert _parse('```python {requires="py3.14"}\nx = 1\n```\n')[0].requires_py314


def test_a_tilde_fence_is_a_harness_error() -> None:
    """`~~~` is invisible to the backtick reader and leaks as raw text with exit 0 (#48)."""
    with pytest.raises(HarnessError, match=r"doc\.md:1: tilde fences"):
        _parse("~~~text output\nhi\n~~~\n")


def test_tilde_lines_inside_a_backtick_fence_are_body_text() -> None:
    """A fence body may contain `~~~` and `~~~python`; only a backtick line closes it."""
    blocks = _parse("```python\nprint('x')\n~~~\n~~~python\n```\n")
    assert len(blocks) == 1
    assert blocks[0].language == "python"
    assert "~~~\n~~~python" in blocks[0].body


def test_every_documented_fence_info_string_is_valid() -> None:
    """The site build silently loses a fence with a bad info string; fail by file:line (#48)."""
    pages = [REPO / "README.md", *sorted((REPO / "docs").rglob("*.md"))]
    for page in pages:
        name = page.relative_to(REPO)
        raw = page.read_text(encoding="utf-8").splitlines()
        for fence in fences(raw, name):
            parse_info(fence.info, f"{name}:{fence.start + 1}")


def test_output_fence_pairs_with_the_preceding_python_block() -> None:
    blocks = _parse("```python\nprint('hi')\n```\n```text title=\"output\"\nhi\n```\n")
    assert len(blocks) == 1
    assert blocks[0].output == "hi"


def test_output_fence_after_a_sql_fence_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match="output fence must follow a python fence"):
        _parse('```sql\nSELECT 1;\n```\n```sql title="output"\n1\n```\n')


def test_output_fence_not_directly_after_python_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match="output fence must follow a python fence"):
        _parse(
            "```python\nprint('hi')\n```\n```text\nprose\n```\n```text title=\"output\"\nhi\n```\n"
        )


def test_output_fence_without_a_preceding_block_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match="output fence must follow a python fence"):
        _parse('```text title="output"\nhi\n```\n')


def test_pending_marker_covers_its_block_and_output_fence() -> None:
    blocks = _parse(
        "<!-- pending: #13 -->\n```python\nprint('x')\n```\n```text title=\"output\"\nx\n```\n"
    )
    assert len(blocks) == 1
    assert blocks[0].pending == 13
    assert blocks[0].output == "x"


def test_pending_marker_must_sit_above_a_python_fence() -> None:
    with pytest.raises(HarnessError, match="directly above a ```python fence"):
        _parse("<!-- pending: #11 -->\n```sql\nSELECT 1;\n```\n")


def test_pending_marker_not_above_a_fence_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match="directly above a ```python fence"):
        _parse("some prose\n<!-- pending: #12 -->\n")


def test_pending_block_fails_loudly_once_it_passes() -> None:
    blocks = _parse(
        "<!-- pending: #13 -->\n```python\nprint('x')\n```\n"
        '```text title="output"\nx\n```\n'
        "<!-- pending: #14 -->\n```python\nprint('y')\n```\n"
    )
    working, silent = blocks
    assert pending_outcome(working, lambda: "x") == (False, "")
    assert pending_outcome(silent, lambda: "anything") == (False, "")

    still, reason = pending_outcome(working, lambda: "y")
    assert still
    assert reason == "stdout differs from the output fence"

    def explode() -> str:
        raise RuntimeError("boom")

    still, reason = pending_outcome(working, explode)
    assert still
    assert reason == "RuntimeError: boom"


def test_in_scope_block_failure_names_path_line_body_and_error() -> None:
    block = _parse("```python\nraise ValueError('nope')\n```\n")[0]
    message = block_failure(block, ValueError("nope"))
    assert message.startswith("doc.md:1: block raised")
    assert "raise ValueError('nope')" in message
    assert message.endswith("ValueError: nope")


def test_run_block_fails_with_the_named_body_and_error() -> None:
    block = _parse("```python\nraise ValueError('nope')\n```\n")[0]

    def explode() -> str:
        raise ValueError("nope")

    with pytest.raises(pytest.fail.Exception) as caught:
        run_block(block, explode)
    assert "doc.md:1: block raised" in str(caught.value)
    assert "raise ValueError('nope')" in str(caught.value)


def test_pending_and_requires_combine_on_one_fence() -> None:
    blocks = _parse('<!-- pending: #18 -->\n```python {requires="py3.14"}\nx = 1\n```\n')
    assert blocks[0].pending == 18
    assert blocks[0].requires_py314


def test_requires_html_comment_is_not_a_marker() -> None:
    blocks = _parse("<!-- requires: py3.14 -->\n```python\nx = 1\n```\n")
    assert blocks[0].pending is None
    assert not blocks[0].requires_py314


def test_unverified_note_names_the_issue_and_the_interpreter() -> None:
    block = _parse('<!-- pending: #18 -->\n```python {requires="py3.14"}\nx = 1\n```\n')[0]
    assert unverified_note(block) == "pending #18 (requires 3.14, unverified on 3.13)"


def test_requires_is_only_valid_on_a_python_fence() -> None:
    with pytest.raises(HarnessError, match="only valid on a ```python fence"):
        _parse('```sql {requires="py3.14"}\nSELECT 1;\n```\n')


def test_unknown_fence_requirement_is_a_harness_error() -> None:
    with pytest.raises(HarnessError, match="unsupported fence requirement"):
        _parse('```python {requires="py3.15"}\nx = 1\n```\n')


def test_requires_blocks_are_counted_for_the_skip_line() -> None:
    blocks = _parse(
        "```python\nprint('always')\n```\n"
        '```python {requires="py3.14"}\nx = 1\n```\n'
        '```python {requires="py3.14"}\ny = 2\n```\n'
        '```text title="output"\nnever printed\n```\n'
    )
    skipped = [block for block in blocks if is_skipped(block)]
    assert len(skipped) == (2 if sys.version_info < PYTHON_3_14 else 0)
    assert skip_message(1).startswith("skipped 1 block requiring python 3.14 (running ")
    assert skip_message(2).startswith("skipped 2 blocks requiring python 3.14 (running ")


def test_every_requires_py314_block_ran_on_python_3_14() -> None:
    """Deferred below 3.14 and executed (never skipped) on 3.14, in this same file run."""
    required = {block.id for block in BLOCKS if block.requires_py314}
    assert required, 'no ```python {requires="py3.14"} block left in the documentation'
    if sys.version_info < PYTHON_3_14:
        assert required & _EXECUTED == set()
        assert skip_message(len(required)).startswith(f"skipped {len(required)} ")
        return
    assert sorted(required - _EXECUTED) == []


# ---------------------------------------------------------------- closing guard (tools/tracker.py)


def _load_tracker() -> Any:
    spec = importlib.util.spec_from_file_location(
        "c2s_tracker_under_test", REPO / "tools" / "tracker.py"
    )
    assert spec is not None
    assert spec.loader is not None
    module: Any = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    try:
        spec.loader.exec_module(module)
    finally:
        sys.modules.pop(spec.name, None)
    return module


def test_pending_markers_scan_docs_and_readme(tmp_path: Path) -> None:
    tracker = _load_tracker()
    docs = tmp_path / "docs"
    (docs / "nested").mkdir(parents=True)
    (docs / "guide.md").write_text(
        "intro\n<!-- pending: #7 -->\n```python\nx = 1\n```\n", encoding="utf-8"
    )
    (docs / "nested" / "deep.md").write_text(
        '<!-- pending: #9 -->\n```python {requires="py3.14"}\ny = 2\n```\n', encoding="utf-8"
    )
    (tmp_path / "README.md").write_text(
        "<!-- pending: #8 -->\n```python\nz = 3\n```\n", encoding="utf-8"
    )

    assert tracker.pending_markers(tmp_path, 7) == ["docs/guide.md:2"]
    assert tracker.pending_markers(tmp_path, 8) == ["README.md:1"]
    assert tracker.pending_markers(tmp_path, 9) == ["docs/nested/deep.md:1"]
    assert tracker.pending_markers(tmp_path, 10) == []


def test_pending_markers_ignore_what_the_harness_ignores(tmp_path: Path) -> None:
    tracker = _load_tracker()
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "guide.md").write_text(
        "prose <!-- pending: #7 --> mention\n"
        "```python\n# <!-- pending: #7 -->\n```\n"
        "<!-- pending: #7 -->\n"
        '```text title="output"\nx\n```\n',
        encoding="utf-8",
    )
    assert tracker.pending_markers(tmp_path, 7) == []


def test_pending_markers_follow_symlinked_docs_once(tmp_path: Path) -> None:
    tracker = _load_tracker()
    docs = tmp_path / "docs"
    docs.mkdir()
    (docs / "guide.md").write_text(
        "<!-- pending: #7 -->\n```python\nx = 1\n```\n", encoding="utf-8"
    )
    (docs / "loop").symlink_to(docs, target_is_directory=True)

    assert tracker.pending_markers(tmp_path, 7) == ["docs/guide.md:1"]


def test_pending_markers_report_unreadable_files(tmp_path: Path) -> None:
    tracker = _load_tracker()
    docs = tmp_path / "docs"
    docs.mkdir()
    secret = docs / "secret.md"
    secret.write_text("<!-- pending: #7 -->\n```python\nx = 1\n```\n", encoding="utf-8")
    secret.chmod(0o000)
    try:
        if os.access(secret, os.R_OK):
            pytest.skip("chmod does not make files unreadable here (running as root?)")
        with pytest.raises(tracker.TrackerError, match=r"docs/secret\.md") as caught:
            tracker.pending_markers(tmp_path, 7)
        assert "cannot scan the documentation" in str(caught.value)
    finally:
        secret.chmod(0o644)
