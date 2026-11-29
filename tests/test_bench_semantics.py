"""The benchmark's pure parts: the seeded dataset, percentile math and the six statement pairs.

Everything here runs in `make check` without Docker or a database: it proves that the two loaders
receive the same deterministic rows, that a percentile is taken over every run rather than a
minimum, and that each measured shape still has one Cypher statement for us and one for Neo4j
over the same labels, properties and parameters. The cross-engine equality gate is
`make bench-check`, which needs the real servers.
"""

from __future__ import annotations

import dataclasses
import json
import math
import re
from itertools import islice
from pathlib import Path
from typing import Final

import pytest

from scripts.bench import dataset, neo4j
from scripts.bench.report import (
    ARTIFACT,
    REPO,
    SCHEMA_VERSION,
    TOLERANCE,
    Environment,
    Equality,
    Report,
    ShapeResult,
    _verify_artifact,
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
    assert list(summary.samples_ms) == pytest.approx([1.0, 3.0, 2.0, 4.0]), (
        "the raw runs survive in run order, never sorted"
    )
    assert summary.p50_ms == percentile(summary.samples_ms, 0.50)
    assert summary.p95_ms == percentile(summary.samples_ms, 0.95)
    assert summary.p50_ms == pytest.approx(2.5)
    assert summary.p95_ms == pytest.approx(3.85)


def test_summarize_refuses_an_empty_sample() -> None:
    with pytest.raises(ValueError, match="empty"):
        summarize([])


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


def _timed(count: int, first_ms: float, step_ms: float) -> Summary:
    """A `Summary` built the way the harness builds one: percentiles over its own samples."""
    return summarize([(first_ms + step_ms * index) / 1_000 for index in range(count)])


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
                kind=1,
                name="single hop",
                rows=400,
                rows_source="PostgreSQL",
                compile_only=_timed(25, 0.150, 0.002),
                postgres=Budget(
                    runs=25,
                    cancelled=3,
                    ceiling_ms=15_000.0,
                    finished=_timed(22, 0.390, 0.010),
                ),
                neo4j=_timed(25, 1.200, 0.010),
            ),
            ShapeResult(
                kind=4,
                name="untyped walk",
                rows=664,
                rows_source="Neo4j",
                compile_only=_timed(25, 0.150, 0.002),
                postgres=Budget(runs=25, cancelled=25, ceiling_ms=15_000.0),
                neo4j=_timed(25, 1.200, 0.010),
            ),
        ),
        equality=(
            Equality(kind=1, name="single hop", rows=400, equal=True),
            Equality(kind=4, name="untyped walk", rows=8, equal=True),
        ),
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

    assert data["shapes"][1]["postgres"]["cancelled"] == 25
    assert data["shapes"][1]["postgres"]["ceiling_ms"] == 15_000.0
    assert data["equality"][1]["equal"] is True
    assert data["neo4j_indexes"] == ["constraint customer_id_unique: UNIQUENESS NODE Customer(id)"]


def test_the_json_artifact_is_versioned_and_leads_with_its_schema(tmp_path: Path) -> None:
    path = write_json(_example_report(), tmp_path / "bench.json")
    data = json.loads(path.read_text(encoding="utf-8"))

    assert next(iter(data)) == "schema_version", "the version must be readable before anything"
    assert data["schema_version"] == SCHEMA_VERSION
    assert set(data) == {
        "schema_version",
        "environment",
        "size",
        "seed",
        "runs",
        "row_counts",
        "neo4j_batch_requests",
        "verification",
        "shapes",
        "equality",
        "postgres_indexes",
        "neo4j_indexes",
        "ingest",
    }


def test_the_json_artifact_round_trips_every_raw_sample(tmp_path: Path) -> None:
    report = _example_report()
    path = write_json(report, tmp_path / "bench.json")
    data = json.loads(path.read_text(encoding="utf-8"))

    for stored, summary in zip(data["shapes"], report.shapes, strict=True):
        assert stored["compile_only"]["runs"] == summary.compile_only.runs
        assert stored["compile_only"]["samples_ms"] == list(summary.compile_only.samples_ms)
        assert stored["neo4j"]["samples_ms"] == list(summary.neo4j.samples_ms)
    partially_cancelled = data["shapes"][0]["postgres"]
    assert partially_cancelled["cancelled"] == 3
    assert partially_cancelled["finished"]["runs"] == 22
    assert len(partially_cancelled["finished"]["samples_ms"]) == 22
    assert partially_cancelled["finished"]["samples_ms"] == list(
        _timed(22, 0.390, 0.010).samples_ms
    )
    assert data["shapes"][1]["postgres"]["finished"] is None, (
        "a fully cancelled budget has no sample to publish"
    )


def test_writing_the_same_report_twice_is_byte_identical(tmp_path: Path) -> None:
    first = write_json(_example_report(), tmp_path / "first.json")
    second = write_json(_example_report(), tmp_path / "second.json")

    assert first.read_bytes() == second.read_bytes()


def test_write_json_refuses_a_percentile_its_samples_do_not_reproduce(tmp_path: Path) -> None:
    report = _example_report()
    shape = report.shapes[0]
    doctored_shape = dataclasses.replace(
        shape, neo4j=dataclasses.replace(shape.neo4j, p50_ms=shape.neo4j.p50_ms / 2.0)
    )
    target = tmp_path / "bench.json"

    with pytest.raises(ValueError, match=r"neo4j\.p50_ms is .* but its raw samples give"):
        write_json(dataclasses.replace(report, shapes=(doctored_shape, *report.shapes[1:])), target)
    assert not target.exists(), "a refused report must not leave an artifact on disk"


def test_write_json_refuses_a_budget_whose_finished_percentile_was_edited(tmp_path: Path) -> None:
    report = _example_report()
    budget = report.shapes[0].postgres
    assert isinstance(budget, Budget)
    assert budget.finished is not None
    doctored_budget = dataclasses.replace(
        budget, finished=dataclasses.replace(budget.finished, p95_ms=budget.finished.p95_ms + 1.0)
    )
    doctored_shape = dataclasses.replace(report.shapes[0], postgres=doctored_budget)

    with pytest.raises(ValueError, match=r"postgres\.finished\.p95_ms is "):
        write_json(
            dataclasses.replace(report, shapes=(doctored_shape, *report.shapes[1:])),
            tmp_path / "bench.json",
        )


def test_write_json_refuses_a_sample_count_that_disagrees_with_its_runs(tmp_path: Path) -> None:
    report = _example_report()
    shape = report.shapes[0]
    short = dataclasses.replace(shape.compile_only, samples_ms=shape.compile_only.samples_ms[:-1])

    with pytest.raises(ValueError, match=r"samples_ms holds 24 samples but its runs is 25"):
        write_json(
            dataclasses.replace(report, shapes=(dataclasses.replace(shape, compile_only=short),)),
            tmp_path / "bench.json",
        )


def test_write_json_refuses_a_non_finite_sample(tmp_path: Path) -> None:
    report = _example_report()
    shape = report.shapes[1]
    samples = (*shape.neo4j.samples_ms[:-1], math.inf)
    doctored_shape = dataclasses.replace(
        shape, neo4j=dataclasses.replace(shape.neo4j, samples_ms=samples)
    )

    with pytest.raises(ValueError, match=r"neo4j\.samples_ms must be finite"):
        write_json(
            dataclasses.replace(report, shapes=(report.shapes[0], doctored_shape)),
            tmp_path / "bench.json",
        )


def test_write_json_refuses_a_budget_that_contradicts_its_own_runs(tmp_path: Path) -> None:
    report = _example_report()
    contradictory = dataclasses.replace(
        report.shapes[0],
        postgres=Budget(runs=25, cancelled=3, ceiling_ms=15_000.0, finished=None),
    )

    with pytest.raises(ValueError, match=r"finished no run but counts only 3 of its 25 cancelled"):
        write_json(
            dataclasses.replace(report, shapes=(contradictory, *report.shapes[1:])),
            tmp_path / "bench.json",
        )


def test_the_tracked_artifact_recomputes_every_percentile_from_its_samples() -> None:
    data = json.loads(ARTIFACT.read_text(encoding="utf-8"))

    assert data["schema_version"] == SCHEMA_VERSION
    _verify_artifact(data)  # the tracked artifact passes the writer's own boundary check
    for shape in data["shapes"]:
        for column in ("compile_only", "postgres", "neo4j"):
            measurement = shape[column]
            if "cancelled" in measurement:
                assert "samples_ms" not in measurement, "a budget's samples live under finished"
                measurement = measurement["finished"]
                if measurement is None:
                    continue
            assert len(measurement["samples_ms"]) == measurement["runs"]
            assert measurement["p50_ms"] == pytest.approx(
                percentile(measurement["samples_ms"], 0.50), rel=0, abs=TOLERANCE
            )
            assert measurement["p95_ms"] == pytest.approx(
                percentile(measurement["samples_ms"], 0.95), rel=0, abs=TOLERANCE
            )
            assert all(math.isfinite(value) for value in measurement["samples_ms"])


def test_the_neo4j_image_is_digest_pinned_and_the_recorded_digest_agrees() -> None:
    """A tag moves; only a digest makes the measured server build one fact."""
    digest = neo4j.IMAGE.partition("@sha256:")[2]

    assert "@sha256:" in neo4j.IMAGE
    assert re.fullmatch(r"[0-9a-f]{64}", digest), f"{digest!r} is not a sha256 digest"
    with pytest.raises(RuntimeError, match="digest-pinned"):
        neo4j._pinned("neo4j:5-community")
    recorded = json.loads(ARTIFACT.read_text(encoding="utf-8"))["environment"]
    assert recorded["neo4j_image"] == neo4j.IMAGE
    assert recorded["neo4j_digest"] == f"neo4j@sha256:{digest}"
    assert digest in (REPO / "docs" / "performance.md").read_text(encoding="utf-8")
