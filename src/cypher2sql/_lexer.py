"""Cypher text → tokens with source spans; owns `Limits.max_query_length`.

The scanner is single pass and never backtracks. Keywords are case-insensitive but keep their
source text, names are case-sensitive, and every token carries the half-open `[start, end)` span
that errors point at. String literals decode their escapes here; the parser never re-reads text.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum

from ._errors import CypherSyntaxError, LimitExceededError, Span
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


class TokenKind(StrEnum):
    """The lexical classes the parser dispatches on; symbols render as themselves."""

    IDENT = "identifier"
    KEYWORD = "keyword"
    INTEGER = "integer"
    FLOAT = "float"
    STRING = "string"
    PARAM = "parameter"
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
    NE = "<>"
    LT = "<"
    LE = "<="
    GT = ">"
    GE = ">="
    EOF = "end of query"


_TWO_CHAR: dict[str, TokenKind] = {"<>": TokenKind.NE, "<=": TokenKind.LE, ">=": TokenKind.GE}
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


def describe(token: Token) -> str:
    """How a token is named inside `found ...` in a syntax error."""
    return token.kind.value if token.kind is TokenKind.EOF else f"'{token.text}'"


def tokenize(text: str, limits: Limits) -> tuple[Token, ...]:
    """Tokenise `text`, refusing anything longer than `limits.max_query_length` first."""
    if len(text) > limits.max_query_length:
        raise LimitExceededError(
            f"query is {len(text)} characters; max_query_length is {limits.max_query_length}",
            query=text,
            span=(limits.max_query_length, min(len(text), limits.max_query_length + 1)),
        )
    return _Scanner(text).scan()


class _Scanner:
    """A single-pass scanner over one query text."""

    def __init__(self, text: str) -> None:
        self._text = text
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
        end = (len(self._text), len(self._text))
        self._tokens.append(Token(TokenKind.EOF, "", end))
        return tuple(self._tokens)

    def _peek(self, offset: int) -> str:
        index = self._pos + offset
        return self._text[index] if index < len(self._text) else ""

    def _emit(self, kind: TokenKind, start: int, value: int | float | str | None = None) -> None:
        span = (start, self._pos)
        self._tokens.append(Token(kind, self._text[start : self._pos], span, value))

    def _error(self, reason: str, start: int) -> CypherSyntaxError:
        return CypherSyntaxError(reason, query=self._text, span=(start, max(self._pos, start + 1)))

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
