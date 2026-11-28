.PHONY: check fmt lint types test tck

UV := uv run --frozen

check: lint types test

fmt:
	$(UV) ruff format src tests tools
	$(UV) ruff check --fix src tests tools

lint:
	$(UV) ruff format --check src tests tools
	$(UV) ruff check src tests tools

types:
	$(UV) mypy

test:
	$(UV) pytest

tck:
	$(UV) pytest -m tck
