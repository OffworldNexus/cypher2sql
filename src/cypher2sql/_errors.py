"""The public exception hierarchy and the caret-formatted query error message.

`str(QueryError)` is the format documented in `docs/api.md` → Errors: the reason with its
position, the offending query line (at most 120 characters) with carets under the span, then the
hint. It never contains a value: values are not part of a `QueryError`. A query-supplied name is
echoed cut to the 63-byte suggestion budget, so a caller-sized name cannot make a caller-sized
message; declared names are escaped and shown within the same hint budget (a long list is cut with
`…`). The query line is escaped before it is windowed, so a control byte in the query cannot reach
a terminal and the carets stay under the token.
"""

from __future__ import annotations

from collections.abc import Callable, Iterable

type Span = tuple[int, int]

_QUERY_LINE_LIMIT = 120
_LEADING_CONTEXT = 24
_ELLIPSIS = "\u2026"
_MAX_SUGGESTION_BYTES = 63
#: The whole `str(SchemaError)`, so no declaration can make a message caller-sized.
_MAX_SCHEMA_MESSAGE_BYTES = 200
_MAX_DISTANCE = 3
_CONTROL_ESCAPES = {"\n": "\\n", "\r": "\\r", "\t": "\\t"}
# Line separators and bidi controls can forge a message line or reorder what follows, so they
# are escaped like the C0/C1 controls instead of being printed.
_UNSAFE_CODE_POINTS = frozenset({0x2028, 0x2029})
_UNSAFE_RANGES = ((0x202A, 0x202E), (0x2066, 0x2069))


class Cypher2SQLError(Exception):
    """Base of every error cypher2sql raises on purpose."""


class SchemaError(Cypher2SQLError):
    """`Schema(...)` rejected a declaration, or a declaration rejected itself."""

    def __init__(self, message: str) -> None:
        # One escaped line within the documented whole-message budget: a declared name can make
        # the message name itself, never decide its length or forge a second line.
        super().__init__(bounded_text(message, budget=_MAX_SCHEMA_MESSAGE_BYTES))


class QueryError(Cypher2SQLError):
    """`to_sql(...)` rejected a query; names where in the Cypher text the problem is."""

    __slots__ = (
        "_caret_length",
        "_caret_offset",
        "_line_text",
        "column",
        "hint",
        "line",
        "reason",
        "span",
    )

    reason: str
    line: int
    column: int
    span: tuple[int, int]
    hint: str | None

    def __init__(
        self,
        reason: str,
        *,
        query: str = "",
        span: tuple[int, int] = (0, 0),
        hint: str | None = None,
    ) -> None:
        start = max(span[0], 0)
        end = max(span[1], start)
        self.reason = _one_line(reason)
        super().__init__(self.reason)
        self.span = (start, end)
        self.hint = None if hint is None else _one_line(hint)
        self.line, self.column = _position(query, start)
        self._line_text, self._caret_offset, self._caret_length = _pointer(query, start, end)

    def __str__(self) -> str:
        heading = f"{self.reason} (line {self.line}, column {self.column})"
        if self._line_text is None:
            parts = [heading]
        else:
            carets = " " * self._caret_offset + "^" * self._caret_length
            parts = [heading, f"  {self._line_text}", f"  {carets}"]
        if self.hint is not None:
            parts.append(f"hint: {self.hint}")
        return "\n".join(parts)


class CypherSyntaxError(QueryError):
    """The text is not valid Cypher."""


class CypherSemanticError(QueryError):
    """Unknown label, type, property or variable; ambiguity; misuse."""


class UnsupportedCypherError(QueryError):
    """Valid Cypher that cypher2sql does not compile (writes, ...)."""


class ParameterError(QueryError):
    """A `$param` is missing, of an unsupported type, or misfits its declared property."""


class LimitExceededError(QueryError):
    """A `Limits` field was exceeded."""


def _limit_hint(name: str, action: str) -> str:
    """The one-line fix for an exceeded `Limits` field: raise it, or write less.

    `name` and `action` are static at every call site, so the query text can never choose a hint's
    content or length. The value is left out: the reason already names it, and a hint points at
    the declaration to change instead of repeating a number.
    """
    return f"raise Limits({name}=...) or {action}"


def _position(query: str, start: int) -> tuple[int, int]:
    """The 1-based line and column of a 0-based offset."""
    offset = min(start, len(query))
    line_start = query.rfind("\n", 0, offset) + 1
    return query.count("\n", 0, line_start) + 1, offset - line_start + 1


def _pointer(query: str, start: int, end: int) -> tuple[str | None, int, int]:
    """The offending line windowed to 120 characters, escaped, and the span's caret there.

    Every character of the line becomes one escaped cell before windowing, so a control byte or
    bidi override never reaches a terminal, a cut never splits an escape, and the caret offset is
    measured in the escaped text — it stays under the token however long its escape is.
    """
    if not query:
        return None, 0, 0
    offset = min(start, len(query))
    line_start = query.rfind("\n", 0, offset) + 1
    line_end = query.find("\n", line_start)
    if line_end == -1:
        line_end = len(query)
    caret_start = offset - line_start
    caret_end = min(max(end, offset + 1), line_end) - line_start
    cells = [_escape_char(char) for char in query[line_start:line_end]]
    line, offset, length = _window(cells, caret_start, caret_end)
    return line, offset, max(length, 1)


def _fill(cells: list[str], begin: int, budget: int) -> tuple[int, int]:
    """The index after the last cell that fits from `begin` (the caller's `stop`), and its width."""
    stop = begin
    width = 0
    while stop < len(cells) and width + len(cells[stop]) <= budget:
        width += len(cells[stop])
        stop += 1
    return stop, width


def _window(cells: list[str], start: int, end: int) -> tuple[str, int, int]:
    """Cut the escaped cells around the span; return the shown line and the span inside it.

    One cell is one source character escaped, so the shown line stays at most
    `_QUERY_LINE_LIMIT` characters and a cut never splits an escape sequence. Leading context is
    dropped rather than the token when a run of long escapes would otherwise push the span out.
    """
    if sum(map(len, cells)) <= _QUERY_LINE_LIMIT:
        return "".join(cells), sum(map(len, cells[:start])), sum(map(len, cells[start:end]))
    begin = max(0, start - _LEADING_CONTEXT)
    lead = int(begin > 0)
    stop, width = _fill(cells, begin, _QUERY_LINE_LIMIT - lead)
    if stop <= start and start < len(cells):
        begin, lead = start, int(start > 0)
        stop, width = _fill(cells, begin, _QUERY_LINE_LIMIT - lead)
    trailing = stop < len(cells)
    while trailing and width + 1 > _QUERY_LINE_LIMIT - lead and stop > start + 1:
        stop -= 1
        width -= len(cells[stop])
    shown = f"{_ELLIPSIS if lead else ''}{''.join(cells[begin:stop])}"
    if trailing:
        shown = f"{shown}{_ELLIPSIS}"
    offset = lead + sum(map(len, cells[begin:start]))
    length = sum(map(len, cells[start : min(end, stop)]))
    return shown, offset, length


def _escape_char(char: str) -> str:
    """One character as printable ASCII-safe text, so it cannot break or reorder a message."""
    code = ord(char)
    if char in _CONTROL_ESCAPES:
        return _CONTROL_ESCAPES[char]
    if code <= 0x1F or 0x7F <= code <= 0x9F:
        return f"\\x{code:02x}"
    if code in _UNSAFE_CODE_POINTS or any(low <= code <= high for low, high in _UNSAFE_RANGES):
        return f"\\u{code:04x}"
    if 0xD800 <= code <= 0xDFFF:
        return f"\\u{code:04x}"
    return char


def _one_line(text: str) -> str:
    """Escape controls, separators, bidi controls and lone surrogates in a message."""
    return "".join(_escape_char(char) for char in text)


def bounded_text(text: str, *, budget: int = _MAX_SUGGESTION_BYTES) -> str:
    """A query-supplied value, escaped and cut to a UTF-8 byte budget.

    The echo is marked with an ellipsis, so a rejected label/type selector can name itself in a
    message without letting a caller-sized value decide the message's length.
    """
    return _bounded_echo(text, budget=budget, escape=_escape_char)


def _bounded_echo(text: str, *, budget: int, escape: Callable[[str], str]) -> str:
    """`text` escaped one character at a time and cut to a UTF-8 byte budget.

    A cut marks the echo with an ellipsis, and whole characters are popped until the ellipsis fits
    too, so the result never exceeds `budget` bytes and never ends mid-character. `escape` keeps
    the caller's own quoting rules (plain controls, or quotes and backslashes as well).
    """
    ellipsis = len(_ELLIPSIS.encode("utf-8"))
    if budget <= ellipsis:
        return ""
    escaped: list[str] = []
    size = 0
    truncated = False
    for char in text:
        piece = escape(char)
        width = len(piece.encode("utf-8", errors="ignore"))
        if size + width > budget:
            truncated = True
            break
        escaped.append(piece)
        size += width
    if not truncated:
        return "".join(escaped)
    while escaped and size + ellipsis > budget:
        size -= len(escaped.pop().encode("utf-8", errors="ignore"))
    return f"{''.join(escaped)}{_ELLIPSIS}"


def _quoted_value(value: str) -> str:
    """A query-supplied value as one bounded, quoted echo.

    Controls, separators, bidi controls and lone surrogates are escaped so they cannot forge or
    reorder a line, and `'`/`\\` are escaped too so the surrounding quotes stay unambiguous. The
    whole echo, quotes included, stays inside the 63-byte suggestion budget.
    """
    body = _bounded_echo(value, budget=_MAX_SUGGESTION_BYTES - 2, escape=_quote_escape)
    return f"'{body}'"


def _quote_escape(char: str) -> str:
    """One character escaped for a single-quoted echo: quotes and backslashes first."""
    if char == "'":
        return "\\'"
    if char == "\\":
        return "\\\\"
    return _escape_char(char)


def _joined(items: list[str], *, lead: str, separator: str, last_separator: str | None) -> str:
    """`items` joined, the last gap written as `last_separator` when one is given."""
    if last_separator is None or len(items) < 2:
        return f"{lead}{separator.join(items)}"
    return f"{lead}{separator.join(items[:-1])}{last_separator}{items[-1]}"


def _listing(
    names: Iterable[str],
    *,
    prefix: str,
    lead: str,
    separator: str,
    last_separator: str | None,
    budget: int,
) -> tuple[str, bool]:
    """The bounded listing, and whether every name is shown.

    `last_separator` only ever writes the gap between the last two names of a complete listing;
    a list that had to drop names always uses `separator`, so the ellipsis never follows a
    conjunction.
    """
    items = [f"{prefix}{name}" for name in names]
    if not items:
        return "", True
    listed = _joined(items, lead=lead, separator=separator, last_separator=last_separator)
    if len(listed.encode("utf-8", errors="ignore")) <= budget:
        return listed, True
    ellipsis = len(_ELLIPSIS.encode("utf-8"))
    lead_size = len(lead.encode("utf-8", errors="ignore"))
    if lead_size + ellipsis > budget:
        return "", False
    kept: list[str] = []
    size = lead_size
    for item in items:
        added = len(item.encode("utf-8", errors="ignore")) + (
            len(separator.encode("utf-8", errors="ignore")) if kept else 0
        )
        if size + added + ellipsis > budget:
            break
        kept.append(item)
        size += added
    return f"{lead}{separator.join(kept)}{_ELLIPSIS}", False


def bounded_names(
    names: Iterable[str],
    *,
    prefix: str = "",
    lead: str = "",
    separator: str = ", ",
    budget: int = _MAX_SUGGESTION_BYTES,
) -> str:
    """Declared names in declaration order, inside a hint budget of UTF-8 bytes.

    `lead` introduces the list, `prefix` is written before each name (e.g. `:`) and `separator`
    joins them. Names are kept whole; a list that does not fit ends with an ellipsis instead of
    being cut mid-name.
    """
    return _listing(
        names,
        prefix=prefix,
        lead=lead,
        separator=separator,
        last_separator=None,
        budget=budget,
    )[0]


def did_you_mean(token: str, candidates: Iterable[str], *, prefix: str = "") -> str | None:
    """A `did you mean ...?` hint built from declared names only, or `None`.

    Edit distance is capped at three and tokens over 63 bytes get no hint, so a query never
    learns about names that are not in the schema; equally close candidates are listed in name
    order, which keeps messages deterministic.
    """
    try:
        too_long = len(token.encode("utf-8")) > _MAX_SUGGESTION_BYTES
    except UnicodeEncodeError:
        return None
    if too_long:
        return None
    scored = [
        (distance, name)
        for name in candidates
        if (distance := _edit_distance(token, name)) <= _MAX_DISTANCE
    ]
    if not scored:
        return None
    closest = min(distance for distance, _ in scored)
    names = sorted(name for distance, name in scored if distance == closest)
    # Bound the whole list here, not only each name: a candidate set can be schema-sized, and
    # the 63-byte guarantee must hold in this function wherever a caller uses it. The ` or `
    # separator is chosen before the join is measured — swapping it in afterwards would add two
    # bytes and could push a 63-byte list over its budget.
    listed, complete = _listing(
        names,
        prefix=prefix,
        lead="",
        separator=", ",
        last_separator=" or ",
        budget=_MAX_SUGGESTION_BYTES,
    )
    if not complete:
        listed = _listing(
            names,
            prefix=prefix,
            lead="",
            separator=", ",
            last_separator=None,
            budget=_MAX_SUGGESTION_BYTES,
        )[0]
    return f"did you mean {listed}?"


def _edit_distance(left: str, right: str) -> int:
    """Levenshtein distance; the length difference alone often exceeds the cap."""
    if abs(len(left) - len(right)) > _MAX_DISTANCE:
        return _MAX_DISTANCE + 1
    previous = list(range(len(right) + 1))
    for row, left_char in enumerate(left, 1):
        current = [row]
        for column, right_char in enumerate(right, 1):
            current.append(
                min(
                    previous[column] + 1,
                    current[column - 1] + 1,
                    previous[column - 1] + (left_char != right_char),
                )
            )
        previous = current
    return previous[-1]
