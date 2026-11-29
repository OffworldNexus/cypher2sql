"""The parser's AST: frozen, slotted nodes that each carry a source span.

Only the clauses and expressions this compiler understands are represented; anything else is
reported by the parser as unsupported. Names keep the span of their own token so semantic errors
can point at the exact label, property or variable that is wrong, not at the whole clause.
"""

from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum

from ._errors import Span


@dataclass(frozen=True, slots=True)
class Name:
    """A name from the query text and where it was written."""

    text: str
    span: Span


@dataclass(frozen=True, slots=True)
class Query:
    """One query: its clauses in source order, ending with `RETURN`."""

    clauses: tuple[Clause, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Match:
    """`[OPTIONAL] MATCH paths [WHERE expression]`."""

    paths: tuple[Path, ...]
    where: Where | None
    optional: bool
    span: Span


@dataclass(frozen=True, slots=True)
class WithItem:
    """One `WITH` item: a bound variable, optionally renamed by `AS`.

    `alias` is `None` when the item has no `AS`, so the variable keeps its name.
    """

    name: Name
    alias: Name | None
    span: Span


@dataclass(frozen=True, slots=True)
class With:
    """`WITH [DISTINCT] item, ... [WHERE expression]`: a new variable scope plus a filter."""

    items: tuple[WithItem, ...]
    where: Where | None
    distinct: bool
    span: Span


class SortDirection(StrEnum):
    """Which way `ORDER BY` sorts: ascending unless the query writes `DESC`."""

    ASC = "ascending"
    DESC = "descending"


@dataclass(frozen=True, slots=True)
class Page:
    """One `SKIP`/`LIMIT` operand: an integer literal or one `$param` value.

    `keyword` is `SKIP` or `LIMIT` as written, so a bind error names the clause it belongs to.
    The operand is structure, never SQL text: both kinds bind as one `bigint` parameter.
    """

    keyword: str
    value: Lit | Param
    span: Span


@dataclass(frozen=True, slots=True)
class OrderItem:
    """`ORDER BY var [ASC|DESC]`: the returned variable, whose key columns decide the order."""

    var: Name
    direction: SortDirection
    span: Span


@dataclass(frozen=True, slots=True)
class Return:
    """`RETURN [DISTINCT] var [ORDER BY var [ASC|DESC]] [SKIP operand] [LIMIT operand]`.

    The variable names the table whose keys come back; `order` is only ever that variable, so a
    plan orders by its key columns (composite keys included, in key order).
    """

    var: Name
    distinct: bool
    order: OrderItem | None
    skip: Page | None
    limit: Page | None
    span: Span


@dataclass(frozen=True, slots=True)
class Create:
    """`CREATE paths`, parsed for graph fixtures and rejected by the binder for now."""

    paths: tuple[Path, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Where:
    """The `WHERE` keyword and its predicate expression."""

    expr: Expr
    span: Span


class Direction(StrEnum):
    """Which way a relationship pattern points: `->`, `<-` or `--`."""

    OUT = "->"
    IN = "<-"
    BOTH = "--"


@dataclass(frozen=True, slots=True)
class Path:
    """A comma-separated pattern path: nodes and relationships, alternating."""

    elements: tuple[NodePat | RelPat, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Selector:
    """A `$param` written where a label or a relationship type belongs.

    It is a compile-time selector: the value names one declared label or type, and never becomes
    an identifier. `text` is only how the query wrote it (`$kind`), so messages can point at it.
    """

    param: Param

    @property
    def span(self) -> Span:
        """The span of the `$param` token."""
        return self.param.span

    @property
    def text(self) -> str:
        """The selector as written, `$name`; never a label or a type."""
        return f"${self.param.name}"


type LabelRef = Name | Selector


@dataclass(frozen=True, slots=True)
class NodePat:
    """`(var:Label {key: value, ...})`, every part optional; a label may be a `$param`."""

    var: Name | None
    labels: tuple[LabelRef, ...]
    props: tuple[PropEntry, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Length:
    """The hop bound of a variable-length relationship, `*min..max`.

    `max` is `None` for an open-ended bound (`*`, `*a..`); the parser always writes at least one
    of the two numbers, and the binder resolves an open-ended one to `Limits.open_path_length`
    before anything is planned (so it compiles as a bounded recursive walk).
    """

    min: int
    max: int | None
    span: Span


@dataclass(frozen=True, slots=True)
class RelPat:
    """`-[var:TYPE {key: value}]->`, every part optional; `*a..b` adds a `Length`.

    A type may be a `$param` selector.
    """

    var: Name | None
    types: tuple[LabelRef, ...]
    direction: Direction
    length: Length | None
    props: tuple[PropEntry, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class PropEntry:
    """`key: value` inside a node's or relationship's property map."""

    key: Name
    value: Expr
    span: Span


class Comparison(StrEnum):
    """The comparison operators of the expression language."""

    EQ = "="
    NE = "<>"
    LT = "<"
    LE = "<="
    GT = ">"
    GE = ">="


class StringOp(StrEnum):
    """The infix string predicates, spelled as the query writes them."""

    STARTS_WITH = "STARTS WITH"
    ENDS_WITH = "ENDS WITH"
    CONTAINS = "CONTAINS"


@dataclass(frozen=True, slots=True)
class Lit:
    """A literal: string, integer, float, boolean or null."""

    value: str | int | float | bool | None
    span: Span


@dataclass(frozen=True, slots=True)
class Param:
    """`$name`; the value comes from the caller's `params` mapping."""

    name: str
    span: Span


@dataclass(frozen=True, slots=True)
class Var:
    """A variable declared in a pattern."""

    name: str
    span: Span


@dataclass(frozen=True, slots=True)
class Prop:
    """`owner.key`, a property read; `key_span` points at the property name alone."""

    owner: str
    key: str
    key_span: Span
    span: Span


@dataclass(frozen=True, slots=True)
class Cmp:
    """A binary comparison; `op_span` points at the operator token alone."""

    op: Comparison
    left: Expr
    right: Expr
    op_span: Span
    span: Span


@dataclass(frozen=True, slots=True)
class ListLit:
    """`[item, ...]`: a list written in the query, only ever an `IN` operand for now."""

    items: tuple[Expr, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class In:
    """`left IN [items]` or `left IN $parameter`: membership in a list of values.

    `items` is a list literal or a `$param` holding the whole list; nothing else is a list this
    compiler can compare against, so the parser refuses it there rather than at bind.
    """

    left: Expr
    items: ListLit | Param
    op_span: Span
    span: Span


@dataclass(frozen=True, slots=True)
class StringPredicate:
    """`left STARTS WITH right`, `ENDS WITH` or `CONTAINS`, a condition, never a value."""

    op: StringOp
    left: Expr
    right: Expr
    op_span: Span
    span: Span


@dataclass(frozen=True, slots=True)
class Regex:
    """`left =~ pattern`: Cypher's whole-string regular-expression match.

    `!~` is not a Cypher operator; a `NOT` around this node is what PostgreSQL's `!~` emits.
    """

    left: Expr
    pattern: Expr
    op_span: Span
    span: Span


@dataclass(frozen=True, slots=True)
class And:
    """Conjunction, n-ary so `a AND b AND c` is one node and one nesting level."""

    items: tuple[Expr, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Or:
    """Disjunction, n-ary like `And`."""

    items: tuple[Expr, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Xor:
    """Exclusive disjunction, n-ary like `And`."""

    items: tuple[Expr, ...]
    span: Span


@dataclass(frozen=True, slots=True)
class Not:
    """`NOT operand`."""

    operand: Expr
    span: Span


@dataclass(frozen=True, slots=True)
class IsNull:
    """`operand IS [NOT] NULL`."""

    operand: Expr
    negated: bool
    span: Span


@dataclass(frozen=True, slots=True)
class HasLabel:
    """`var:Label`, a label predicate."""

    operand: Var
    label: Name
    span: Span


@dataclass(frozen=True, slots=True)
class PatternPredicate:
    """`(n)-[:T]->()` written in a `WHERE`: whether one path matches, never fetched.

    A pattern predicate is a condition, not a value: it can only name variables already bound,
    because a pattern expression introduces no new one (use `EXISTS { MATCH ... }` for that).
    """

    path: Path
    span: Span


@dataclass(frozen=True, slots=True)
class ExistsMatch:
    """One `[MATCH] paths [WHERE expression]` clause inside an `EXISTS { ... }` body."""

    paths: tuple[Path, ...]
    where: Where | None
    span: Span


@dataclass(frozen=True, slots=True)
class ExistsSubquery:
    """`EXISTS { [MATCH] paths [WHERE ...] [MATCH paths [WHERE ...]] ... }`.

    The body is a list of pattern clauses evaluated together: the subquery matches when at least
    one combination of their rows exists. An optional trailing `RETURN <literal>` is accepted and
    dropped — an `EXISTS` body only asks whether a row exists.
    """

    clauses: tuple[ExistsMatch, ...]
    span: Span


type Clause = Match | With | Return | Create
type Expr = (
    Lit
    | Param
    | Var
    | Prop
    | Cmp
    | ListLit
    | In
    | StringPredicate
    | Regex
    | And
    | Or
    | Xor
    | Not
    | IsNull
    | HasLabel
    | PatternPredicate
    | ExistsSubquery
)
