"""Cypher text → tokens with source spans; owns `Limits.max_query_length`.

The scanner is single pass and never backtracks. Keywords are case-insensitive but keep their
source text, names are case-sensitive, and every token carries the half-open `[start, end)` span
that errors point at. String literals decode their escapes here; the parser never re-reads text.

A query may also be a PEP 750 template (`str | Template`). Its `.strings` are scanned exactly like
a `str` query, and each interpolation becomes one `TokenKind.INTERPOLATION` token whose value is
the interpolation's index: a value is never spliced into Cypher text, and the interpolation as
written (`{expr}`, `{expr!r}`, `{expr:>5}`) is only the text errors point at. The stdlib
`string.templatelib` is never imported; any object with read-only `strings` and `interpolations` is
accepted, so this module loads unchanged on Python 3.12/3.13.
"""

from __future__ import annotations

from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from enum import StrEnum
from types import MappingProxyType
from typing import Protocol, runtime_checkable

from ._errors import CypherSyntaxError, LimitExceededError, Span, bounded_text
from ._limits import Limits

_KEYWORDS = frozenset(
    {
        "AND",
        "AS",
        "ASC",
        "BY",
        "CALL",
        "CASE",
        "CONTAINS",
        "CREATE",
        "DELETE",
        "DESC",
        "DETACH",
        "DISTINCT",
        "ELSE",
        "END",
        "ENDS",
        "EXISTS",
        "FALSE",
        "FOREACH",
        "IN",
        "IS",
        "LIMIT",
        "MATCH",
        "MERGE",
        "NOT",
        "NULL",
        "ON",
        "OPTIONAL",
        "OR",
        "ORDER",
        "REMOVE",
        "RETURN",
        "SET",
        "SKIP",
        "STARTS",
        "THEN",
        "TRUE",
        "UNION",
        "UNWIND",
        "USING",
        "WHEN",
        "WHERE",
        "WITH",
        "XOR",
        "YIELD",
    }
)

_DIGITS = frozenset("0123456789")
_SIMPLE_ESCAPES = {
    "\\": "\\",
    "'": "'",
    '"': '"',
    "b": "\b",
    "f": "\f",
    "n": "\n",
    "r": "\r",
    "t": "\t",
}


@runtime_checkable
class _InterpolationLike(Protocol):
    """One interpolation of a PEP 750 template (`string.templatelib.Interpolation`)."""

    @property
    def value(self) -> object:
        """The evaluated value; it only ever becomes a bound parameter."""
        ...

    @property
    def expression(self) -> str:
        """The source text inside the braces, used to name the value in errors."""
        ...

    @property
    def conversion(self) -> str | None:
        """`!s`/`!r`/`!a`, which a value token never accepts."""
        ...

    @property
    def format_spec(self) -> object:
        """`:>5`, which a value token never accepts."""
        ...


@runtime_checkable
class _TemplateLike(Protocol):
    """A PEP 750 template, accepted structurally so no version has to import `templatelib`."""

    @property
    def strings(self) -> Sequence[str]:
        """The literal text: one more entry than there are interpolations."""
        ...

    @property
    def interpolations(self) -> Sequence[_InterpolationLike]:
        """The values, in source order."""
        ...


class TokenKind(StrEnum):
    """The lexical classes the parser dispatches on; symbols render as themselves."""

    IDENT = "identifier"
    KEYWORD = "keyword"
    INTEGER = "integer"
    FLOAT = "float"
    STRING = "string"
    PARAM = "parameter"
    INTERPOLATION = "interpolation"
    LPAREN = "("
    RPAREN = ")"
    LBRACE = "{"
    RBRACE = "}"
    LBRACKET = "["
    RBRACKET = "]"
    COLON = ":"
    COMMA = ","
    DOT = "."
    PIPE = "|"
    MINUS = "-"
    PLUS = "+"
    STAR = "*"
    SLASH = "/"
    EQ = "="
    REGEX = "=~"
    NE = "<>"
    LT = "<"
    LE = "<="
    GT = ">"
    GE = ">="
    EOF = "end of query"


_TWO_CHAR: dict[str, TokenKind] = {
    "=~": TokenKind.REGEX,
    "<>": TokenKind.NE,
    "<=": TokenKind.LE,
    ">=": TokenKind.GE,
}
_ONE_CHAR: dict[str, TokenKind] = {
    "(": TokenKind.LPAREN,
    ")": TokenKind.RPAREN,
    "{": TokenKind.LBRACE,
    "}": TokenKind.RBRACE,
    "[": TokenKind.LBRACKET,
    "]": TokenKind.RBRACKET,
    ":": TokenKind.COLON,
    ",": TokenKind.COMMA,
    ".": TokenKind.DOT,
    "|": TokenKind.PIPE,
    "-": TokenKind.MINUS,
    "+": TokenKind.PLUS,
    "*": TokenKind.STAR,
    "/": TokenKind.SLASH,
    "=": TokenKind.EQ,
    "<": TokenKind.LT,
    ">": TokenKind.GT,
}


@dataclass(frozen=True, slots=True)
class Token:
    """One lexeme: its class, its source text, its span, and a decoded value when it has one."""

    kind: TokenKind
    text: str
    span: Span
    value: int | float | str | None = None


@dataclass(frozen=True, slots=True)
class QuerySource:
    """One tokenised query and what later stages need to resolve and name its value tokens.

    `text` is the query every error points into: a `str` unchanged, a template with each
    interpolation as written. `values` maps the name of each `Param` to its value and `labels` maps
    it to the way the developer wrote it (`$name` or the rendered interpolation), so no message
    shows an internal index and no value ever enters one. `interpolations` holds the span of each
    interpolation token, which is how the binder tells one from a `$name` in a template's text.
    """

    tokens: tuple[Token, ...]
    text: str
    values: Mapping[str, object]
    labels: Mapping[str, str]
    interpolations: frozenset[Span]
    template: bool


def describe(token: Token) -> str:
    """How a token is named inside `found ...` in a syntax error.

    A token's text is caller input, so it is quoted inside the documented 63-byte budget; a
    syntax error never grows with the query text.
    """
    return token.kind.value if token.kind is TokenKind.EOF else f"'{bounded_text(token.text)}'"


def tokenize(text: str, limits: Limits) -> tuple[Token, ...]:
    """Tokenise `text`, refusing anything longer than `limits.max_query_length` first."""
    if len(text) > limits.max_query_length:
        raise LimitExceededError(
            f"query is {len(text)} characters; max_query_length is {limits.max_query_length}",
            query=text,
            span=(limits.max_query_length, min(len(text), limits.max_query_length + 1)),
        )
    return (*_Scanner(text).scan(), _end_token(len(text)))


def lex(
    source: str | _TemplateLike,
    limits: Limits,
    params: Mapping[str, object] | None = None,
) -> QuerySource:
    """Tokenise a `str` query or a template; the front-end checks on a template happen here.

    `params` supplies a `str` query's `$name` values; a template ignores it (it carries its own).
    """
    if isinstance(source, str):
        return QuerySource(
            tokens=tokenize(source, limits),
            text=source,
            values=MappingProxyType({}) if params is None else params,
            labels=MappingProxyType({}),
            interpolations=frozenset(),
            template=False,
        )
    strings, interpolations = _template_parts(source)
    return _template_source(strings, interpolations, limits)


def _end_token(end: int) -> Token:
    return Token(TokenKind.EOF, "", (end, end))


def _count(count: int, noun: str) -> str:
    return f"{count} {noun}" if count == 1 else f"{count} {noun}s"


def _template_parts(
    source: _TemplateLike,
) -> tuple[tuple[str, ...], tuple[_InterpolationLike, ...]]:
    """The template's literal text and interpolations, after the structural shape check."""
    strings = tuple(source.strings)
    interpolations = tuple(source.interpolations)
    if len(strings) != len(interpolations) + 1:
        raise TypeError(
            "a template needs one more string than interpolations: "
            f"{_count(len(strings), 'string')} for "
            f"{_count(len(interpolations), 'interpolation')}"
        )
    for index, segment in enumerate(strings):
        if not isinstance(segment, str):
            raise TypeError(f"template string {index} must be a str, not {type(segment).__name__}")
    for index, interpolation in enumerate(interpolations):
        if not isinstance(interpolation, _InterpolationLike):
            raise TypeError(
                f"template interpolation {index} must have value, expression, conversion and "
                "format_spec"
            )
    return strings, interpolations


def _template_source(
    strings: tuple[str, ...], interpolations: tuple[_InterpolationLike, ...], limits: Limits
) -> QuerySource:
    """Scan a template's text segments around its value tokens, in rendered-text positions."""
    text, spans = _render(strings, interpolations)
    _check_length(strings, interpolations, text, limits)
    for index, interpolation in enumerate(interpolations):
        _check_interpolation(interpolation, spans[index], text)
    tokens: list[Token] = []
    values: dict[str, object] = {}
    labels: dict[str, str] = {}
    offset = 0
    for index, segment in enumerate(strings):
        tokens.extend(_Scanner(segment, document=text, base=offset).scan())
        offset += len(segment)
        if index < len(interpolations):
            name = str(index)
            label = text[spans[index][0] : spans[index][1]]
            values[name] = interpolations[index].value
            labels[name] = label
            tokens.append(Token(TokenKind.INTERPOLATION, label, spans[index], name))
            offset = spans[index][1]
    tokens.append(_end_token(len(text)))
    return QuerySource(
        tokens=tuple(tokens),
        text=text,
        values=MappingProxyType(values),
        labels=MappingProxyType(labels),
        interpolations=frozenset(spans),
        template=True,
    )


def _render(
    strings: tuple[str, ...], interpolations: tuple[_InterpolationLike, ...]
) -> tuple[str, tuple[Span, ...]]:
    """The text errors point into, and where each interpolation sits in it, as written."""
    parts: list[str] = []
    spans: list[Span] = []
    offset = 0
    for index, segment in enumerate(strings):
        parts.append(segment)
        offset += len(segment)
        if index < len(interpolations):
            written = _written(interpolations[index])
            parts.append(written)
            spans.append((offset, offset + len(written)))
            offset += len(written)
    return "".join(parts), tuple(spans)


def _written(interpolation: _InterpolationLike) -> str:
    """The interpolation exactly as the developer wrote it: `{expr}`, `{expr!r}`, `{expr:>5}`."""
    written = "{" + interpolation.expression
    if interpolation.conversion:
        written += "!" + interpolation.conversion
    if interpolation.format_spec:
        written += ":" + _format_spec(interpolation.format_spec)
    return written + "}"


def _format_spec(spec: object) -> str:
    """A format spec as text; a nested one (a Template) is shortened rather than imported."""
    return spec if isinstance(spec, str) else "\u2026"


def _check_length(
    strings: tuple[str, ...],
    interpolations: tuple[_InterpolationLike, ...],
    text: str,
    limits: Limits,
) -> None:
    """A template counts its joined text plus one character per interpolation slot."""
    counted = sum(len(segment) for segment in strings) + len(interpolations)
    if counted <= limits.max_query_length:
        return
    offset = min(_counted_offset(strings, interpolations, limits.max_query_length), len(text))
    raise LimitExceededError(
        f"query is {counted} characters; max_query_length is {limits.max_query_length}",
        query=text,
        span=(offset, min(len(text), offset + 1)),
    )


def _counted_offset(
    strings: tuple[str, ...], interpolations: tuple[_InterpolationLike, ...], limit: int
) -> int:
    """Where in the rendered text the counted length first passes `limit`."""
    counted = 0
    offset = 0
    for index, segment in enumerate(strings):
        if counted + len(segment) > limit:
            return offset + (limit - counted)
        counted += len(segment)
        offset += len(segment)
        if index < len(interpolations):
            if counted + 1 > limit:
                return offset
            counted += 1
            offset += len(interpolations[index].expression) + 2
    return offset


def _check_interpolation(interpolation: _InterpolationLike, span: Span, text: str) -> None:
    """An interpolation only ever joins the values: `{x!r}` and `{x:>5}` are rejected here."""
    written = text[span[0] : span[1]]
    expression_end = span[0] + 1 + len(interpolation.expression)
    hint = f"an interpolation is a value: write {{{interpolation.expression}}}"
    if interpolation.conversion:
        raise CypherSyntaxError(
            f"interpolation {written} cannot use a conversion",
            query=text,
            span=(expression_end, expression_end + 1 + len(interpolation.conversion)),
            hint=hint,
        )
    if interpolation.format_spec:
        spec = _format_spec(interpolation.format_spec)
        raise CypherSyntaxError(
            f"interpolation {written} cannot use a format spec",
            query=text,
            span=(expression_end, expression_end + 1 + len(spec)),
            hint=hint,
        )


class _Scanner:
    """A single-pass scanner over one text segment, reporting spans in the whole query."""

    def __init__(self, text: str, *, document: str | None = None, base: int = 0) -> None:
        self._text = text
        self._document = text if document is None else document
        self._base = base
        self._pos = 0
        self._tokens: list[Token] = []

    def scan(self) -> tuple[Token, ...]:
        while self._pos < len(self._text):
            char = self._text[self._pos]
            if char.isspace():
                self._pos += 1
            elif char == "/" and self._peek(1) == "/":
                self._skip_line_comment()
            elif char == "/" and self._peek(1) == "*":
                self._skip_block_comment()
            elif char == "'" or char == '"':
                self._string(char)
            elif char == "`":
                self._backtick_name(TokenKind.IDENT)
            elif char == "$":
                self._parameter()
            elif char in _DIGITS:
                self._number()
            elif char == "_" or char.isalpha():
                self._word()
            else:
                self._symbol()
        return tuple(self._tokens)

    def _peek(self, offset: int) -> str:
        index = self._pos + offset
        return self._text[index] if index < len(self._text) else ""

    def _emit(self, kind: TokenKind, start: int, value: int | float | str | None = None) -> None:
        span = (self._base + start, self._base + self._pos)
        self._tokens.append(Token(kind, self._text[start : self._pos], span, value))

    def _error(self, reason: str, start: int) -> CypherSyntaxError:
        span = (self._base + start, self._base + max(self._pos, start + 1))
        return CypherSyntaxError(reason, query=self._document, span=span)

    def _skip_line_comment(self) -> None:
        newline = self._text.find("\n", self._pos)
        self._pos = len(self._text) if newline == -1 else newline + 1

    def _skip_block_comment(self) -> None:
        start = self._pos
        close = self._text.find("*/", self._pos + 2)
        if close == -1:
            self._pos = len(self._text)
            raise self._error("unterminated comment", start)
        self._pos = close + 2

    def _string(self, quote: str) -> None:
        start = self._pos
        self._pos += 1
        decoded: list[str] = []
        while self._pos < len(self._text):
            char = self._text[self._pos]
            if char == quote:
                self._pos += 1
                self._emit(TokenKind.STRING, start, "".join(decoded))
                return
            if char == "\\":
                decoded.append(self._escape(start))
                continue
            decoded.append(char)
            self._pos += 1
        raise self._error("unterminated string", start)

    def _escape(self, string_start: int) -> str:
        escape_start = self._pos
        self._pos += 1
        char = self._peek(0)
        if char == "":
            raise self._error("unterminated string", string_start)
        if char == "u":
            digits = self._text[self._pos + 1 : self._pos + 5]
            if len(digits) != 4 or any(digit not in "0123456789abcdefABCDEF" for digit in digits):
                raise self._error("invalid \\u escape: expected four hex digits", escape_start)
            self._pos += 5
            return chr(int(digits, 16))
        if char in _SIMPLE_ESCAPES:
            self._pos += 1
            return _SIMPLE_ESCAPES[char]
        raise self._error(f"unknown escape sequence '\\{char}'", escape_start)

    def _backtick_name(self, kind: TokenKind, start: int | None = None) -> None:
        if start is None:
            start = self._pos
        self._pos += 1
        decoded: list[str] = []
        while self._pos < len(self._text):
            char = self._text[self._pos]
            if char == "`":
                if self._peek(1) == "`":
                    decoded.append("`")
                    self._pos += 2
                    continue
                self._pos += 1
                if not decoded:
                    raise self._error("empty name", start)
                self._emit(kind, start, "".join(decoded))
                return
            decoded.append(char)
            self._pos += 1
        raise self._error("unterminated name", start)

    def _parameter(self) -> None:
        start = self._pos
        self._pos += 1
        char = self._peek(0)
        if char == "`":
            self._backtick_name(TokenKind.PARAM, start)
            return
        if char == "" or not (char == "_" or char.isalpha()):
            raise self._error("expected a parameter name after '$'", start)
        name_start = self._pos
        while (char := self._peek(0)) and (char == "_" or char.isalnum()):
            self._pos += 1
        self._emit(TokenKind.PARAM, start, self._text[name_start : self._pos])

    def _number(self) -> None:
        start = self._pos
        while self._peek(0) in _DIGITS:
            self._pos += 1
        fractional = False
        if self._peek(0) == "." and self._peek(1) in _DIGITS:
            fractional = True
            self._pos += 1
            while self._peek(0) in _DIGITS:
                self._pos += 1
        if self._peek(0) in ("e", "E"):
            exponent_start = self._pos
            self._pos += 1
            if self._peek(0) in ("+", "-"):
                self._pos += 1
            if self._peek(0) in _DIGITS:
                fractional = True
                while self._peek(0) in _DIGITS:
                    self._pos += 1
            else:
                self._pos = exponent_start
        source = self._text[start : self._pos]
        if fractional:
            self._emit(TokenKind.FLOAT, start, float(source))
            return
        try:
            value = int(source)
        except ValueError:
            raise self._error("integer literal is out of range", start) from None
        self._emit(TokenKind.INTEGER, start, value)

    def _word(self) -> None:
        start = self._pos
        while (char := self._peek(0)) and (char == "_" or char.isalnum()):
            self._pos += 1
        word = self._text[start : self._pos]
        kind = TokenKind.KEYWORD if word.upper() in _KEYWORDS else TokenKind.IDENT
        self._emit(kind, start)

    def _symbol(self) -> None:
        start = self._pos
        pair = self._text[start : start + 2]
        kind = _TWO_CHAR.get(pair)
        if kind is not None:
            self._pos += 2
            self._emit(kind, start)
            return
        kind = _ONE_CHAR.get(self._text[start])
        if kind is None:
            raise self._error(f"unexpected character '{self._text[start]}'", start)
        self._pos += 1
        self._emit(kind, start)
