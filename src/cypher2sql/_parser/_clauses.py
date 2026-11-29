"""The clauses in written order: `MATCH`, `OPTIONAL MATCH`, `WITH`, `CREATE` and `RETURN`.

`parse_query` walks the stream clause by clause and refuses a query that does not end with
`RETURN` (or a `CREATE`) or that continues past the last clause, naming the clause that would have
to move. `RETURN`'s ordering and its page are parsed here but decided by the binder — an ordering
of anything but the returned variable, a page that is not an integer literal, and a repeated
clause are refused before they can reach it.
"""

from __future__ import annotations

from typing import Never, cast

from cypher2sql._ast import (
    Clause,
    Create,
    Lit,
    Match,
    OrderItem,
    Page,
    Param,
    Query,
    Return,
    SortDirection,
    With,
    WithItem,
)
from cypher2sql._errors import UnsupportedCypherError
from cypher2sql._lexer import (
    Token,
    TokenKind,
    describe,
)
from cypher2sql._unsupported import hint_for

from ._base import (
    _AGGREGATE_FUNCTIONS,
    _CLAUSE_ORDER_HINT,
    _INT64_MAX,
    _LITERAL_KEYWORDS,
    _OPERATOR_KEYWORDS,
    _ORDER_HINT,
    _ORDERING_CLAUSES,
    _PAGE_HINT,
    _RETURN_COMPREHENSION_HINT,
    _UNSUPPORTED_CLAUSES,
    _WITH_EXISTS_HINT,
    _WITH_ITEM_HINT,
    _WITH_ORDER_HINT,
)
from ._grammar import _Grammar


class _Parser(_Grammar):
    """The clauses, and the entry point `parse` builds once per query."""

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
                raise self._unsupported_clause(trailing)
            raise self._syntax(f"expected end of query, found {describe(trailing)}", trailing.span)
        return Query(tuple(clauses), (0, len(self._query)))

    def _raise_clause_error(self) -> Never:
        token = self._peek()
        if token.kind is TokenKind.KEYWORD and token.text.upper() in _ORDERING_CLAUSES:
            raise self._syntax(
                f"{_UNSUPPORTED_CLAUSES[token.text.upper()].construct} must follow RETURN",
                token.span,
                hint="put ORDER BY, SKIP and LIMIT at the end of the query, after RETURN",
            )
        if token.kind is TokenKind.KEYWORD and token.text.upper() in _UNSUPPORTED_CLAUSES:
            raise self._unsupported_clause(token)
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
        self._reject_named_path()
        paths = tuple(self._paths())
        where = self._where() if self._at_keyword("WHERE") else None
        end = where.span[1] if where is not None else paths[-1].span[1]
        return Match(paths, where, optional, (start.span[0], end))

    def _create(self) -> Create:
        start = self._advance()
        self._reject_named_path()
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
        if self._at_keyword("CASE"):
            raise self._case_error(token)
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
                hint=_WITH_ITEM_HINT,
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
                    f"{_UNSUPPORTED_CLAUSES[word].construct} in WITH is not supported yet",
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
            raise self._unsupported(self._peek(), "RETURN *", hint=hint_for("projection"))
        if self._peek().kind is TokenKind.LBRACKET:
            opening = self._peek()
            raise UnsupportedCypherError(
                "returning a list or a comprehension is not supported yet",
                query=self._query,
                span=opening.span,
                hint=_RETURN_COMPREHENSION_HINT,
            )
        if self._at_keyword("CASE"):
            raise self._case_error(self._peek())
        var = self._name("a variable")
        trailing = self._peek()
        if trailing.kind is TokenKind.LPAREN:
            aggregate = var.text.upper() in _AGGREGATE_FUNCTIONS
            raise UnsupportedCypherError(
                f"{'aggregation' if aggregate else 'a function call'} is not supported yet",
                query=self._query,
                span=(var.span[0], trailing.span[1]),
                hint=hint_for("aggregation" if aggregate else "function-call"),
            )
        if trailing.kind is TokenKind.LBRACKET:
            # `p[0]` and `p[0..2]`: a key set has no elements, so indexing is refused here
            # rather than falling through to the trailing-token syntax error.
            raise UnsupportedCypherError(
                "list indexing is not supported yet",
                query=self._query,
                span=(var.span[0], trailing.span[1]),
                hint=hint_for("list-index"),
            )
        if trailing.kind is TokenKind.DOT:
            self._advance()
            property_name = self._name("a property name")
            raise UnsupportedCypherError(
                "returning a property is not supported yet",
                query=self._query,
                span=(var.span[0], property_name.span[1]),
                hint=hint_for("projection"),
            )
        if trailing.kind is TokenKind.COMMA:
            raise self._unsupported(
                trailing, "returning several values", hint=hint_for("projection")
            )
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
