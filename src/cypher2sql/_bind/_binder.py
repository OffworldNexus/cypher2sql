"""The query's clauses in order, and the values they bind.

`bind` walks the clauses, keeping the names, ids and parameter budget across them, and returns the
`Bound` the planner consumes. This module is the stage's entry point: `cypher2sql._bind.bind` is
this method behind a function."""

from __future__ import annotations

from cypher2sql._ast import (
    Create,
    Lit,
    Match,
    Page,
    Param,
    Query,
    RelPat,
    Return,
    SortDirection,
    With,
)
from cypher2sql._compare import (
    _INT64_MAX,
)
from cypher2sql._errors import (
    CypherSemanticError,
    CypherSyntaxError,
    ParameterError,
    UnsupportedCypherError,
    bounded_text,
)
from cypher2sql._ir import (
    BAnd,
    BConst,
    BExpr,
    BInferred,
    BIsNull,
    BNode,
    BOrder,
    BOrderKey,
    Bound,
    BPresent,
    BRel,
    BScope,
    BTrail,
    BValue,
    BWalk,
    ConstValue,
    PgType,
    text_key,
)
from cypher2sql._unsupported import hint_for

from ._base import _DECLARE_IN_MATCH, _DROPPED_BY_WITH, _WITH_ITEMS_SEE_BEFORE
from ._predicates import _Predicates


class _Binder(_Predicates):
    """One bind of one query; accumulates the parameter values in textual order."""

    def bind(self, query: Query) -> Bound:
        target_return: Return | None = None
        nodes: list[BNode] = []
        rels: list[BRel] = []
        inferred: list[BInferred] = []
        recursive: list[BWalk] = []
        trails: list[BTrail] = []
        properties: list[BExpr] = []
        wheres: list[BExpr] = []
        scopes: list[BScope] = []
        unsatisfiable = False
        for clause in query.clauses:
            match clause:
                case Create():
                    raise UnsupportedCypherError(
                        "CREATE is not supported yet",
                        query=self._text,
                        span=clause.span,
                        hint=hint_for("write"),
                    )
                case With():
                    # A `WITH` is a variable-scope boundary, not a pattern clause: its `WHERE`
                    # filters the rows produced so far, so it joins the outer `WHERE` and is
                    # never folded into an optional expansion's body.
                    filter_expr = self._with(clause)
                    if not (
                        isinstance(filter_expr, BConst) and filter_expr.value is ConstValue.TRUE
                    ):
                        wheres.append(filter_expr)
                    continue
                case Return():
                    target_return = clause
                    continue
                case Match():
                    pass
            # One number per pattern scope: a `BTrail`'s uniqueness holds only among the
            # occurrences that share it, and a subquery's clauses take their own.
            self._clause += 1
            self._optional_group = len(scopes) if clause.optional else None
            rel_names = set(self._rel_vars)
            self._start_clause()
            parts = self._pattern(clause.paths, clause.where, clause.span)
            where = (
                self._condition(clause.where.expr)
                if clause.where is not None
                else BConst(ConstValue.TRUE)
            )
            declares = bool(parts.nodes or parts.rels or parts.inferred or parts.recursive)
            if clause.optional or (scopes and declares):
                # From the first OPTIONAL MATCH on, a clause is a row scope of its own: it can only
                # name what earlier clauses declared, so the scopes are planned in clause order and
                # a relationship's uniqueness never spans two of them.
                index = len(scopes)
                if parts.unsat and clause.optional:
                    # An empty interval matches nothing, so the optional side is its null row.
                    where = BConst(ConstValue.FALSE)
                unsatisfiable = unsatisfiable or (parts.unsat and not clause.optional)
                scopes.append(
                    BScope(
                        index,
                        clause.optional,
                        parts.nodes,
                        parts.rels,
                        parts.inferred,
                        parts.recursive,
                        parts.trails,
                        parts.properties,
                        where,
                    )
                )
                if clause.optional:
                    # Every variable this clause declared may be missing afterwards, nodes and
                    # relationships alike (a variable-length one included): `IS [NOT] NULL` on any
                    # reads the scope's presence, and a later mandatory clause naming a node
                    # requires it to be present.
                    declared = {node.id for node in parts.nodes}
                    for name, known in self._variables.items():
                        if known.id in declared:
                            self._optional_of[name] = index
                    for name in set(self._rel_vars) - rel_names:
                        self._optional_of[name] = index
                continue
            # The pattern every row has: indices into the merged expansions and walks continue
            # across clauses, so each trail still names its own clause's ones.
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
            if not (isinstance(where, BConst) and where.value is ConstValue.TRUE):
                wheres.append(where)
            unsatisfiable = unsatisfiable or parts.unsat
        # A variable a mandatory clause names again is present from that clause on, and one
        # presence test per group covers every later naming of it.
        wheres.extend(
            BIsNull(BPresent(group), negated=True) for group in sorted(self._present_groups)
        )
        if target_return is None:
            raise CypherSemanticError(
                "a query must end with RETURN", query=self._text, span=query.span
            )
        target = self._variables.get(target_return.var.text)
        if target is None and target_return.var.text in self._rel_vars:
            # A relationship has no key set of its own; the result is one node type's keys.
            raise UnsupportedCypherError(
                "returning a relationship is not supported yet",
                query=self._text,
                span=target_return.var.span,
                hint=hint_for("projection"),
            )
        if target is None:
            raise self._unknown_variable(target_return.var.text, target_return.var.span)
        if any(node.id == target.id for scope in scopes if scope.optional for node in scope.nodes):
            raise UnsupportedCypherError(
                "cannot return a variable an OPTIONAL MATCH may leave unbound",
                query=self._text,
                span=target_return.var.span,
                hint="a null row is not a key set; return the variable the optional side hangs "
                "off, so every returned row has its keys",
            )
        if not wheres:
            where = BConst(ConstValue.TRUE)
        elif len(wheres) == 1:
            where = wheres[0]
        else:
            where = BAnd(tuple(wheres))
        # The page is validated before anything is returned, so a bad `$skip`/`$limit` is the
        # error even when the pattern itself is unsatisfiable and no row could ever come back.
        order = self._order(target_return, target)
        page_values: list[object] = []
        skip = None if target_return.skip is None else self._page(target_return.skip, page_values)
        limit = (
            None if target_return.limit is None else self._page(target_return.limit, page_values)
        )
        if unsatisfiable:
            # An empty interval cannot match: `WHERE FALSE`, with no `EXISTS` and no parameter
            # left behind (every value bound while validating the pattern is dropped with it).
            return Bound(
                target,
                (),
                (),
                (),
                (),
                (),
                (),
                BConst(ConstValue.FALSE),
                tuple(page_values),
                order=order,
                skip=skip,
                limit=limit,
            )
        values = tuple(self._values)
        if skip is not None:
            skip = BValue(skip.index + len(values), skip.pg_type)
        if limit is not None:
            limit = BValue(limit.index + len(values), limit.pg_type)
        return Bound(
            target,
            tuple(nodes),
            tuple(rels),
            tuple(inferred),
            tuple(recursive),
            tuple(trails),
            tuple(properties),
            where,
            values + tuple(page_values),
            tuple(scopes),
            order=order,
            skip=skip,
            limit=limit,
        )

    def _order(self, clause: Return, target: BNode) -> BOrder | None:
        """Resolve `ORDER BY v` against the returned variable and its declared key types.

        The result is a key set, so ordering is by the target's key columns alone: naming any
        other variable is refused with a hint, and an unknown name is the usual semantic error.
        A key column whose declared property type is `str` orders by code point (the planner
        pins `COLLATE "C"`); a key column no property declares has no declared type of its own.
        """
        item = clause.order
        if item is None:
            return None
        if item.var.text != clause.var.text:
            if item.var.text not in self._variables:
                raise self._unknown_variable(item.var.text, item.var.span)
            raise UnsupportedCypherError(
                "cannot order by a variable other than the returned one",
                query=self._text,
                span=item.var.span,
                hint=hint_for("order-by"),
            )
        node_type = target.node_type
        keys = tuple(BOrderKey(column, text_key(node_type, column)) for column in node_type.key)
        return BOrder(keys, item.direction is SortDirection.DESC)

    def _page(self, page: Page, values: list[object]) -> BValue:
        """One `SKIP`/`LIMIT` operand as a bound `bigint`: a literal, or a checked `$param`.

        Either operand is a value, never SQL text, so the emitted SQL always reads `%s::bigint`.
        A negative or out-of-int64 literal is a compile error; the same in a `$param` is a
        `ParameterError` naming the parameter and never echoing its value.
        """
        match page.value:
            case Lit(value=value, span=span):
                if not isinstance(value, int) or isinstance(value, bool):
                    raise AssertionError("internal error: a page literal must be an int")
                if value < 0:
                    raise CypherSyntaxError(
                        f"{page.keyword} must be a non-negative integer",
                        query=self._text,
                        span=span,
                        hint="a page value is zero or more; leave SKIP or LIMIT out instead",
                    )
                values.append(value)
                return BValue(len(values) - 1, PgType.BIGINT)
            case Param(name=name, span=span):
                source = self._param_value(name, span)
                page_value = source.value
                if type(page_value) is not int:
                    raise ParameterError(
                        f"parameter {bounded_text(source.shown)} must be an integer",
                        query=self._text,
                        span=span,
                        hint="pass a non-negative int for SKIP or LIMIT",
                    )
                if page_value < 0:
                    raise ParameterError(
                        f"parameter {bounded_text(source.shown)} must be non-negative",
                        query=self._text,
                        span=span,
                        hint="a page value is zero or more",
                    )
                if page_value > _INT64_MAX:
                    raise ParameterError(
                        f"parameter {bounded_text(source.shown)} is beyond bigint",
                        query=self._text,
                        span=span,
                        hint=f"pass at most {_INT64_MAX}",
                    )
                values.append(page_value)
                return BValue(len(values) - 1, PgType.BIGINT)

    def _with(self, clause: With) -> BExpr:
        """Apply one `WITH`: resolve its items, bind its filter, then commit the new scope.

        Cypher evaluates a `WITH`'s `WHERE` against the names it projects *and* the names still
        bound when the clause starts (the TCK's "WHERE sees a variable bound before but not after
        WITH"), so the filter is bound over both; only the projected names survive it. A name
        absent from the items is unbound afterwards, and a later reference is a semantic error
        naming it. `DISTINCT` is accepted and changes nothing: the result is a key set already.
        """
        self._optional_group = None
        kept_nodes: dict[str, BNode] = {}
        kept_rels: dict[str, tuple[BRel | None, RelPat]] = {}
        kept_optional: dict[str, int] = {}
        projected: set[str] = set()
        for item in clause.items:
            source = item.name.text
            target = (item.alias if item.alias is not None else item.name).text
            if target in kept_nodes or target in kept_rels:
                raise CypherSemanticError(
                    f"variable {bounded_text(target)} is declared twice by WITH",
                    query=self._text,
                    span=(item.alias if item.alias is not None else item.name).span,
                    hint="give each projected name its own variable",
                )
            node = self._variables.get(source)
            if node is not None:
                kept_nodes[target] = node
            else:
                relation = self._rel_vars.get(source)
                if relation is None:
                    raise self._unknown_variable(
                        source, item.name.span, self._with_item_hint(source, projected)
                    )
                kept_rels[target] = relation
            group = self._optional_of.get(source)
            if group is not None:
                kept_optional[target] = group
            projected.add(target)
        dropped = (set(self._variables) | set(self._rel_vars)) - set(kept_nodes) - set(kept_rels)
        before = (self._variables, self._rel_vars, self._optional_of)
        # A projected name replaces whatever it shadowed, in every scope map: an alias may take
        # the name of a variable the WITH does not keep, and must not inherit its null-ness.
        self._variables = {
            name: node for name, node in self._variables.items() if name not in projected
        } | kept_nodes
        self._rel_vars = {
            name: rel for name, rel in self._rel_vars.items() if name not in projected
        } | kept_rels
        self._optional_of = {
            name: group for name, group in self._optional_of.items() if name not in projected
        } | kept_optional
        try:
            where = (
                self._condition(clause.where.expr)
                if clause.where is not None
                else BConst(ConstValue.TRUE)
            )
        finally:
            self._variables, self._rel_vars, self._optional_of = before
        self._variables = kept_nodes
        self._rel_vars = kept_rels
        self._optional_of = kept_optional
        self._dropped |= dropped
        self._dropped -= projected
        return where

    def _with_item_hint(self, source: str, projected: set[str]) -> str:
        """Why a `WITH` item's name did not resolve.

        The items read the scope the clause starts with, so a name only an earlier item of the
        same `WITH` introduced (`WITH a AS b, b AS c`) is not visible to a later one; a name an
        earlier `WITH` dropped keeps the drop's own hint.
        """
        if source in self._dropped:
            return _DROPPED_BY_WITH
        return _WITH_ITEMS_SEE_BEFORE if source in projected else _DECLARE_IN_MATCH
