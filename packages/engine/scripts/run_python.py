"""Run every parity case through the reference Python engine.

Reads JSON cases from stdin (one JSON array), writes one result JSON per line
to stdout in input order so the TS side can line-diff.
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

# Make the backend package importable without installing.
ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "apps" / "api"))

from app.containers import CONTAINER_PRESETS  # noqa: E402
from app.engine.packer import pack  # noqa: E402
from app.models import Item  # noqa: E402

cases = json.loads(sys.stdin.read())

for c in cases:
    items = [Item(**i) for i in c["items"]]
    container = CONTAINER_PRESETS[c["container"]["type"]]
    r = pack(items, container)
    sys.stdout.write(json.dumps(r.model_dump(), separators=(",", ":")) + "\n")
