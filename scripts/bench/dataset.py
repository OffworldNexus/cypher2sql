"""The benchmark's shop rows, generated from one seed.

Five tables — `customer`, `product`, `order`, `order_line`, `review` — with the tutorial's shape
and two sizes. Only `order` and `order_line` grow between them; customers, products and reviews
are identical at both sizes.

Every field is a pure function of the seed and the row's index: SplitMix64 over a stable FNV-1a
hash of the stream name. No `random` stream is involved, so the same seed yields the same rows on
every machine and Python version, and both engines load byte-identical data.

Rows are plain tuples in table-column order, which is what `COPY … FROM STDIN` and the Neo4j
loader both consume. `TABLES` lists them in foreign-key order.
"""

from __future__ import annotations

from collections.abc import Callable, Iterator, Mapping
from dataclasses import dataclass
from typing import Final

#: The default generated dataset. Recorded in the report, so a table always says which rows it
#: measured.
SEED: Final = 20_261_129

#: Customers, products and reviews do not grow with the order count: the two sizes differ only in
#: `order` and `order_line`, so property filters and paging select the same rows at both.
CUSTOMERS: Final = 500
PRODUCTS: Final = 2_000
REVIEWS_PER_CUSTOMER: Final = 2
LINES_PER_ORDER: Final = 2

#: Order counts of the two sizes. `small` is the equality dataset, `large` the timed one.
SIZES: Final[Mapping[str, int]] = {"small": 2_000, "large": 200_000}

#: Product categories, chosen at random per product; `== 8` so the modulo is uniform.
CATEGORIES: Final[tuple[str, ...]] = (
    "mugs",
    "lamps",
    "books",
    "chairs",
    "desks",
    "pens",
    "bags",
    "rugs",
)

_MASK64: Final = (1 << 64) - 1
_GOLDEN: Final = 0x9E3779B97F4A7C15
_MIX_A: Final = 0xBF58476D1CE4E5B9
_MIX_B: Final = 0x94D049BB133111EB
_FNV_OFFSET: Final = 0xCBF29CE484222325
_FNV_PRIME: Final = 0x100000001B3


def _mix(value: int) -> int:
    """One SplitMix64 step: a 64-bit integer avalanche, identical on every platform."""
    value = (value + _GOLDEN) & _MASK64
    value = ((value ^ (value >> 30)) * _MIX_A) & _MASK64
    value = ((value ^ (value >> 27)) * _MIX_B) & _MASK64
    return value ^ (value >> 31)


def _fnv1a(text: str) -> int:
    """FNV-1a over the UTF-8 bytes, so a stream name has the same value in every process."""
    value = _FNV_OFFSET
    for byte in text.encode("utf-8"):
        value = ((value ^ byte) * _FNV_PRIME) & _MASK64
    return value


def draw(seed: int, stream: str, index: int) -> int:
    """The 64-bit pseudo-random value of one field (`stream`) of one row (`index`)."""
    return _mix(_mix(seed ^ _fnv1a(stream)) + index)


def pick(seed: int, stream: str, index: int, bound: int) -> int:
    """A deterministic integer in `range(bound)`; `bound` must be positive."""
    if bound < 1:
        raise ValueError(f"bound must be positive, not {bound}")
    return draw(seed, stream, index) % bound


def sku(product: int) -> str:
    """A product's key: `SKU-00001` … `SKU-02000`, the same spelling in both engines."""
    return f"SKU-{product:05d}"


def country(seed: int, customer: int) -> str:
    """A customer's country, weighted so `FR` is roughly a tenth of the customers."""
    roll = pick(seed, "customer.country", customer, 100)
    if roll < 10:
        return "FR"
    if roll < 35:
        return "US"
    if roll < 55:
        return "DE"
    if roll < 80:
        return "NL"
    return "BR"


def _distinct_pair(seed: int, stream: str, index: int, bound: int) -> tuple[int, int]:
    """Two different integers in `range(bound)`, for rows whose key holds both."""
    first = pick(seed, stream, index, bound)
    step = 1 + pick(seed, f"{stream}.offset", index, bound - 1)
    return first, (first + step) % bound


def customer_rows(seed: int = SEED) -> Iterator[tuple[int, str, str]]:
    """`(id, name, country)` for every customer."""
    for customer in range(1, CUSTOMERS + 1):
        yield customer, f"customer-{customer:05d}", country(seed, customer)


def product_rows(seed: int = SEED) -> Iterator[tuple[str, int, str]]:
    """`(sku, price_cents, category)` for every product, prices 100 … 9999."""
    for product in range(1, PRODUCTS + 1):
        price = 100 + pick(seed, "product.price", product, 9_900)
        category = CATEGORIES[pick(seed, "product.category", product, len(CATEGORIES))]
        yield sku(product), price, category


def review_rows(seed: int = SEED) -> Iterator[tuple[int, str, int]]:
    """`(customer_id, product_sku, stars)` — two distinct products per customer."""
    for customer in range(1, CUSTOMERS + 1):
        first, second = _distinct_pair(seed, "review.product", customer, PRODUCTS)
        for offset, product in enumerate((first + 1, second + 1)):
            stars = 1 + pick(seed, "review.stars", 2 * customer + offset, 5)
            yield customer, sku(product), stars


def order_rows(seed: int = SEED, size: str = "large") -> Iterator[tuple[int, int]]:
    """`(id, customer_id)`; customers are served in a seed-shifted round robin."""
    total = SIZES[size]
    for order in range(1, total + 1):
        yield order, 1 + (order + seed) % CUSTOMERS


def order_line_rows(seed: int = SEED, size: str = "large") -> Iterator[tuple[int, str, int]]:
    """`(order_id, product_sku, quantity)` — two distinct products per order, quantity 1 … 5."""
    total = SIZES[size]
    for order in range(1, total + 1):
        first, second = _distinct_pair(seed, "line.product", order, PRODUCTS)
        for offset, product in enumerate((first + 1, second + 1)):
            quantity = 1 + pick(seed, "line.quantity", 2 * order + offset, 5)
            yield order, sku(product), quantity


@dataclass(frozen=True, slots=True)
class Table:
    """One table: its name, its columns and the generator of its rows at a size."""

    name: str
    columns: tuple[str, ...]
    rows: Callable[[int, str], Iterator[tuple[object, ...]]]


#: Load order: every table's foreign keys already point at a loaded table.
TABLES: Final[tuple[Table, ...]] = (
    Table("customer", ("id", "name", "country"), lambda seed, _size: iter(customer_rows(seed))),
    Table(
        "product", ("sku", "price_cents", "category"), lambda seed, _size: iter(product_rows(seed))
    ),
    Table("order", ("id", "customer_id"), order_rows),
    Table("order_line", ("order_id", "product_sku", "quantity"), order_line_rows),
    Table(
        "review",
        ("customer_id", "product_sku", "stars"),
        lambda seed, _size: iter(review_rows(seed)),
    ),
)


def row_counts(size: str) -> Mapping[str, int]:
    """The row count of every table at a size, without generating a row."""
    orders = SIZES[size]
    return {
        "customer": CUSTOMERS,
        "product": PRODUCTS,
        "order": orders,
        "order_line": orders * LINES_PER_ORDER,
        "review": CUSTOMERS * REVIEWS_PER_CUSTOMER,
    }


def node_counts(size: str) -> Mapping[str, int]:
    """The node count of every label the Neo4j loader creates at a size."""
    return {
        "Customer": CUSTOMERS,
        "Product": PRODUCTS,
        "Order": SIZES[size],
        "Review": CUSTOMERS * REVIEWS_PER_CUSTOMER,
    }


def relationship_counts(size: str) -> Mapping[str, int]:
    """The relationship count of every type the Neo4j loader creates at a size."""
    return {
        "PLACED": SIZES[size],
        "CONTAINS": SIZES[size] * LINES_PER_ORDER,
        "WROTE": CUSTOMERS * REVIEWS_PER_CUSTOMER,
    }
