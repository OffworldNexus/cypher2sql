"""`Limits`: the resource bounds applied to untrusted Cypher text."""

from __future__ import annotations

from dataclasses import dataclass
from typing import cast

from ._errors import SchemaError


@dataclass(frozen=True, slots=True, kw_only=True)
class Limits:
    """Resource limits for untrusted queries; every bound is a real `int` of at least one."""

    max_query_length: int = 10_000
    max_nesting: int = 32
    max_pattern_size: int = 32
    max_path_length: int = 8
    max_inferred_paths: int = 32
    max_edge_branches: int = 32
    open_path_length: int | None = None

    def __post_init__(self) -> None:
        _validate_limits(self)


def _validate_limits(limits: object) -> None:
    """Reject a limits object that cannot bound anything; `Schema` re-checks what it is given."""
    for name in (
        "max_query_length",
        "max_nesting",
        "max_pattern_size",
        "max_path_length",
        "max_inferred_paths",
        "max_edge_branches",
    ):
        _positive_int(limits, name)
    _open_path_length(limits)


def _copy_limits(limits: object) -> Limits:
    """Snapshot any limits object into a real `Limits`, so callers cannot change it later."""
    _validate_limits(limits)
    return Limits(
        max_query_length=cast(int, _field(limits, "max_query_length")),
        max_nesting=cast(int, _field(limits, "max_nesting")),
        max_pattern_size=cast(int, _field(limits, "max_pattern_size")),
        max_path_length=cast(int, _field(limits, "max_path_length")),
        max_inferred_paths=cast(int, _field(limits, "max_inferred_paths")),
        max_edge_branches=cast(int, _field(limits, "max_edge_branches")),
        open_path_length=cast(int | None, _field(limits, "open_path_length")),
    )


def _field(limits: object, name: str) -> object:
    try:
        return getattr(limits, name)
    except AttributeError:
        raise SchemaError(f"Limits: missing {name}") from None


def _positive_int(limits: object, name: str) -> None:
    value = _field(limits, name)
    if type(value) is not int or value < 1:
        raise SchemaError(f"Limits: {name} must be a positive integer, got {value!r}")


def _open_path_length(limits: object) -> None:
    """`open_path_length` is either unset or a positive bound within `max_path_length`."""
    value = _field(limits, "open_path_length")
    if value is None:
        return
    if type(value) is not int or value < 1:
        raise SchemaError(f"Limits: open_path_length must be a positive integer, got {value!r}")
    longest = cast(int, _field(limits, "max_path_length"))
    if value > longest:
        raise SchemaError(
            f"Limits: open_path_length must not exceed max_path_length, got {value!r} > {longest!r}"
        )
