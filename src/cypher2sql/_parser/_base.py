"""Parser state, token access and the grammar's fixed tables.

One parse carries its token stream, the source text every error points into, its `Limits` and its
current nesting depth; every unbounded recursion (parentheses, `NOT`, a list, an `EXISTS` body)
goes through `_nested`, so a long query raises `LimitExceededError` instead of exhausting the
stack. The keyword tables, hints and int64 bounds below are the vocabulary the rest of the package
reads, and a name token is decoded here once, so no later module reads token text its own way.
"""

from __future__ import annotations

from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from typing import cast

from cypher2sql._ast import (
    Comparison,
    LabelRef,
    Name,
    Param,
    Selector,
)
from cypher2sql._errors import (
    CypherSyntaxError,
    LimitExceededError,
    Span,
    UnsupportedCypherError,
    _limit_hint,
)
from cypher2sql._lexer import (
    Token,
    TokenKind,
    describe,
)
from cypher2sql._limits import Limits
from cypher2sql._unsupported import hint_for

_INT64_MIN = -(2**63)
_INT64_MAX = 2**63 - 1

_WITH_PATTERN_HINT = (
    "a pattern is a condition; filter with WHERE, and use EXISTS { MATCH ... } for a subquery"
)
_WITH_EXISTS_HINT = (
    "EXISTS is a condition; write it in WHERE, and list only whole variables in WITH"
)
_EXISTS_RETURN_HINT = (
    "drop RETURN and return an outer variable, or move that MATCH out of EXISTS if you need it"
)
_EXISTS_RETURN_LAST_HINT = (
    "move RETURN to the end of the EXISTS body, or drop it: it changes no answer"
)


@dataclass(frozen=True, slots=True)
class _RefusedClause:
    """One refused clause keyword: the construct the refusal names, and its table row."""

    construct: str
    key: str | None


#: Every clause keyword the parser refuses, how the refusal names it and the `_unsupported` table
#: row its documented hint comes from; a clause with no row (`USING`, `YIELD`, a misplaced
#: `LIMIT`) is refused without a hint.
_UNSUPPORTED_CLAUSES: dict[str, _RefusedClause] = {
    "CALL": _RefusedClause("CALL", "call"),
    "DELETE": _RefusedClause("DELETE", "write"),
    "DETACH": _RefusedClause("DETACH DELETE", "write"),
    "FOREACH": _RefusedClause("FOREACH", "foreach"),
    "LIMIT": _RefusedClause("LIMIT", None),
    "MERGE": _RefusedClause("MERGE", "write"),
    "ORDER": _RefusedClause("ORDER BY", None),
    "REMOVE": _RefusedClause("REMOVE", "write"),
    "SET": _RefusedClause("SET", "write"),
    "SKIP": _RefusedClause("SKIP", None),
    "UNION": _RefusedClause("UNION", "union"),
    "UNWIND": _RefusedClause("UNWIND", "unwind"),
    "USING": _RefusedClause("USING", None),
    "YIELD": _RefusedClause("YIELD", None),
}

_LITERAL_KEYWORDS = frozenset({"TRUE", "FALSE", "NULL"})
_AGGREGATE_FUNCTIONS = frozenset(
    {
        "AVG",
        "COLLECT",
        "COUNT",
        "MAX",
        "MIN",
        "PERCENTILECONT",
        "PERCENTILEDISC",
        "STDEV",
        "STDEVP",
        "SUM",
    }
)
_WITH_ITEM_HINT = hint_for("with-projection")
_WITH_ORDER_HINT = hint_for("with-order")
_ORDER_HINT = hint_for("order-by")
_RETURN_COMPREHENSION_HINT = hint_for("comprehension")
_PAGE_HINT = "write an integer literal or a $parameter, e.g. SKIP 10 or LIMIT $limit"
_CLAUSE_ORDER_HINT = "write RETURN v ORDER BY v SKIP n LIMIT n, in that order"
_ORDERING_CLAUSES = frozenset({"ORDER", "SKIP", "LIMIT"})
_OPERATOR_KEYWORDS = frozenset(
    {"AND", "OR", "XOR", "NOT", "IS", "IN", "STARTS", "ENDS", "CONTAINS"}
)
_ARITHMETIC = frozenset({TokenKind.PLUS, TokenKind.MINUS, TokenKind.STAR, TokenKind.SLASH})
_COMPARISONS: dict[TokenKind, Comparison] = {
    TokenKind.EQ: Comparison.EQ,
    TokenKind.NE: Comparison.NE,
    TokenKind.LT: Comparison.LT,
    TokenKind.LE: Comparison.LE,
    TokenKind.GT: Comparison.GT,
    TokenKind.GE: Comparison.GE,
}


def _token_name(token: Token) -> str:
    """The decoded name of a name token: backticked names carry their unescaped text."""
    return token.value if isinstance(token.value, str) else token.text


class _ParserBase:
    """One parse of one token stream; all state is per query."""

    def __init__(self, tokens: tuple[Token, ...], query: str, limits: Limits) -> None:
        self._tokens = tokens
        self._query = query
        self._limits = limits
        self._index = 0
        self._depth = 0

    # ---------------------------------------------------------------- token access

    def _peek(self, offset: int = 0) -> Token:
        return self._tokens[min(self._index + offset, len(self._tokens) - 1)]

    def _advance(self) -> Token:
        token = self._peek()
        if token.kind is not TokenKind.EOF:
            self._index += 1
        return token

    def _at_keyword(self, *words: str) -> bool:
        token = self._peek()
        return token.kind is TokenKind.KEYWORD and token.text.upper() in words

    def _syntax(self, reason: str, span: Span, *, hint: str | None = None) -> CypherSyntaxError:
        return CypherSyntaxError(reason, query=self._query, span=span, hint=hint)

    def _unsupported(
        self, token: Token, feature: str, *, hint: str | None = None
    ) -> UnsupportedCypherError:
        return UnsupportedCypherError(
            f"{feature} is not supported yet", query=self._query, span=token.span, hint=hint
        )

    def _unsupported_clause(self, token: Token) -> UnsupportedCypherError:
        """A refused clause keyword, carrying its documented construct's hint when it has one."""
        refusal = _UNSUPPORTED_CLAUSES[token.text.upper()]
        hint = hint_for(refusal.key) if refusal.key is not None else None
        return self._unsupported(token, refusal.construct, hint=hint)

    def _reject_named_path(self) -> None:
        """`MATCH p = …` and `CREATE p = …` bind a path name, which 0.1.0 does not compile."""
        first = self._peek()
        assignment = self._peek(1)
        if first.kind in (TokenKind.IDENT, TokenKind.KEYWORD) and assignment.kind is TokenKind.EQ:
            raise UnsupportedCypherError(
                "a named path is not supported yet",
                query=self._query,
                span=(first.span[0], assignment.span[1]),
                hint=hint_for("named-path"),
            )

    def _case_error(self, token: Token) -> UnsupportedCypherError:
        """`CASE` builds a value, which a key-set compiler does not project."""
        return UnsupportedCypherError(
            "CASE is not supported yet",
            query=self._query,
            span=token.span,
            hint=hint_for("case"),
        )

    def _expect(self, kind: TokenKind) -> Token:
        token = self._peek()
        if token.kind is not kind:
            raise self._syntax(f"expected {kind.value!r}, found {describe(token)}", token.span)
        return self._advance()

    def _name(self, what: str) -> Name:
        token = self._peek()
        if token.kind is TokenKind.INTERPOLATION:
            raise self._interpolation_in_name(token)
        if token.kind not in (TokenKind.IDENT, TokenKind.KEYWORD):
            raise self._syntax(f"expected {what}, found {describe(token)}", token.span)
        self._advance()
        return Name(_token_name(token), token.span)

    def _label_ref(self, what: str) -> LabelRef:
        """A label or type position: a literal name, or one `$param` compile-time selector."""
        token = self._peek()
        if token.kind is TokenKind.PARAM:
            self._advance()
            return Selector(Param(cast(str, token.value), token.span))
        return self._name(what)

    def _interpolation_in_name(self, token: Token) -> CypherSyntaxError:
        """An interpolation is a value; a label, type, property or variable is written as text."""
        return self._syntax("interpolations are values; names come from the query text", token.span)

    @contextmanager
    def _nested(self, span: Span) -> Iterator[None]:
        """Count one nesting level; the limit is a real bound, not a warning."""
        self._depth += 1
        try:
            if self._depth > self._limits.max_nesting:
                raise LimitExceededError(
                    f"nesting is deeper than max_nesting ({self._limits.max_nesting})",
                    query=self._query,
                    span=span,
                    hint=_limit_hint("max_nesting", "simplify the parentheses"),
                )
            yield
        finally:
            self._depth -= 1

    def _expect_keyword(self, word: str) -> Token:
        token = self._peek()
        if not self._at_keyword(word):
            raise self._syntax(f"expected {word}, found {describe(token)}", token.span)
        return self._advance()
