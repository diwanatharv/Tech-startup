# Testing

## Frontend (apps/web)
- Framework: Vitest + React Testing Library.
- Unit tests next to source: `component.tsx` + `component.test.tsx`.
- E2E: Playwright in `apps/web/e2e/`.
- Mandatory coverage: form validation, URL param parsing, 3D error boundary, share button.

## Backend (apps/api)
- Framework: pytest + httpx AsyncClient.
- Tests in `apps/api/tests/`. Mirror source: `app/routes/pack.py` → `tests/routes/test_pack.py`.
- Mandatory coverage per endpoint: happy path + at least two error paths (validation, limit breach).
- Fixtures in `conftest.py` for reusable payloads (small list, big list, degenerate shapes).

## Engine benchmarks
- Suite in `apps/api/tests/benchmarks/`.
- Run on engine changes: `pytest tests/benchmarks/ --benchmark-only`.
- Targets on M1 Mac:
  - `/v1/pack` with 100 items: < 100 ms
  - `/v1/pack` with 500 items: < 2 s
  - `/v1/pack` with 5000 items: < 30 s (reject requests above 5000)

## Don't
- No mocked DB — Phase A has no DB.
- No snapshot tests on 3D canvas output. Visual check manually.
- No test that calls external network (3D view assets are bundled).
