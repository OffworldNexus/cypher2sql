"""Recursive-descent parser: tokens → AST; owns `Limits.max_nesting`.

Operator levels are fixed by precedence, `AND`/`OR`/`XOR` chains are built by loops into n-ary
nodes, and every unbounded recursion (parentheses, `NOT`) goes through a depth counter, so a long
query can never exhaust the stack: it raises `LimitExceededError` instead. The finished tree is
checked too, so mixed operator nesting cannot exceed the limit either.

The stage is one class in three modules: `_base` holds the state, token access, the nesting
budget and the fixed tables, `_grammar` the patterns, expressions and `EXISTS` bodies, and
`_clauses` the clauses in order — split that way because the grammar is one recursive cycle.
`parse` below is the only entry point.
"""

from __future__ import annotations

from cypher2sql._ast import (
    And,
    Cmp,
    ExistsSubquery,
    Expr,
    HasLabel,
    In,
    IsNull,
    ListLit,
    Lit,
    Match,
    Not,
    Or,
    Param,
    PatternPredicate,
    Prop,
    Query,
    Regex,
    StringPredicate,
    Var,
    With,
    Xor,
)
from cypher2sql._errors import LimitExceededError, _limit_hint
from cypher2sql._lexer import Token
from cypher2sql._limits import Limits

from ._clauses import _Parser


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
                hint=_limit_hint("max_nesting", "simplify the parentheses"),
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
