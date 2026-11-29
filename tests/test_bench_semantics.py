"""The benchmark's pure parts: the seeded dataset, percentile math and the six statement pairs.

Everything here runs in `make check` without Docker or a database: it proves that the two loaders
receive the same deterministic rows, that a percentile is taken over every run rather than a
minimum, and that each measured shape still has one Cypher statement for us and one for Neo4j
over the same labels, properties and parameters. The cross-engine equality gate is
`make bench-check`, which needs the real servers.
"""

from __future__ import annotations

import json
import re
from itertools import islice
from pathlib import Path
from typing import Final

import pytest

from scripts.bench import dataset
from scripts.bench.report import (
    Environment,
    Equality,
    Report,
    ShapeResult,
    render,
    write_json,
)
from scripts.bench.shapes import SHAPES, SHOP
from scripts.bench.stats import Budget, Summary, percentile, summarize

PARAMETER: Final = re.compile(r"\$(?P<name>[a-z_][a-z0-9_]*)", re.IGNORECASE)
LABEL: Final = re.compile(r":(?P<label>[A-Za-z_][A-Za-z0-9_]*)")
PROPERTY: Final = re.compile(r"\.(?P<property>[A-Za-z_][A-Za-z0-9_]*)")


def _parameters(statement: str) -> set[str]:
    return {match["name"] for match in PARAMETER.finditer(statement)}


# --------------------------------------------------------------- the seeded dataset


def test_the_same_seed_generates_the_same_rows() -> None:
    assert list(dataset.customer_rows()) == list(dataset.customer_rows())
    assert list(dataset.product_rows()) == list(dataset.product_rows())
    assert list(dataset.review_rows()) == list(dataset.review_rows())
    assert list(dataset.order_line_rows(size="small")) == list(
        dataset.order_line_rows(size="small")
    )


def test_another_seed_generates_other_rows() -> None:
    first = list(islice(dataset.customer_rows(dataset.SEED), 50))
    other = list(islice(dataset.customer_rows(dataset.SEED + 1), 50))

    assert first != other


def test_row_counts_are_the_generator_lengths() -> None:
    counts = dataset.row_counts("small")

    assert len(list(dataset.customer_rows())) == counts["customer"]
    assert len(list(dataset.product_rows())) == counts["product"]
    assert len(list(dataset.review_rows())) == counts["review"]
    assert len(list(dataset.order_rows(size="small"))) == counts["order"]
    assert len(list(dataset.order_line_rows(size="small"))) == counts["order_line"]


def test_the_sizes_share_customers_products_and_reviews() -> None:
    # The larger sample is not a different shop: its fixed rows are the same rows.
    assert dataset.row_counts("small")["customer"] == dataset.row_counts("large")["customer"]
    assert dataset.row_counts("small")["product"] == dataset.row_counts("large")["product"]
    assert dataset.row_counts("small")["review"] == dataset.row_counts("large")["review"]
    assert dataset.row_counts("large")["order"] > dataset.row_counts("small")["order"]
    large = list(islice(dataset.order_rows(size="large"), 10))
    small = list(islice(dataset.order_rows(size="small"), 10))
    assert large == small


def test_orders_are_spread_over_every_customer() -> None:
    served = {customer for _order, customer in dataset.order_rows(size="small")}

    assert served == set(range(1, dataset.CUSTOMERS + 1))


def test_order_lines_have_two_distinct_products_with_a_quantity_in_range() -> None:
    lines = list(dataset.order_line_rows(size="small"))
    keys = [(order, sku) for order, sku, _quantity in lines]

    assert len(keys) == len(set(keys)), "order_line's primary key must stay unique"
    assert {quantity for _order, _sku, quantity in lines} <= set(range(1, 6))
    first_order = [line for line in lines if line[0] == 1]
    assert len(first_order) == dataset.LINES_PER_ORDER
    assert len({sku for _order, sku, _quantity in first_order}) == dataset.LINES_PER_ORDER


def test_reviews_have_two_distinct_products_per_customer() -> None:
    reviews = list(dataset.review_rows())
    keys = [(customer, sku) for customer, sku, _stars in reviews]

    assert len(keys) == len(set(keys))
    assert {stars for _customer, _sku, stars in reviews} <= set(range(1, 6))


def test_products_carry_a_price_and_a_known_category() -> None:
    products = list(dataset.product_rows())

    assert {sku for sku, _price, _category in products} == {
        dataset.sku(product) for product in range(1, dataset.PRODUCTS + 1)
    }
    assert all(100 <= price <= 9_999 for _sku, price, _category in products)
    assert {category for _sku, _price, category in products} <= set(dataset.CATEGORIES)


def test_the_documented_shape_parameters_select_rows() -> None:
    customers = {customer: country for customer, _name, country in dataset.customer_rows()}
    fr = [customer for customer, country in customers.items() if country == "FR"]
    lines = [line for line in dataset.order_line_rows(size="small") if line[0] == 3]
    mugs = [
        price
        for _sku, price, category in dataset.product_rows()
        if category == "mugs" and price < 4_500
    ]

    assert customers[7] == "FR"
    assert any(customer == 7 for _order, customer in dataset.order_rows(size="small"))
    assert len(fr) >= 30, "the paging shape needs a page of 20 after a skip of 10"
    assert len(lines) == 2
    assert [quantity for _order, _sku, quantity in lines] == [3, 1]
    assert len(mugs) >= 20


def test_node_and_relationship_counts_describe_the_generated_rows() -> None:
    nodes = dataset.node_counts("small")
    relationships = dataset.relationship_counts("small")

    assert nodes == {
        "Customer": dataset.CUSTOMERS,
        "Product": dataset.PRODUCTS,
        "Order": dataset.SIZES["small"],
        "Review": dataset.CUSTOMERS * dataset.REVIEWS_PER_CUSTOMER,
    }
    assert relationships["PLACED"] == sum(1 for _ in dataset.order_rows(size="small"))
    assert relationships["CONTAINS"] == sum(1 for _ in dataset.order_line_rows(size="small"))
    assert relationships["WROTE"] == len(list(dataset.review_rows()))
    assert dataset.node_counts("large")["Order"] == dataset.SIZES["large"]
    assert dataset.relationship_counts("large")["CONTAINS"] == (
        dataset.SIZES["large"] * dataset.LINES_PER_ORDER
    )


# --------------------------------------------------------------- percentile math


def test_percentile_interpolates_between_ranks() -> None:
    assert percentile([4.0], 0.95) == 4.0
    assert percentile([1.0, 2.0, 3.0, 4.0], 0.5) == 2.5
    assert percentile([1.0, 2.0, 3.0, 4.0], 0.95) == pytest.approx(3.85)
    assert percentile([4.0, 1.0, 3.0, 2.0], 0.0) == 1.0
    assert percentile([4.0, 1.0, 3.0, 2.0], 1.0) == 4.0


def test_percentile_refuses_what_it_cannot_measure() -> None:
    with pytest.raises(ValueError, match="empty"):
        percentile([], 0.5)
    with pytest.raises(ValueError, match="fraction"):
        percentile([1.0], 1.5)


def test_summarize_counts_every_run_and_reports_milliseconds() -> None:
    summary = summarize([0.001, 0.003, 0.002, 0.004])

    assert summary.runs == 4
    assert summary.p50_ms == pytest.approx(2.5)
    assert summary.p95_ms == pytest.approx(3.85)


def test_a_budget_is_only_a_lower_bound_when_no_run_finished() -> None:
    assert Budget(runs=25, cancelled=25, ceiling_ms=15_000.0).all_cancelled
    finished = Summary(runs=20, p50_ms=1.0, p95_ms=2.0)
    assert not Budget(runs=25, cancelled=5, ceiling_ms=15_000.0, finished=finished).all_cancelled


# --------------------------------------------------------------- the statement pairs


def test_the_six_shapes_are_numbered_and_named_once() -> None:
    assert [shape.kind for shape in SHAPES] == [1, 2, 3, 4, 5, 6]
    assert len({shape.name for shape in SHAPES}) == len(SHAPES)


def test_every_shape_compiles_to_the_key_columns_it_promises() -> None:
    for shape in SHAPES:
        query = SHOP.to_sql(shape.cypher, shape.params)
        again = SHOP.to_sql(shape.cypher, shape.params)

        assert query.columns == shape.keys
        assert query.sql == again.sql, "compiling is pure: the same input is the same SQL"


def test_both_statements_of_a_shape_use_the_same_parameters() -> None:
    for shape in SHAPES:
        ours = _parameters(shape.cypher)
        theirs = _parameters(shape.neo4j)

        assert ours == theirs, f"shape {shape.kind} uses different parameters per engine"
        assert ours == set(shape.params), f"shape {shape.kind} has an unused parameter"
        assert set(LABEL.findall(shape.cypher)) == set(LABEL.findall(shape.neo4j)), (
            f"shape {shape.kind} names different labels per engine"
        )
        assert not (set(PROPERTY.findall(shape.cypher)) - set(PROPERTY.findall(shape.neo4j))), (
            f"shape {shape.kind} reads a property Neo4j's statement does not"
        )


def test_parameter_values_never_enter_either_statement() -> None:
    for shape in SHAPES:
        query = SHOP.to_sql(shape.cypher, shape.params)
        for value in shape.params.values():
            if isinstance(value, str):
                assert f"'{value}'" not in shape.cypher
                assert f"'{value}'" not in shape.neo4j
                assert f"'{value}'" not in query.sql
            assert value in query.params, "every shape value must be a bound parameter"


def test_no_shape_needs_a_ceiling_of_its_own() -> None:
    # Every shape is timed under the harness's shared 15-second ceiling. The unpinned walk used to
    # carry its own because its plan re-ran the recursive CTE once per candidate target (#50); the
    # emitted statement now evaluates it once, so the override is gone with the defect.
    assert {shape.kind: shape.budget_s for shape in SHAPES} == {
        1: None,
        2: None,
        3: None,
        4: None,
        5: None,
        6: None,
    }


def test_the_paging_shape_is_the_only_ordered_one() -> None:
    assert [shape.kind for shape in SHAPES if shape.ordered] == [6]


RETURN_OURS: Final = re.compile(r"RETURN (?P<variable>[a-z]+)\b")
RETURN_NEO4J: Final = re.compile(
    r"RETURN (?:DISTINCT )?(?P<variable>[a-z]+)\.(?P<property>[a-z_]+) AS key"
)


def test_each_statement_returns_the_key_its_shape_promises() -> None:
    for shape in SHAPES:
        ours = RETURN_OURS.search(shape.cypher)
        theirs = RETURN_NEO4J.search(shape.neo4j)

        assert ours is not None, f"shape {shape.kind}: our statement returns no variable"
        assert theirs is not None, f"shape {shape.kind}: Neo4j returns no `property AS key`"
        variable = ours["variable"]
        assert re.search(rf"\(\s*{variable}\s*[:)]", shape.cypher), (
            f"shape {shape.kind}: RETURN {variable} is not a variable the pattern binds"
        )
        assert re.search(rf"\(\s*{theirs['variable']}\s*[:)]", shape.neo4j), (
            f"shape {shape.kind}: Neo4j returns a variable its pattern does not bind"
        )
        if len(shape.keys) == 1:
            assert theirs["property"] == shape.keys[0], (
                f"shape {shape.kind}: Neo4j returns {theirs['property']}, "
                f"not the key {shape.keys[0]}"
            )


# --------------------------------------------------------------- the report


def _example_report() -> Report:
    return Report(
        environment=Environment(
            date="2026-11-29",
            host="a host",
            python="Python 3.13",
            postgres={"server": "PostgreSQL 18.7", "database_collation": "en_US.UTF-8"},
            neo4j_image="neo4j:5-community@sha256:0",
            neo4j_digest="neo4j@sha256:0",
            neo4j_memory="heap 2G, pagecache 1G",
        ),
        size="large",
        seed=dataset.SEED,
        runs=25,
        row_counts=dataset.row_counts("small"),
        neo4j_batch_requests=10,
        verification="tables, labels and types match at both sizes",
        shapes=(
            ShapeResult(
                kind=4,
                name="untyped walk",
                rows=664,
                rows_source="Neo4j",
                compile_only=Summary(runs=25, p50_ms=0.150, p95_ms=0.200),
                postgres=Budget(runs=25, cancelled=25, ceiling_ms=15_000.0),
                neo4j=Summary(runs=25, p50_ms=1.200, p95_ms=2.000),
            ),
        ),
        equality=(Equality(kind=4, name="untyped walk", rows=8, equal=True),),
        postgres_indexes=("customer_country_c: CREATE INDEX …",),
        neo4j_indexes=("constraint customer_id_unique: UNIQUENESS NODE Customer(id)",),
    )


def test_a_cancelled_execution_is_reported_as_a_lower_bound() -> None:
    text = render(_example_report())

    assert "> 15,000 (25/25 cancelled)" in text
    assert "lower bound and not a percentile" in text
    assert "compile-only column" in text
    assert "8 keys, identical" in text


def test_the_json_artifact_carries_the_budget_and_the_index_inventories(
    tmp_path: Path,
) -> None:
    path = write_json(_example_report(), tmp_path / "bench.json")
    data = json.loads(path.read_text(encoding="utf-8"))

    assert data["shapes"][0]["postgres"]["cancelled"] == 25
    assert data["shapes"][0]["postgres"]["ceiling_ms"] == 15_000.0
    assert data["equality"][0]["equal"] is True
    assert data["neo4j_indexes"] == ["constraint customer_id_unique: UNIQUENESS NODE Customer(id)"]
