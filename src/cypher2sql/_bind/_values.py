"""Property values against declared types: comparisons, lists, strings and POSIX regexps.

A literal or `$param` value is checked against the property's declared type before it is bound, so
PostgreSQL never sees a cast it would have to guess: a value that cannot fit folds per Cypher, a
`$param` that cannot fit raises. A string pattern's anchors, classes and escapes are validated
here too, so the emitter only ever writes a pattern PostgreSQL can compile."""

from __future__ import annotations

import math
from decimal import Decimal
from typing import cast

from cypher2sql._ast import (
    ExistsSubquery,
    Expr,
    In,
    ListLit,
    Lit,
    Name,
    Param,
    PatternPredicate,
    Regex,
    StringOp,
    StringPredicate,
    Var,
)
from cypher2sql._compare import (
    _INT64_MAX,
    _INT64_MIN,
    _NAN_TYPES,
    _fits,
    _int_fits,
    _is_nan,
    _mismatch,
    _nan_cast,
    _nan_fold,
    _property_type_hint,
    _str_fits,
    _ValueSource,
)
from cypher2sql._errors import (
    CypherSemanticError,
    ParameterError,
    Span,
    UnsupportedCypherError,
    bounded_text,
)
from cypher2sql._ir import (
    BAnd,
    BArray,
    BCmp,
    BCol,
    BConst,
    BExpr,
    BFold,
    BIsNull,
    BNaN,
    BNot,
    BOr,
    BOwner,
    BPresent,
    BStringOp,
    ConstValue,
    Op,
    PgType,
    pg_type,
    property_type,
)
from cypher2sql._schema import (
    Column,
    PropertyType,
    _property_type_label,
)

from ._base import _NUMERIC_TYPES, _UNORDERED, _BindBase, _Conditional, _Operand

_B_STRING_OP: dict[StringOp, BStringOp] = {
    StringOp.STARTS_WITH: BStringOp.STARTS_WITH,
    StringOp.ENDS_WITH: BStringOp.ENDS_WITH,
    StringOp.CONTAINS: BStringOp.CONTAINS,
}


#: A list element the compared column can never equal: dropped from a literal list, refused when
#: it came from a `$parameter` list.
_UNMATCHABLE = object()


def _list_hint(declared: PropertyType) -> str:
    """The one static hint an unfit list `$parameter` gets, per declared property type."""
    return f"each element must be {_property_type_label(declared)} or null"


def _leading_flags(pattern: str) -> str | None:
    """The letters of a leading `(?flags)` group, or `None` when the pattern has none.

    Only a group that closes immediately after ASCII letters is a flag group; `(?:…)`,
    `(?i:…)` and a lookahead are ordinary balanced groups.
    """
    if not pattern.startswith("(?"):
        return None
    end = pattern.find(")", 2)
    if end == -1:
        return None
    flags = pattern[2:end]
    if flags and flags.isascii() and flags.isalpha():
        return flags
    return None


def _class_end(pattern: str, start: int) -> int:
    """The index just past the `]` closing the bracket expression opened at `start`.

    A `]` is literal as the first character (after `^`), and `[. .]`, `[: :]` and `[= =]` are
    bracket expressions whose own `]` does not close the outer class, exactly as POSIX ARE reads
    them. An unterminated class returns `len(pattern)`: PostgreSQL rejects it at execute, so it
    cannot hide a group close from this balance check.
    """
    index = start + 1
    if index < len(pattern) and pattern[index] == "^":
        index += 1
    if index < len(pattern) and pattern[index] == "]":
        index += 1
    while index < len(pattern):
        char = pattern[index]
        if char == "\\":
            index += 2
            continue
        if char == "[" and index + 1 < len(pattern) and pattern[index + 1] in ".:=":
            end = pattern.find(pattern[index + 1] + "]", index + 2)
            if end == -1:
                return len(pattern)
            index = end + 2
            continue
        if char == "]":
            return index + 1
        index += 1
    return len(pattern)


def _list_element(source: _ValueSource, declared: PropertyType, text: str) -> object:
    """One list element as the array will carry it, or `_UNMATCHABLE`.

    Cypher compares every element with the column's value, so an element of another type is
    simply never equal; NaN is never equal to anything either, and PostgreSQL would make it equal
    itself, so it is dropped too. A `$parameter` list is a caller mistake instead: it raises,
    naming the parameter and the declared type, never the value.
    """
    value = source.value
    if value is None:
        return None
    converted = _list_value(value, declared)
    if converted is not _UNMATCHABLE:
        return converted
    if source.param is not None:
        raise ParameterError(
            f"parameter {bounded_text(source.shown)} is not a list of "
            f"{_property_type_label(declared)}",
            query=text,
            span=source.span,
            hint=_list_hint(declared),
        )
    return _UNMATCHABLE


def _list_value(value: object, declared: PropertyType) -> object:
    """One element in the array's element type, or `_UNMATCHABLE` when it cannot be one."""
    if _is_nan(value):
        return _UNMATCHABLE
    if declared is int:
        if _int_fits(value):
            return value
        # Cypher's one numeric domain: an integral float inside int64 *is* that integer.
        if isinstance(value, float) and value.is_integer() and _INT64_MIN <= value <= _INT64_MAX:
            return int(value)
        return _UNMATCHABLE
    if declared is float:
        if isinstance(value, float):
            return value
        if _int_fits(value):
            nearest = float(cast(int, value))
            # No double equals the integer, so no `double precision` column can equal it.
            return nearest if nearest == value else _UNMATCHABLE
        return _UNMATCHABLE
    return value if _fits(value, declared) else _UNMATCHABLE


def _fold_string(
    op: StringOp, left: _ValueSource, right: _ValueSource, text: str, span: Span
) -> ConstValue:
    """Two values compared by a string predicate: Cypher decides it, keeping NULL's answer."""
    if left.value is None or right.value is None:
        return ConstValue.NULL
    for side in (left, right):
        if side.param is not None and not isinstance(side.value, str):
            raise ParameterError(
                f"parameter {bounded_text(side.shown)} is not a valid str",
                query=text,
                span=side.span,
                hint=_property_type_hint(str),
            )
    if not isinstance(left.value, str) or not isinstance(right.value, str):
        return ConstValue.NULL
    match op:
        case StringOp.STARTS_WITH:
            answer = left.value.startswith(right.value)
        case StringOp.ENDS_WITH:
            answer = left.value.endswith(right.value)
        case StringOp.CONTAINS:
            answer = right.value in left.value
    return ConstValue.TRUE if answer else ConstValue.FALSE


def _flip(op: Op) -> Op:
    match op:
        case Op.LT:
            return Op.GT
        case Op.LE:
            return Op.GE
        case Op.GT:
            return Op.LT
        case Op.GE:
            return Op.LE
        case _:
            return op


class _Values(_BindBase):
    """Value binding: declared-type checks, folds and the list/string/regexp forms."""

    def _mapped_value(self, owner: BOwner, column: Column, expr: Expr) -> BExpr:
        """A property map's `key: value`: equality with a literal or a `$parameter`."""
        column_ref = BCol(owner, column.name, pg_type(column.type))
        match expr:
            case Lit(value=value, span=span):
                return self._value_comparison(Op.EQ, column_ref, _ValueSource(value, None, span))
            case Param(name=name, span=span):
                return self._value_comparison(Op.EQ, column_ref, self._param_value(name, span))
            case _:
                raise UnsupportedCypherError(
                    "a property map value must be a literal or a $parameter",
                    query=self._text,
                    span=expr.span,
                )

    def _condition_not_a_value(
        self, expr: In | StringPredicate | Regex | PatternPredicate | ExistsSubquery
    ) -> CypherSemanticError:
        """A construct that is only ever a condition, used where a value is required.

        `EXISTS` and a pattern predicate are questions with no `IS NULL` answer; `IN`, a string
        predicate and `=~` are conditions too, so no comparison or string-predicate operand has an
        answer for them. Saying so is a teaching error, never an internal assertion that escapes
        as a crash.
        """
        match expr:
            case In(span=span):
                return CypherSemanticError(
                    "IN is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition, e.g. n.prop IN $values",
                )
            case StringPredicate(op=op, span=span):
                return CypherSemanticError(
                    f"{op.value} is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition, e.g. n.name STARTS WITH $text",
                )
            case Regex(span=span):
                return CypherSemanticError(
                    "=~ is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition, e.g. n.name =~ 'A.*'",
                )
            case PatternPredicate(span=span):
                return CypherSemanticError(
                    "a pattern predicate is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="use it as a condition; when a variable it names may be missing, "
                    "test that variable with IS NULL",
                )
            case ExistsSubquery(span=span):
                return CypherSemanticError(
                    "EXISTS is a condition, not a value",
                    query=self._text,
                    span=span,
                    hint="EXISTS is false, never NULL, when no row matches; use it as a condition",
                )

    def _conditional_comparison(self, op: Op, left: _Operand, right: _Operand, span: Span) -> BExpr:
        """Comparing boolean expressions: only equality is Cypher's, ordering is null."""
        if op not in (Op.EQ, Op.NE):
            return BConst(ConstValue.NULL)
        sides: list[BExpr] = []
        for side in (left, right):
            match side:
                case _Conditional(expr=expr):
                    sides.append(expr)
                case _ValueSource(value=None):
                    return BConst(ConstValue.NULL)
                case _ValueSource(value=value, param=param) if isinstance(value, bool):
                    sides.append(
                        BConst(ConstValue.TRUE if value else ConstValue.FALSE)
                        if param is None
                        else self._value(value, PgType.BOOLEAN)
                    )
                case _:
                    raise UnsupportedCypherError(
                        "comparing this expression is not supported yet",
                        query=self._text,
                        span=span,
                    )
        return BCmp(op, sides[0], sides[1])

    def _column_comparison(
        self,
        op: Op,
        left: BCol,
        right: BCol,
        left_name: str,
        right_name: str,
        span: Span,
    ) -> BExpr:
        left_type = property_type(left.pg_type)
        right_type = property_type(right.pg_type)
        other_type = right_type if left_type is float else left_type
        # A float with an int/Decimal property goes through `double precision`: refuse.
        if (left_type is float) != (right_type is float) and other_type in (int, Decimal):
            float_name, other_name = (
                (left_name, right_name) if left_type is float else (right_name, left_name)
            )
            raise UnsupportedCypherError(
                f"cannot compare float property {bounded_text(float_name)} with "
                f"{_property_type_label(other_type)} property {bounded_text(other_name)} exactly",
                query=self._text,
                span=span,
                hint="PostgreSQL compares the pair through double precision, which rounds values "
                "that need more than 53 bits; compare each property with a value, or store both in "
                "columns of one exact numeric type (e.g. numeric)",
            )
        if left_type is not right_type and not (
            left_type in _NUMERIC_TYPES and right_type in _NUMERIC_TYPES
        ):
            return _mismatch(op, (left, right))
        if left_type in _UNORDERED and op not in (Op.EQ, Op.NE):
            # Cypher has no ordering for booleans: it is null, never PostgreSQL's false < true.
            return BConst(ConstValue.NULL)
        comparison = BCmp(op, left, right)
        if left.pg_type not in _NAN_TYPES and right.pg_type not in _NAN_TYPES:
            return comparison
        if op is Op.NE:
            extras = tuple(
                BAnd((BCmp(Op.EQ, column, BNaN(_nan_cast(column, other))), BIsNull(other, True)))
                for column, other in ((left, right), (right, left))
            )
            return BOr((comparison, *extras))
        guards = tuple(
            BOr((BCmp(Op.NE, column, BNaN(_nan_cast(column, other))), BIsNull(other)))
            for column, other in ((left, right), (right, left))
        )
        return BAnd((comparison, *guards))

    def _value_comparison(self, op: Op, column: BCol, value: _ValueSource) -> BExpr:
        if value.value is None:
            return BConst(ConstValue.NULL)
        declared = property_type(column.pg_type)
        if declared is int and isinstance(value.value, float):
            return self._int_float_comparison(op, column, value.value)
        if not _fits(value.value, declared):
            if value.param is not None:
                raise ParameterError(
                    f"parameter {bounded_text(value.shown)} is not a valid "
                    f"{_property_type_label(declared)}",
                    query=self._text,
                    span=value.span,
                    hint=_property_type_hint(declared),
                )
            return self._literal_mismatch(op, column, value)
        if _is_nan(value.value):
            # A NaN value keeps its null-ness: ordering is false on a value row, null on NULL.
            return _nan_fold(op, column)
        if declared is float and isinstance(value.value, int):
            return self._int_float_column_comparison(op, column, value.value)
        if declared in _UNORDERED and op not in (Op.EQ, Op.NE):
            # Booleans are not ordered in Cypher, so `active > true` is null, not PostgreSQL's
            # `TRUE > FALSE`.
            return BConst(ConstValue.NULL)
        if isinstance(value.value, bool) and value.param is None:
            return BCmp(op, column, BConst(ConstValue.TRUE if value.value else ConstValue.FALSE))
        comparison = BCmp(op, column, self._value(value.value, column.pg_type))
        if op in (Op.GT, Op.GE) and column.pg_type in _NAN_TYPES:
            return BAnd((comparison, BCmp(Op.NE, column, BNaN(column.pg_type))))
        return comparison

    def _int_float_comparison(self, op: Op, column: BCol, number: float) -> BExpr:
        """A float compared with an int property, in Cypher's one numeric domain.

        An integral float inside int64 is exactly an integer, so it binds as that `int` and
        compares `%s::bigint` — exact and index-friendly on the column. A fractional float, or a
        magnitude outside int64, binds as the double's exact decimal value and casts
        `%s::numeric`, so the `bigint` column is promoted exactly and no int64 bit is ever
        rounded. NaN folds like every other NaN value, and ±infinity is beyond every int64, so
        its answer is definite and only null-ness is kept.
        """
        if math.isnan(number):
            return _nan_fold(op, column)
        if math.isinf(number):
            match op:
                case Op.EQ:
                    answer = False
                case Op.NE:
                    answer = True
                case Op.LT | Op.LE:
                    answer = number > 0
                case _:
                    answer = number < 0
            return BFold(BIsNull(column), negated=answer)
        if number.is_integer() and _INT64_MIN <= number <= _INT64_MAX:
            return BCmp(op, column, self._value(int(number), PgType.BIGINT))
        return BCmp(op, column, self._value(Decimal(number), PgType.NUMERIC))

    def _int_float_column_comparison(self, op: Op, column: BCol, number: int) -> BExpr:
        """An int compared with a float property, exactly, through the nearest double.

        `float(number)` is the nearest double. When it is the number itself one `double
        precision` comparison is exact. Otherwise no double equals the number, so `=`/`<>` fold
        and ordering compares against the nearest double with the operator its side demands: if
        the double is below the number, `d < n` is `d <= nearest`; if above, `d < n` is
        `d < nearest`, and `>` mirrors. Only a `>`/`>=` needs the NaN-column guard, because
        PostgreSQL sorts NaN above every double while Cypher makes the comparison false.
        """
        nearest = float(number)
        if nearest == number:
            comparison = BCmp(op, column, self._value(nearest, column.pg_type))
        elif op is Op.EQ:
            return BFold(BIsNull(column))
        elif op is Op.NE:
            return BFold(BIsNull(column), negated=True)
        else:
            match op:
                case Op.LT | Op.LE:
                    operator = Op.LE if nearest < number else Op.LT
                case _:
                    operator = Op.GE if nearest > number else Op.GT
            comparison = BCmp(operator, column, self._value(nearest, column.pg_type))
        if op in (Op.GT, Op.GE):
            # A float property is always `double precision`, which PostgreSQL has NaN for.
            return BAnd((comparison, BCmp(Op.NE, column, BNaN(column.pg_type))))
        return comparison

    def _literal_mismatch(self, op: Op, column: BCol, value: _ValueSource) -> BExpr:
        """A literal Cypher decides alone folds; an unstorable string never arrives as SQL."""
        if (
            property_type(column.pg_type) is str
            and isinstance(value.value, str)
            and not _str_fits(value.value)
            and op not in (Op.EQ, Op.NE)
        ):
            raise UnsupportedCypherError(
                "a string PostgreSQL cannot store cannot be ordered",
                query=self._text,
                span=value.span,
                hint="compare it with = or <> instead",
            )
        return _mismatch(op, (column,))

    def _list_sources(
        self, items: ListLit | Param, declared: PropertyType | None
    ) -> tuple[_ValueSource, ...]:
        """The list's elements as value tokens; a `$parameter` must hold a list, never a scalar.

        `declared` names the compared property's type in a mismatch message, or is `None` when the
        left side has no declared type.
        """
        match items:
            case ListLit(items=elements):
                return tuple(self._list_item(element) for element in elements)
            case Param(name=name, span=span):
                whole = self._param_value(name, span)
                if not isinstance(whole.value, list | tuple):
                    raise self._not_a_list(whole, declared)
                return tuple(
                    _ValueSource(value, whole.param, whole.span, whole.label)
                    for value in whole.value
                )

    def _list_item(self, element: Expr) -> _ValueSource:
        """One item of a list literal: a literal or a `$parameter`, never a computed value."""
        match element:
            case Lit(value=value, span=span):
                return _ValueSource(value, None, span)
            case Param(name=name, span=span):
                return self._param_value(name, span)
            case _:
                raise UnsupportedCypherError(
                    "a list element must be a literal or a $parameter",
                    query=self._text,
                    span=element.span,
                    hint="write the values in the list, or pass the whole list as one $parameter",
                )

    def _not_a_list(self, source: _ValueSource, declared: PropertyType | None) -> ParameterError:
        """A list parameter that is not a list, or whose elements cannot be the declared type."""
        detail = "" if declared is None else f" of {_property_type_label(declared)}"
        hint = "pass a list of values" if declared is None else _list_hint(declared)
        return ParameterError(
            f"parameter {bounded_text(source.shown)} is not a list{detail}",
            query=self._text,
            span=source.span,
            hint=hint,
        )

    def _array(self, values: list[object], pg: PgType) -> BArray:
        self._values.append(values)
        return BArray(len(self._values) - 1, pg)

    def _string_operand(self, column: BCol, operand: _Operand, span: Span) -> _ValueSource | BExpr:
        """A string literal or `$parameter`, or the constant a bad one folds to.

        A non-string literal makes the answer NULL, as in Cypher; a `$parameter` that is not a
        string, or is a string PostgreSQL cannot store, raises naming the parameter and never its
        value. Both the string predicates and `=~` share this check, so their answers cannot
        drift apart.
        """
        match operand:
            case _ValueSource(value=None):
                return BConst(ConstValue.NULL)
            case _ValueSource(value=value, param=param) as source:
                if not isinstance(value, str):
                    if param is not None:
                        raise self._not_a_string(source)
                    return BConst(ConstValue.NULL)
                if not _str_fits(value):
                    if param is not None:
                        raise self._not_a_string(source)
                    return BFold(BIsNull(column))
                return source
            case _:
                raise self._string_operand_error(span)

    def _string_operand_error(self, span: Span) -> UnsupportedCypherError:
        return UnsupportedCypherError(
            "a string predicate compares a property with a literal, a $parameter or a property",
            query=self._text,
            span=span,
            hint="write the property on the left, e.g. n.name STARTS WITH $text",
        )

    def _check_regex(self, source: _ValueSource) -> None:
        """Refuse a pattern that could break the anchor wrapper or needs inline flags.

        PostgreSQL applies `~` to the pattern as its own program. An unescaped `)` at depth zero
        would close the `(?: … )` wrapper the emitter writes and turn the anchors into a
        fail-open alternation, so group balance is checked here, outside `[...]` classes and
        backslash escapes. A leading `(?flags)` group is refused too: PostgreSQL applies inline
        options only at the very start of a pattern, which is outside the wrapper, and the only
        way to hoist it is to put caller text into the SQL string.
        """
        pattern = cast(str, source.value)
        flags = _leading_flags(pattern)
        if flags is not None:
            raise self._regex_pattern_error(
                source,
                f"starts with a (?{flags}) group",
                "write the pattern without the flag, matching each case explicitly "
                "(e.g. 'ABC|abc')",
            )
        depth = 0
        index = 0
        while index < len(pattern):
            char = pattern[index]
            if char == "\\":
                index += 2
                continue
            if char == "[":
                index = _class_end(pattern, index)
                continue
            if char == "(":
                depth += 1
            elif char == ")":
                depth -= 1
                if depth < 0:
                    break
            index += 1
        if depth != 0:
            raise self._regex_pattern_error(
                source,
                "has unbalanced parentheses",
                "escape parentheses or use a character class",
            )

    def _regex_pattern_error(
        self, source: _ValueSource, problem: str, hint: str
    ) -> CypherSemanticError | ParameterError:
        """A malformed pattern: a `$param` names itself, a literal names the query text."""
        if source.param is not None:
            return ParameterError(
                f"parameter {bounded_text(source.shown)} {problem}",
                query=self._text,
                span=source.span,
                hint=hint,
            )
        return CypherSemanticError(
            f"the regular expression {problem}",
            query=self._text,
            span=source.span,
            hint=hint,
        )

    def _not_a_string(self, source: _ValueSource) -> ParameterError:
        return ParameterError(
            f"parameter {bounded_text(source.shown)} is not a valid str",
            query=self._text,
            span=source.span,
            hint=_property_type_hint(str),
        )

    def _has_label(self, operand: Var, label: Name) -> BExpr:
        """Labels are static: the inferred node type decides the predicate at bind time.

        A node an earlier `OPTIONAL MATCH` may leave unbound is not static: `b:B` is null when the
        optional side matched nothing, so the predicate cannot be folded without changing whether
        a row survives a `NOT`.
        """
        if operand.name in self._rel_vars:
            raise CypherSemanticError(
                f"a relationship cannot have a label: {bounded_text(operand.name)}",
                query=self._text,
                span=operand.span,
                hint="labels apply to nodes",
            )
        group = self._optional_of.get(operand.name)
        if group is not None and group != self._optional_group:
            node = self._variable(operand.name, operand.span)
            node_type = self._find_node_type(label)
            if node_type.label == node.node_type.label:
                # Present and the right label, or missing: the group's presence is exactly the
                # `TRUE`/`NULL` this predicate has, so a `NOT` keeps NULL as NULL.
                return BPresent(group)
            # The variable's one label cannot change, so a different label is `FALSE` when the
            # optional side matched and `NULL` when it did not.
            return BAnd((BNot(BPresent(group)), BConst(ConstValue.NULL)))
        node = self._variable(operand.name, operand.span)
        node_type = self._find_node_type(label)
        return BConst(
            ConstValue.TRUE if node.node_type.label == node_type.label else ConstValue.FALSE
        )

    def _condition_property(self, owner: str, key: str, key_span: Span, span: Span) -> BExpr:
        """A boolean property is a condition by itself; anything else is not one."""
        column = self._property(owner, key, key_span, span)
        if column.pg_type is not PgType.BOOLEAN:
            raise CypherSemanticError(
                "expected a condition",
                query=self._text,
                span=key_span,
                hint="compare it, e.g. n.prop = $value",
            )
        return column
