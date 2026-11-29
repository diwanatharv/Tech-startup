# Loadplot

Free load calculator for shipping containers, trucks and pallets. Live 3D preview. No sign-up.

**Stack:** Next.js 15, TypeScript, FastAPI, Turborepo, Three.js

## Quick start

```sh
pnpm install
pnpm --filter web dev
# http://localhost:3000
```

The TS engine (`packages/engine/`) runs in the browser — no backend needed for the calculators.

## Layout

| Path | Purpose |
|---|---|
| `apps/web/` | Next.js frontend |
| `apps/api/` | FastAPI reference engine (optional) |
| `packages/engine/` | TS engine, parity-locked to Python |
| `packages/types/` | Shared types |
| `specs/` | Feature specs |

## Tests

```sh
pnpm --filter web test
pnpm --filter @loadplot/engine test
cd apps/api && pytest
```

## Deploy

`main` push → `.github/workflows/deploy-web.yml` → Cloudflare Workers.

Secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, `NEXT_PUBLIC_SITE_URL`.
