"""Run every parity case through the pre-refactor (legacy) Python engine.

Loads the original `apps/api/app/engine/packer.py` as it was at HEAD before
the integer-geometry rewrite. Used to prove the rewrite changed nothing for
fitted / unfit counts, and that position diffs are only float noise.
"""
from __future__ import annotations

import importlib.util
import json
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "apps" / "api"))

LEGACY_SRC = subprocess.check_output(
    ["git", "show", "HEAD:apps/api/app/engine/packer.py"],
    cwd=ROOT,
).decode()

with tempfile.NamedTemporaryFile("w", suffix=".py", delete=False) as fh:
    fh.write(LEGACY_SRC)
    legacy_path = fh.name

spec = importlib.util.spec_from_file_location("packer_legacy", legacy_path)
assert spec and spec.loader
legacy = importlib.util.module_from_spec(spec)
spec.loader.exec_module(legacy)

from app.containers import CONTAINER_PRESETS  # noqa: E402
from app.models import Item  # noqa: E402

cases = json.loads(sys.stdin.read())
for c in cases:
    items = [Item(**i) for i in c["items"]]
    container = CONTAINER_PRESETS[c["container"]["type"]]
    r = legacy.pack(items, container)
    sys.stdout.write(json.dumps(r.model_dump(), separators=(",", ":")) + "\n")
