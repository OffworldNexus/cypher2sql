"""Boolean expressions and their operands: `WHERE`, `EXISTS` bodies and pattern predicates.

Cypher's three-valued logic decides at bind time what it can — a comparison of two literals folds,
a label predicate folds against the static schema — and keeps the rest as bound nodes the planner
renders with explicit null guards. An `EXISTS` body is flattened and built like a match clause; a
pattern predicate may only name variables already bound, and a variable an `OPTIONAL MATCH` may
have left unbound makes the predicate NULL instead of FALSE."""

from __future__ import annotations

from cypher2sql._ast import (
    And,
    Cmp,
    Comparison,
    ExistsMatch,
    ExistsSubquery,
    Expr,
    HasLabel,
    In,
    IsNull,
    ListLit,
    Lit,
    NodePat,
    Not,
    Or,
    Param,
    Path,
    PatternPredicate,
    Prop,
    Regex,
    RelPat,
    StringOp,
    StringPredicate,
    Var,
    Where,
    Xor,
)
from cypher2sql._compare import (
    _fold_values,
    _ValueSource,
)
from cypher2sql._errors import (
    CypherSemanticError,
    Span,
    UnsupportedCypherError,
)
from cypher2sql._ir import (
    BAnd,
    BArray,
    BCmp,
    BCol,
    BConst,
    BExists,
    BExpr,
    BFold,
    BIn,
    BInferred,
    BIsNull,
    BNaN,
    BNode,
    BNodeRef,
    BNot,
    BNullWhen,
    BOr,
    BOwner,
    BPresent,
    BRegex,
    BRel,
    BRelRef,
    BString,
    BTrail,
    BValue,
    BWalk,
    BXor,
    ConstValue,
    Op,
    PgType,
    property_type,
)

from ._base import _NOT_A_CONDITION, _OPS, _Conditional, _Operand
from ._build import _Build
from ._values import _B_STRING_OP, _UNMATCHABLE, _flip, _fold_string, _list_element


def _path_names(path: Path) -> frozenset[str]:
    """Every variable a pattern path names, in written order."""
    return frozenset(
        element.var.text
        for element in path.elements
        if isinstance(element, NodePat | RelPat) and element.var is not None
    )


def _body_elements(
    nodes: list[BNode], rels: list[BRel], inferred: list[BInferred]
) -> frozenset[BOwner]:
    """Every column owner whose columns a subquery body's own rows carry."""
    owners: set[BOwner] = {BNodeRef(node.id) for node in nodes}
    owners |= {BRelRef(rel.id) for rel in rels}
    for relation in inferred:
        for path in relation.alternatives:
            owners |= {BNodeRef(node.id) for node in path.nodes}
            owners |= {BRelRef(rel.id) for rel in path.rels}
    return frozenset(owners)


def _body_refs(
    expressions: tuple[BExpr, ...], own: frozenset[BOwner]
) -> tuple[set[BOwner], set[int]]:
    """What a subquery body reads from outside itself: outer columns, optional-scope presences.

    A nested body's references to this body's own elements stay inside it, so only the ones that
    escape are propagated — that is what lets the planner see which group a correlated body
    belongs to.
    """
    owners: set[BOwner] = set()
    groups: set[int] = set()

    def walk(expr: BExpr) -> None:
        match expr:
            case BCol(owner=owner):
                if owner not in own:
                    owners.add(owner)
            case BCmp(left=left, right=right):
                walk(left)
                walk(right)
            case BIn(column=column):
                walk(column)
            case BString(column=column, operand=operand):
                walk(column)
                walk(operand)
            case BRegex(column=column):
                walk(column)
            case BAnd(items=items) | BOr(items=items) | BXor(items=items):
                for item in items:
                    walk(item)
            case BNot(operand=operand) | BIsNull(operand=operand):
                walk(operand)
            case BFold(guard=guard):
                walk(guard)
            case BNullWhen(guard=guard, operand=operand):
                walk(guard)
                walk(operand)
            case BExists(refs=refs, groups=presences):
                owners.update(owner for owner in refs if owner not in own)
                groups.update(presences)
            case BPresent(index=index):
                groups.add(index)
            case BValue() | BArray() | BConst() | BNaN():
                pass

    for expression in expressions:
        walk(expression)
    return owners, groups


def _body_end_refs(
    nodes: list[BNode],
    rels: list[BRel],
    inferred: list[BInferred],
    recursive: list[BWalk],
) -> set[BOwner]:
    """The outer nodes a body's relationship endpoints name, beyond the body's own nodes.

    An endpoint an earlier clause bound is not one of the body's nodes: the body reads the row
    that clause already produced, exactly like a column reference, so the planner has to place
    the body where that alias is in scope.
    """
    own = {node.id for node in nodes}
    own |= {
        node.id for relation in inferred for path in relation.alternatives for node in path.nodes
    }
    ends: set[int] = set()
    for rel in rels:
        ends |= {rel.left, rel.right}
    for relation in inferred:
        ends |= {relation.left, relation.right}
    for walk in recursive:
        ends |= {walk.left, walk.right}
    return {BNodeRef(end) for end in ends if end not in own}


def _all_wheres(wheres: list[BExpr]) -> BExpr:
    """One conjunction of the body's filters; `TRUE` when it has none."""
    if not wheres:
        return BConst(ConstValue.TRUE)
    if len(wheres) == 1:
        return wheres[0]
    return BAnd(tuple(wheres))


class _Predicates(_Build):
    """Expression binding: conditions, comparisons, operands and subquery bodies."""

    def _condition(self, expr: Expr) -> BExpr:
        """Bind one boolean expression; every node is either a predicate or a comparison."""
        match expr:
            case And(items=items):
                return BAnd(tuple(self._condition(item) for item in items))
            case Or(items=items):
                return BOr(tuple(self._condition(item) for item in items))
            case Xor(items=items):
                # A flat chain stays one n-ary node; only parentheses nest another level.
                return BXor(tuple(self._condition(item) for item in items))
            case Not(operand=operand):
                return BNot(self._condition(operand))
            case Cmp(op=op, left=left, right=right, op_span=op_span, span=span):
                return self._comparison(op, left, right, op_span, span)
            case In(left=left, items=items, span=span):
                return self._in(left, items, span)
            case StringPredicate(op=op, left=left, right=right, span=span):
                return self._string_predicate(op, left, right, span)
            case Regex(left=left, pattern=pattern, span=span):
                return self._regex(left, pattern, span)
            case IsNull(operand=operand, negated=negated):
                return self._is_null(operand, negated)
            case HasLabel(operand=operand, label=label):
                return self._has_label(operand, label)
            case PatternPredicate(path=path, span=span):
                return self._pattern_predicate(path, span)
            case ExistsSubquery(clauses=clauses, span=span):
                return self._exists_subquery(clauses, span)
            case Prop(owner=owner, key=key, key_span=key_span, span=span):
                return self._condition_property(owner, key, key_span, span)
            case Lit(value=value) if value is True:
                return BConst(ConstValue.TRUE)
            case Lit(value=value) if value is False:
                return BConst(ConstValue.FALSE)
            case Lit(value=None):
                return BConst(ConstValue.NULL)
            case Param(name=name, span=span):
                return self._boolean_param(name, span)
            case Var(name=name, span=span):
                # `WHERE (a)` with `a` unbound names a variable that is not there: saying so is
                # more use than "expected a condition", which is about a bound node.
                if name not in self._variables and name not in self._rel_vars:
                    raise self._unknown_variable(name, span)
                raise CypherSemanticError(
                    "expected a condition",
                    query=self._text,
                    span=span,
                    hint=_NOT_A_CONDITION,
                )
            case _:
                raise CypherSemanticError(
                    "expected a condition",
                    query=self._text,
                    span=expr.span,
                    hint=_NOT_A_CONDITION,
                )

    def _comparison(
        self, op: Comparison, left: Expr, right: Expr, op_span: Span, span: Span
    ) -> BExpr:
        operator = _OPS[op]
        match (left, right):
            case (
                Prop(owner=left_owner, key=left_key, key_span=left_key_span, span=left_span),
                Prop(owner=right_owner, key=right_key, key_span=right_key_span, span=right_span),
            ):
                return self._column_comparison(
                    operator,
                    self._property(left_owner, left_key, left_key_span, left_span),
                    self._property(right_owner, right_key, right_key_span, right_span),
                    left_key,
                    right_key,
                    span,
                )
        left_operand = self._operand(left)
        right_operand = self._operand(right)
        match (left_operand, right_operand):
            case (BCol() as column, _ValueSource() as value):
                return self._value_comparison(operator, column, value)
            case (_ValueSource() as value, BCol() as column):
                return self._value_comparison(_flip(operator), column, value)
            case (_ValueSource() as left_value, _ValueSource() as right_value):
                return BConst(_fold_values(operator, left_value, right_value, self._text, op_span))
            case _:
                return self._conditional_comparison(operator, left_operand, right_operand, span)

    def _in(self, left: Expr, items: ListLit | Param, span: Span) -> BExpr:
        """`left IN list`: one bound array, with Cypher's null answer kept.

        A list literal element the compared type can never equal is dropped (Cypher compares it
        and gets false); a `$parameter` list is checked element by element and a mismatch raises,
        naming the parameter and the declared type, never a value. An empty list matches nothing —
        `null IN []` is false, not NULL — and a list whose every element is unmatchable keeps the
        column's null-ness through `BFold`.
        """
        match left:
            case Prop(owner=owner, key=key, key_span=key_span, span=left_span):
                column = self._property(owner, key, key_span, left_span)
            case _:
                return self._value_in(left, self._list_sources(items, None), span)
        declared = property_type(column.pg_type)
        sources = self._list_sources(items, declared)
        if not sources:
            return BConst(ConstValue.FALSE)
        values: list[object] = []
        for source in sources:
            converted = _list_element(source, declared, self._text)
            if converted is not _UNMATCHABLE:
                values.append(converted)
        if not values:
            return BFold(BIsNull(column))
        return BIn(column, self._array(values, column.pg_type))

    def _is_null(self, operand: Expr, negated: bool) -> BExpr:
        match operand:
            case Prop(owner=owner, key=key, key_span=key_span, span=span):
                return BIsNull(self._property(owner, key, key_span, span), negated)
            case Param(name=name, span=span):
                null = self._param_value(name, span).value is None
            case Lit(value=value):
                null = value is None
            case Var(name=name, span=span):
                # A bound node or relationship is never missing, unless a previous clause made it
                # optional: then only the optional scope's own presence column knows.
                if name not in self._rel_vars:
                    self._variable(name, span)
                group = self._optional_of.get(name)
                if group is not None and group != self._optional_group:
                    return BIsNull(BPresent(group), negated)
                null = False
            case HasLabel(operand=operand, label=label):
                # Validate the operand and the label first: a relationship has none, and an
                # unknown variable is a semantic error whatever an optional scope adds.
                self._has_label(operand, label)
                group = self._optional_of.get(operand.name)
                if group is not None and group != self._optional_group:
                    # `b:Label` is NULL exactly when the optional row is missing, so its
                    # null-ness is the scope's absence, whichever label it names.
                    return BIsNull(BPresent(group), negated)
                null = False
            case PatternPredicate() as condition:
                raise self._condition_not_a_value(condition)
            case ExistsSubquery() as condition:
                raise self._condition_not_a_value(condition)
            case _:
                return BIsNull(self._condition(operand), negated)
        answer = not null if negated else null
        return BConst(ConstValue.TRUE if answer else ConstValue.FALSE)

    def _operand(self, expr: Expr) -> _Operand:
        match expr:
            case Prop(owner=owner, key=key, key_span=key_span, span=span):
                return self._property(owner, key, key_span, span)
            case Lit(value=value, span=span):
                return _ValueSource(value, None, span)
            case Param(name=name, span=span):
                return self._param_value(name, span)
            case Cmp() | And() | Or() | Xor() | Not() | IsNull() | HasLabel() as condition:
                return _Conditional(self._condition(condition))
            case In() | StringPredicate() | Regex() as condition:
                raise self._condition_not_a_value(condition)
            case PatternPredicate() as condition:
                raise self._condition_not_a_value(condition)
            case ExistsSubquery() as condition:
                raise self._condition_not_a_value(condition)
            case _:
                raise CypherSemanticError(
                    "expected a value",
                    query=self._text,
                    span=expr.span,
                    hint="compare a property, a literal or a $parameter",
                )

    def _regex(self, left: Expr, pattern: Expr, span: Span) -> BExpr:
        """`=~`: PostgreSQL's `~` over a POSIX pattern anchored to the whole string, never `LIKE`.

        The pattern is a bound parameter; the anchors are built in SQL around it, so a value can
        never become SQL text. A NUL or a surrogate cannot be a PostgreSQL string and raises, a
        pattern whose parentheses would break the anchor wrapper is refused before emission, and
        a non-string column or literal operand is NULL, as in Cypher.
        """
        match left:
            case Prop(owner=owner, key=key, key_span=key_span, span=left_span):
                column = self._property(owner, key, key_span, left_span)
            case _:
                raise UnsupportedCypherError(
                    "=~ compares a property with a literal or a $parameter",
                    query=self._text,
                    span=span,
                    hint="write the property on the left, e.g. n.name =~ 'A.*'",
                )
        if property_type(column.pg_type) is not str:
            return BConst(ConstValue.NULL)
        match self._operand(pattern):
            case _ValueSource() as operand:
                source = self._string_operand(column, operand, span)
            case _:
                raise UnsupportedCypherError(
                    "=~ compares a property with a literal or a $parameter",
                    query=self._text,
                    span=span,
                    hint="write the pattern as a literal or a $parameter",
                )
        if not isinstance(source, _ValueSource):
            return source
        self._check_regex(source)
        return BRegex(column, self._value(source.value, PgType.TEXT))

    def _string_predicate(self, op: StringOp, left: Expr, right: Expr, span: Span) -> BExpr:
        """`STARTS WITH`/`ENDS WITH`/`CONTAINS`: a function over strings, never `LIKE`.

        A non-string column or operand makes the answer NULL, as Cypher does; a `$parameter` that
        is not a string raises instead, naming the parameter and the declared type. `%`, `_` and
        a backslash are data, and NULL on either side makes the answer NULL.
        """
        match left:
            case Prop(owner=owner, key=key, key_span=key_span, span=left_span):
                column = self._property(owner, key, key_span, left_span)
            case _:
                return self._value_string(op, left, right, span)
        if property_type(column.pg_type) is not str:
            return BConst(ConstValue.NULL)
        match self._operand(right):
            case BCol() as other:
                if other.pg_type is not PgType.TEXT:
                    return BConst(ConstValue.NULL)
                return BString(_B_STRING_OP[op], column, other)
            case _ as operand:
                source = self._string_operand(column, operand, span)
                if not isinstance(source, _ValueSource):
                    return source
                return BString(_B_STRING_OP[op], column, self._value(source.value, PgType.TEXT))

    def _value_in(self, left: Expr, sources: tuple[_ValueSource, ...], span: Span) -> BExpr:
        """`value IN list` where the left side is not a column: Cypher decides it in Python."""
        operand = self._operand(left)
        if not isinstance(operand, _ValueSource):
            raise UnsupportedCypherError(
                "IN over a condition is not supported yet",
                query=self._text,
                span=span,
                hint="compare a property, a literal or a $parameter with IN",
            )
        if not sources:
            return BConst(ConstValue.FALSE)
        if operand.value is None:
            return BConst(ConstValue.NULL)
        answer = ConstValue.FALSE
        for element in sources:
            if element.value is None:
                answer = ConstValue.NULL
                continue
            folded = _fold_values(Op.EQ, operand, element, self._text, span)
            if folded is ConstValue.TRUE:
                return BConst(ConstValue.TRUE)
            if folded is ConstValue.NULL:
                answer = ConstValue.NULL
        return BConst(answer)

    def _value_string(self, op: StringOp, left: Expr, right: Expr, span: Span) -> BExpr:
        """Both sides are values: Cypher decides the predicate in Python, never in SQL."""
        left_operand = self._operand(left)
        right_operand = self._operand(right)
        if isinstance(left_operand, _ValueSource) and isinstance(right_operand, _ValueSource):
            return BConst(_fold_string(op, left_operand, right_operand, self._text, span))
        raise self._string_operand_error(span)

    def _exists_body(
        self,
        clauses: tuple[tuple[tuple[Path, ...], Where | None], ...],
        span: Span,
        *,
        new_variables: bool,
        guarded: frozenset[int] = frozenset(),
    ) -> BExists:
        """Bind one subquery body: a pattern of its own, correlated to the names in scope.

        The body's clauses are bound in order into their own slots but the same name maps, so a
        later clause names what an earlier one declared; the maps are restored afterwards, so a
        name the body introduced is local to it. Each clause is a uniqueness scope of its own. The
        body's own elements are charged against `max_pattern_size` like any other pattern, and
        the outer name maps are only read while binding, never mutated.

        `guarded` names the optional scopes an enclosing `BNullWhen` already turns into NULL when
        they are absent: requiring their presence again inside the body would be a conjunct that
        only ever holds when it is evaluated.
        """
        saved = self._clause_state()
        names = (dict(self._variables), dict(self._rel_vars), dict(self._optional_of))
        present = self._present_groups
        optional_group = self._optional_group
        refuse_new = self._refuse_new
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        recursive: list[BWalk] = []
        trails: list[BTrail] = []
        properties: list[BExpr] = []
        wheres: list[BExpr] = []
        try:
            self._start_clause()
            self._present_groups = set()
            self._optional_group = None
            self._refuse_new = not new_variables
            for paths, where in clauses:
                self._clause += 1
                self._start_clause()
                parts = self._pattern(paths, where, span)
                trails.extend(
                    BTrail(
                        trail.rels,
                        tuple(position + len(inferred) for position in trail.expansions),
                        tuple(position + len(recursive) for position in trail.recursions),
                        trail.clause,
                    )
                    for trail in parts.trails
                )
                nodes.extend(parts.nodes)
                rels.extend(parts.rels)
                inferred.extend(parts.inferred)
                recursive.extend(parts.recursive)
                properties.extend(parts.properties)
                body_where = (
                    self._condition(where.expr) if where is not None else BConst(ConstValue.TRUE)
                )
                if not (isinstance(body_where, BConst) and body_where.value is ConstValue.TRUE):
                    wheres.append(body_where)
            wheres.extend(
                BIsNull(BPresent(group), negated=True)
                for group in sorted(self._present_groups - guarded)
            )
            own = _body_elements(nodes, rels, inferred)
            refs, groups = _body_refs((*properties, *wheres), own)
            # A relationship endpoint may be a node an earlier clause bound — `(c)-[:T]->(o)`
            # with both names already in scope — and the body then reads that node's row, so it
            # is a correlation like a column reference even when no expression names it.
            refs |= _body_end_refs(nodes, rels, inferred, recursive)
            number = self._body_number
            self._body_number += 1
            return BExists(
                tuple(nodes),
                tuple(rels),
                tuple(inferred),
                tuple(recursive),
                tuple(trails),
                tuple(properties),
                _all_wheres(wheres),
                frozenset(refs),
                frozenset(groups),
                number,
            )
        finally:
            self._restore_clause_state(saved)
            self._variables, self._rel_vars, self._optional_of = names
            self._present_groups = present
            self._optional_group = optional_group
            self._refuse_new = refuse_new

    def _exists_subquery(self, clauses: tuple[ExistsMatch, ...], span: Span) -> BExpr:
        """`EXISTS { ... }`: two-valued, so it needs no null guard (a row exists or it does not)."""
        return self._exists_body(
            tuple((clause.paths, clause.where) for clause in clauses),
            span,
            new_variables=True,
        )

    def _pattern_predicate(self, path: Path, span: Span) -> BExpr:
        """A path written in `WHERE`: an `EXISTS` body, NULL when a variable it names is missing.

        A pattern expression introduces no variable, so every name in it must already be bound;
        a name an `OPTIONAL MATCH` may have left unbound makes the whole predicate NULL (not
        FALSE), and the guard keeps that answer through `NOT` and `OR`.
        """
        groups = sorted(
            {
                group
                for name in _path_names(path)
                if (group := self._optional_of.get(name)) is not None
                and group != self._optional_group
            }
        )
        body = self._exists_body(
            (((path,), None),), span, new_variables=False, guarded=frozenset(groups)
        )
        if not groups:
            return body
        guard = BOr(tuple(BIsNull(BPresent(group)) for group in groups))
        return BNullWhen(guard, body)
