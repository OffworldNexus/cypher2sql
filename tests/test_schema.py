"""Schema declarations: normalisation, exact `SchemaError` messages, and the error formatter."""

from __future__ import annotations

import re
from collections.abc import Callable, Iterator
from contextlib import contextmanager
from dataclasses import FrozenInstanceError
from operator import eq
from types import SimpleNamespace

import pytest

import cypher2sql
from cypher2sql import (
    Column,
    Cypher2SQLError,
    CypherSemanticError,
    CypherSyntaxError,
    Edge,
    EdgeType,
    LimitExceededError,
    Limits,
    Node,
    NodeType,
    ParameterError,
    QueryError,
    Schema,
    SchemaError,
    SQLQuery,
    UnsupportedCypherError,
)

CUSTOMER = Node("Customer", table="customer", key="id", properties={"name": str, "country": str})
ORDER = Node("Order", table="order", key="id")
PRODUCT = Node(
    "Product",
    table="product",
    key="sku",
    properties={"sku": str, "price": Column("price_cents", int)},
)
REVIEW = Node(
    "Review", table="review", key=("customer_id", "product_sku"), properties={"stars": int}
)

PUBLIC_NAMES = frozenset(
    {
        "Column",
        "Cypher2SQLError",
        "CypherSemanticError",
        "CypherSyntaxError",
        "Edge",
        "EdgeType",
        "LimitExceededError",
        "Limits",
        "Node",
        "NodeType",
        "ParameterError",
        "PropertyType",
        "QueryError",
        "SQLQuery",
        "Schema",
        "SchemaError",
        "UnsupportedCypherError",
    }
)


@contextmanager
def _schema_error(message: str) -> Iterator[None]:
    """Assert the exact `SchemaError` message (searching first so pytest shows a useful diff)."""
    with pytest.raises(SchemaError, match=re.escape(message)) as caught:
        yield
    assert str(caught.value) == message


# ---------------------------------------------------------------- normalisation


def test_node_normalises_a_str_key_and_bare_property_types() -> None:
    node = Node("Customer", table="customer", key="id", properties={"country": str})

    assert node.key == ("id",)
    assert node.properties == {"country": Column("country", str)}
    assert node.properties["country"].type is str


def test_node_copies_its_property_map() -> None:
    properties: dict[str, object] = {"country": Column("country", str)}
    node = Node("Customer", table="customer", key="id", properties=properties)  # type: ignore[arg-type]  # deliberately mutable input
    properties["country"] = Column("country", int)

    assert node.properties["country"].type is str
    with pytest.raises(TypeError):
        node.properties["country"] = Column("country", int)  # type: ignore[index]  # the copy is read-only


def test_edge_defaults_the_foreign_key_side_and_key() -> None:
    placed = Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")

    assert (placed.table, placed.source_columns, placed.target_columns) == (
        "order",
        ("customer_id",),
        ("id",),
    )
    assert placed.key == ("customer_id", "id")


def test_edge_defaults_the_reverse_foreign_key() -> None:
    bought = Edge("BOUGHT", ORDER, CUSTOMER, target_columns="customer_id")

    assert (bought.table, bought.source_columns, bought.target_columns) == (
        "order",
        ("id",),
        ("customer_id",),
    )
    assert bought.key == ("id", "customer_id")


def test_edge_join_table_keeps_both_sides_and_its_properties() -> None:
    wrote = Edge(
        "WROTE",
        CUSTOMER,
        REVIEW,
        source_columns="customer_id",
        properties={"stars": int},
    )
    contains = Edge(
        "CONTAINS",
        ORDER,
        PRODUCT,
        source_columns="order_id",
        target_columns="product_sku",
        table="order_line",
        properties={"quantity": int},
    )

    assert wrote.key == ("customer_id", "product_sku")
    assert wrote.properties == {"stars": Column("stars", int)}
    assert (contains.table, contains.key) == ("order_line", ("order_id", "product_sku"))


def test_edge_self_reference_uses_the_named_side_for_direction() -> None:
    employee = Node("Employee", table="employee", key="id")
    manages = Edge("MANAGES", employee, employee, source_columns="manager_id")

    assert manages.source is employee
    assert manages.target is employee
    assert (manages.table, manages.source_columns, manages.target_columns) == (
        "employee",
        ("manager_id",),
        ("id",),
    )


def test_edge_copies_its_property_map() -> None:
    properties: dict[str, object] = {"quantity": Column("quantity", int)}
    edge = Edge("CONTAINS", ORDER, PRODUCT, source_columns="order_id", properties=properties)  # type: ignore[arg-type]  # deliberately mutable input
    properties["quantity"] = Column("quantity", str)

    assert edge.properties["quantity"].type is int


# ---------------------------------------------------------------- Edge declarations


def test_edge_naming_neither_side_is_the_documented_error() -> None:
    with _schema_error(
        "Edge PLACED (Customer -> Order): name source_columns (foreign key in Order's table), "
        "target_columns (foreign key in Customer's table), or both with table= (join table)"
    ):
        Edge("PLACED", CUSTOMER, ORDER)


def test_edge_with_both_sides_requires_a_join_table() -> None:
    with _schema_error(
        "Edge CONTAINS (Order -> Product): table is required when both source_columns and "
        "target_columns are given"
    ):
        Edge("CONTAINS", ORDER, PRODUCT, source_columns="order_id", target_columns="product_sku")


def test_edge_with_source_columns_plus_a_table_is_rejected() -> None:
    with _schema_error(
        "Edge PLACED (Customer -> Order): table is implied by source_columns (the foreign key "
        'is in "order"); remove table='
    ):
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id", table="order")


def test_edge_with_target_columns_plus_a_table_is_rejected() -> None:
    with _schema_error(
        "Edge BOUGHT (Order -> Customer): table is implied by target_columns (the foreign key "
        'is in "order"); remove table='
    ):
        Edge("BOUGHT", ORDER, CUSTOMER, target_columns="customer_id", table="order")


def test_edge_source_columns_must_match_the_source_key_width() -> None:
    wide_order = Node("Order", table="order", key=("id", "region"))
    with _schema_error(
        "Edge CONTAINS (Order -> Product): source_columns has 1 column but the key of Order "
        "has 2 columns"
    ):
        Edge(
            "CONTAINS",
            wide_order,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order_line",
        )


def test_edge_target_columns_must_match_the_target_key_width() -> None:
    with _schema_error(
        "Edge CONTAINS (Order -> Product): target_columns has 2 columns but the key of Product "
        "has 1 column"
    ):
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns=("product_sku", "extra"),
            table="order_line",
        )


def test_edge_with_an_empty_type_is_rejected() -> None:
    with _schema_error("Edge (Customer -> Order): type must not be empty"):
        Edge("", CUSTOMER, ORDER, source_columns="customer_id")


def test_edge_type_obeys_the_identifier_rules() -> None:
    with _schema_error("Edge PLACED% (Customer -> Order): type must not contain '%'"):
        Edge("PLACED%", CUSTOMER, ORDER, source_columns="customer_id")


def test_edge_type_with_a_nul_is_rejected() -> None:
    with _schema_error("Edge PLACED\x00 (Customer -> Order): type must not contain NUL"):
        Edge("PLACED\x00", CUSTOMER, ORDER, source_columns="customer_id")


def test_edge_with_an_empty_key_is_rejected() -> None:
    with _schema_error("Edge PLACED (Customer -> Order): key must not be empty"):
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id", key=())


def test_edge_column_names_obey_the_identifier_rules() -> None:
    with _schema_error(
        "Edge PLACED (Customer -> Order): source_columns entry \"customer%id\" must not contain '%'"
    ):
        Edge("PLACED", CUSTOMER, ORDER, source_columns="customer%id")


def test_edge_table_obeys_the_identifier_rules() -> None:
    with _schema_error("Edge CONTAINS (Order -> Product): table must not contain '%'"):
        Edge(
            "CONTAINS",
            ORDER,
            PRODUCT,
            source_columns="order_id",
            target_columns="product_sku",
            table="order%line",
        )


# ---------------------------------------------------------------- Node and Column declarations


def test_node_with_an_empty_label_is_rejected() -> None:
    with _schema_error("Node: label must not be empty"):
        Node("", table="customer", key="id")


def test_node_label_obeys_the_identifier_rules() -> None:
    with _schema_error("Node Cust%omer: label must not contain '%'"):
        Node("Cust%omer", table="customer", key="id")


def test_node_label_with_a_nul_is_rejected() -> None:
    with _schema_error("Node Cust\x00omer: label must not contain NUL"):
        Node("Cust\x00omer", table="customer", key="id")


def test_node_with_an_empty_table_is_rejected() -> None:
    with _schema_error("Node Customer: table must not be empty"):
        Node("Customer", table="", key="id")


def test_node_with_a_nul_in_its_table_is_rejected() -> None:
    with _schema_error("Node Customer: table must not contain NUL"):
        Node("Customer", table="cust\x00omer", key="id")


def test_node_with_a_percent_in_its_table_is_rejected() -> None:
    with _schema_error("Node Customer: table must not contain '%'"):
        Node("Customer", table="%s", key="id")


def test_node_with_an_empty_key_is_rejected() -> None:
    with _schema_error("Node Customer: key must not be empty"):
        Node("Customer", table="customer", key=())


def test_node_key_columns_obey_the_identifier_rules() -> None:
    with _schema_error('Node Customer: key column "" must not be empty'):
        Node("Customer", table="customer", key=("",))


def test_a_table_name_of_64_utf8_bytes_is_rejected() -> None:
    with _schema_error("Node Customer: table is 64 bytes; PostgreSQL identifiers are at most 63"):
        Node("Customer", table="\u00e9" * 32, key="id")


def test_a_table_name_of_63_utf8_bytes_is_accepted() -> None:
    name = "\u00e9" * 31 + "a"

    assert len(name.encode("utf-8")) == 63
    assert Node("Customer", table=name, key="id").table == name


def test_a_column_name_of_64_utf8_bytes_is_rejected() -> None:
    name = "\u00e9" * 32
    with _schema_error(f"Column {name}: name is 64 bytes; PostgreSQL identifiers are at most 63"):
        Node("Customer", table="customer", key="id", properties={name: str})


def test_a_column_with_an_empty_name_is_rejected() -> None:
    with _schema_error("Column: name must not be empty"):
        Node("Customer", table="customer", key="id", properties={"": str})


def test_a_column_with_a_percent_in_its_name_is_rejected() -> None:
    with _schema_error("Column price%: name must not contain '%'"):
        Node("Customer", table="customer", key="id", properties={"price%": int})


def test_an_unsupported_property_type_is_rejected() -> None:
    with _schema_error(
        "Column since: type must be one of str, int, float, bool, decimal.Decimal, "
        "datetime.date, datetime.datetime or uuid.UUID, not list"
    ):
        Node(
            "Customer",
            table="customer",
            key="id",
            properties={"since": list},  # type: ignore[dict-item]  # an unsupported declaration
        )


class IntLikeMeta(type):
    """A metaclass that impersonates `int` under equality and hashing."""

    def __eq__(cls, other: object) -> bool:
        return other is int

    def __hash__(cls) -> int:
        return hash(int)


class IntLike(metaclass=IntLikeMeta):
    """A class that compares equal to `int` without being it."""


def test_a_class_that_equals_int_is_not_a_property_type() -> None:
    assert eq(IntLike, int) is True
    with _schema_error(
        "Column balance: type must be one of str, int, float, bool, decimal.Decimal, "
        f"datetime.date, datetime.datetime or uuid.UUID, not {__name__}.IntLike"
    ):
        Column("balance", IntLike)  # type: ignore[arg-type]  # a lookalike must not be accepted


def test_a_non_str_table_is_rejected() -> None:
    with _schema_error("Node Customer: table must be a string, not bytes"):
        Node("Customer", table=b"customer", key="id")  # type: ignore[arg-type]  # runtime declaration


def test_a_non_str_column_name_is_rejected() -> None:
    with _schema_error(f"Column {b'price'!r}: name must be a string, not bytes"):
        Column(b"price", int)  # type: ignore[arg-type]  # runtime declaration


def test_a_non_str_key_column_is_rejected() -> None:
    with _schema_error("Node Customer: key must contain only str, not bytes"):
        Node("Customer", table="customer", key=(b"id",))  # type: ignore[arg-type]  # runtime declaration


def test_a_key_of_the_wrong_shape_is_rejected() -> None:
    with _schema_error("Node Customer: key must be a str or a tuple of str, not int"):
        Node("Customer", table="customer", key=1)  # type: ignore[arg-type]  # runtime declaration


def test_edge_columns_of_the_wrong_shape_are_rejected() -> None:
    with _schema_error(
        "Edge PLACED (Customer -> Order): source_columns must be a str or a tuple of str, not int"
    ):
        Edge("PLACED", CUSTOMER, ORDER, source_columns=1)  # type: ignore[arg-type]  # runtime declaration


def test_a_lone_surrogate_in_a_table_is_rejected() -> None:
    with _schema_error("Node Customer: table must be valid UTF-8 text"):
        Node("Customer", table="cust\ud800", key="id")


def test_properties_that_are_not_a_mapping_are_rejected() -> None:
    with _schema_error(
        "Node Customer: properties must be a mapping of property names to types, not list"
    ):
        Node(
            "Customer",
            table="customer",
            key="id",
            properties=[("country", str)],  # type: ignore[arg-type]  # runtime declaration
        )


def test_edge_properties_that_are_not_a_mapping_are_rejected() -> None:
    with _schema_error(
        "Edge PLACED (Customer -> Order): properties must be a mapping of property names to "
        "types, not int"
    ):
        Edge(
            "PLACED",
            CUSTOMER,
            ORDER,
            source_columns="customer_id",
            properties=1,  # type: ignore[arg-type]  # runtime declaration
        )


def test_mixed_case_tables_and_keyword_column_names_are_accepted() -> None:
    node = Node(
        "Order",
        table="Order",
        key="select",
        properties={"order": str, "select": int},
    )
    placed = Edge("PLACED", CUSTOMER, node, source_columns="customer_id")

    assert node.table == "Order"
    assert node.properties["order"] == Column("order", str)
    assert placed.table == "Order"


# ---------------------------------------------------------------- Schema


def test_schema_copies_every_declaration() -> None:
    schema = Schema(
        nodes=[CUSTOMER, ORDER],
        edges=[Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id")],
    )

    assert schema.nodes == (CUSTOMER, ORDER)
    assert schema.nodes[0] is not CUSTOMER
    assert schema.edges[0].source is schema.nodes[0]
    assert schema.limits == Limits()


def test_schema_rejects_duplicate_labels() -> None:
    other = Node("Customer", table="customer_archive", key="id")
    with _schema_error("Schema: duplicate node label Customer"):
        Schema(nodes=[CUSTOMER, other])


def test_schema_rejects_a_duplicate_edge_between_the_same_nodes() -> None:
    with _schema_error("Schema: duplicate edge PLACED between Customer and Order"):
        Schema(
            nodes=[CUSTOMER, ORDER],
            edges=[
                Edge("PLACED", CUSTOMER, ORDER, source_columns="customer_id"),
                Edge("PLACED", CUSTOMER, ORDER, source_columns="buyer_id"),
            ],
        )


def test_schema_rejects_an_endpoint_that_is_not_in_nodes() -> None:
    other = Node("Other", table="other", key="id")
    with _schema_error("Schema: edge PLACED has an endpoint that is not in nodes"):
        Schema(nodes=[CUSTOMER], edges=[Edge("PLACED", CUSTOMER, other, source_columns="x")])


def test_schema_keeps_the_limits_it_was_given() -> None:
    schema = Schema(nodes=[CUSTOMER], limits=Limits(max_pattern_size=8))

    assert schema.limits.max_pattern_size == 8


def test_schema_revalidates_the_limits_object() -> None:
    bad = SimpleNamespace(
        max_query_length=10_000,
        max_nesting=0,
        max_pattern_size=32,
        max_path_length=8,
        open_path_length=None,
    )
    with _schema_error("Limits: max_nesting must be a positive integer, got 0"):
        Schema(nodes=[CUSTOMER], limits=bad)  # type: ignore[arg-type]  # duck-typed limits


def test_schema_rejects_limits_objects_with_missing_fields() -> None:
    partial = SimpleNamespace(
        max_query_length=10_000, max_nesting=32, max_pattern_size=32, max_path_length=8
    )
    with _schema_error("Limits: missing max_inferred_paths"):
        Schema(nodes=[CUSTOMER], limits=partial)  # type: ignore[arg-type]  # duck-typed limits


class MutableLimits:
    """A duck-typed limits object a caller can still change after building a `Schema`."""

    def __init__(self) -> None:
        self.max_query_length = 10_000
        self.max_nesting = 32
        self.max_pattern_size = 32
        self.max_path_length = 8
        self.max_inferred_paths = 32
        self.max_edge_branches = 32
        self.open_path_length = 3


def test_schema_snapshots_the_limits_it_is_given() -> None:
    limits = MutableLimits()
    schema = Schema(nodes=[CUSTOMER], limits=limits)  # type: ignore[arg-type]  # duck-typed limits

    limits.max_nesting = 1
    limits.max_inferred_paths = 1
    limits.open_path_length = 1

    assert isinstance(schema.limits, Limits)
    assert (schema.limits.max_nesting, schema.limits.max_inferred_paths) == (32, 32)
    assert schema.limits.open_path_length == 3


class PlainNode:
    """A hand-written `NodeType`: plain attributes, no dataclass."""

    def __init__(
        self, label: str, table: str, key: tuple[str, ...], properties: dict[str, Column]
    ) -> None:
        self.label = label
        self.table = table
        self.key = key
        self.properties = properties


class PlainEdge:
    """A hand-written `EdgeType`, already in the resolved uniform form."""

    def __init__(
        self,
        type: str,
        source: NodeType,
        target: NodeType,
        table: str,
        source_columns: tuple[str, ...],
        target_columns: tuple[str, ...],
        key: tuple[str, ...],
        properties: dict[str, Column],
    ) -> None:
        self.type = type
        self.source = source
        self.target = target
        self.table = table
        self.source_columns = source_columns
        self.target_columns = target_columns
        self.key = key
        self.properties = properties


def test_schema_accepts_hand_written_protocol_classes() -> None:
    customer = PlainNode("Customer", "customer", ("id",), {"country": Column("country", str)})
    order = PlainNode("Order", "order", ("id",), {})
    placed = PlainEdge(
        "PLACED", customer, order, "order", ("customer_id",), ("id",), ("customer_id",), {}
    )

    schema = Schema(nodes=[customer, order], edges=[placed])

    assert isinstance(customer, NodeType)
    assert isinstance(placed, EdgeType)
    assert [node.label for node in schema.nodes] == ["Customer", "Order"]
    assert [(edge.table, edge.key) for edge in schema.edges] == [("order", ("customer_id",))]


def test_schema_is_unaffected_by_later_mutation_of_a_protocol_object() -> None:
    customer = PlainNode("Customer", "customer", ("id",), {"country": Column("country", str)})
    order = PlainNode("Order", "order", ("id",), {})
    placed = PlainEdge(
        "PLACED", customer, order, "order", ("customer_id",), ("id",), ("customer_id",), {}
    )
    schema = Schema(nodes=[customer, order], edges=[placed])

    customer.table = "renamed"
    customer.properties["country"] = Column("country", int)
    order.key = ("other",)
    placed.table = "elsewhere"

    assert schema.nodes[0].table == "customer"
    assert schema.nodes[0].properties["country"].type is str
    assert schema.nodes[1].key == ("id",)
    assert schema.edges[0].table == "order"


# ---------------------------------------------------------------- QueryError formatting


def test_query_error_matches_the_documented_tutorial_message() -> None:
    query = "MATCH (c:Custmer) RETURN c"
    error = CypherSemanticError(
        "unknown label :Custmer",
        query=query,
        span=(query.index("Custmer"), query.index("Custmer") + len("Custmer")),
        hint="did you mean :Customer?",
    )

    assert str(error) == (
        "unknown label :Custmer (line 1, column 10)\n"
        "  MATCH (c:Custmer) RETURN c\n"
        "           ^^^^^^^\n"
        "hint: did you mean :Customer?"
    )
    assert (error.reason, error.line, error.column, error.span, error.hint) == (
        "unknown label :Custmer",
        1,
        10,
        (9, 16),
        "did you mean :Customer?",
    )


def test_parameter_error_matches_the_documented_api_message() -> None:
    query = "MATCH (c:Customer {country: $country}) RETURN c"
    start = query.index("$country")
    error = ParameterError(
        "missing parameter $country",
        query=query,
        span=(start, start + len("$country")),
        hint='pass it in params: to_sql(cypher, {"country": ...})',
    )

    assert str(error) == (
        "missing parameter $country (line 1, column 29)\n"
        "  MATCH (c:Customer {country: $country}) RETURN c\n"
        "                              ^^^^^^^^\n"
        'hint: pass it in params: to_sql(cypher, {"country": ...})'
    )


def test_query_error_points_into_a_later_line() -> None:
    query = "MATCH (c:Customer)\nWHERE c.country = $country RETURN c"
    start = query.index("$country")
    error = ParameterError("missing parameter $country", query=query, span=(start, start + 8))

    heading, line, carets = str(error).splitlines()
    assert heading == "missing parameter $country (line 2, column 19)"
    assert line == "  WHERE c.country = $country RETURN c"
    assert carets == "  " + " " * 18 + "^" * 8


def test_a_bare_query_error_has_no_hint_line() -> None:
    error = QueryError("unexpected token", query="MATCH", span=(5, 5))

    assert error.hint is None
    assert str(error).splitlines() == [
        "unexpected token (line 1, column 6)",
        "  MATCH",
        "       ^",
    ]


def test_a_long_query_line_is_windowed_to_120_characters() -> None:
    query = "MATCH (n) WHERE " + " AND ".join(f"n.p{i} = {i}" for i in range(40)) + " RETURN n"
    start = query.index("n.p30")
    error = CypherSyntaxError("unknown property p30", query=query, span=(start, start + 5))

    shown, carets = str(error).splitlines()[1:3]
    assert len(shown) - len("  ") <= 120
    assert "\u2026" in shown
    lead = len(carets) - len(carets.lstrip(" "))
    assert shown[lead : lead + 5] == "n.p30"


def test_error_hierarchy_is_the_documented_one() -> None:
    assert issubclass(SchemaError, Cypher2SQLError)
    assert issubclass(QueryError, Cypher2SQLError)
    for kind in (
        CypherSyntaxError,
        CypherSemanticError,
        UnsupportedCypherError,
        ParameterError,
        LimitExceededError,
    ):
        assert issubclass(kind, QueryError)
    assert not issubclass(SchemaError, QueryError)


# ---------------------------------------------------------------- public surface


def test_all_is_the_documented_public_surface() -> None:
    assert frozenset(cypher2sql.__all__) == PUBLIC_NAMES
    assert len(cypher2sql.__all__) == len(PUBLIC_NAMES)
    leaked = {
        name for name in dir(cypher2sql) if not name.startswith("_") and name not in PUBLIC_NAMES
    }
    assert leaked == set()


def test_sqlquery_is_a_frozen_value() -> None:
    query = SQLQuery(sql="SELECT 1", params=(), columns=("id",))

    assert (query.sql, query.params, query.columns) == ("SELECT 1", (), ("id",))
    with pytest.raises(FrozenInstanceError, match="cannot assign to field 'sql'"):
        query.sql = "SELECT 2"  # type: ignore[misc]  # proving a compiled query cannot be forged


# ---------------------------------------------------------------- Limits


def test_limits_defaults_are_the_documented_ones() -> None:
    limits = Limits()

    assert (
        limits.max_query_length,
        limits.max_nesting,
        limits.max_pattern_size,
        limits.max_path_length,
        limits.max_inferred_paths,
        limits.max_edge_branches,
        limits.open_path_length,
    ) == (10_000, 32, 32, 8, 32, 32, None)


@pytest.mark.parametrize(
    ("make", "message"),
    [
        (
            lambda: Limits(max_query_length=0),
            "Limits: max_query_length must be a positive integer, got 0",
        ),
        (lambda: Limits(max_nesting=-1), "Limits: max_nesting must be a positive integer, got -1"),
        (
            lambda: Limits(max_pattern_size=0),
            "Limits: max_pattern_size must be a positive integer, got 0",
        ),
        (
            lambda: Limits(max_path_length=0),
            "Limits: max_path_length must be a positive integer, got 0",
        ),
        (
            lambda: Limits(max_inferred_paths=0),
            "Limits: max_inferred_paths must be a positive integer, got 0",
        ),
        (
            lambda: Limits(max_edge_branches=0),
            "Limits: max_edge_branches must be a positive integer, got 0",
        ),
    ],
)
def test_limits_rejects_non_positive_bounds(make: Callable[[], Limits], message: str) -> None:
    with _schema_error(message):
        make()


@pytest.mark.parametrize("value", [8.0, float("nan"), float("inf"), float("-inf"), True])
def test_limits_rejects_bounds_that_are_not_real_ints(value: object) -> None:
    with _schema_error(f"Limits: max_pattern_size must be a positive integer, got {value!r}"):
        Limits(max_pattern_size=value)  # type: ignore[arg-type]  # a non-int must not disable the cap
    with _schema_error(f"Limits: max_path_length must be a positive integer, got {value!r}"):
        Limits(max_path_length=value)  # type: ignore[arg-type]  # a non-int must not disable the cap


def test_limits_is_keyword_only_and_frozen() -> None:
    with pytest.raises(TypeError, match="takes 1 positional argument"):
        Limits(1)  # type: ignore[call-arg]  # keyword-only is the documented signature
    limits = Limits(max_inferred_paths=8)
    assert limits.max_inferred_paths == 8
    with pytest.raises(FrozenInstanceError, match="cannot assign to field 'max_nesting'"):
        limits.max_nesting = 1  # type: ignore[misc]  # a validated limit cannot change


@pytest.mark.parametrize(
    "value",
    [0, -1, 9.0, float("nan"), True],
)
def test_limits_rejects_a_bad_open_path_length(value: object) -> None:
    with _schema_error(f"Limits: open_path_length must be a positive integer, got {value!r}"):
        Limits(open_path_length=value)  # type: ignore[arg-type]  # a non-int must not bound anything


def test_open_path_length_must_not_exceed_max_path_length() -> None:
    with _schema_error("Limits: open_path_length must not exceed max_path_length, got 9 > 8"):
        Limits(open_path_length=9)
    with _schema_error("Limits: open_path_length must not exceed max_path_length, got 5 > 4"):
        Limits(max_path_length=4, open_path_length=5)


def test_open_path_length_is_optional_and_snapshotted() -> None:
    assert Limits(max_path_length=3, open_path_length=3).open_path_length == 3
