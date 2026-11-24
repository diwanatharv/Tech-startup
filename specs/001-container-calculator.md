# Container Load Calculator

**Spec ID:** 001
**Phase:** A
**Status:** Draft
**Author:** @Vishal
**Date:** 2026-11-25

## Problem
Exporters, freight forwarders and 3PLs need a quick way to check how many identical boxes fit into a standard shipping container. Today they do it by hand in Excel or guess. We want a free, no-signup, shareable calculator that answers "How many boxes fit in a 20ft container?" in under 5 seconds with a 3D visual. This is the first SEO landing page and the entry point to the paid web app later.

## Goal
A visitor enters box dimensions + qty + container type → sees fitted count, utilization %, and a 3D view in < 5 s. Share via URL. No signup. Works on mobile.

## Non-goals
- Multi-SKU packing (one box type only in v1).
- Weight-based constraints.
- Save / history / accounts.
- PDF export.
- Pallet or truck (only container in v1).
- Multiple containers (if items overflow, show unfit count only — the paid app will split across containers later).

## User flow
1. Visitor lands on `/container-load-calculator` (dark mode minimal + 3D hero design, approved).
2. Enters box L × W × H (cm), qty, box weight (optional, display-only), container type (20ft std / 40ft std / 40ft HC).
3. Clicks "Calculate".
4. Sees fitted count, unfit count, utilization %, 3D view (rotatable, zoomable).
5. Clicks "Share" → clipboard gets the URL with params.
6. CTA footer: "Unlimited plans + save + PDF — launching soon. Join waitlist." (collects email to a mailto list for now.)

## Data model

### Request (POST /v1/pack)
```json
{
  "items": [{"name": "Box A", "l": 40, "w": 30, "h": 25, "qty": 500}],
  "container": {"type": "20ft_standard"}
}
```

### Response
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

### Container presets (cm)
- `20ft_standard`: 589 × 234 × 239
- `40ft_standard`: 1203 × 234 × 239
- `40ft_hc`: 1203 × 234 × 269

## API contract
- `POST /v1/pack`
- 200: success response above
- 400: validation (bad dims, qty ≤ 0, qty > 5000, unknown container type)
- 413: payload > 1 MB
- 415: non-JSON content-type
- 429: rate limited (60 req/min per IP)
- 500: engine failure (log full, return generic)

## UI
Reference: approved ASCII mockup — minimal + 3D hero, dark mode default, Linear/Vercel vibe.

### Components
- `ContainerCalculatorPage` (server component, parses URL params → initial state)
- `CalculatorForm` (client, react-hook-form + zod)
- `PackResultPanel` (client, shows fitted / unfit / utilization)
- `ContainerView3D` (client, react-three-fiber, instanced boxes)
- `ShareButton` (client, writes URL to clipboard, toast on success)
- `WaitlistEmailCapture` (client, posts to a Formspree/MailerLite endpoint — decided later)

### States
- **Empty** (first load, no params): form only; 3D shows empty container wireframe.
- **Loading**: skeleton on result panel; button shows spinner.
- **Success**: result + 3D populated.
- **Error**: inline error below form; 3D unchanged.

## Edge cases
- Box larger than container in any axis → fitted_count = 0, utilization = 0, tooltip "Box too large for this container".
- qty = 0 or negative → form validation error, no API call.
- Dimensions = 0 or negative → form validation error.
- Engine time > 5 s → result panel shows "Still calculating…"; client timeout at 30 s with error.
- URL params invalid → ignore; render empty state.
- WebGL unavailable → static image fallback + copy "3D view requires WebGL".
- Mobile < 768 px → stack form above 3D view; 3D view height 50 vh.

## Tests
Per `.claude/rules/testing.md`.

### Backend (pytest)
- Happy: 500 Box A into 20ft_standard → fitted > 0, utilization sane.
- Box too large → fitted = 0.
- qty = 0 → 400.
- Dimension = 0 → 400.
- qty = 5001 → 400 with clear message.
- Payload > 1 MB → 413.
- Rate limit: 61st req in a minute from same IP → 429.

### Frontend (vitest)
- Form validation: all required, numeric, positive.
- URL param parsing round-trip: encode → decode produces identical form state.
- Share button copies current URL.
- 3D error boundary: throw in Canvas → fallback renders.

### E2E (Playwright)
- Full happy path: open page, fill form, submit, see 3D view with boxes, click share, URL in clipboard.

### Benchmark
- `POST /v1/pack` with 500 items in < 2 s.

## Done when
- [ ] `POST /v1/pack` passes all backend tests + benchmark.
- [ ] `/container-load-calculator` serves on `localhost:3000`.
- [ ] 3D view renders fitted boxes with distinct colors per layer.
- [ ] URL params produce same result on reload.
- [ ] Share button copies URL; toast confirms.
- [ ] Mobile responsive at 375 px, 768 px, 1440 px.
- [ ] Lighthouse: Performance ≥ 85, SEO ≥ 95.
- [ ] Waitlist email capture posts successfully to the chosen provider.

## Open questions
- [ ] Containers v1: only 3 (20ft / 40ft / 40ft HC), or add Reefer and Open Top too? **Default: 3 only.**
- [ ] Units: cm only v1, or inches toggle? **Default: cm only.**
- [ ] Analytics: Plausible or none in v1? **Default: none until Phase B.**
- [ ] Waitlist capture provider: Formspree vs MailerLite vs Resend? **Decide before implement.**
