"""AST + Schema → bound IR: name resolution, property predicates, parameter typing.

Every lookup key is a name from the query; every answer comes from the declared schema. Unknown
names are compile errors that suggest declared names only, and a `$param` value must fit the
property's type before PostgreSQL ever sees it. Values are appended to `Bound.values`; no value is
ever part of a message or of the plan.
"""

from __future__ import annotations

import math
from collections.abc import Mapping
from datetime import date, datetime
from decimal import Decimal
from typing import cast
from uuid import UUID

from ._ast import Create, Expr, Lit, Match, Name, NodePat, Param, Query, Return
from ._errors import (
    CypherSemanticError,
    LimitExceededError,
    ParameterError,
    UnsupportedCypherError,
    did_you_mean,
)
from ._ir import (
    BAnd,
    BCmp,
    BCol,
    BConst,
    BExpr,
    BNode,
    BNullFold,
    Bound,
    BValue,
    ConstValue,
    PgType,
    pg_type,
)
from ._schema import Column, NodeType, Schema, _property_type_label

_INT64_MIN = -(2**63)
_INT64_MAX = 2**63 - 1
_DECIMAL_PRECISION = 131072
_DECIMAL_SCALE = 16383
_DECLARE_IN_MATCH = "declare it in MATCH"


def bind(query: Query, text: str, schema: Schema, params: Mapping[str, object]) -> Bound:
    """Resolve one parsed query against `schema`, with `params` supplying `$name` values."""
    return _Binder(text, schema, params).bind(query)


class _Binder:
    """One bind of one query; accumulates the parameter values in textual order."""

    def __init__(self, text: str, schema: Schema, params: Mapping[str, object]) -> None:
        self._text = text
        self._schema = schema
        self._params = params
        self._values: list[object] = []

    def bind(self, query: Query) -> Bound:
        matches: list[Match] = []
        target_return: Return | None = None
        for clause in query.clauses:
            match clause:
                case Create():
                    raise UnsupportedCypherError(
                        "CREATE is not supported yet", query=self._text, span=clause.span
                    )
                case Match():
                    matches.append(clause)
                case Return():
                    target_return = clause
        for match_clause in matches:
            if match_clause.optional:
                raise UnsupportedCypherError(
                    "OPTIONAL MATCH is not supported yet",
                    query=self._text,
                    span=match_clause.span,
                )
        if len(matches) > 1:
            raise UnsupportedCypherError(
                "multiple MATCH clauses are not supported yet",
                query=self._text,
                span=matches[1].span,
            )
        target_return = cast(Return, target_return)
        nodes: list[BNode] = []
        predicates: list[BExpr] = []
        declared: dict[str, BNode] = {}
        if matches:
            node, node_predicates = self._match(matches[0])
            nodes.append(node)
            predicates.extend(node_predicates)
            if matches[0].paths[0].elements[0].var is not None:
                declared[matches[0].paths[0].elements[0].var.text] = node
        target = declared.get(target_return.var.text)
        if target is None:
            raise CypherSemanticError(
                f"unknown variable {target_return.var.text}",
                query=self._text,
                span=target_return.var.span,
                hint=_DECLARE_IN_MATCH,
            )
        return Bound(target, tuple(nodes), _conjunction(predicates), tuple(self._values))

    def _match(self, clause: Match) -> tuple[BNode, list[BExpr]]:
        """Bind the single node pattern this slice supports."""
        elements = sum(len(path.elements) for path in clause.paths)
        limit = self._schema.limits.max_pattern_size
        if elements > limit:
            raise LimitExceededError(
                f"pattern has {elements} elements; max_pattern_size is {limit}",
                query=self._text,
                span=clause.span,
            )
        if clause.where is not None:
            raise UnsupportedCypherError(
                "WHERE is not supported yet", query=self._text, span=clause.where.span
            )
        if len(clause.paths) > 1:
            raise UnsupportedCypherError(
                "MATCH with more than one node pattern is not supported yet",
                query=self._text,
                span=clause.paths[1].span,
            )
        pattern = clause.paths[0].elements[0]
        node_type = self._node_type(pattern)
        node = BNode(0, node_type)
        return node, self._properties(node, pattern)

    def _node_type(self, pattern: NodePat) -> NodeType:
        if len(pattern.labels) > 1:
            first, second = pattern.labels[0], pattern.labels[1]
            subject = pattern.var.text if pattern.var is not None else "a node"
            raise CypherSemanticError(
                f"{subject} has more than one label",
                query=self._text,
                span=(first.span[0], second.span[1]),
                hint="give each node one label",
            )
        if pattern.labels:
            return self._find_node_type(pattern.labels[0])
        candidates = self._schema.nodes
        if len(candidates) == 1:
            return candidates[0]
        subject = pattern.var.text if pattern.var is not None else "the pattern"
        listed = " or ".join(f":{candidate.label}" for candidate in candidates) or "none declared"
        raise CypherSemanticError(
            f"cannot tell which node type {subject} is: {listed}",
            query=self._text,
            span=pattern.span,
            hint="add a label",
        )

    def _find_node_type(self, name: Name) -> NodeType:
        for node in self._schema.nodes:
            if node.label == name.text:
                return node
        labels = [node.label for node in self._schema.nodes]
        raise CypherSemanticError(
            f"unknown label :{name.text}",
            query=self._text,
            span=name.span,
            hint=did_you_mean(name.text, labels, prefix=":"),
        )

    def _properties(self, node: BNode, pattern: NodePat) -> list[BExpr]:
        predicates: list[BExpr] = []
        seen: set[str] = set()
        for entry in pattern.props:
            key = entry.key.text
            if key in seen:
                raise CypherSemanticError(
                    f"duplicate property {key}", query=self._text, span=entry.key.span
                )
            seen.add(key)
            column = node.node_type.properties.get(key)
            if column is None:
                raise CypherSemanticError(
                    f"unknown property {key} on :{node.node_type.label}",
                    query=self._text,
                    span=entry.key.span,
                    hint=self._property_hint(node.node_type, key),
                )
            predicates.append(self._equality(node, column, entry.value))
        return predicates

    def _property_hint(self, node_type: NodeType, key: str) -> str | None:
        if key in node_type.key:
            return f"`{key}` is the primary key of {node_type.label}; add it to properties"
        return did_you_mean(key, node_type.properties.keys())

    def _equality(self, node: BNode, column: Column, expr: Expr) -> BExpr:
        expected = pg_type(column.type)
        column_ref = BCol(node.id, column.name, expected)
        match expr:
            case Lit(value=value):
                if _fits(value, column.type) and not _is_nan(value):
                    return BCmp(column_ref, self._value(value, expected))
                return _null_fold(column_ref)
            case Param(name=name, span=span):
                if name not in self._params:
                    raise ParameterError(
                        f"missing parameter ${name}",
                        query=self._text,
                        span=span,
                        hint=f'pass it in params: to_sql(cypher, {{"{name}": ...}})',
                    )
                argument = self._params[name]
                if not _fits(argument, column.type):
                    raise ParameterError(
                        f"parameter ${name} is not a valid {_property_type_label(column.type)}",
                        query=self._text,
                        span=span,
                    )
                if _is_nan(argument):
                    return _null_fold(column_ref)
                return BCmp(column_ref, self._value(argument, expected))
            case _:
                raise UnsupportedCypherError(
                    "a property map value must be a literal or a $parameter",
                    query=self._text,
                    span=expr.span,
                )

    def _value(self, value: object, property_type: PgType) -> BValue:
        self._values.append(value)
        return BValue(len(self._values) - 1, property_type)


def _conjunction(predicates: list[BExpr]) -> BExpr:
    if not predicates:
        return BConst(ConstValue.TRUE)
    if len(predicates) == 1:
        return predicates[0]
    return BAnd(tuple(predicates))


def _null_fold(column: BCol) -> BExpr:
    """False on a non-null row, null on a null one, matching Cypher's comparison to null."""
    return BNullFold(column)


def _is_nan(value: object) -> bool:
    if isinstance(value, float):
        return math.isnan(value)
    if isinstance(value, Decimal):
        return value.is_nan()
    return False


def _fits(value: object, property_type: object) -> bool:
    """Whether `value` fits the declared property type, per the api.md table."""
    if value is None:
        return True
    if property_type is str:
        return isinstance(value, str) and _str_fits(value)
    if property_type is bool:
        return isinstance(value, bool)
    if property_type is int:
        return _int_fits(value)
    if property_type is float:
        return isinstance(value, float) or _int_fits(value)
    if property_type is Decimal:
        return _decimal_fits(value)
    if property_type is date:
        return isinstance(value, date) and not isinstance(value, datetime)
    if property_type is datetime:
        return isinstance(value, datetime)
    if property_type is UUID:
        return isinstance(value, UUID)
    return False


def _str_fits(value: str) -> bool:
    if "\x00" in value:
        return False
    try:
        value.encode("utf-8")
    except UnicodeEncodeError:
        return False
    return True


def _int_fits(value: object) -> bool:
    return (
        isinstance(value, int) and not isinstance(value, bool) and _INT64_MIN <= value <= _INT64_MAX
    )


def _decimal_fits(value: object) -> bool:
    if _int_fits(value):
        return True
    if not isinstance(value, Decimal):
        return False
    if value.is_nan():
        return True
    if value.is_infinite():
        return False
    digits = value.as_tuple().digits
    exponent = cast(int, value.as_tuple().exponent)
    whole = max(len(digits) + exponent, 0)
    fraction = max(-exponent, 0)
    return whole <= _DECIMAL_PRECISION and fraction <= _DECIMAL_SCALE
