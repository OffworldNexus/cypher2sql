"""Recursive-descent parser: tokens → AST; owns `Limits.max_nesting`.

Operator levels are fixed by precedence, `AND`/`OR`/`XOR` chains are built by loops into n-ary
nodes, and every unbounded recursion (parentheses, `NOT`) goes through a depth counter, so a long
query can never exhaust the stack: it raises `LimitExceededError` instead. The finished tree is
checked too, so mixed operator nesting cannot exceed the limit either.
"""

from __future__ import annotations

import math
from collections.abc import Iterator
from contextlib import contextmanager
from typing import Never, cast

from ._ast import (
    And,
    Clause,
    Cmp,
    Comparison,
    Create,
    Direction,
    ExistsMatch,
    ExistsSubquery,
    Expr,
    HasLabel,
    In,
    IsNull,
    LabelRef,
    Length,
    ListLit,
    Lit,
    Match,
    Name,
    NodePat,
    Not,
    Or,
    OrderItem,
    Page,
    Param,
    Path,
    PatternPredicate,
    Prop,
    PropEntry,
    Query,
    Regex,
    RelPat,
    Return,
    Selector,
    SortDirection,
    StringOp,
    StringPredicate,
    Var,
    Where,
    With,
    WithItem,
    Xor,
)
from ._errors import (
    CypherSyntaxError,
    LimitExceededError,
    Span,
    UnsupportedCypherError,
    bounded_text,
)
from ._lexer import Token, TokenKind, describe
from ._limits import Limits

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

_UNSUPPORTED_CLAUSES: dict[str, str] = {
    "CALL": "CALL",
    "DELETE": "DELETE",
    "DETACH": "DETACH DELETE",
    "FOREACH": "FOREACH",
    "LIMIT": "LIMIT",
    "MERGE": "MERGE",
    "ORDER": "ORDER BY",
    "REMOVE": "REMOVE",
    "SET": "SET",
    "SKIP": "SKIP",
    "UNION": "UNION",
    "UNWIND": "UNWIND",
    "USING": "USING",
    "YIELD": "YIELD",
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
_WITH_ITEM_HINT = "WITH keeps whole variables: list them, optionally renaming one with AS"
_WITH_ORDER_HINT = "filter with WHERE instead; a key set has no order or page in this compiler"
_ORDER_HINT = "the result is a key set: order by the variable RETURN names, e.g. ORDER BY o"
_RETURN_VALUE_HINT = "return the variable; its key columns are selected for you"
_RETURN_COMPREHENSION_HINT = (
    "ask the question with a pattern predicate or EXISTS { MATCH ... } in WHERE; "
    "then return the variable"
)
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


def parse(tokens: tuple[Token, ...], query: str, limits: Limits) -> Query:
    """Parse one token stream into a `Query`; `query` is the source text errors point into."""
    parsed = _Parser(tokens, query, limits).parse_query()
    for clause in parsed.clauses:
        if (
            isinstance(clause, Match | With)
            and clause.where is not None
            and _depth_of(clause.where.expr) > limits.max_nesting
        ):
            raise LimitExceededError(
                f"nesting is deeper than max_nesting ({limits.max_nesting})",
                query=query,
                span=clause.where.span,
            )
    return parsed


def _depth_of(expr: Expr) -> int:
    """Operator nesting of an expression: atoms are 0, each operator adds one level."""
    match expr:
        case Lit() | Param() | Var() | Prop():
            return 0
        case ListLit(items=items):
            return 1 + max((_depth_of(item) for item in items), default=0)
        case Cmp(left=left, right=right):
            return 1 + max(_depth_of(left), _depth_of(right))
        case In(left=left):
            return 1 + _depth_of(left)
        case StringPredicate(left=left, right=right) | Regex(left=left, pattern=right):
            return 1 + max(_depth_of(left), _depth_of(right))
        case And(items=items) | Or(items=items) | Xor(items=items):
            return 1 + max(_depth_of(item) for item in items)
        case Not(operand=operand) | IsNull(operand=operand):
            return 1 + _depth_of(operand)
        case HasLabel():
            return 1
        case PatternPredicate():
            return 1
        case ExistsSubquery(clauses=clauses):
            body = max(
                (_depth_of(clause.where.expr) for clause in clauses if clause.where is not None),
                default=0,
            )
            return 1 + body


def _token_name(token: Token) -> str:
    """The decoded name of a name token: backticked names carry their unescaped text."""
    return token.value if isinstance(token.value, str) else token.text


class _Parser:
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

    def _unsupported(self, token: Token, feature: str) -> UnsupportedCypherError:
        return UnsupportedCypherError(
            f"{feature} is not supported yet", query=self._query, span=token.span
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
                )
            yield
        finally:
            self._depth -= 1

    # ---------------------------------------------------------------- clauses

    def parse_query(self) -> Query:
        clauses: list[Clause] = []
        while self._peek().kind is not TokenKind.EOF:
            if self._at_keyword("MATCH", "OPTIONAL"):
                clauses.append(self._match())
            elif self._at_keyword("WITH"):
                clauses.append(self._with())
            elif self._at_keyword("CREATE"):
                clauses.append(self._create())
            elif self._at_keyword("RETURN"):
                clauses.append(self._return())
                break
            else:
                self._raise_clause_error()
        if not clauses or (
            not isinstance(clauses[-1], Return)
            and not any(isinstance(clause, Create) for clause in clauses)
        ):
            raise self._syntax("a query must end with RETURN", self._peek().span)
        trailing = self._peek()
        if trailing.kind is not TokenKind.EOF:
            if trailing.kind is TokenKind.KEYWORD and trailing.text.upper() in _UNSUPPORTED_CLAUSES:
                raise self._unsupported(trailing, _UNSUPPORTED_CLAUSES[trailing.text.upper()])
            raise self._syntax(f"expected end of query, found {describe(trailing)}", trailing.span)
        return Query(tuple(clauses), (0, len(self._query)))

    def _raise_clause_error(self) -> Never:
        token = self._peek()
        if token.kind is TokenKind.KEYWORD and token.text.upper() in _ORDERING_CLAUSES:
            raise self._syntax(
                f"{_UNSUPPORTED_CLAUSES[token.text.upper()]} must follow RETURN",
                token.span,
                hint="put ORDER BY, SKIP and LIMIT at the end of the query, after RETURN",
            )
        if token.kind is TokenKind.KEYWORD and token.text.upper() in _UNSUPPORTED_CLAUSES:
            raise self._unsupported(token, _UNSUPPORTED_CLAUSES[token.text.upper()])
        raise self._syntax(f"expected a clause, found {describe(token)}", token.span)

    def _match(self) -> Match:
        start = self._peek()
        optional = False
        if self._at_keyword("OPTIONAL"):
            self._advance()
            optional = True
            if not self._at_keyword("MATCH"):
                raise self._syntax(
                    f"expected MATCH after OPTIONAL, found {describe(self._peek())}",
                    self._peek().span,
                )
        self._advance()
        paths = tuple(self._paths())
        where = self._where() if self._at_keyword("WHERE") else None
        end = where.span[1] if where is not None else paths[-1].span[1]
        return Match(paths, where, optional, (start.span[0], end))

    def _create(self) -> Create:
        start = self._advance()
        paths = tuple(self._paths())
        return Create(paths, (start.span[0], paths[-1].span[1]))

    def _with(self) -> With:
        """`WITH [DISTINCT] var [AS name], ... [WHERE expression]`.

        Only whole variables survive a `WITH`: a projection, an aggregate, an ordering or a page
        would change what the result is, so each is refused by name before it reaches the binder.
        """
        start = self._advance()
        distinct = False
        if self._at_keyword("DISTINCT"):
            self._advance()
            distinct = True
        items = [self._with_item()]
        while self._peek().kind is TokenKind.COMMA:
            self._advance()
            items.append(self._with_item())
        self._reject_with_ordering()
        where = self._where() if self._at_keyword("WHERE") else None
        self._reject_with_ordering()
        end = where.span[1] if where is not None else items[-1].span[1]
        return With(tuple(items), where, distinct, (start.span[0], end))

    def _with_item(self) -> WithItem:
        token = self._peek()
        if token.kind is TokenKind.STAR:
            raise UnsupportedCypherError(
                "WITH * is not supported yet",
                query=self._query,
                span=token.span,
                hint=_WITH_ITEM_HINT,
            )
        if self._at_keyword("EXISTS") and self._peek(1).kind is TokenKind.LBRACE:
            raise UnsupportedCypherError(
                "a pattern expression in WITH is not supported yet",
                query=self._query,
                span=(token.span[0], self._peek(1).span[1]),
                hint=_WITH_EXISTS_HINT,
            )
        var = self._name("a variable")
        if self._peek().kind is TokenKind.LPAREN:
            feature = (
                "aggregation in WITH"
                if var.text.upper() in _AGGREGATE_FUNCTIONS
                else "a function call in WITH"
            )
            raise UnsupportedCypherError(
                f"{feature} is not supported yet",
                query=self._query,
                span=var.span,
                hint=_WITH_ITEM_HINT,
            )
        if self._peek().kind is TokenKind.DOT:
            self._advance()
            key = self._name("a property name")
            raise UnsupportedCypherError(
                "projecting a property in WITH is not supported yet",
                query=self._query,
                span=(var.span[0], key.span[1]),
                hint="keep the variable itself and compare its property in WHERE",
            )
        alias = None
        if self._at_keyword("AS"):
            self._advance()
            alias = self._name("a variable")
        end = alias.span[1] if alias is not None else var.span[1]
        return WithItem(var, alias, (var.span[0], end))

    def _reject_with_ordering(self) -> None:
        """`ORDER BY`/`SKIP`/`LIMIT` after `WITH` are out of the subset, with the reason."""
        token = self._peek()
        for word in ("ORDER", "SKIP", "LIMIT"):
            if self._at_keyword(word):
                raise UnsupportedCypherError(
                    f"{_UNSUPPORTED_CLAUSES[word]} in WITH is not supported yet",
                    query=self._query,
                    span=token.span,
                    hint=_WITH_ORDER_HINT,
                )

    def _return(self) -> Return:
        """`RETURN [DISTINCT] var [ORDER BY var [ASC|DESC]] [SKIP operand] [LIMIT operand]`.

        The ordering item and the two page operands are parsed here, but only the binder decides
        whether the ordering names the returned variable and whether a page value is a
        non-negative integer. `ORDER BY` of a property, a function or any other expression is
        refused here, with the reason, before it can reach the binder as a value.
        """
        start = self._advance()
        distinct = False
        if self._at_keyword("DISTINCT"):
            self._advance()
            distinct = True
        if self._peek().kind is TokenKind.STAR:
            raise self._unsupported(self._peek(), "RETURN *")
        if self._peek().kind is TokenKind.LBRACKET:
            opening = self._peek()
            raise UnsupportedCypherError(
                "returning a list or a comprehension is not supported yet",
                query=self._query,
                span=opening.span,
                hint=_RETURN_COMPREHENSION_HINT,
            )
        var = self._name("a variable")
        trailing = self._peek()
        if trailing.kind is TokenKind.LPAREN:
            feature = (
                "aggregation" if var.text.upper() in _AGGREGATE_FUNCTIONS else "a function call"
            )
            raise UnsupportedCypherError(
                f"{feature} is not supported yet",
                query=self._query,
                span=(var.span[0], trailing.span[1]),
                hint=_RETURN_VALUE_HINT,
            )
        if trailing.kind is TokenKind.LBRACKET:
            # `p[0]` and `p[0..2]`: a key set has no elements, so indexing is refused here
            # rather than falling through to the trailing-token syntax error.
            raise UnsupportedCypherError(
                "list indexing is not supported yet",
                query=self._query,
                span=(var.span[0], trailing.span[1]),
                hint=_RETURN_VALUE_HINT,
            )
        if trailing.kind is TokenKind.DOT:
            self._advance()
            property_name = self._name("a property name")
            raise UnsupportedCypherError(
                "returning a property is not supported yet",
                query=self._query,
                span=(var.span[0], property_name.span[1]),
                hint="return the node variable; its key columns are selected for you",
            )
        if trailing.kind is TokenKind.COMMA:
            raise self._unsupported(trailing, "returning several values")
        order = self._order() if self._at_keyword("ORDER") else None
        skip = self._page("SKIP") if self._at_keyword("SKIP") else None
        limit = self._page("LIMIT") if self._at_keyword("LIMIT") else None
        self._reject_page_misplacement(limit=limit is not None)
        end = var.span[1]
        for parsed in (order, skip, limit):
            if parsed is not None:
                end = parsed.span[1]
        return Return(var, distinct, order, skip, limit, (start.span[0], end))

    def _order(self) -> OrderItem:
        """`ORDER BY var [ASC|DESC]`: one bare variable, never a property or expression."""
        start = self._advance()
        self._expect_keyword("BY")
        token = self._peek()
        if token.kind is TokenKind.EOF or (
            token.kind is TokenKind.KEYWORD and token.text.upper() in {"ORDER", "SKIP", "LIMIT"}
        ):
            raise self._syntax(
                f"ORDER BY needs the returned variable after it, found {describe(token)}",
                token.span,
                hint=_ORDER_HINT,
            )
        if not self._starts_order_name(token):
            raise UnsupportedCypherError(
                "ordering by an expression is not supported yet",
                query=self._query,
                span=token.span,
                hint=_ORDER_HINT,
            )
        var = self._name("the returned variable")
        if self._peek().kind is TokenKind.DOT:
            self._advance()
            key = self._name("a property name")
            raise UnsupportedCypherError(
                "ordering by a property is not supported yet",
                query=self._query,
                span=(var.span[0], key.span[1]),
                hint=_ORDER_HINT,
            )
        if self._peek().kind is TokenKind.LPAREN:
            raise UnsupportedCypherError(
                "a function call is not supported yet",
                query=self._query,
                span=(var.span[0], self._peek().span[1]),
                hint=_ORDER_HINT,
            )
        direction = SortDirection.ASC
        end = var.span[1]
        direction_token = self._peek()
        written = direction_token.text.upper()
        if written == "ASC":
            end = self._advance().span[1]
        elif written == "DESC":
            self._advance()
            direction = SortDirection.DESC
            end = direction_token.span[1]
        elif written in ("ASCENDING", "DESCENDING"):
            raise self._syntax(
                f"write {'ASC' if written == 'ASCENDING' else 'DESC'} for the direction, "
                f"found {describe(direction_token)}",
                direction_token.span,
                hint="only ASC and DESC are compiled, in that spelling",
            )
        trailing = self._peek()
        if trailing.kind is TokenKind.COMMA:
            raise UnsupportedCypherError(
                "ordering by several values is not supported yet",
                query=self._query,
                span=trailing.span,
                hint=_ORDER_HINT,
            )
        if self._at_keyword("ORDER"):
            raise self._syntax(
                "ORDER BY may appear only once", trailing.span, hint=_CLAUSE_ORDER_HINT
            )
        if trailing.kind is not TokenKind.EOF and not self._at_keyword("SKIP", "LIMIT"):
            raise UnsupportedCypherError(
                "ordering by an expression is not supported yet",
                query=self._query,
                span=(start.span[0], trailing.span[1]),
                hint=_ORDER_HINT,
            )
        return OrderItem(var, direction, (start.span[0], end))

    def _starts_order_name(self, token: Token) -> bool:
        """Whether the token after `ORDER BY` can open the one variable an order item names."""
        if token.kind is TokenKind.KEYWORD and (
            token.text.upper() in _LITERAL_KEYWORDS or token.text.upper() in _OPERATOR_KEYWORDS
        ):
            return False
        return token.kind in (TokenKind.IDENT, TokenKind.KEYWORD)

    def _page(self, keyword: str) -> Page:
        """`SKIP`/`LIMIT` with an integer literal or a `$param`; a negative literal is parsed.

        A literal above `2^63-1` is refused here, naming the clause; a negative literal is kept
        so the binder can refuse it by name ("SKIP must be a non-negative integer") instead of a
        syntax error about a missing value. Every other operand shape is refused here, with the
        shape that was written.
        """
        start = self._advance()
        token = self._peek()
        value: Lit | Param
        if token.kind is TokenKind.INTEGER:
            self._advance()
            value = self._page_literal(keyword, token, sign=1)
        elif token.kind is TokenKind.MINUS and self._peek(1).kind is TokenKind.INTEGER:
            minus = self._advance()
            number = self._advance()
            literal = self._page_literal(keyword, number, sign=-1)
            value = Lit(literal.value, (minus.span[0], number.span[1]))
        elif token.kind in (TokenKind.PARAM, TokenKind.INTERPOLATION):
            self._advance()
            value = Param(cast(str, token.value), token.span)
        else:
            raise self._syntax(
                f"{keyword} must be an integer literal or a $parameter, found {describe(token)}",
                token.span,
                hint=_PAGE_HINT,
            )
        return Page(keyword, value, (start.span[0], value.span[1]))

    def _page_literal(self, keyword: str, token: Token, *, sign: int) -> Lit:
        """One page literal, refused at parse when it is above the `bigint` range."""
        value = cast(int, token.value) * sign
        if value > _INT64_MAX:
            raise self._syntax(
                f"{keyword} must be an integer in 0 … 2^63-1",
                token.span,
                hint="leave SKIP or LIMIT out instead of paging beyond bigint",
            )
        return Lit(value, token.span)

    def _reject_page_misplacement(self, *, limit: bool) -> None:
        """`ORDER BY`, `SKIP` and `LIMIT` appear once each, in that order, after `RETURN`."""
        token = self._peek()
        if self._at_keyword("ORDER"):
            raise self._syntax(
                "ORDER BY must come before SKIP and LIMIT",
                token.span,
                hint=_CLAUSE_ORDER_HINT,
            )
        if self._at_keyword("SKIP"):
            raise self._syntax(
                "SKIP must come before LIMIT" if limit else "SKIP may appear only once", token.span
            )
        if self._at_keyword("LIMIT"):
            raise self._syntax("LIMIT may appear only once", token.span)

    def _where(self) -> Where:
        start = self._advance()
        expr = self._expression()
        return Where(expr, (start.span[0], expr.span[1]))

    # ---------------------------------------------------------------- patterns

    def _paths(self) -> list[Path]:
        paths = [self._path()]
        while self._peek().kind is TokenKind.COMMA:
            self._advance()
            paths.append(self._path())
        return paths

    def _path(self) -> Path:
        elements: list[NodePat | RelPat] = [self._node_pattern()]
        while self._peek().kind in (TokenKind.MINUS, TokenKind.LT):
            elements.append(self._relationship())
            elements.append(self._node_pattern())
        return Path(tuple(elements), (elements[0].span[0], elements[-1].span[1]))

    def _relationship(self) -> RelPat:
        """`--`, `-->`, `<--`, `-[...]-`, `-[...]->`, `<-...]-` or a bounded `*a..b` length."""
        opening = self._peek()
        left = opening.kind is TokenKind.LT
        if left:
            self._advance()
            self._expect(TokenKind.MINUS)
        else:
            self._expect(TokenKind.MINUS)
        var: Name | None = None
        types: tuple[LabelRef, ...] = ()
        length: Length | None = None
        props: tuple[PropEntry, ...] = ()
        if self._peek().kind is TokenKind.LBRACKET:
            self._advance()
            if self._peek().kind is TokenKind.INTERPOLATION:
                raise self._interpolation_in_name(self._peek())
            if self._peek().kind in (TokenKind.IDENT, TokenKind.KEYWORD):
                var = self._name("a relationship variable")
            if self._peek().kind is TokenKind.COLON:
                self._advance()
                types = (self._label_ref("a relationship type"),)
                if self._peek().kind is TokenKind.PIPE:
                    raise self._unsupported(self._peek(), "a relationship with several types")
            if self._peek().kind is TokenKind.STAR:
                length = self._length()
            if self._peek().kind is TokenKind.LBRACE:
                props = self._property_map()
            self._expect(TokenKind.RBRACKET)
            self._expect(TokenKind.MINUS)
        else:
            self._expect(TokenKind.MINUS)
        right = False
        if self._peek().kind is TokenKind.GT:
            self._advance()
            right = True
        if left and right:
            raise self._syntax(
                "a relationship cannot point both ways", (opening.span[0], opening.span[1])
            )
        if left:
            direction = Direction.IN
        elif right:
            direction = Direction.OUT
        else:
            direction = Direction.BOTH
        return RelPat(
            var, types, direction, length, props, (opening.span[0], self._previous().span[1])
        )

    def _length(self) -> Length:
        """`*`, `*a`, `*a..b`, `*..b`, `*a..`, parsed into two hop bounds.

        A bound is structure, never a value: it must be integer text, so a `$param` or an
        interpolation here is a syntax error, and an integer outside int64 is refused by name.
        """
        star = self._advance()
        minimum = 1
        maximum: int | None = None
        last = star
        if self._peek().kind is TokenKind.INTEGER:
            token = self._advance()
            minimum = self._length_int(token)
            maximum = minimum
            last = token
        else:
            self._reject_length_token()
        if self._peek().kind is TokenKind.DOT and self._peek(1).kind is TokenKind.DOT:
            self._advance()
            last = self._advance()
            maximum = None
            if self._peek().kind is TokenKind.INTEGER:
                token = self._advance()
                maximum = self._length_int(token)
                last = token
            else:
                self._reject_length_token()
        return Length(minimum, maximum, (star.span[0], last.span[1]))

    def _reject_length_token(self) -> None:
        """Whatever is not an integer bound is a syntax error with its own reason."""
        token = self._peek()
        if token.kind in (TokenKind.PARAM, TokenKind.INTERPOLATION):
            raise self._syntax(
                "a path length must be written as a number; a $parameter cannot supply it",
                token.span,
            )
        if token.kind is TokenKind.MINUS:
            raise self._syntax("a path length must be a non-negative integer", token.span)
        if token.kind is TokenKind.FLOAT:
            raise self._syntax("a path length must be an integer", token.span)

    def _length_int(self, token: Token) -> int:
        """A hop bound is a real int64; an out-of-range literal is named, never echoed whole."""
        value = cast(int, token.value)
        if not 0 <= value <= _INT64_MAX:
            raise self._syntax(
                f"path length {bounded_text(token.text)} is out of range", token.span
            )
        return value

    def _previous(self) -> Token:
        return self._tokens[self._index - 1]

    def _node_pattern(self) -> NodePat:
        opening = self._expect(TokenKind.LPAREN)
        if self._peek().kind is TokenKind.INTERPOLATION:
            raise self._interpolation_in_name(self._peek())
        var = (
            self._name("a variable")
            if self._peek().kind
            in (
                TokenKind.IDENT,
                TokenKind.KEYWORD,
            )
            else None
        )
        labels: list[LabelRef] = []
        while self._peek().kind is TokenKind.COLON:
            self._advance()
            labels.append(self._label_ref("a label"))
        props = self._property_map() if self._peek().kind is TokenKind.LBRACE else ()
        closing = self._expect(TokenKind.RPAREN)
        return NodePat(var, tuple(labels), props, (opening.span[0], closing.span[1]))

    def _property_map(self) -> tuple[PropEntry, ...]:
        self._expect(TokenKind.LBRACE)
        entries: list[PropEntry] = []
        while self._peek().kind is not TokenKind.RBRACE:
            key = self._name("a property name")
            self._expect(TokenKind.COLON)
            value = self._expression()
            entries.append(PropEntry(key, value, (key.span[0], value.span[1])))
            if self._peek().kind is not TokenKind.COMMA:
                break
            self._advance()
            if self._peek().kind is TokenKind.RBRACE:
                raise self._syntax(
                    f"expected a property name, found {describe(self._peek())}",
                    self._peek().span,
                )
        self._expect(TokenKind.RBRACE)
        return tuple(entries)

    # ---------------------------------------------------------------- expressions

    def _expression(self) -> Expr:
        return self._or_expression()

    def _or_expression(self) -> Expr:
        items = [self._xor_expression()]
        while self._at_keyword("OR"):
            self._advance()
            items.append(self._xor_expression())
        if len(items) == 1:
            return items[0]
        return Or(tuple(items), (items[0].span[0], items[-1].span[1]))

    def _xor_expression(self) -> Expr:
        items = [self._and_expression()]
        while self._at_keyword("XOR"):
            self._advance()
            items.append(self._and_expression())
        if len(items) == 1:
            return items[0]
        return Xor(tuple(items), (items[0].span[0], items[-1].span[1]))

    def _and_expression(self) -> Expr:
        items = [self._not_expression()]
        while self._at_keyword("AND"):
            self._advance()
            items.append(self._not_expression())
        if len(items) == 1:
            return items[0]
        return And(tuple(items), (items[0].span[0], items[-1].span[1]))

    def _not_expression(self) -> Expr:
        if self._at_keyword("NOT"):
            token = self._advance()
            with self._nested(token.span):
                operand = self._not_expression()
            return Not(operand, (token.span[0], operand.span[1]))
        return self._comparison()

    def _comparison(self) -> Expr:
        left = self._primary()
        if self._peek().kind in _ARITHMETIC:
            raise self._unsupported(self._peek(), "arithmetic")
        matched = self._predicate_tail(left)
        if matched is not left:
            left = matched
        else:
            op = _COMPARISONS.get(self._peek().kind)
            if op is not None:
                operator = self._advance()
                right = self._primary()
                left = Cmp(op, left, right, operator.span, (left.span[0], right.span[1]))
            elif isinstance(left, Var) and self._peek().kind is TokenKind.COLON:
                self._advance()
                label = self._name("a label")
                left = HasLabel(left, label, (left.span[0], label.span[1]))
        if self._at_keyword("IS"):
            self._advance()
            negated = False
            if self._at_keyword("NOT"):
                self._advance()
                negated = True
            closing = self._expect_keyword("NULL")
            return IsNull(left, negated, (left.span[0], closing.span[1]))
        return left

    def _predicate_tail(self, left: Expr) -> Expr:
        """The infix predicates that may follow one operand: `IN`, the three string ones, `=~`.

        Cypher binds them tighter than `=`; this compiler accepts one of them per operand, which
        is every shape a key set filters with, and never chains two into one condition.
        """
        if self._at_keyword("IN"):
            return self._in(left)
        if self._at_keyword("STARTS", "ENDS", "CONTAINS"):
            return self._string_predicate(left)
        if self._peek().kind is TokenKind.REGEX:
            operator = self._advance()
            pattern = self._primary()
            return Regex(left, pattern, operator.span, (left.span[0], pattern.span[1]))
        return left

    def _in(self, left: Expr) -> In:
        """`left IN [items]` or `left IN $parameter`; the list itself is always one token."""
        operator = self._advance()
        token = self._peek()
        if token.kind is TokenKind.LBRACKET:
            items: ListLit | Param = self._list_literal()
        elif token.kind in (TokenKind.PARAM, TokenKind.INTERPOLATION):
            self._advance()
            items = Param(cast(str, token.value), token.span)
        else:
            raise self._syntax(
                f"expected a list literal or a $parameter after IN, found {describe(token)}",
                token.span,
            )
        return In(left, items, operator.span, (left.span[0], items.span[1]))

    def _list_literal(self) -> ListLit:
        """`[item, ...]`, possibly empty; each item is an expression this compiler can bind."""
        opening = self._expect(TokenKind.LBRACKET)
        items: list[Expr] = []
        with self._nested(opening.span):
            if self._peek().kind is not TokenKind.RBRACKET:
                items.append(self._expression())
                while self._peek().kind is TokenKind.COMMA:
                    self._advance()
                    items.append(self._expression())
            closing = self._expect(TokenKind.RBRACKET)
        return ListLit(tuple(items), (opening.span[0], closing.span[1]))

    def _string_predicate(self, left: Expr) -> StringPredicate:
        """`STARTS WITH`, `ENDS WITH` and `CONTAINS`, each taking one operand."""
        token = self._advance()
        word = token.text.upper()
        match word:
            case "CONTAINS":
                op = StringOp.CONTAINS
            case "STARTS" | "ENDS":
                self._expect_keyword("WITH")
                op = StringOp.STARTS_WITH if word == "STARTS" else StringOp.ENDS_WITH
            case _:
                raise AssertionError(f"internal error: {word} is not a string predicate")
        right = self._primary()
        return StringPredicate(op, left, right, token.span, (left.span[0], right.span[1]))

    def _expect_keyword(self, word: str) -> Token:
        token = self._peek()
        if not self._at_keyword(word):
            raise self._syntax(f"expected {word}, found {describe(token)}", token.span)
        return self._advance()

    def _primary(self) -> Expr:
        token = self._peek()
        match token.kind:
            case TokenKind.INTEGER:
                self._advance()
                return Lit(self._integer(token), token.span)
            case TokenKind.FLOAT:
                self._advance()
                return Lit(self._float(token), token.span)
            case TokenKind.STRING:
                self._advance()
                return Lit(cast(str, token.value), token.span)
            case TokenKind.PARAM:
                self._advance()
                return Param(cast(str, token.value), token.span)
            case TokenKind.INTERPOLATION:
                self._advance()
                return Param(cast(str, token.value), token.span)
            case TokenKind.LBRACKET:
                return self._list_literal()
            case TokenKind.MINUS:
                return self._negative_number()
            case TokenKind.LPAREN:
                if self._starts_path():
                    return self._pattern_predicate()
                self._advance()
                with self._nested(token.span):
                    inner = self._expression()
                self._expect(TokenKind.RPAREN)
                return inner
            case TokenKind.IDENT | TokenKind.KEYWORD:
                if token.kind is TokenKind.KEYWORD and token.text.upper() in _LITERAL_KEYWORDS:
                    self._advance()
                    return Lit(self._literal_keyword(token), token.span)
                if (
                    token.kind is TokenKind.KEYWORD
                    and token.text.upper() == "EXISTS"
                    and self._peek(1).kind is TokenKind.LBRACE
                ):
                    return self._exists_subquery()
                if token.kind is TokenKind.KEYWORD and token.text.upper() in _OPERATOR_KEYWORDS:
                    raise self._syntax(f"expected a value, found {describe(token)}", token.span)
                return self._var_or_property()
            case _:
                raise self._syntax(f"expected a value, found {describe(token)}", token.span)

    def _negative_number(self) -> Expr:
        minus = self._advance()
        token = self._peek()
        if token.kind is TokenKind.INTEGER:
            self._advance()
            return Lit(self._integer(token, sign=-1), (minus.span[0], token.span[1]))
        if token.kind is TokenKind.FLOAT:
            self._advance()
            return Lit(-self._float(token), (minus.span[0], token.span[1]))
        raise self._syntax(f"expected a number, found {describe(token)}", token.span)

    def _float(self, token: Token) -> float:
        value = cast(float, token.value)
        if math.isinf(value):
            raise self._syntax("float literal is out of range", token.span)
        return value

    def _integer(self, token: Token, *, sign: int = 1) -> int:
        value = cast(int, token.value) * sign
        if not _INT64_MIN <= value <= _INT64_MAX:
            raise self._syntax("integer literal is out of range", token.span)
        return value

    def _literal_keyword(self, token: Token) -> bool | None:
        match token.text.upper():
            case "TRUE":
                return True
            case "FALSE":
                return False
            case _:
                return None

    def _var_or_property(self) -> Expr:
        token = self._advance()
        owner = _token_name(token)
        if self._peek().kind is TokenKind.LPAREN:
            raise UnsupportedCypherError(
                "a function call is not supported yet",
                query=self._query,
                span=(token.span[0], self._peek().span[1]),
                hint="filter with comparisons, AND/OR/NOT, IS [NOT] NULL and pattern predicates; "
                "function calls and aggregates are not supported",
            )
        if self._peek().kind is not TokenKind.DOT:
            return Var(owner, token.span)
        self._advance()
        key = self._name("a property name")
        return Prop(owner, key.text, key.span, (token.span[0], key.span[1]))

    # ---------------------------------------------------------------- patterns in WHERE

    def _starts_path(self) -> bool:
        """Whether the `(` at the cursor opens a pattern path rather than a parenthesised value.

        Only a node pattern followed by a relationship starts one: `(n)-->(m)`, `(n)-[:T]->()`,
        `(n)<-[:T]-(m)`. Everything else — `(a = b)`, `(a) - 1` — stays an expression, so an
        arithmetic operator keeps its own teaching error.
        """
        depth = 0
        index = self._index
        while index < len(self._tokens):
            token = self._tokens[index]
            if token.kind is TokenKind.LPAREN:
                depth += 1
            elif token.kind is TokenKind.RPAREN:
                depth -= 1
                if depth == 0:
                    return self._continues_pattern(index + 1)
            elif token.kind is TokenKind.EOF:
                return False
            index += 1
        return False

    def _continues_pattern(self, index: int) -> bool:
        """Whether the token after a node pattern's `)` opens a relationship."""
        if index >= len(self._tokens):
            return False
        token = self._tokens[index]
        following = self._tokens[index + 1] if index + 1 < len(self._tokens) else None
        if token.kind is TokenKind.MINUS:
            return following is not None and following.kind in (
                TokenKind.MINUS,
                TokenKind.LBRACKET,
                TokenKind.GT,
            )
        if token.kind is TokenKind.LT:
            return following is not None and following.kind is TokenKind.MINUS
        return False

    def _pattern_predicate(self) -> PatternPredicate:
        """`(n)-[:T]->()` inside a `WHERE`: one path, asked as a condition."""
        start = self._peek()
        path = self._path()
        return PatternPredicate(path, (start.span[0], path.span[1]))

    def _exists_subquery(self) -> ExistsSubquery:
        """`EXISTS { [MATCH] paths [WHERE ...] ... [RETURN <literal>] }`.

        Every clause of the body is a pattern the subquery requires; an optional trailing
        `RETURN <literal>` is read and dropped, because an `EXISTS` body only asks whether a row
        exists. Anything that would change the answer (an aggregate, a projection, `WITH`, a
        write, another clause) is refused here, in the subquery's own words.
        """
        start = self._advance()
        self._expect(TokenKind.LBRACE)
        clauses: list[ExistsMatch] = []
        with self._nested(start.span):
            while self._peek().kind is not TokenKind.RBRACE:
                clause = self._exists_clause()
                if clause is not None:
                    clauses.append(clause)
                elif self._peek().kind is not TokenKind.RBRACE:
                    raise CypherSyntaxError(
                        "RETURN must be the last clause of an EXISTS body",
                        query=self._query,
                        span=self._peek().span,
                        hint=_EXISTS_RETURN_LAST_HINT,
                    )
            if not clauses:
                raise self._syntax("expected a pattern or MATCH inside EXISTS", self._peek().span)
            closing = self._expect(TokenKind.RBRACE)
        return ExistsSubquery(tuple(clauses), (start.span[0], closing.span[1]))

    def _exists_clause(self) -> ExistsMatch | None:
        """One pattern clause of a subquery body, or `None` for the dropped literal `RETURN`."""
        token = self._peek()
        if self._at_keyword("OPTIONAL"):
            raise UnsupportedCypherError(
                "OPTIONAL MATCH inside EXISTS is not supported yet",
                query=self._query,
                span=token.span,
                hint="a subquery asks whether a row exists; an optional side cannot change that",
            )
        if self._at_keyword("MATCH"):
            start = self._advance()
            return self._exists_match(start.span[0])
        if self._at_keyword("RETURN"):
            self._exists_return()
            return None
        if token.kind is TokenKind.LPAREN:
            return self._exists_match(token.span[0])
        if token.kind is TokenKind.KEYWORD and token.text.upper() in _UNSUPPORTED_CLAUSES:
            raise UnsupportedCypherError(
                f"{_UNSUPPORTED_CLAUSES[token.text.upper()]} inside EXISTS is not supported yet",
                query=self._query,
                span=token.span,
                hint="an EXISTS body may contain MATCH and WHERE only",
            )
        if self._at_keyword("WITH"):
            raise UnsupportedCypherError(
                "WITH inside EXISTS is not supported yet",
                query=self._query,
                span=token.span,
                hint="filter with WHERE; a subquery has no variable scope of its own to project",
            )
        raise self._syntax(
            f"expected a pattern, MATCH or RETURN, found {describe(token)}", token.span
        )

    def _exists_match(self, start: int) -> ExistsMatch:
        if self._peek().kind is not TokenKind.LPAREN:
            raise self._syntax(
                f"expected a pattern, found {describe(self._peek())}", self._peek().span
            )
        paths = tuple(self._paths())
        where = self._where() if self._at_keyword("WHERE") else None
        end = where.span[1] if where is not None else paths[-1].span[1]
        return ExistsMatch(paths, where, (start, end))

    def _exists_return(self) -> None:
        """`RETURN <literal>` in an `EXISTS` body: read, then dropped (it changes no answer).

        The body returns no value, so anything that is not one literal is refused here, with the
        `RETURN`'s own hint: an expression such as `1 + 1`, `NOT true` or a list would otherwise
        fall through to the expression parser's WHERE-shaped error and lose the reason.
        """
        self._advance()
        token = self._peek()
        if token.kind in (TokenKind.IDENT, TokenKind.KEYWORD) and (
            self._peek(1).kind is TokenKind.LPAREN
        ):
            raise UnsupportedCypherError(
                "a function call is not supported yet",
                query=self._query,
                span=(token.span[0], self._peek(1).span[1]),
                hint=_EXISTS_RETURN_HINT,
            )
        if not self._starts_literal(token):
            raise UnsupportedCypherError(
                "only a literal may be returned inside EXISTS",
                query=self._query,
                span=token.span,
                hint=_EXISTS_RETURN_HINT,
            )
        try:
            expr = self._expression()
        except UnsupportedCypherError as error:
            raise UnsupportedCypherError(
                "only a literal may be returned inside EXISTS",
                query=self._query,
                span=error.span,
                hint=_EXISTS_RETURN_HINT,
            ) from None
        if not isinstance(expr, Lit):
            raise UnsupportedCypherError(
                "only a literal may be returned inside EXISTS",
                query=self._query,
                span=expr.span,
                hint=_EXISTS_RETURN_HINT,
            )

    def _starts_literal(self, token: Token) -> bool:
        """Whether `token` opens a literal and nothing else: a number, string, sign or keyword.

        `-` is included because a negative number is one literal; `(` is not, so `(1)`, `(n)` and a
        pattern all reach the `RETURN`'s own refusal instead of the expression parser's.
        """
        if token.kind in (TokenKind.INTEGER, TokenKind.FLOAT, TokenKind.STRING, TokenKind.MINUS):
            return True
        return token.kind is TokenKind.KEYWORD and token.text.upper() in _LITERAL_KEYWORDS
