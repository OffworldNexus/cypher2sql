.PHONY: check fmt lint types test tck check-py314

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

# The docs contain `python requires: py3.14` blocks (t-strings); run them on 3.14, where the
# harness executes them instead of skipping them.
check-py314:
	UV_PROJECT_ENVIRONMENT=.venv-py314 $(UV) --python 3.14 pytest tests/test_docs.py
