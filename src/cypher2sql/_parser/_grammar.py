"""Pattern elements, expressions and the pattern predicates an `EXISTS` body asks.

The grammar is one recursive cycle — a pattern's property map holds expressions, an expression may
be a pattern predicate or an `EXISTS` body, and that body holds patterns again — so these methods
stay in one class on top of `_base`; only the clauses above them add anything. A path is parsed
element by element and an expression by fixed precedence levels, and every construct this compiler
does not compile is refused here, by name, before the binder ever sees it.
"""

from __future__ import annotations

import math
from typing import cast

from cypher2sql._ast import (
    And,
    Cmp,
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
    Name,
    NodePat,
    Not,
    Or,
    Param,
    Path,
    PatternPredicate,
    Prop,
    PropEntry,
    Regex,
    RelPat,
    StringOp,
    StringPredicate,
    Var,
    Where,
    Xor,
)
from cypher2sql._errors import (
    CypherSyntaxError,
    UnsupportedCypherError,
    bounded_text,
)
from cypher2sql._lexer import (
    Token,
    TokenKind,
    describe,
)
from cypher2sql._unsupported import hint_for

from ._base import (
    _ARITHMETIC,
    _COMPARISONS,
    _EXISTS_RETURN_HINT,
    _EXISTS_RETURN_LAST_HINT,
    _INT64_MAX,
    _INT64_MIN,
    _LITERAL_KEYWORDS,
    _OPERATOR_KEYWORDS,
    _UNSUPPORTED_CLAUSES,
    _ParserBase,
    _token_name,
)


class _Grammar(_ParserBase):
    """The pattern, expression and `EXISTS` grammar; one class, because it is one cycle."""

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
        if self._list_is_comprehension():
            raise UnsupportedCypherError(
                "a list or pattern comprehension is not supported yet",
                query=self._query,
                span=opening.span,
                hint=hint_for("comprehension"),
            )
        items: list[Expr] = []
        with self._nested(opening.span):
            if self._peek().kind is not TokenKind.RBRACKET:
                items.append(self._expression())
                while self._peek().kind is TokenKind.COMMA:
                    self._advance()
                    items.append(self._expression())
            closing = self._expect(TokenKind.RBRACKET)
        return ListLit(tuple(items), (opening.span[0], closing.span[1]))

    def _list_is_comprehension(self) -> bool:
        """Whether the `[` just consumed opens `[head IN tail | projection]` or `[pattern | p]`.

        A pipe or a `WHERE` at the bracket's own depth is the comprehension marker; either can
        only belong to the list form, because the list items this compiler parses are expressions
        and never contain an unparenthesised pipe. This is a token scan, not a second parser,
        used only to name the construct before its head would fail as an ordinary expression.
        """
        depth = 0
        index = self._index
        while index < len(self._tokens):
            token = self._tokens[index]
            if token.kind in (TokenKind.LPAREN, TokenKind.LBRACKET, TokenKind.LBRACE):
                depth += 1
            elif token.kind in (TokenKind.RPAREN, TokenKind.RBRACKET, TokenKind.RBRACE):
                if token.kind is TokenKind.RBRACKET and depth == 0:
                    return False
                depth -= 1
            elif depth == 0 and (
                token.kind is TokenKind.PIPE
                or (token.kind is TokenKind.KEYWORD and token.text.upper() == "WHERE")
            ):
                return True
            elif token.kind is TokenKind.EOF:
                return False
            index += 1
        return False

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
            case TokenKind.LBRACE:
                raise UnsupportedCypherError(
                    "a map literal is not supported yet",
                    query=self._query,
                    span=token.span,
                    hint=hint_for("map-literal"),
                )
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
                if token.kind is TokenKind.KEYWORD and token.text.upper() == "CASE":
                    raise self._case_error(token)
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
                hint=hint_for("function-call"),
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
                f"{_UNSUPPORTED_CLAUSES[token.text.upper()].construct} inside EXISTS is not "
                "supported yet",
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
        self._reject_named_path()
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

    # ---------------------------------------------------------------- a WHERE clause

    def _where(self) -> Where:
        start = self._advance()
        expr = self._expression()
        return Where(expr, (start.span[0], expr.span[1]))
