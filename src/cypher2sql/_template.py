"""The public structural shape of a PEP 750 template, importable on every Python version.

A real `string.templatelib.Template` satisfies this protocol, but so does any object carrying the
same two read-only attributes. That is what lets a 3.12 caller build the shape itself and what
keeps `to_sql` free of a 3.14-only import; only the `t"..."` syntax itself needs 3.14.
"""

from __future__ import annotations

from typing import Protocol, runtime_checkable


@runtime_checkable
class Interpolation(Protocol):
    """One `{expr}` of a PEP 750 template (`string.templatelib.Interpolation` satisfies it).

    Only the value is ever read by the compiler; the other three fields are part of the shape so
    a value token can show how the interpolation was written and refuse a conversion or format
    spec. A `!s`, `!r` or `!a` conversion appears here and never turns a value into query text.
    """

    @property
    def value(self) -> object:
        """The evaluated value; it only ever becomes a bound parameter."""
        ...

    @property
    def expression(self) -> str:
        """The source text inside the braces, used to name the value in errors."""
        ...

    @property
    def conversion(self) -> str | None:
        """`!s`/`!r`/`!a`, which a value token never accepts."""
        ...

    @property
    def format_spec(self) -> object:
        """`:>5`, which a value token never accepts."""
        ...


@runtime_checkable
class TemplateLike(Protocol):
    """A template's literal strings and its interpolations, in source order.

    `strings` has one more entry than `interpolations`: the text before the first `{expr}`, the
    text between each pair, and the text after the last one. Each interpolation is a value object
    with `value`, `expression`, `conversion` and `format_spec` (stdlib `Interpolation`), but only
    the value is ever read by the compiler.
    """

    @property
    def strings(self) -> tuple[str, ...]:
        """The literal text: one more entry than there are interpolations."""
        ...

    @property
    def interpolations(self) -> tuple[Interpolation, ...]:
        """The values, in source order; each becomes one bound parameter."""
        ...
