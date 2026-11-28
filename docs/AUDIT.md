# Loadplot portability audit

**Date:** 2026-11-27
**Scope:** read-only audit for the "make Loadplot portable and deploy it" brief. No code changes in this phase.

---

## 1. Current stack

### Frontend — `apps/web/`
- **Framework:** Next.js 15.5.29 (App Router)
- **Language:** TypeScript (`tsconfig.json` strict)
- **Runtime:** React 18.2
- **Build tool:** Next's default Turbopack + webpack pipeline; monorepo managed by Turborepo + pnpm
- **3D:** `three@0.169` via dynamic import (`ssr: false`) — client-only
- **Forms:** `react-hook-form` + `zod`
- **State:** URL params only (`nuqs`); no Redux, Zustand or hosted store
- **Fonts:** `next/font/google` (Archivo, IBM Plex Sans, IBM Plex Mono) — self-hosted via Next's build pipeline
- **Build output today:** Dynamic for the calculator page (SSR on request). Static for `/`, `/design`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest`, `/_not-found`.

### Packing engine — `apps/api/app/engine/packer.py`
- **Language:** Python 3.12 (grid pack for single SKU, `py3dbp==1.1.2` fallback for multi-SKU)
- **Runtime today:** server only (FastAPI calls it)
- **Shape:** pure functions over Pydantic models (`Item`, `Container`, `PackResult`, `Placement`). No DOM, no network, no filesystem.
- **Perf:** grid pack 0.5–1.4 ms for 500–5000 items.

### Backend — `apps/api/`
- **Framework:** FastAPI 0.115 on Uvicorn
- **Language:** Python 3.12
- **Config:** `pydantic-settings` reads from `.env`; env vars: `ENV`, `ALLOWED_ORIGINS`, `IP_HASH_SALT`, `ENGINE_TIMEOUT_SECONDS`, `CACHE_MAX_ENTRIES`, `RATE_LIMIT_PER_MINUTE`
- **Rate limit:** `slowapi` in-memory, 60 req/min/IP
- **Cache:** in-memory LRU (`app/cache.py`) — no Redis yet
- **Observability:** no Sentry wiring yet; `logging` to stdout
- **Logs:** plain `logging.exception`, stdout
- **Health:** `GET /healthz` returns `{"status":"ok"}`
- **Port:** hard-wired `--port 8000` in the `pnpm dev:api` script; FastAPI itself honours `$PORT` when you pass it on the command line

### Shared types — `packages/types/`
- TypeScript types mirrored from Pydantic manually (small). OpenAPI-driven generation is planned per spec §5.2 but not wired yet.

---

## 2. Can the engine run in a Web Worker?

**Not today.** The engine is Python. The brief's §2 target is "packages/engine as one pure module… the browser uses it in a Web Worker and the API uses the same module". Three options:

| Option | Effort | Trade-off |
| --- | --- | --- |
| **(A) Port the grid pack to TypeScript** | Small (~80 lines) | Browser gets instant results with no network round-trip. Multi-SKU `_py3dbp_pack` stays server-only (used only when a request has >1 SKU, which the Phase A UI never sends). Two engines in two languages — kept in sync by a shared property-test fixture. |
| (B) Compile Python to WASM (Pyodide) | Medium | 2–5 MB WASM payload; cold start several seconds; overkill for a 1 ms algorithm. |
| (C) Keep the engine server-only | Zero | Keeps one engine but every form edit takes a network round-trip (currently ~20 ms localhost, 80–200 ms real network). Loses offline mode. |

**Recommendation:** (A). Grid pack is 60 lines of integer math; a TypeScript port is deterministic and tiny. Keep py3dbp in Python for the multi-SKU fallback used by the (future) paid API's heterogeneous payloads.

---

## 3. Outside services, API keys and hosting-specific features

### In use today
| Service | Where | Env var | Notes |
| --- | --- | --- | --- |
| Plausible (optional) | `apps/web/app/layout.tsx` | `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | cookieless, portable |
| Formspree (optional) | `apps/web/components/calculator/waitlist-capture.tsx` | `NEXT_PUBLIC_FORMSPREE_ENDPOINT` | will be replaced by `apps/api` + Resend in Phase 2 |

### Not in use (to add in Phase 2)
- No database — in-memory cache only.
- No auth — Phase A is anonymous.
- No file storage — no exports yet.
- No payments — Phase C.
- No Sentry or error tracking.
- No background jobs or queues.

### Hosting-specific features in use
**None found.** Grep for `cloudflare`, `vercel`, `lambda`, `workers`, `d1`, `kv`, `durable` — no hits. Next's `app/sitemap.ts`, `app/robots.ts`, `app/manifest.ts` are framework conventions that work on any Node/edge runtime that serves Next's output. The service worker (`public/sw.js`) is plain browser code.

---

## 4. Blockers for a move to AWS

1. **Engine language mismatch with the brief.** If the brief requires one engine module used by both the browser (Web Worker) and `apps/api`, the current Python engine does not fit. Fix via option (A) above.
2. **FastAPI vs the brief's "TypeScript on Node.js, or Python if the engine is Python".** The engine is Python today, so keeping `apps/api` on FastAPI is within the rule. If we port the grid pack to TS, the backend can stay Python (for the py3dbp fallback) or move to Node. **Recommendation: keep FastAPI.** It is stateless and reads only env vars, so ECS and Lambda-container both work.
3. **Next.js dynamic page.** `/container-load-calculator` is currently `ƒ` (server-rendered on demand) because it reads `searchParams` in a server component. The brief says the web must build to static files. Fix by rendering that page as static and reading URL state entirely client-side, or by moving the search-param read into a client component. **Trivial.**
4. **No migrations tool.** Phase 2 adds one (Alembic is the Python equivalent of Drizzle).
5. **In-memory rate limit + LRU cache.** Fine for a single container. If we scale to >1 replica we need Redis — but Cloud Run minInstances=0, maxInstances=3 means we are usually at 1 replica. Call it out in `docs/ARCHITECTURE.md` when we get there.
6. **No `$PORT` binding yet.** Cloud Run and ECS expect the app to bind to whatever port the platform sets. Needs a one-line change: `uvicorn app.main:app --host 0.0.0.0 --port ${PORT:-8000}` in the production start command.
7. **Env files.** `apps/api/.env` is git-ignored and present in the working tree; `.env.example` exists and documents every variable. Good. `apps/web/.env.local.example` exists; the live `.env.local` is git-ignored. **Not in git — safe.**
8. **Secrets check.** `grep -rE "AKIA|SG\\.[A-Za-z0-9]|xoxb-|sk_live|AIza"` returns nothing committed. Clean.

---

## 5. Proposed target structure

```
loadplot/
├── apps/
│   ├── web/                     # Next.js — static export after fix #3 above
│   └── api/                     # FastAPI — stateless, $PORT, JSON logs, /healthz
├── packages/
│   ├── engine/                  # NEW — TypeScript grid pack (pure, no DOM)
│   │   ├── src/pack.ts
│   │   └── __tests__/
│   └── types/                   # existing
├── db/
│   └── migrations/              # Alembic
├── infra/
│   ├── docker/                  # Dockerfile, docker-compose.yml
│   ├── cloudrun/                # service.yaml for GCR deploy
│   └── aws/                     # Terraform — write-only in Phase 5
├── docs/
│   ├── AUDIT.md                 # this file
│   ├── ARCHITECTURE.md
│   ├── DEPLOY.md
│   ├── MIGRATE_TO_AWS.md
│   └── RUNBOOK.md
├── .github/workflows/
│   ├── ci.yml                   # lint + test + build on PR
│   ├── deploy-api.yml           # on push to main → Cloud Run
│   ├── deploy-web.yml           # on push to main → Cloudflare Pages
│   └── deploy-aws.yml           # manual trigger only
├── .env.example                 # consolidated — root level
└── Makefile                     # `make dev`, `make test`, `make build`
```

### Portability layer (Phase 2 preview)
- `apps/api/app/clients/db.py` — a thin wrapper around `DATABASE_URL`, usable with both Neon and RDS (plain Postgres connection string).
- `apps/api/app/clients/storage.py` — `boto3` S3 client built from `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`. Works against Cloudflare R2 today and AWS S3 later with no code change.
- `apps/api/app/clients/email.py` — `EmailSender` protocol + `ResendAdapter` + `SesAdapter` stub.
- `apps/api/app/clients/auth.py` — Better Auth bindings; sessions stored in our own Postgres.
- `apps/api/app/clients/payments.py` — Paddle webhook verifier.

The web app never imports a cloud SDK. It only knows `NEXT_PUBLIC_API_BASE` and sends plain HTTPS.

---

## 6. Risks and open questions

1. **Two engines (Python + TypeScript) must stay in sync.** Mitigate with a shared JSON fixture of input→output pairs that both test suites load. Non-blocking — the grid pack is tiny and deterministic.
2. **Cloud Run cold start.** Python + uvicorn + py3dbp is ~400–700 ms cold. minInstances=0 saves money but costs the first visitor ~1 s. Phase 4 should decide whether we warm with a scheduled ping or keep minInstances=1 at $5–10/month.
3. **GHCR auth for Cloud Run.** Cloud Run pulls from GHCR need either a service account with GHCR credentials or a copy step into Google Artifact Registry. Phase 4 will document whichever we pick.
4. **loadplot.com domain.** Not referenced in the brief as owned. Phase 4 needs the registrar + Cloudflare nameservers before DNS can point anywhere.
5. **Paddle account** is a Phase C prerequisite — nothing to build in Phase 2 beyond the signature-verification stub.

---

## 7. What already works vs what Phase 1–6 add

| Area | Today | After Phase 6 |
| --- | --- | --- |
| Static landing + calculator | yes (dynamic SSR) | static export |
| 3D viewer | yes | yes, driven by in-browser engine |
| Engine used by UI | server round-trip | in-browser Worker (packages/engine) + server fallback |
| Accounts + saved plans | — | Better Auth + Postgres |
| Payments | — | Paddle webhooks |
| File exports | — | S3-compatible via boto3 (R2 now, S3 later) |
| Email | — | Resend adapter, SES adapter stub |
| Rate limit | in-process | in-process; Redis note for >1 replica |
| Monitoring | stdout logs | Sentry + structured JSON logs |
| Backups | — | nightly pg_dump to object storage, 30-day retention |
| CI | no workflows yet | PR: lint + test + build. main: deploy web + API |
| AWS | — | Terraform validated; runbook; manual-only deploy workflow |

---

## 8. Phase 0 decisions needed before I touch code

Please confirm the following before I start Phase 1:

1. **Engine port.** OK to port the grid pack to TypeScript in `packages/engine/` and keep py3dbp as the multi-SKU fallback in Python? (Alternative: Pyodide, or stay server-only.)
2. **Backend language.** Keep FastAPI (Python) for `apps/api`, since the engine fallback stays Python? (Alternative: rewrite in Node + TS, lose py3dbp.)
3. **Migrations tool.** Alembic for Python. OK?
4. **Auth library.** Better Auth or Auth.js — both store sessions in our Postgres. I lean Better Auth because it is TS-first and the API talks to it via HTTP only. OK with either?
5. **Domain.** Is `loadplot.com` registered and able to be managed via Cloudflare DNS? Needed for Phase 4.
6. **Free-tier accounts.** I will not create any cloud resource without your OK. Phase 4 needs these ready, with billing off by default where possible:
   - GitHub repo (exists? private or public?)
   - Cloudflare account (for Pages + R2 + DNS)
   - Google Cloud account (for Cloud Run) with a $5 budget alert pre-set
   - Neon account (for Postgres)
   - Resend account (for transactional email, Phase 2)
   - Sentry account (for error tracking, Phase 6)
7. **Static-ify the calculator page.** OK to move URL-state parsing into a client component so `/container-load-calculator` is `○` (static) instead of `ƒ` (dynamic)? Behaviour unchanged for users.
8. **Repo name.** `packing-app` today. Rename to `loadplot`?

Once I have answers I move to Phase 1 (structure + stubs) and stop again before any cloud work.
