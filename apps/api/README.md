# packing-api

FastAPI backend for the packing-app. Implements `POST /v1/pack` using `py3dbp` as the packing engine.

## Quick start

```bash
cd apps/api
python3.12 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

Open [`http://localhost:8000/docs`](http://localhost:8000/docs) for Swagger UI.

## Tests

```bash
pytest                                 # unit + integration
pytest tests/benchmarks/ --benchmark-only   # engine benchmarks
ruff check . && mypy
```

See `.claude/rules/testing.md` and `specs/001-container-calculator.md` §14 for coverage expectations.
