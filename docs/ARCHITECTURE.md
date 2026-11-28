# Loadplot architecture

## Shape

```
┌────────────────┐        ┌──────────────────┐        ┌─────────────┐
│ apps/web       │  HTTPS │ apps/api         │  SQL   │ Postgres    │
│ Next.js static │  JSON  │ FastAPI (Python) │ ─────▶ │ Neon/RDS    │
│ Cloudflare     │ ─────▶ │ Cloud Run/ECS    │        └─────────────┘
│ Pages          │        │                  │        ┌─────────────┐
└────────────────┘        │                  │  S3    │ R2/S3       │
       │                  │                  │  API   │ (exports)   │
       │ Web Worker       │                  │ ─────▶ └─────────────┘
       ▼                  └──────────────────┘
┌────────────────┐                 ▲
│ packages/      │                 │
│ engine (TS)    │                 │ py3dbp (fallback)
│ grid-pack +    │                 │
│ packMulti      │                 │
└────────────────┘                 ▼
                           ┌─────────────────┐
                           │ apps/api/app/   │
                           │ engine/packer.py│
                           │ (Python ref)    │
                           └─────────────────┘
```

Both engines speak the same `Item/Container/PackResult` contract. The
TypeScript port is **bit-identical** with the Python reference across 20 000+
seeded cases (`docs/ENGINE_PARITY.md`).

## Request paths

- **Free calculator (common path):** browser → Web Worker → `@loadplot/engine`'s
  `gridPack` or `packMulti`. Zero network hop for the result.
- **Shared link / server-rendered pages:** browser → `apps/web` SSR → read URL
  state → render HTML. No API call needed; calculation re-runs client-side
  after hydration.
- **Paid API callers (Phase D):** HTTPS → `apps/api` `/v1/pack` → Python engine.

## Portability layer (brief §2)

Every outside service sits behind an interface. One adapter per concern today.

| Concern | Interface | Adapter today | Adapter later |
| --- | --- | --- | --- |
| DB | `DATABASE_URL` Postgres | Neon | RDS |
| Object storage | S3 SDK + endpoint env vars | Cloudflare R2 | AWS S3 |
| Email | `EmailSender` protocol | Resend | SES |
| Auth | Better Auth, sessions in our Postgres | — | — |
| Payments | Paddle webhooks to `apps/api` | — | — |
| Analytics | `analytics.track(event, props)` | Plausible | PostHog (opt) |
| Error tracking | Sentry browser + server SDKs | — | — |

No hosting-specific runtimes or storage are used in app code (no Workers KV,
D1, Durable Objects, Vercel-only APIs or Google-only SDKs).

## Stateless API

`apps/api` reads everything from env vars, logs JSON to stdout, listens on
`$PORT`, and exposes `GET /healthz`. Rate limit + LRU cache are in-process
(fine at Cloud Run minInstances=0, maxInstances=3); switch to Redis if we
scale to >1 replica.

## Engine parity gate

CI runs `pnpm test:parity` (single-SKU, 10 000 cases) and `pnpm parity:multi`
(multi-SKU, 2 000 cases). Any mismatch blocks the merge, which blocks the
deploy workflows. Reports land in `reports/engine-parity*.md` and are
uploaded as GitHub Actions artefacts for 14 days.

## Scaling notes

- Cold start (Cloud Run, Python + py3dbp): ~400–700 ms. First visitor pays it; subsequent requests are warm. Keep `min-instances=0` until traffic justifies cost.
- Response size: up to ~1.6 MB for the 20 000-placement cap; cached server-side by payload hash.
- Engine perf (TS, grid pack): 500 items in 1 ms; 5 000 items in 1.5 ms. Multi-SKU is O(n² × rotations) over the current placements, so a 1 000-unit mixed load is ~50–200 ms.
