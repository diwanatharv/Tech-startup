#!/usr/bin/env bash
# Starts backend (FastAPI) + frontend (Next.js) in parallel.
# Ctrl+C kills both.

set -e

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_DIR="$ROOT/apps/api"
WEB_DIR="$ROOT/apps/web"

# Clean up any stale processes on our ports.
lsof -ti:8000 -ti:3000 2>/dev/null | xargs kill -9 2>/dev/null || true

# Trap Ctrl+C to clean up children.
trap 'trap - SIGTERM && kill -- -$$' SIGINT SIGTERM EXIT

echo "[dev] starting backend on :8000"
(
  cd "$API_DIR"
  if [ ! -d .venv ]; then
    echo "[api] no .venv found — run: python3 -m venv .venv && source .venv/bin/activate && pip install -e '.[dev]'"
    exit 1
  fi
  source .venv/bin/activate
  exec uvicorn app.main:app --reload --port 8000 2>&1 | sed 's/^/[api] /'
) &

echo "[dev] starting frontend on :3000"
(
  cd "$ROOT"
  exec pnpm --filter web dev 2>&1 | sed 's/^/[web] /'
) &

wait
