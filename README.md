# Loadplot

Free load calculator for shipping containers, trucks and pallets. Live 3D
preview, Ti × Hi, LDM, pallet count. No sign-up, no upload.

**Live:** _deploy pending_ · **Stack:** Next.js 15 · TypeScript · FastAPI
(Python) · Turborepo · Three.js

---

## What's in the repo

| Path | Purpose |
|---|---|
| `apps/web/` | Next.js 15 frontend. Static-exportable where possible. |
| `apps/api/` | FastAPI backend. Reference Python engine + future public API. |
| `packages/engine/` | TypeScript port of the Python engine. Parity-locked. **The default runtime for every calculator today.** |
| `packages/types/` | Shared TypeScript types mirrored from the Pydantic models. |
| `infra/aws/` | Terraform for the eventual AWS migration. `terraform validate` clean. |
| `docs/` | Architecture, parity, deploy and migration docs. |
| `.github/workflows/` | CI (lint + test + parity) + web + api deploy workflows. |
| `specs/` | Feature specs (spec-driven development). |
| `.claude/` | Claude Code rules + commands + agents. |

## Runtime topology today

- Browser → `@loadplot/engine` (TypeScript) → results. **No network round-trip
  for any calculator.** Default since the TS engine passed 10 005 single-SKU
  and 2 002 multi-SKU seeded parity cases against the Python engine (zero
  mismatches).
- Python FastAPI is kept as the **reference engine** and the home of the
  future public paid API. It is **not required for the free calculators to
  work**. Set `NEXT_PUBLIC_USE_REMOTE_ENGINE=1` in `apps/web/.env.local` if
  you want the web to hit the Python API instead.

---

## Prerequisites

- **Node 20+** (`node -v`)
- **pnpm 9+** (`corepack enable && corepack prepare pnpm@9 --activate`)
- **Python 3.12+** — only needed if you touch the reference engine or run the
  parity sweep. Not needed for frontend-only work.
- **Docker** — only needed for the local Postgres / MinIO compose stack
  (future features). Not needed for the free calculators today.

## Clone to running in 60 seconds

```sh
git clone https://github.com/diwanatharv/Tech-startup.git loadplot
cd loadplot
pnpm install
pnpm --filter web dev
# open http://localhost:3000
```

That is enough for every calculator. The TS engine runs in the browser.

### Optional: Python reference engine

```sh
cd apps/api
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt       # or: pip install -e .
uvicorn app.main:app --reload --port 8000
# then in apps/web/.env.local:
#   NEXT_PUBLIC_USE_REMOTE_ENGINE=1
#   NEXT_PUBLIC_API_BASE=http://localhost:8000
```

### One-command dev stack (web + api + postgres + minio)

```sh
make dev
```

Uses `docker-compose.yml`. Reset local volumes with `make nuke`.

---

## Tests (run anytime)

```sh
pnpm --filter web test            # 58 vitest (unit + WCAG contrast)
pnpm --filter @loadplot/engine test   # 13 engine tests (QA Section A)
pnpm --filter web exec playwright test  # 11 e2e smoke (chromium + mobile)
make test-parity                  # 10 000 single-SKU + 2 000 multi-SKU vs Python
cd apps/api && pytest             # 43 Python tests + 3 benchmarks
pnpm --filter web exec node scripts/check-no-raw-hex.mjs   # token-only CI gate
```

Every suite is green on `main`.

---

## Developing a new calculator

1. Add a spec under `specs/NNN-<name>.md`.
2. Add any new preset to `apps/web/lib/presets.ts` with **≥ 2 public source
   URLs** and the ISO date checked (brief rule — never type dimensions from
   memory).
3. Build a form under `apps/web/components/calculator/` + a wrapper engine
   function under `apps/web/lib/<name>-engine.ts`.
4. Build the page + island under
   `apps/web/app/(marketing)/<slug>-calculator/`. Compose with
   `<Workbench manifest=… stage=… result=… />`.
5. Mirror every QA exact case in `<name>-engine.test.ts`.
6. If you need a new engine behaviour (e.g. non-stackable items), add it to
   the TS engine first behind an optional field, mirror in Python if used by
   the API, extend the parity harness, keep it green.

See `.claude/rules/` for code style, testing and security rules. See
`docs/ENGINE_PARITY.md` for the correctness contract.

---

## Theme + design tokens

- Light default. Dark toggle in header. Store in `localStorage` key
  `loadplot.theme` (`light` | `dark`).
- All component colours flow through CSS variables. **Raw hex is banned in
  components** — enforced by `apps/web/scripts/check-no-raw-hex.mjs`.
- WCAG AA contrast is enforced for every text and UI token pair in both
  themes (`apps/web/lib/theme-tokens.test.ts`).
- Design-token source of truth: `apps/web/app/globals.css` +
  `apps/web/lib/theme-tokens.ts`. View all tokens at `/design`.

---

## Deployment

1. **CI** fires on every PR: lint, vitest, Python pytest, 10 000-case parity,
   2 000-case multi-SKU parity, prod build, npm audit.
2. On `main`:
   - `.github/workflows/deploy-web.yml` → Cloudflare Pages.
   - `.github/workflows/deploy-api.yml` → GHCR → Artifact Registry → Cloud
     Run. **Only needed if you set `NEXT_PUBLIC_USE_REMOTE_ENGINE=1`.**
3. Manual-only: `.github/workflows/deploy-aws.yml` (type `DEPLOY` to confirm).

Full click-through in `docs/DEPLOY.md`. AWS migration runbook in
`docs/MIGRATE_TO_AWS.md`.

### GitHub secrets required

| Secret | Where |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare → My Profile → API Tokens |
| `CLOUDFLARE_ACCOUNT_ID` | Cloudflare dashboard sidebar |
| `NEXT_PUBLIC_SITE_URL` | e.g. `https://loadplot.pages.dev` |
| `NEXT_PUBLIC_API_BASE` | Only if `NEXT_PUBLIC_USE_REMOTE_ENGINE=1`. |
| `GCP_PROJECT_ID` + `GCP_REGION` + `GCP_SA_KEY` | Only if deploying the Python API. |
| `ALLOWED_ORIGINS` + `IP_HASH_SALT` | API runtime config. |

---

## Contributing

- One concern per PR. Spec first, code second.
- Keep `main` green: `pnpm --filter web test && pnpm --filter @loadplot/engine
  test && cd apps/api && pytest` all pass.
- Never change the engine's results. Any engine change ships with a parity
  report and signed-off `docs/ENGINE_PARITY.md` entry.
- Preset dimensions: never type from memory. Always add 2+ public source URLs
  and an ISO check date.
- No raw hex colours in components. Use tokens.

---

## Why Python is still here

The Python engine (`apps/api/app/engine/packer.py`) is the **reference** the
TypeScript engine is validated against. It stays canonical so:

1. Every change to the TS engine can be measured against a stable baseline
   (`pnpm test:parity`).
2. The future paid API tier needs a first-party engine running on the
   backend. Keeping the Python engine means that day-one API users get
   results byte-identical to the free tool.

If you only want to ship the free calculators, you do **not** need to deploy
the Python API. Set `NEXT_PUBLIC_USE_REMOTE_ENGINE=0` (default), deploy the
web, done.

---

## License

TBD. For now: all rights reserved.
