"""Regenerate ``tests/tck/scope.toml`` from the vendored openCypher TCK.

Run with ``uv run --no-project tools/tck_scope.py``. The tool discovers every scenario,
keeps existing classifications, classifies missing ones, drops stale keys and sets
``in_scope_floor`` to the number of ``in`` entries. It prints one line per change, then the
per-category counts. Re-running on a clean tree prints no change lines and writes nothing.
"""

from __future__ import annotations

import sys
from pathlib import Path

REPO = Path(__file__).resolve().parent.parent


def main() -> int:
    sys.path.insert(0, str(REPO / "tests"))
    from tck._scope import (
        FEATURES_PATH,
        SCOPE_PATH,
        ScopeError,
        diff_manifest,
        discover,
        load_manifest,
        parse_manifest,
        render_manifest,
        source_label,
        update_manifest,
    )

    try:
        features = discover(FEATURES_PATH)
        existing = load_manifest(SCOPE_PATH) if SCOPE_PATH.exists() else None
        manifest = update_manifest(existing, features)
        text = render_manifest(manifest)
        # Never write a manifest the next run could not read back.
        parse_manifest(text, source=source_label(SCOPE_PATH))
    except ScopeError as error:
        print(f"tck_scope: {error}", file=sys.stderr)
        return 1

    for change in diff_manifest(existing, manifest):
        print(change.line())
    current = SCOPE_PATH.read_text(encoding="utf-8") if SCOPE_PATH.exists() else None
    if current != text:
        SCOPE_PATH.write_text(text, encoding="utf-8")
        outcome = "wrote"
    else:
        outcome = "unchanged"
    counts = manifest.categories()
    total = sum(counts.values())
    by_category = ", ".join(f"{category.value} {count}" for category, count in counts.items())
    print(f"scenarios: {total} ({by_category})")
    print(f"{SCOPE_PATH.relative_to(REPO).as_posix()}: {outcome}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
