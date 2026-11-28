"""Run multi-SKU cases through py3dbp (raw) exactly as the backend wrapper
calls it. Emits one JSON result per line."""
from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "apps" / "api"))

from app.containers import CONTAINER_PRESETS  # noqa: E402
from app.engine.packer import _py3dbp_pack  # noqa: E402
from app.models import Item  # noqa: E402

cases = json.loads(sys.stdin.read())

for c in cases:
    items = [Item(**i) for i in c["items"]]
    container = CONTAINER_PRESETS[c["container"]["type"]]
    max_weight = c["container"].get("max_weight_kg")
    r = _py3dbp_pack(items, container, max_weight)
    sys.stdout.write(json.dumps(r.model_dump(), separators=(",", ":")) + "\n")
