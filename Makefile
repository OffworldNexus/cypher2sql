# Release steps (version bump, CHANGELOG, gates, wheel smoke) live in docs/release.md.
.PHONY: check fmt lint types test tck check-py314 docs docs-check bench bench-check charts

UV := uv run --frozen
# 3.14 lives under `.cache/` (gitignored), next to the PostgreSQL cluster, not at the repo root.
PY314_ENV := .cache/venv-py314

check: lint types test

fmt:
	$(UV) ruff format src tests scripts tools
	$(UV) ruff check --fix src tests scripts tools

lint:
	$(UV) ruff format --check src tests scripts tools
	$(UV) ruff check src tests scripts tools

types:
	$(UV) mypy

test:
	$(UV) pytest

tck:
	$(UV) pytest -m tck

# The site is built from the same Markdown the harness executes. `tests/test_docs_site.py` runs
# `zensical build --strict` itself, then proves no heading or fence was silently dropped, that
# every link and anchor resolves, and that two consecutive builds are byte-identical.
docs:
	$(UV) zensical build --strict

docs-check:
	$(UV) pytest tests/test_docs_site.py

# Both bench targets need Docker: they start a `neo4j:5-community` container pinned by index
# digest, which means a network pull the first time. `make bench` loads the same shop into
# PostgreSQL (a private throwaway cluster unless PGBENCH_DSN names one) and Neo4j at 2,000 and
# 200,000 orders, times six shapes on both, writes `scripts/bench/bench.json` with every raw
# sample, and regenerates the static chart pages `docs/assets/charts/` publishes from it.
bench:
	$(UV) python -m scripts.bench
	$(MAKE) charts

# The charts alone: read the tracked artifact and rebuild `docs/assets/charts/`. Docker-free, so a
# documentation change never needs a re-measurement to redraw a figure. Node is a dev-only tool for
# this target: `make docs` and `make check` consume the committed bundle and never need it.
charts:
	@command -v node >/dev/null 2>&1 || { echo "make charts needs Node.js (dev-only)"; exit 1; }
	cd charts-src && npm ci && npm run build

# The equality gate alone: the small dataset, both engines, every shape's keys compared.
bench-check:
	$(UV) python -m scripts.bench --check

# The docs contain `python {requires="py3.14"}` blocks (t-strings); run them on 3.14, where the
# harness executes them instead of skipping them. The template tests run here too: their stdlib
# `Template` cases are 3.14-only, and this run must never skip them. The single below-3.14-only
# test, `test_to_template_requires_python_3_14`, is the one expected skip here. The last line
# re-counts the skipped blocks with the docs harness's own counter on this interpreter, so the CI
# job can assert exactly `skipped 0 blocks requiring python 3.14` after the run proved they
# executed.
check-py314:
	UV_PROJECT_ENVIRONMENT=$(PY314_ENV) $(UV) --python 3.14 pytest tests/test_docs.py tests/test_templates.py
	UV_PROJECT_ENVIRONMENT=$(PY314_ENV) $(UV) --python 3.14 python -c 'from tests.test_docs import BLOCKS, is_skipped, skip_message; print(skip_message(sum(1 for block in BLOCKS if is_skipped(block))))'
