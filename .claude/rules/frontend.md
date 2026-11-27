# Frontend

## Next.js structure (App Router)
- `apps/web/app/(marketing)/` — landing, calculator pages, pricing.
- `apps/web/app/(app)/` — paid app (Phase C+). Do not touch in Phase A.
- `apps/web/components/ui/` — shadcn/ui primitives.
- `apps/web/components/calculator/` — calculator feature components.
- `apps/web/components/three/` — 3D view components.
- `apps/web/lib/` — client utilities, zod schemas, URL param helpers.

## 3D view
- Libraries: `@react-three/fiber` + `@react-three/drei`.
- Wrap `<Canvas>` in an `ErrorBoundary`. WebGL can fail.
- Fallback: static image + copy "3D view requires WebGL; your browser does not support it."
- Camera: `PerspectiveCamera` with low FOV (≈ 35°) for a near-isometric look (true `OrthographicCamera` loses depth cues on long containers). `OrbitControls` on. See `specs/001-container-calculator-design.md` §6 for the full setup.
- Instancing (`<Instances>`) for >50 boxes. Hitting DOM-per-box above ~200 boxes drops frames.
- Box colors: distinct hues per layer (HSL rotation by layer index).

## Styling
- Tailwind only. No CSS modules.
- Dark mode default. Toggle via `class="dark"` on `<html>`. Light mode toggle Phase B.
- Design tokens in `apps/web/app/globals.css` as CSS vars (shadcn/ui convention).
- shadcn/ui install: `pnpm dlx shadcn@latest add <component>`.

## Forms
- `react-hook-form` + `zod` resolver.
- Share zod schemas with the API by publishing from `packages/types/`. Server (Pydantic) is source of truth; TS type generated from OpenAPI.
- Error messages inline below the field, red text.

## State
- URL state for calculator inputs (shareable link).
- `nuqs` for typed URL params. No Redux / Zustand in Phase A.

## Performance budget
- Lighthouse Performance: > 85
- Lighthouse SEO: > 95
- LCP: < 2.5 s on 4G throttled
- Bundle budget: < 300 KB JS gzipped on calculator page (excluding 3D libs loaded dynamically)

## Loading strategy
- 3D libraries loaded with `next/dynamic` + `{ ssr: false }` to avoid SSR WebGL errors.
- Show skeleton for 3D area while `react-three-fiber` hydrates.
