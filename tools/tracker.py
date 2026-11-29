# /// script
# requires-python = ">=3.12"
# dependencies = []
# ///
"""GitHub-issues work tracker for the cypher2sql agent harness.

State lives in GitHub issues (sub-issues = tree, "blocked by" = dependencies, labels = status).
Every issue/comment written by an agent carries a hidden HTML marker, so issues filed by
humans are never confused with internal tracking:

    tracker issue  : body contains `<!-- c2s:tracker -->`  (+ `tracker` label for filtering)
    agent comment  : body contains `<!-- c2s:agent=<role> -->`
    human issue    : anything else -> shows up in `inbox` until triaged

Run: uv run --no-project tools/tracker.py --agent <role> <command> ...
"""

from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parent.parent
HARNESS = ROOT / ".harness"
STATE_DIR = HARNESS / "state"
CONFIG = json.loads((HARNESS / "config.json").read_text())

TRACKER_MARK = "<!-- c2s:tracker -->"
ATTEMPT_MARK = "<!-- c2s:attempt -->"
AGENT_MARK_RE = re.compile(r"<!-- c2s:agent=([a-z-]+) -->")

KINDS = ("milestone", "epic", "task")
STATUSES = ("ready", "active", "review", "blocked")
CLOSING = ("done", "superseded")
OWNERS = ("implementer", "writer", "researcher", "planner", "architect", "expert", "human")
ROLES = ("conductor", "lead", "planner", "implementer", "writer", "researcher", "architect")
ROLES += ("expert", "review-cruft", "review-dx", "review-security", "human-setup")
BLOCK_KINDS = ("missing-input", "direction-challenge", "release-gate", "question")

LABELS: dict[str, tuple[str, str]] = {
    "tracker": ("6e7781", "Internal agent work tracking (created by tools/tracker.py)"),
    "ask-human": ("d93f0b", "An agent is waiting for a human decision"),
    "applied": ("c2e0c6", "Human answer has been applied by the conductor"),
    "triaged": ("c2e0c6", "Human-filed issue converted into tracker work"),
    "escalated": ("b60205", "Escalated to the expensive tier (Opus)"),
    "status:superseded": ("cccccc", "Replaced during replanning"),
    **{f"kind:{k}": ("1d76db", f"Tracker node kind: {k}") for k in KINDS},
    **{f"status:{s}": ("fbca04", f"Tracker status: {s}") for s in STATUSES},
    **{f"owner:{o}": ("5319e7", f"Dispatched to the {o} agent") for o in OWNERS},
    **{f"block:{b}": ("e99695", f"Human item kind: {b}") for b in BLOCK_KINDS},
    **{f"p{n}": ("0e8a16", f"Priority {n} (1 = highest)") for n in (1, 2, 3)},
}

ISSUE_FIELDS = "number,title,state,stateReason,labels,body,parent,blockedBy,updatedAt,url"


class TrackerError(Exception):
    pass


def gh(*args: str, stdin: str | None = None) -> str:
    proc = subprocess.run(
        ["gh", *args], input=stdin, capture_output=True, text=True, cwd=ROOT, check=False
    )
    if proc.returncode != 0:
        raise TrackerError(f"gh {' '.join(args[:3])} failed: {proc.stderr.strip()}")
    return proc.stdout


@dataclass
class Issue:
    number: int
    title: str
    state: str
    state_reason: str
    labels: set[str]
    body: str
    parent: int | None
    blocked_by: list[int]
    updated: datetime
    url: str
    children: list[Issue] = field(default_factory=list)

    @classmethod
    def from_json(cls, raw: dict[str, Any]) -> Issue:
        parent = raw.get("parent") or None
        blocked = raw.get("blockedBy") or []
        if isinstance(blocked, dict):
            blocked = blocked.get("nodes", [])
        return cls(
            number=raw["number"],
            title=raw["title"],
            state=raw["state"],
            state_reason=raw.get("stateReason") or "",
            labels={lbl["name"] for lbl in raw.get("labels", [])},
            body=raw.get("body") or "",
            parent=parent["number"] if isinstance(parent, dict) and parent else None,
            blocked_by=[b["number"] for b in blocked if isinstance(b, dict) and "number" in b],
            updated=datetime.fromisoformat(raw["updatedAt"].replace("Z", "+00:00")),
            url=raw.get("url", ""),
        )

    @property
    def is_tracker(self) -> bool:
        return TRACKER_MARK in self.body

    @property
    def open(self) -> bool:
        return self.state == "OPEN"

    def label_value(self, prefix: str) -> str:
        for lbl in self.labels:
            if lbl.startswith(prefix + ":"):
                return lbl.split(":", 1)[1]
        return ""

    @property
    def kind(self) -> str:
        return self.label_value("kind") or "task"

    @property
    def status(self) -> str:
        if not self.open:
            return "superseded" if "status:superseded" in self.labels else "done"
        return self.label_value("status") or "ready"

    @property
    def owner(self) -> str:
        return self.label_value("owner") or "-"

    @property
    def priority(self) -> int:
        for n in (1, 2, 3):
            if f"p{n}" in self.labels:
                return n
        return 2


class Board:
    """Snapshot of every issue in the repo, indexed as a sub-issue tree."""

    def __init__(self, issues: list[Issue]) -> None:
        self.by_number = {i.number: i for i in issues}
        for issue in issues:
            if issue.parent and issue.parent in self.by_number:
                self.by_number[issue.parent].children.append(issue)
        for issue in issues:
            issue.children.sort(key=lambda c: (c.priority, c.number))

    @classmethod
    def load(cls) -> Board:
        raw = json.loads(
            gh("issue", "list", "--state", "all", "--limit", "1000", "--json", ISSUE_FIELDS)
        )
        return cls([Issue.from_json(r) for r in raw])

    def get(self, number: int) -> Issue:
        if number not in self.by_number:
            raise TrackerError(f"#{number} not found")
        return self.by_number[number]

    def tracker(self, number: int) -> Issue:
        issue = self.get(number)
        if not issue.is_tracker:
            raise TrackerError(
                f"#{number} was filed by a human, not by the tracker.\n"
                f"next: triage it with `tracker.py triage {number} --into <tracker issue>`"
            )
        return issue

    def roots(self) -> list[Issue]:
        nodes = [i for i in self.by_number.values() if i.is_tracker and "ask-human" not in i.labels]
        return sorted(
            (i for i in nodes if i.parent is None or i.parent not in self.by_number),
            key=lambda i: (i.kind != "milestone", i.priority, i.number),
        )

    def ancestors(self, issue: Issue) -> list[Issue]:
        chain = []
        while issue.parent and issue.parent in self.by_number:
            issue = self.by_number[issue.parent]
            chain.append(issue)
        return chain

    def unmet_deps(self, issue: Issue) -> list[int]:
        return [n for n in issue.blocked_by if n not in self.by_number or self.by_number[n].open]

    def subtree(self, root: Issue) -> list[Issue]:
        out = [root]
        for child in root.children:
            out.extend(self.subtree(child))
        return out

    def is_effectively_blocked(self, issue: Issue) -> bool:
        return any(
            a.status == "blocked" or self.unmet_deps(a) for a in [issue, *self.ancestors(issue)]
        )

    def active_milestone(self) -> Issue | None:
        for root in self.roots():
            if root.kind == "milestone" and root.open and not self.unmet_deps(root):
                return root
        return None


# ---------------------------------------------------------------- local harness state


def journal(agent: str, text: str) -> None:
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(UTC).strftime("%Y-%m-%dT%H:%MZ")
    with (STATE_DIR / "JOURNAL.md").open("a") as fh:
        fh.write(f"- {stamp} [{agent}] {text}\n")


def agent_body(agent: str, text: str) -> str:
    return f"{text.rstrip()}\n\n<!-- c2s:agent={agent} -->"


def comment(number: int, agent: str, text: str) -> None:
    gh("issue", "comment", str(number), "--body-file", "-", stdin=agent_body(agent, text))


def set_labels(number: int, add: list[str], remove: list[str]) -> None:
    args = ["issue", "edit", str(number)]
    for lbl in add:
        args += ["--add-label", lbl]
    for lbl in remove:
        args += ["--remove-label", lbl]
    if len(args) > 3:
        gh(*args)


def comments_of(number: int) -> list[dict[str, Any]]:
    data = json.loads(gh("issue", "view", str(number), "--json", "comments"))
    return list(data.get("comments", []))


# ---------------------------------------------------------------- docs pending markers

FENCE_LINE = re.compile(r"^[ \t]*```")
PENDING_LINE = re.compile(r"^[ \t]*<!--[ \t]*pending:[ \t]*#(?P<number>\d+)[ \t]*-->[ \t]*$")
PYTHON_FENCE = re.compile(r"^[ \t]*```[ \t]*python(?:[ \t]|$)")


def _shown(path: Path, root: Path) -> str:
    try:
        return str(path.relative_to(root))
    except ValueError:
        return str(path)


def _markdown_files(root: Path, problems: list[str]) -> list[Path]:
    """Every markdown file under docs/ (symlinks followed, each directory once) plus README.md."""

    def record(error: OSError) -> None:
        where = _shown(Path(error.filename), root) if error.filename else str(root / "docs")
        problems.append(f"{where}: {error.strerror or error}")

    files: list[Path] = []
    visited: set[Path] = set()
    for directory, dirnames, filenames in os.walk(root / "docs", followlinks=True, onerror=record):
        resolved = Path(directory).resolve()
        if resolved in visited:
            dirnames[:] = []  # symlink cycle: that tree is already being scanned
            continue
        visited.add(resolved)
        dirnames.sort()
        files.extend(Path(directory) / name for name in sorted(filenames) if name.endswith(".md"))
    readme = root / "README.md"
    if readme.is_file():
        files.append(readme)
    return files


def _pending_marker_lines(text: str, number: int) -> list[int]:
    """1-based lines the docs harness honours as `pending: #<number>` for a python fence."""
    lines = text.splitlines()
    markers: list[int] = []
    in_fence = False
    for index, line in enumerate(lines):
        if FENCE_LINE.match(line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        match = PENDING_LINE.match(line)
        if match is None or int(match.group("number")) != number:
            continue
        following = lines[index + 1] if index + 1 < len(lines) else ""
        if PYTHON_FENCE.match(following):
            markers.append(index + 1)
    return markers


def pending_markers(root: Path, number: int) -> list[str]:
    """`file:line` of every pending marker `#<number>` that the executable-docs harness honours.

    A marker holds an issue open only when the harness would treat it as pending: a whole line
    `<!-- pending: #N -->` outside a fenced block, directly above a ```python fence. Prose
    mentions, markers inside code blocks and markers above other fences do not count.
    """
    problems: list[str] = []
    found: list[str] = []
    for path in _markdown_files(root, problems):
        try:
            text = path.read_text(encoding="utf-8")
        except OSError as error:
            problems.append(f"{_shown(path, root)}: {error.strerror or error}")
            continue
        found.extend(f"{_shown(path, root)}:{line}" for line in _pending_marker_lines(text, number))
    if problems:
        listing = "\n".join(f"  {problem}" for problem in problems)
        raise TrackerError(f"cannot scan the documentation for pending markers:\n{listing}")
    return found


# ---------------------------------------------------------------- commands


def cmd_labels(_: argparse.Namespace) -> None:
    for name, (color, desc) in LABELS.items():
        gh("label", "create", name, "--color", color, "--description", desc, "--force")
    print(f"synced {len(LABELS)} labels")


def read_body(args: argparse.Namespace) -> str:
    if args.body_file == "-":
        return sys.stdin.read()
    if args.body_file:
        return Path(args.body_file).read_text()
    return args.body or ""


def cmd_new(args: argparse.Namespace) -> None:
    body = read_body(args).strip()
    if args.kind == "task" and not ("## Goal" in body and "## Acceptance" in body):
        raise TrackerError("task body must contain `## Goal` and `## Acceptance` sections")
    footer = [TRACKER_MARK]
    if args.origin:
        footer.insert(0, f"Origin: #{args.origin} (human-filed)")
    full = body + "\n\n---\n" + "\n".join(footer) + f"\n<!-- c2s:agent={args.agent} -->\n"
    labels = ["tracker", f"kind:{args.kind}", "status:ready", f"p{args.priority}"]
    if args.kind == "task":
        labels.append(f"owner:{args.owner}")
    cmd = ["issue", "create", "--title", args.title, "--body-file", "-"]
    for lbl in labels:
        cmd += ["--label", lbl]
    if args.parent:
        cmd += ["--parent", str(args.parent)]
    if args.blocked_by:
        cmd += ["--blocked-by", args.blocked_by]
    url = gh(*cmd, stdin=full).strip().splitlines()[-1]
    number = int(url.rstrip("/").rsplit("/", 1)[-1])
    journal(args.agent, f"new #{number} {args.kind} '{args.title}' parent={args.parent or '-'}")
    print(f"#{number} {url}")


def cmd_set(args: argparse.Namespace) -> None:
    board = Board.load()
    issue = board.tracker(args.number)
    target = args.status
    remove = [f"status:{s}" for s in STATUSES if f"status:{s}" in issue.labels]
    if target in STATUSES:
        if not issue.open:
            gh("issue", "reopen", str(issue.number))
        set_labels(
            issue.number, [f"status:{target}"], [r for r in remove if r != f"status:{target}"]
        )
    elif target == "done":
        pending = pending_markers(ROOT, issue.number)
        if pending:
            listing = "\n".join(f"  {where}" for where in pending)
            raise TrackerError(
                f"#{issue.number} still has pending documentation blocks:\n{listing}\n"
                "next: make those blocks pass, delete their `<!-- pending: #N -->` markers, "
                "then close the issue"
            )
        set_labels(issue.number, [], remove)
        gh("issue", "close", str(issue.number), "--reason", "completed")
        if m := re.search(r"Origin: #(\d+)", issue.body):
            comment(
                int(m.group(1)),
                args.agent,
                f"Addressed by #{issue.number}. Closes when the release PR merges.",
            )
    elif target == "superseded":
        set_labels(issue.number, ["status:superseded"], remove)
        gh("issue", "close", str(issue.number), "--reason", "not planned")
    if args.note:
        comment(issue.number, args.agent, f"**{target}**: {args.note}")
    journal(args.agent, f"set #{issue.number} {target}" + (f" ({args.note})" if args.note else ""))
    print(f"#{issue.number} -> {target}")


def cmd_log(args: argparse.Namespace) -> None:
    Board.load().tracker(args.number)
    comment(args.number, args.agent, args.message)
    journal(args.agent, f"log #{args.number} {args.message[:120]}")
    print("logged")


def cmd_bump(args: argparse.Namespace) -> None:
    Board.load().tracker(args.number)
    attempts = sum(ATTEMPT_MARK in c.get("body", "") for c in comments_of(args.number)) + 1
    comment(
        args.number,
        args.agent,
        f"Attempt {attempts}/{CONFIG['max_attempts']} started.\n{ATTEMPT_MARK}",
    )
    journal(args.agent, f"bump #{args.number} attempt {attempts}")
    print(f"attempt {attempts}/{CONFIG['max_attempts']}")
    if attempts > CONFIG["max_attempts"]:
        print("ESCALATE: attempts exhausted -> tracker.py escalate <n> --to expert --reason ...")


def cmd_show(args: argparse.Namespace) -> None:
    issue = Board.load().get(args.number)
    if issue.is_tracker:
        meta = f"[tracker] {issue.kind} {issue.status} owner={issue.owner} p{issue.priority}"
    else:
        triage = "triaged" if "triaged" in issue.labels else "untriaged"
        meta = f"[HUMAN-FILED] {issue.state.lower()} {triage} (read-only: triage + comment only)"
    print(f"#{issue.number} {meta}")
    print(f"title: {issue.title}")
    print(f"parent: {issue.parent or '-'}  blocked-by: {issue.blocked_by or '-'}")
    print(f"url: {issue.url}\n")
    print(issue.body.split("\n---\n" + TRACKER_MARK)[0].split(TRACKER_MARK)[0].strip())
    if args.comments:
        for c in comments_of(issue.number)[-args.comments :]:
            m = AGENT_MARK_RE.search(c.get("body", ""))
            who = f"agent:{m.group(1)}" if m else f"HUMAN:{c.get('author', {}).get('login', '?')}"
            text = AGENT_MARK_RE.sub("", c.get("body", "")).replace(ATTEMPT_MARK, "").strip()
            print(f"\n--- {who} {c.get('createdAt', '')}\n{text}")


def render(board: Board, issue: Issue, depth: int, max_depth: int, show_closed: bool) -> None:
    if not show_closed and not issue.open and depth > 0:
        return
    deps = board.unmet_deps(issue)
    dep = f" ⛔{','.join(f'#{d}' for d in deps)}" if deps else ""
    owner = f" @{issue.owner}" if issue.kind == "task" else ""
    print(f"{'  ' * depth}#{issue.number} [{issue.kind}:{issue.status}]{owner}{dep} {issue.title}")
    if depth < max_depth:
        for child in issue.children:
            render(board, child, depth + 1, max_depth, show_closed)


def cmd_tree(args: argparse.Namespace) -> None:
    board = Board.load()
    roots = [board.get(args.under)] if args.under else board.roots()
    for root in roots:
        if root.open or args.all or args.under:
            render(board, root, 0, args.depth, args.all)


def actionable(board: Board, root: Issue) -> list[tuple[str, Issue]]:
    out: list[tuple[str, Issue]] = []
    for node in board.subtree(root):
        if not node.open or board.is_effectively_blocked(node):
            continue
        if node.kind in ("milestone", "epic"):
            if not node.children:
                out.append(("decompose", node))
            elif all(not c.open for c in node.children):
                out.append(("gate", node))
        elif node.status == "review":
            out.append(("review", node))
        elif node.status == "ready":
            out.append(("execute", node))
    order = {"review": 0, "gate": 1, "execute": 2, "decompose": 3}
    return sorted(out, key=lambda x: (order[x[0]], x[1].priority, x[1].number))


def inbox(board: Board) -> list[Issue]:
    return sorted(
        (
            i
            for i in board.by_number.values()
            if i.open and not i.is_tracker and "triaged" not in i.labels
        ),
        key=lambda i: i.number,
    )


def cmd_next(args: argparse.Namespace) -> None:
    board = Board.load()
    items: list[tuple[str, Issue]] = []
    if not args.under:
        items += [("triage", i) for i in inbox(board)]
        items += [("human-answered", i) for i in answered(board)]
    root = board.get(args.under) if args.under else board.active_milestone()
    if root is None and not items:
        print(
            "nothing actionable: no open milestone (or all blocked). See `tracker.py tree --all`."
        )
        return
    if root is not None:
        items += actionable(board, root)
    for verb, issue in items[: args.limit]:
        owner = f" owner={issue.owner}" if verb == "execute" else ""
        print(f"{verb:<15} #{issue.number} [{issue.kind}]{owner} {issue.title}")
    if not items:
        active = [i for i in board.subtree(root) if i.open and i.status == "active"] if root else []
        blocked = (
            [i for i in board.subtree(root) if i.open and board.is_effectively_blocked(i)]
            if root
            else []
        )
        print(
            f"nothing actionable under #{root.number if root else '-'}: "
            f"{len(active)} active, {len(blocked)} blocked"
        )


def cmd_stuck(args: argparse.Namespace) -> None:
    board = Board.load()
    cutoff = datetime.now(UTC) - timedelta(hours=args.stale_hours)
    found = False
    for issue in board.by_number.values():
        if issue.is_tracker and issue.open and issue.status == "active" and issue.updated < cutoff:
            when = f"{issue.updated:%Y-%m-%d %H:%M}"
            print(f"stale-active #{issue.number} {issue.title} (updated {when})")
            found = True
        if issue.is_tracker and issue.open and issue.status == "blocked":
            print(
                f"blocked      #{issue.number} {issue.title} deps={board.unmet_deps(issue) or '-'}"
            )
            found = True
    if not found:
        print("nothing stuck")


def answered(board: Board) -> list[Issue]:
    out = []
    for issue in board.by_number.values():
        if not issue.is_tracker or "ask-human" not in issue.labels or "applied" in issue.labels:
            continue
        if not issue.open:
            out.append(issue)
            continue
        cs = comments_of(issue.number)
        if cs and not AGENT_MARK_RE.search(cs[-1].get("body", "")):
            out.append(issue)
    return sorted(out, key=lambda i: i.number)


def cmd_human(args: argparse.Namespace) -> None:
    if args.human_cmd == "add":
        body = (
            f"{args.question.strip()}\n\n"
            + (f"Blocks: #{args.node}\n\n" if args.node else "")
            + "_Answer by commenting on this issue (or close it to approve). "
            "The conductor applies the answer on its next pass._\n\n---\n"
            + f"{TRACKER_MARK}\n<!-- c2s:agent={args.agent} -->\n"
        )
        title = args.title or args.question.strip().splitlines()[0][:90]
        url = (
            gh(
                "issue",
                "create",
                "--title",
                f"[ask-human] {title}",
                "--body-file",
                "-",
                "--label",
                "tracker",
                "--label",
                "ask-human",
                "--label",
                f"block:{args.kind}",
                "--assignee",
                CONFIG["human"],
                stdin=body,
            )
            .strip()
            .splitlines()[-1]
        )
        number = int(url.rstrip("/").rsplit("/", 1)[-1])
        if args.node:
            gh("issue", "edit", str(args.node), "--add-blocked-by", str(number))
        journal(args.agent, f"human add #{number} ({args.kind}) node={args.node or '-'}")
        print(f"#{number} {url}")
        return
    board = Board.load()
    if args.human_cmd == "open":
        for i in sorted(board.by_number.values(), key=lambda i: i.number):
            if i.is_tracker and "ask-human" in i.labels and i.open:
                print(f"#{i.number} [{i.label_value('block')}] {i.title}")
    elif args.human_cmd == "answered":
        for i in answered(board):
            print(f"#{i.number} {'closed' if not i.open else 'replied'} {i.title}")
    elif args.human_cmd == "close":
        issue = board.tracker(args.number)
        comment(issue.number, args.agent, f"Applied: {args.note}")
        set_labels(issue.number, ["applied"], [])
        if issue.open:
            gh("issue", "close", str(issue.number), "--reason", "completed")
        journal(args.agent, f"human close #{issue.number}: {args.note}")
        print(f"#{issue.number} applied")


def cmd_escalate(args: argparse.Namespace) -> None:
    Board.load().tracker(args.number)
    set_labels(args.number, ["escalated"], [])
    comment(args.number, args.agent, f"Escalated to **{args.to}** (Opus tier): {args.reason}")
    with (HARNESS / "ESCALATIONS.md").open("a") as fh:
        day = f"{datetime.now(UTC):%Y-%m-%d}"
        fh.write(f"- {day} #{args.number} -> {args.to} by {args.agent}: {args.reason}\n")
    journal(args.agent, f"escalate #{args.number} -> {args.to}: {args.reason}")
    print(f"#{args.number} escalated to {args.to}; spawn the `{args.to}` subagent now")


def cmd_triage(args: argparse.Namespace) -> None:
    board = Board.load()
    human = board.get(args.number)
    if human.is_tracker:
        raise TrackerError(f"#{args.number} is already a tracker issue")
    if args.into:
        board.tracker(args.into)
        comment(human.number, args.agent, f"Thanks! Tracked internally as #{args.into}.")
    else:
        comment(human.number, args.agent, f"Triage: {args.note or 'no action planned'}")
    set_labels(human.number, ["triaged"], [])
    journal(args.agent, f"triage #{human.number} -> {args.into or 'no-op'}")
    print(f"#{human.number} triaged")


def cmd_autopilot(args: argparse.Namespace) -> None:
    STATE_DIR.mkdir(parents=True, exist_ok=True)
    flag = STATE_DIR / "AUTOPILOT"
    if args.mode == "status":
        print(flag.read_text().strip() if flag.exists() else "off")
        return
    flag.write_text(args.mode + "\n")
    journal(args.agent, f"autopilot {args.mode}" + (f" ({args.reason})" if args.reason else ""))
    print(f"autopilot {args.mode}")


def cmd_state(_: argparse.Namespace) -> None:
    board = Board.load()
    ms = board.active_milestone()
    flag = STATE_DIR / "AUTOPILOT"
    budget = STATE_DIR / "BUDGET.md"
    print(f"autopilot: {flag.read_text().strip() if flag.exists() else 'off'}")
    if budget.exists():
        print(next((ln for ln in budget.read_text().splitlines() if "spent" in ln), "").strip())
    print(f"active milestone: {f'#{ms.number} {ms.title}' if ms else '-'}")
    if ms:
        nodes = [n for n in board.subtree(ms) if n is not ms]
        counts: dict[str, int] = {}
        for n in nodes:
            counts[n.status] = counts.get(n.status, 0) + 1
        print(
            "  " + ", ".join(f"{k}={v}" for k, v in sorted(counts.items()))
            if counts
            else "  (not decomposed)"
        )
    print(f"inbox (human-filed, untriaged): {len(inbox(board))}")
    asks = sum(1 for i in board.by_number.values() if "ask-human" in i.labels and i.open)
    print(f"open ask-human: {asks}")


def main(argv: list[str]) -> int:
    p = argparse.ArgumentParser(prog="tracker.py", description=__doc__.split("\n\n")[0])
    p.add_argument("--agent", choices=ROLES, default="conductor")
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("labels", help="create/update all tracker labels (idempotent)")
    s = sub.add_parser("new", help="create a tracker issue")
    s.add_argument("--kind", choices=KINDS, required=True)
    s.add_argument("--title", required=True)
    s.add_argument("--owner", choices=OWNERS, default="implementer")
    s.add_argument("--parent", type=int)
    s.add_argument("--blocked-by", help="comma-separated issue numbers")
    s.add_argument("--priority", type=int, choices=(1, 2, 3), default=2)
    s.add_argument("--origin", type=int, help="human-filed issue this work comes from")
    s.add_argument("--body")
    s.add_argument("--body-file", help="path, or - for stdin")
    s = sub.add_parser("set", help="change status")
    s.add_argument("number", type=int)
    s.add_argument("status", choices=STATUSES + CLOSING)
    s.add_argument("--note")
    s = sub.add_parser("log", help="append an agent comment")
    s.add_argument("number", type=int)
    s.add_argument("message")
    s = sub.add_parser("bump", help="record a new attempt; prints ESCALATE when exhausted")
    s.add_argument("number", type=int)
    s = sub.add_parser("show")
    s.add_argument("number", type=int)
    s.add_argument("--comments", type=int, default=0, help="show the last N comments")
    s = sub.add_parser("tree")
    s.add_argument("--under", type=int)
    s.add_argument("--depth", type=int, default=9)
    s.add_argument("--all", action="store_true", help="include closed nodes")
    s = sub.add_parser(
        "next", help="actionable items (active milestone, inbox, answered questions)"
    )
    s.add_argument("--under", type=int)
    s.add_argument("--limit", type=int, default=15)
    s = sub.add_parser("stuck")
    s.add_argument("--stale-hours", type=float, default=6)
    s = sub.add_parser("human", help="questions for the human")
    hs = s.add_subparsers(dest="human_cmd", required=True)
    h = hs.add_parser("add")
    h.add_argument("question")
    h.add_argument("--title")
    h.add_argument("--node", type=int, help="tracker issue blocked by this question")
    h.add_argument("--kind", choices=BLOCK_KINDS, default="question")
    hs.add_parser("open")
    hs.add_parser("answered")
    h = hs.add_parser("close")
    h.add_argument("number", type=int)
    h.add_argument("--note", required=True, help="how the answer was applied")
    s = sub.add_parser("escalate")
    s.add_argument("number", type=int)
    s.add_argument("--to", choices=("architect", "expert"), required=True)
    s.add_argument("--reason", required=True)
    s = sub.add_parser("triage", help="acknowledge a human-filed issue")
    s.add_argument("number", type=int)
    s.add_argument("--into", type=int, help="tracker issue that now carries the work")
    s.add_argument("--note")
    s = sub.add_parser("autopilot")
    s.add_argument("mode", choices=("on", "off", "status"))
    s.add_argument("--reason")
    sub.add_parser("state", help="one-screen summary")

    args = p.parse_args(argv)
    handlers = {
        "labels": cmd_labels,
        "new": cmd_new,
        "set": cmd_set,
        "log": cmd_log,
        "bump": cmd_bump,
        "show": cmd_show,
        "tree": cmd_tree,
        "next": cmd_next,
        "stuck": cmd_stuck,
        "human": cmd_human,
        "escalate": cmd_escalate,
        "triage": cmd_triage,
        "autopilot": cmd_autopilot,
        "state": cmd_state,
    }
    try:
        handlers[args.cmd](args)
    except TrackerError as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
