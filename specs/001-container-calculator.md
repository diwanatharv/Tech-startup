# Container Load Calculator

**Spec ID:** 001
**Phase:** A
**Status:** Approved
**Author:** @Vishal
**Date:** 2026-11-25
**Companion:** [`001-container-calculator-design.md`](./001-container-calculator-design.md)

> First shippable surface of the packing-app product. Free, no-signup container load calculator at `/container-load-calculator`. Doubles as the primary SEO landing page targeting the query **"how many boxes fit in a 20ft container"** and as the funnel entry to the paid web app (Phase C) and paid API (Phase D).

---

## 1. Problem

### 1.1 Primary user — freight forwarders
Plan shipments 5–20× per week. Today they estimate container fit in Excel with inherited macros or guesswork. A single wrong estimate costs one extra container booking (≈ $2,000–$4,000 ocean freight).

### 1.2 Secondary user — exporters / SME manufacturers
Plan 1–5 shipments per week. Over-book containers to be safe. Pay for empty space. Do not own planning software; use carrier quote tools. **Over-booking a single 40ft container ≈ $3,000 wasted per shipment.**

### 1.3 Tertiary user — 3PL warehouse ops
Need a shareable 3D load plan for the dock team. Today they screenshot Excel or print nothing. One bad stack = re-loading time. **Re-stacking a container ≈ 2–4 hours labor ($60–$200 per incident).**

### 1.4 What costs them money
Dimensional weight on carrier invoices. Container over-booking. Re-stacking labor. **The buyer already understands this money.** We just have to be faster than Excel.

---

## 2. Goals

### 2.1 Product
A visitor enters box dimensions + qty + container type → sees fitted count, utilization %, and a 3D view in **< 5 s wall-clock** from landing. Share via URL. No signup.

### 2.2 Business
- 1,000 unique visitors / month within 90 days of ranking.
- 50 shared URLs / month (viral coefficient proxy).
- 100 waitlist emails / month within 60 days of launch.

### 2.3 Technical
- `POST /v1/pack` returns within **2 s for 500 items** on M1 Mac (see `.claude/rules/packing-engine.md`).
- Page Lighthouse Performance ≥ 85, SEO ≥ 95.
- Zero PII captured (email waitlist is explicit opt-in only).

---

## 3. Non-goals (Phase A)

1. Multi-SKU **UI** — Phase A UI renders a single box type. The `/v1/pack` API accepts up to 50 SKUs internally (for Phase B readiness) but the Phase A frontend always sends exactly one Item in the list.
2. Weight-based constraints — volume fit only.
3. Fragility / stackability / orientation rules.
4. Multi-container overflow — if items overflow, `unfit_count > 0`; Phase C paid app splits.
5. Account creation, login, profile.
6. Save history, saved box libraries, saved container presets.
7. PDF export (Phase B).
8. Pallet or truck calculator (Phase B).
9. Multiple languages (Phase B).
10. Payments, trial flow (Phase C).
11. Public API keys / developer program (Phase D). The `POST /v1/pack` endpoint ships in Phase A but is called only from our own web frontend; no API keys, no public documentation, no rate-limit tiers.

---

## 4. User flow

### 4.1 Happy path (first-time visitor)
1. Lands on `/container-load-calculator` from Google / direct link.
2. Page renders with **preset values prefilled**: Box 40×30×25 cm, qty 500, container `20ft_standard`. Call to `POST /v1/pack` fires **automatically on load** so the 3D hero is live, not an empty wireframe. (Server component kicks off the call with URL-param fallback; result streams in.)
3. User edits any input; form debounces 300 ms then auto-recalculates (same endpoint).
4. Result panel updates: fitted / unfit / utilization %. 3D view re-renders.
5. User clicks **Share** → clipboard gets the URL with params. Toast confirms.
6. User scrolls past the fold → sees static SEO content (reference table of common SKU dimensions × 3 container presets) + waitlist email capture + API preview code block.

### 4.2 Shared-link flow
1. Someone opens a URL with `?l=40&w=30&h=25&qty=500&container=20ft_standard`.
2. Server component reads params, calls `POST /v1/pack` server-side (cache by body hash, 24 h TTL).
3. Page renders with result already populated — no spinner, no second render.

### 4.3 Error paths
- **Invalid URL params** (out of range, non-numeric): ignored silently, fall back to presets.
- **API 4xx validation error**: inline error below the offending field. Form stays editable. Form submit disabled until valid.
- **API 5xx or network timeout** (> 10 s): toast + inline retry banner above form. Last-known result (if any) stays visible in 3D view.
- **Rate-limited (429)**: toast "Too many requests. Try again in {Retry-After}s." Form re-enables after countdown.
- **WebGL unavailable**: 3D view replaced by `ThreeDFallback` component (static SVG). Numbers + share link still work.

### 4.4 Empty / first-visit state
Covered by 4.1 — there is no truly empty state because presets always populate.

---

## 5. Data model

### 5.1 Pydantic models (source of truth — `apps/api/app/models.py`)

```python
from pydantic import BaseModel, Field
from typing import Literal

ContainerType = Literal[
    "20ft_standard",
    "40ft_standard",
    "40ft_hc",
    "40ft_reefer",
    "40ft_open_top",
]

class Item(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    l: float = Field(..., gt=0, lt=10000)   # length cm
    w: float = Field(..., gt=0, lt=10000)   # width cm
    h: float = Field(..., gt=0, lt=10000)   # height cm
    qty: int = Field(..., gt=0, le=5000)

class ContainerInput(BaseModel):
    type: ContainerType

class PackRequest(BaseModel):
    # max_length=50 is the SKU cap (distinct box types).
    # Each Item.qty can be up to 5000 — total units capped elsewhere.
    items: list[Item] = Field(..., min_length=1, max_length=50)
    container: ContainerInput

class Container(BaseModel):
    l: float
    w: float
    h: float

class Placement(BaseModel):
    item_name: str
    x: float
    y: float
    z: float
    l: float
    w: float
    h: float
    # Phase A: 0 (no rotation) or 90 (vertical-axis).
    # Maps to py3dbp rotation types 0 and 1 in the wrapper.
    # Phase B widens to 0/90/180/270 + axis permutations.
    rotation: Literal[0, 90]

class PackResult(BaseModel):
    fitted_count: int
    unfit_count: int
    utilization_pct: float
    container: Container
    placements: list[Placement]
```

### 5.2 TypeScript types
Generated from OpenAPI via `openapi-typescript`. Imported from `@packing-app/types`.

### 5.3 Container presets (cm, internal dimensions)
| Key | L | W | H | Notes |
|---|---|---|---|---|
| `20ft_standard` | 589 | 234 | 239 | — |
| `40ft_standard` | 1203 | 234 | 239 | — |
| `40ft_hc` | 1203 | 234 | 269 | High cube |
| `40ft_reefer` | 1157 | 228 | 222 | Smaller internal (insulation). **Volume-only Phase A**; typical 22-ton payload limit added Phase B. |
| `40ft_open_top` | 1203 | 234 | 229 | Removable roof; capped at listed height in Phase A (no overheight cargo). |

### 5.4 URL schema (shareable state)

Parsed via `nuqs` zod schema:
```ts
{
  l: z.coerce.number().positive().lt(10000),
  w: z.coerce.number().positive().lt(10000),
  h: z.coerce.number().positive().lt(10000),
  qty: z.coerce.number().int().positive().max(5000),
  container: z.enum(["20ft_standard", "40ft_standard", "40ft_hc", "40ft_reefer", "40ft_open_top"]),
  // Units toggle — URL always carries cm; UI toggles display only.
  u: z.enum(["cm", "in"]).optional().default("cm"),
}
```

Invalid params → silently fall back to presets. Never render an error for URL params.

---

## 6. API contract

### 6.1 Endpoint
`POST /v1/pack`
Content-Type: `application/json`

### 6.2 Request example
```json
{
  "items": [{"name": "Box A", "l": 40, "w": 30, "h": 25, "qty": 500}],
  "container": {"type": "20ft_standard"}
}
```

### 6.3 Response (200)
```json
{
  "fitted_count": 480,
  "unfit_count": 20,
  "utilization_pct": 87.3,
  "container": {"l": 589, "w": 234, "h": 239},
  "placements": [
    {"item_name": "Box A", "x": 0, "y": 0, "z": 0, "l": 40, "w": 30, "h": 25, "rotation": 0}
  ]
}
```

### 6.4 Status codes
- `200` success (including "box too large" → `fitted_count = 0`, valid response)
- `400` validation error (bad shape, qty cap breach, unknown container type)
- `413` payload > 1 MB
- `415` non-JSON content-type
- `429` rate limited (60 req/min per IP)
- `500` engine crash (log full, return generic)

### 6.5 Error shape (per `.claude/rules/api-conventions.md`)
```json
{
  "error": {
    "code": "INVALID_DIMENSION",
    "message": "Dimension must be between 0 and 10000 cm",
    "field": "items[0].w"
  }
}
```

### 6.6 Caching
- Server-side: SHA-256 hash of request body → cache 200 responses for 24 h in Redis (Phase B; Phase A uses in-memory LRU of 500 entries).
- `Cache-Control: public, max-age=86400` on cached responses.
- Rate limit counts even on cache hits (fairness).

### 6.7 Rate limiting
`slowapi` middleware: 60 req / min / IP. Response header `Retry-After` in seconds. 429 body uses the error shape.

### 6.8 Observability
- Log: request_id, IP (hashed, salted — rotating salt per deploy via `IP_HASH_SALT` env var), items_count, container_type, duration_ms, fitted_count. No raw dimensions. No email.
- Structured JSON logs (stdout → Railway's log drain in Phase C).
- Log retention: Railway default (ephemeral, < 7 days). No persistent storage of IP-derived values. Compliant with GDPR "no tracking of individuals" since hashed IP + rotating salt cannot be linked back without the salt (rotated).

---

## 7. UI

Full component inventory, states, 3D view, tokens, microcopy, responsive, a11y:
**→ See `specs/001-container-calculator-design.md`.**

Key UX decisions (locked after competitor scan):
1. Preset container choice = one-tap cards, not a dropdown.
2. Default values prefilled; page lands with a live 3D result, not an empty state.
3. Fitted / unfit / utilization rendered as **big numbers above** the 3D canvas.
4. Share-URL with "Copy link" button, no permission wall.
5. Empty-space highlight + layer toggle inside the 3D view (table stakes).
6. "Download PDF" button is a stub that routes to the waitlist email capture in Phase A (functional in Phase B).
7. Below the fold: static SEO content (SKU-size × container reference table) + waitlist + minimal API preview code block.
8. No signup. No popups. No cookie banner in Phase A (no analytics cookies set).

---

## 8. Performance budget

| Metric | Target | How we measure |
|---|---|---|
| Lighthouse Performance | ≥ 85 (desktop + mobile throttled) | CI (Lighthouse CI on preview URL) |
| Lighthouse SEO | ≥ 95 | same |
| LCP | < 2.5 s on 4G throttled | WebPageTest fallback |
| TTI | < 3.5 s | Lighthouse |
| JS bundle (calculator page, excluding 3D libs) | < 300 KB gzipped | `turbo run build` prints sizes |
| 3D libs chunk (lazy) | < 180 KB gzipped | same |
| `POST /v1/pack` p50 | < 400 ms for 500 items | FastAPI middleware timing |
| `POST /v1/pack` p95 | < 1500 ms for 500 items | same |

---

## 9. SEO

### 9.1 Metadata
- `<title>`: "Container Load Calculator — Free 3D Load Plan | packing-app"
- `<meta name="description">`: "Free container load calculator. Enter box dimensions and quantity — see how many fit in a 20ft or 40ft container with a 3D view. No signup."
- Canonical URL: `https://packing-app.com/container-load-calculator`
- `<meta property="og:*">`: full OG set; OG image generated by `@vercel/og`.
- Robots: `index, follow`.

### 9.2 Structured data (JSON-LD)
Embed in `<head>`:
```json
{
  "@context": "https://schema.org",
  "@type": "WebApplication",
  "name": "Container Load Calculator",
  "applicationCategory": "BusinessApplication",
  "operatingSystem": "Web",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" }
}
```

Plus `BreadcrumbList` for `/` → `/calculators` → `/container-load-calculator`.

### 9.3 Internal linking
- `/` landing page links here with anchor text "container load calculator".
- `/calculators` index page lists all calculators (Phase B).

### 9.4 Static content below fold
Server-rendered reference table: **40 rows** covering common carton dimensions × 5 container presets × fitted count. Zero JS. Covers long-tail queries ("how many 40cm boxes in 40ft container", "20ft reefer carton capacity").

---

## 10. Accessibility (WCAG 2.1 AA baseline)

Per `specs/001-container-calculator-design.md` §8. Tested via `axe-core` CI on three pages (home, calculator, fallback).

---

## 11. Analytics (Plausible, Phase A)

- Provider: **Plausible** (self-hosted or SaaS — pick SaaS first for zero ops; migrate self-hosted if traffic justifies).
- Cookie-free, GDPR-safe. No consent banner required.
- Event allow-list (nothing more; audit in CI):
  - `pageview` (automatic)
  - `pack.calculate` with props `{container_type, items_bucket, units}`
    - `items_bucket` = `"1-10" | "11-100" | "101-500" | "501-5000"` (no raw qty)
  - `pack.share_clicked`
  - `pack.waitlist_submit`
  - `pack.unit_toggle` with prop `{to: "cm" | "in"}`
- No user IDs. No raw dimensions. No email. No IP persistence.

---

## 12. Internationalization (deferred, prep now)

- All UI strings live in `apps/web/lib/strings.ts` as a flat object. Even though only `en` is shipped, the structure is a drop-in for `next-intl` later.
- Numbers formatted via `Intl.NumberFormat('en-US')` — switch locale later.
- Container preset labels are keys, not literals: `t('container.20ft_standard')`.

---

## 13. Edge cases

1. Box larger than container on any axis → `fitted_count = 0`, `utilization_pct = 0`. UI shows amber "Box too large for this container" badge.
2. `qty = 0` or negative → form-side validation, no API call.
3. Dimensions = 0 or negative → form-side validation.
4. Non-numeric input → coerced to empty; validation blocks submit.
5. Very small box in huge container (0.1 × 0.1 × 0.1 cm in 40ft): engine may try millions of placements. Capped at 5000 qty per request stops the worst case. Backend still enforces a **60 s hard timeout**.
6. Engine wall-clock > 5 s → UI shows "Still calculating…" copy; client aborts at 65 s (slightly after server timeout) with error.
7. URL params invalid → silent fallback to presets (never show "URL was wrong").
8. WebGL unavailable → static SVG fallback; numbers still render.
9. Browser > 2 years old (no `Intl.NumberFormat`, no modern CSS) → page still readable but 3D disabled; tested via BrowserStack baseline.
10. User visits with `?container=22ft_fake` → unknown container type → 400 with clear error; UI falls back to preset and surfaces an inline hint.
11. Network offline → form submit shows "offline, retry when online" toast. React Query (or built-in SWR pattern) retries on reconnect.
12. Double-submit on button double-click → debounced (300 ms). Button `disabled` while in flight.
13. User copies URL after calculator is still loading → clipboard gets current URL with current form values, NOT the stale prefill.
14. Timezone-dependent? No — pure geometry, no dates.

---

## 14. Tests

Per `.claude/rules/testing.md`.

### 14.1 Backend (pytest)
Mandatory (12 cases):
- Happy: 500 × Box A into 20ft_standard → fitted > 0, utilization sane.
- Box too large (any axis) → fitted_count = 0, HTTP 200.
- qty = 0 → 400.
- Dimension = 0 → 400.
- qty = 5001 → 400 with clear message.
- Payload > 1 MB → 413.
- Non-JSON content-type (`text/plain`, `multipart/form-data`) → 415.
- Item `name` empty or > 120 chars → 400 with field path.
- Rate limit: 61st req in a minute from same IP → 429 with `Retry-After`.
- Unknown container type → 400.
- Response cache hit returns same payload; cache key is body hash.
- Engine timeout simulation → 500 with safe generic message, log line emitted.

### 14.2 Frontend (Vitest + RTL)
Mandatory:
- Form validation: all required, numeric, positive, within bounds.
- URL param round-trip: encode → decode produces identical form state.
- Share button copies current URL; toast appears.
- 3D error boundary: throw inside Canvas → fallback renders.
- Debounced auto-recalc: 3 rapid edits = 1 API call.
- Units toggle: switching cm ↔ in converts displayed values correctly (1 in = 2.54 cm). API payload always cm regardless of toggle state.
- All 5 container presets selectable; each renders distinct dimensions in 3D view.

### 14.3 E2E (Playwright)
- Full happy path: open page, see live 3D result, edit dims, see updated result, click Share, URL on clipboard.
- Mobile (iPhone 13 viewport): layout stacks, 3D pan disabled by default.
- Shared-link flow: open URL with params → result rendered server-side on first paint.

### 14.4 Benchmark (pytest-benchmark)
- 100 items: < 100 ms
- 500 items: < 2 s
- 5000 items: < 30 s (and reject > 5000 immediately — regression if accepted)

### 14.5 Accessibility (axe-core)
- Calculator page: zero critical / serious violations.
- Forms labelled; focus order logical; color contrast AA on body, AAA on headings.
- Keyboard-only flow: tab from form → submit → Share → waitlist capture.

### 14.6 Visual regression (Playwright snapshots)
- Four viewports (375 / 768 / 1280 / 1920) × six states (empty / loading / success / error / partial / no-webgl) = **24 snapshots**.
- Snapshot delta threshold 0.1%. Human review on fail.

---

## 15. Done when

Acceptance checklist. Every item is verifiable.

- [ ] `POST /v1/pack` passes 12 backend tests + benchmarks (see §14.1).
- [ ] `/container-load-calculator` renders at `localhost:3000` with live preset result in < 2 s cold.
- [ ] 3D view renders fitted boxes with layer-based HSL colors, OrbitControls active.
- [ ] URL params produce identical result on reload (round-trip test green).
- [ ] Share button copies URL; toast confirmation appears.
- [ ] Mobile responsive at test viewports 375 / 768 / 1280 / 1920 px (Playwright assertions at these sizes).
- [ ] Lighthouse: Performance ≥ 85, SEO ≥ 95, Accessibility ≥ 90 on preview deploy.
- [ ] Zero axe-core critical/serious violations on three target pages.
- [ ] Waitlist email capture posts to Formspree; success toast on submit.
- [ ] Static SEO reference table renders without JS (test with JS disabled).
- [ ] OG image generates for arbitrary dimensions (e.g., `?l=50&w=40&h=30&qty=200&container=40ft_standard`).
- [ ] `turbo run build` produces calculator bundle < 300 KB gzipped.
- [ ] No cookies set; third-party scripts limited to Formspree + Plausible (both cookie-free).
- [ ] All 5 container presets selectable; each loads distinct preset dimensions in 3D view.
- [ ] Units toggle switches cm ↔ in display without triggering extra API call; API payload stays cm.
- [ ] Plausible events fire with expected props (`pack.calculate`, `pack.share_clicked`, `pack.waitlist_submit`, `pack.unit_toggle`). Verified in Plausible dashboard on staging.
- [ ] 40-row SEO reference table renders server-side; verified with `view-source:` inspection.

---

## 16. Risks and mitigations

| Risk | Impact | Likelihood | Mitigation |
|---|---|---|---|
| py3dbp returns suboptimal packings on edge shapes | Loss of trust on first impression | Medium | Visual sanity check in E2E: utilization > 70% for preset case |
| 3D view crashes on older mobiles | Blank calculator page | Medium | ErrorBoundary + static fallback + manual test on real Android |
| SEO ranking takes 2–3 months | Slow user acquisition | High | Start calendar for Phase B calculator pages before 001 ships |
| Formspree outage blocks waitlist | Lost email signups | Low | Progressive enhancement — copy email to clipboard as fallback |
| Rate limit bypassed via IPv6 rotation | DoS via compute cost | Low | Monitor; add proof-of-work if abused (Phase B) |
| Caching returns stale response after engine upgrade | Users see wrong numbers | Low | Include engine version in cache key hash |
| WebGL support < 95% on target locales | Significant fraction sees fallback | Low | caniuse says 97%+; not a blocker; measure via Plausible once live |

---

## 17. Rollout

### 17.1 Pre-launch checklist
- [ ] All Done-when checks green on staging (Vercel preview + Railway staging API).
- [ ] Manual QA on Chrome / Safari / Firefox / iOS Safari / Chrome Android.
- [ ] Lighthouse CI thresholds enforced in CI.
- [ ] Error reporting wired (Sentry — Phase B).
- [ ] 404 and `/error` pages styled to match.
- [ ] `robots.txt` allows all, sitemap includes `/container-load-calculator`.
- [ ] Favicon, OG image, manifest.json present.

### 17.2 Launch
- Deploy to production Vercel + Railway.
- Submit to Google Search Console for indexing.
- Post on r/logistics, r/shipping, LinkedIn.
- Email 10 freight-forwarder contacts: "Free tool — would love feedback."

### 17.3 Post-launch (first 2 weeks)
- Daily: check Vercel analytics (Phase B Plausible), Railway logs, Formspree inbox.
- Fix anything broken within 24 h.
- Collect user feedback — informs spec 002 (pallet calculator) scope.

---

## 18. Decisions (resolved 2026-11-25)

- [x] **Containers:** 5 types — `20ft_standard`, `40ft_standard`, `40ft_hc`, `40ft_reefer`, `40ft_open_top`. Reefer is volume-only Phase A (22-ton payload limit added Phase B).
- [x] **Units:** cm + inches toggle in header. Internal representation always cm; toggle is display + input-parse only.
- [x] **Analytics:** Plausible SaaS from Phase A (cookie-free, no consent banner). Event allow-list in §11.
- [x] **Waitlist provider:** Formspree. Free tier, drop-in endpoint.
- [x] **Calculate trigger:** auto-recalc (debounced 300 ms) + explicit button as retry/fallback.
- [x] **SEO reference table:** 40 rows covering 5 presets.
- [x] **PDF stub:** opens waitlist capture modal. Not a toast.
- [x] **Response cache TTL:** 24 h. Cache key includes engine version.
- [x] **Engine hard timeout:** 60 s. Client aborts at 65 s. Requires request-worker pool sized accordingly; monitor queue depth.
- [x] **Share URL:** short keys (`l`, `w`, `h`, `qty`, `container`, `u`). Target < 100 chars.

---

## 19. Changelog

- 2026-11-25 v1: initial draft.
- 2026-11-25 v2: expanded after competitor scan + 3D tech research; added SEO, a11y, analytics, i18n, rollout, risks sections; moved UI detail to companion design doc.
- 2026-11-25 v3: resolved spec-reviewer findings — reworded non-goals #1 and #12 to remove contradictions, added SKU vs qty cap comment, simplified `rotation` to `Literal[0, 90]`, added 415 + name bounds tests, aligned test viewports to 375/768/1280/1920, aligned snapshot matrix to 24 (6 states × 4 viewports), clarified hashed-IP log retention and GDPR note, quantified pain for secondary/tertiary users, fixed `field` example to `items[0].w`.
- 2026-11-25 v4: 10 open questions resolved → Status: Approved. Scope expansions: 5 container presets (added Reefer + Open Top), cm/in toggle in header, Plausible analytics from Phase A, 40-row SEO table, 60 s engine timeout. Defaults confirmed for Formspree, short URL keys, auto-recalc, 24 h cache TTL, waitlist PDF stub.
