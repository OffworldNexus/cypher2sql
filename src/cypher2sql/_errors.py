"""The public exception hierarchy and the caret-formatted query error message.

`str(QueryError)` is the format documented in `docs/api.md` → Errors: the reason with its
position, the offending query line (at most 120 characters) with carets under the span, then the
hint. It never contains a property value: values are not part of a `QueryError`. A label or type
selector is the documented exception: a rejected selector's text is echoed so the message can
name the declaration it should have been.
"""

from __future__ import annotations

from collections.abc import Iterable

type Span = tuple[int, int]

_QUERY_LINE_LIMIT = 120
_LEADING_CONTEXT = 24
_ELLIPSIS = "\u2026"
_MAX_SUGGESTION_BYTES = 63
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


def _position(query: str, start: int) -> tuple[int, int]:
    """The 1-based line and column of a 0-based offset."""
    offset = min(start, len(query))
    line_start = query.rfind("\n", 0, offset) + 1
    return query.count("\n", 0, line_start) + 1, offset - line_start + 1


def _pointer(query: str, start: int, end: int) -> tuple[str | None, int, int]:
    """The offending line windowed to 120 characters, and the span's caret offset and length."""
    if not query:
        return None, 0, 0
    offset = min(start, len(query))
    line_start = query.rfind("\n", 0, offset) + 1
    line_end = query.find("\n", line_start)
    if line_end == -1:
        line_end = len(query)
    caret_start = offset - line_start
    caret_end = min(max(end, offset + 1), line_end) - line_start
    line, caret_start, caret_end = _window(query[line_start:line_end], caret_start, caret_end)
    return line, caret_start, max(caret_end - caret_start, 1)


def _window(line: str, start: int, end: int) -> tuple[str, int, int]:
    """Cut a long line around the span; return it and the span's bounds inside the window."""
    if len(line) <= _QUERY_LINE_LIMIT:
        return line, start, end
    begin = max(0, start - _LEADING_CONTEXT)
    lead = 1 if begin > 0 else 0
    stop = min(len(line), begin + _QUERY_LINE_LIMIT - lead)
    trail = 1 if stop < len(line) else 0
    if trail:
        stop = begin + _QUERY_LINE_LIMIT - lead - trail
    shown = f"{_ELLIPSIS if lead else ''}{line[begin:stop]}{_ELLIPSIS if trail else ''}"
    return shown, start - begin + lead, min(end, stop) - begin + lead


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
    ellipsis = len(_ELLIPSIS.encode("utf-8"))
    if budget <= ellipsis:
        return ""
    escaped: list[str] = []
    size = 0
    truncated = False
    for char in text:
        piece = _escape_char(char)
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


def bounded_names(
    names: Iterable[str],
    *,
    prefix: str = "",
    lead: str = "",
    budget: int = _MAX_SUGGESTION_BYTES,
) -> str:
    """Declared names in declaration order, inside a hint budget of UTF-8 bytes.

    `lead` introduces the list and `prefix` is written before each name (e.g. `:`). Names are
    kept whole; a list that does not fit ends with an ellipsis instead of being cut mid-name.
    """
    items = [f"{prefix}{name}" for name in names]
    if not items:
        return ""
    listed = f"{lead}{', '.join(items)}"
    if len(listed.encode("utf-8", errors="ignore")) <= budget:
        return listed
    ellipsis = len(_ELLIPSIS.encode("utf-8"))
    lead_size = len(lead.encode("utf-8", errors="ignore"))
    if lead_size + ellipsis > budget:
        return ""
    kept: list[str] = []
    size = lead_size
    for item in items:
        added = len(item.encode("utf-8", errors="ignore")) + (2 if kept else 0)
        if size + added + ellipsis > budget:
            break
        kept.append(item)
        size += added
    return f"{lead}{', '.join(kept)}{_ELLIPSIS}"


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
    shown = [f"{prefix}{name}" for name in names]
    listed = shown[0] if len(shown) == 1 else ", ".join(shown[:-1]) + " or " + shown[-1]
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
