# Container Calculator — Design System & UI Spec

**Spec ID:** 001-design
**Phase:** A
**Status:** Draft
**Author:** @Vishal
**Date:** 2026-11-25

Companion document to `specs/001-container-calculator.md`. This defines the visual system, component inventory, states, interaction patterns, responsive behavior, accessibility baseline, and 3D view specs. Engineering reads both documents.

---

## 1. Design direction (locked)

- **Style:** minimal + 3D hero. Linear / Vercel mood.
- **Theme:** dark mode default. No light mode in Phase A.
- **Density:** generous whitespace. Content-forward. Zero chrome bloat.
- **Tone:** confident, practical. English copy. Shorter is better.

Reference mockup (ASCII, from brief):
```
┌────────────────────────────────────────────────────────┐
│  packingapi          Calculators  API  Pricing  [Try] │
├────────────────────────────────────────────────────────┤
│                                                        │
│   How many boxes fit in a 20ft container?             │
│   Free · No signup · 3D preview                       │
│                                                        │
│   ┌──────────────────────┐  ┌────────────────────┐   │
│   │ Form (left)          │  │ 3D view (right)    │   │
│   └──────────────────────┘  └────────────────────┘   │
│                                                        │
│   ─── Powered by open packing engine ───              │
└────────────────────────────────────────────────────────┘
```

---

## 2. Design tokens

All tokens as CSS variables in `apps/web/app/globals.css` under the shadcn/ui convention.

### Color (OKLCH — perceptually uniform; hex fallback via `color-mix`)

Dark mode base:
```css
:root.dark {
  /* Surfaces */
  --background: 0 0% 4%;              /* near-black, slight warmth */
  --surface-1: 0 0% 7%;               /* cards */
  --surface-2: 0 0% 10%;              /* elevated cards */
  --border: 0 0% 15%;
  --border-strong: 0 0% 22%;

  /* Text */
  --foreground: 0 0% 95%;
  --muted-foreground: 0 0% 60%;
  --subtle-foreground: 0 0% 40%;

  /* Brand */
  --primary: 220 90% 60%;             /* electric blue — CTA */
  --primary-foreground: 0 0% 100%;

  /* Accents for 3D box layers (HSL rotation) */
  --layer-1: 210 70% 55%;
  --layer-2: 180 60% 50%;
  --layer-3: 150 55% 50%;
  --layer-4: 50 70% 55%;
  --layer-5: 20 75% 55%;
  --layer-6: 330 65% 55%;
  /* Cycle: layer-N = layer-((N-1) mod 6)+1 */

  /* Status */
  --success: 140 60% 45%;
  --warning: 35 90% 55%;
  --destructive: 0 75% 55%;
}
```

### Typography

- **Font stack:**
  - Headings/UI: `"Inter"` → `"SF Pro"` → system-ui.
  - Monospace: `"JetBrains Mono"` → `ui-monospace` (for dimensions, API examples).
- **Scale:** 12 / 14 / 16 / 18 / 20 / 24 / 32 / 48 / 64 px.
- **Weights:** 400 (body), 500 (UI), 600 (section), 700 (hero).
- **Line heights:** 1.5 body, 1.2 heading, 1.0 display.

### Spacing (Tailwind defaults, Fibonacci-ish)
- 1 (4px), 2 (8px), 3 (12px), 4 (16px), 6 (24px), 8 (32px), 12 (48px), 16 (64px), 24 (96px).
- Component internal: 2/3/4. Section: 8/12. Page: 16/24.

### Radii
- 4px (badges/pills), 8px (inputs/buttons), 12px (cards), 16px (modals).

### Shadows (dark mode-friendly, subtle)
- `--shadow-sm`: `0 1px 2px 0 hsl(0 0% 0% / 0.3)`
- `--shadow`: `0 4px 12px -2px hsl(0 0% 0% / 0.4)`
- `--shadow-lg`: `0 12px 32px -4px hsl(0 0% 0% / 0.5)`

### Motion
- `--ease-out`: `cubic-bezier(0.2, 0.8, 0.2, 1)`
- Durations: 150ms (hover/focus), 240ms (input), 320ms (panel), 500ms (3D camera ease).
- Prefers-reduced-motion: cut all durations to 0. Camera moves jump-cut.

---

## 3. Component inventory

Built with shadcn/ui primitives. Only list what Phase A needs.

| Component | shadcn primitive | Where |
|---|---|---|
| `TopNav` | own | header |
| `HeroHeading` | own (h1+p) | hero |
| `CalculatorForm` | Card + Input + Label + Button + Select | left panel |
| `DimensionInput` | own (3 Inputs grouped) | inside CalculatorForm |
| `UnitsToggle` | Tabs or segmented Button group | header of CalculatorForm |
| `ContainerPicker` | 5 Cards (one-tap), not a Select | inside CalculatorForm |
| `PackResultPanel` | Card (compact stats) | right panel bottom |
| `ContainerView3D` | own (Canvas + lazy) | right panel top |
| `ShareButton` | Button + toast (Sonner) | result area |
| `ErrorInline` | own (text + icon) | below fields |
| `ThreeDFallback` | own (static svg + text) | when WebGL fails |
| `WaitlistEmailCapture` | Card + Input + Button | page footer |
| `ToastContainer` | Sonner | root layout |

---

## 4. Component states

Every interactive component defines: default, hover, focus, active, disabled, loading, error.

### Button (primary)
- default: `bg-primary text-primary-foreground`
- hover: `bg-primary/90`
- focus-visible: `ring-2 ring-primary ring-offset-2 ring-offset-background`
- active: `bg-primary/80`
- disabled: `opacity-50 cursor-not-allowed`
- loading: spinner replaces text; disabled

### Input (text/number)
- default: `border border-border bg-surface-1`
- focus: `border-primary ring-1 ring-primary`
- error: `border-destructive`
- disabled: `opacity-60 bg-surface-1/50`

### Select (ContainerPicker)
Same states as Input + chevron rotates on open.

### Card
- default surface-1, hover shifts to surface-2 (if clickable).
- borderless but with 1px inner ring for separation.

---

## 5. Page states (the calculator page as a whole)

### Empty (first load, no URL params)
- Form has placeholder dimensions (`40 × 30 × 25 cm`, qty `500`, container `20ft std`).
- Right panel: 3D shows wireframe empty container, OrbitControls active.
- Result panel: faded "Enter dimensions to calculate" text.

### Loading (form submitted, API in flight)
- Submit button → spinner.
- Result panel → skeleton rows for fitted/unfit/utilization.
- 3D view unchanged (last successful result still shown).

### Success
- Result panel → populated stats (fitted, unfit, utilization %).
- 3D view → fitted boxes placed with layer colors (HSL rotation).
- Share button enabled.

### Error (API returned 4xx/5xx or network failure)
- Form stays usable.
- Inline error bar above form: "Couldn't calculate. Retry." + retry button.
- Result panel unchanged.
- Toast: `destructive` variant, 5s timeout.

### Partial (fitted < qty)
- Result panel shows amber "warning" tone on utilization badge.
- Chips on unfit items: "20 didn't fit".

### No WebGL (fallback)
- 3D canvas replaced by `<ThreeDFallback>`: static SVG container outline + caption.
- Share link still works.

---

## 6. 3D view spec

**Library stack:** `@react-three/fiber` + `@react-three/drei`. Units in scene are **metres** (cm/100) so default lighting / shadow scales behave. **The cm→m conversion happens inside `<ContainerViewer>` at the API→scene boundary.** API payloads (`POST /v1/pack`) remain cm everywhere; no caller outside the viewer ever sees metres.

**Loading strategy:**
```tsx
// apps/web/app/(marketing)/container-load-calculator/page.tsx (server component)
import dynamic from 'next/dynamic'

const ContainerViewer = dynamic(
  () => import('@/components/three/container-viewer'),
  { ssr: false, loading: () => <CanvasSkeleton /> }
)
```

R3F's `<Canvas>` touches `window` at module load — `ssr: false` is non-negotiable. Keep the dynamic import at page level, not inside the viewer.

**Component tree:**
```
<ContainerViewer/>              # client entry, next/dynamic, ssr:false
  <CanvasErrorBoundary/>        # class component; catches WebGLRenderer throw
    <Canvas dpr={[1, 1.5]} performance={{ min: 0.5 }}>
      <Scene>
        <Lights/>
        <ContainerShell/>       # <Edges> wireframe + semi-transparent box
        <BoxInstances/>         # <Instances limit={1000}> from drei
        <OrbitControls/>
      </Scene>
    </Canvas>
  <CanvasSkeleton/>             # Tailwind animate-pulse during chunk load
  <ThreeDFallback/>             # inline SVG isometric placeholder, no-WebGL
```

**Camera** (perspective, not orthographic — true ortho loses depth on long containers):
- `<PerspectiveCamera makeDefault fov={35} near={0.1} far={100} />`
- Position (metres): `[container.l * 1.2 / 100, container.h * 1.5 / 100, container.w * 2 / 100]`
- Target (lookAt): `[container.l / 200, container.h / 200, container.w / 200]` (container center)
- For 20ft std: pos `[7.07, 3.58, 4.68]` m, target `[2.94, 1.20, 1.17]` m.

**Lighting** (no HDR — would add 1–3 MB):
- `<ambientLight intensity={0.6} />`
- `<directionalLight position={[10, 15, 10]} intensity={0.8} />`
- Shell: `<meshStandardMaterial transparent opacity={0.08} side={DoubleSide} />` + `<Edges />` wireframe.

**Instancing** (drei):
```tsx
<Instances limit={1000} range={boxes.length}>
  <boxGeometry />
  <meshStandardMaterial />
  {boxes.map((b, i) => (
    <Instance
      key={i}
      position={[(b.x + b.l/2) / 100, (b.z + b.h/2) / 100, (b.y + b.w/2) / 100]}
      scale={[b.l / 100, b.h / 100, b.w / 100]}
      color={layerColor(b.z)}
    />
  ))}
</Instances>
```

Single draw call. DOM-per-mesh tanks at ~150–200 meshes on mid-range mobile. 500 boxes: instancing = 60fps, per-mesh = 15fps + GC pauses.

**Color per layer** (HSL rotation, 47° step gives pleasing spread):
```ts
const layerIdx = Math.floor(z / avgBoxHeight)
const color = `hsl(${(layerIdx * 47) % 360}, 70%, 55%)`
```

**OrbitControls:**
```tsx
<OrbitControls
  makeDefault
  enablePan={!isMobile}
  minDistance={container.l * 0.5 / 100}
  maxDistance={container.l * 3 / 100}
  minPolarAngle={0.1}
  maxPolarAngle={Math.PI / 2 - 0.05}  // never go under floor
  target={[container.l / 200, container.h / 200, container.w / 200]}
  enableDamping
/>
```

**Mobile adaptive quality:**
- `dpr={[1, 1.5]}` cap device pixel ratio.
- `performance={{ min: 0.5 }}` lets R3F drop quality under load.
- Disable shadows. Canvas height 60vh. Pan off by default.

**Testing without WebGL** (Vitest):
```ts
// vitest.setup.ts
vi.mock('@react-three/fiber', () => ({
  Canvas: ({ children }: any) => <div data-testid="canvas">{children}</div>,
}))
```
Test error boundary + skeleton via DOM, not WebGL. Visual check manually per `.claude/rules/testing.md`.

**Perf budget:**
- First paint < 150 ms after JS loaded.
- Full interactive < 300 ms.
- 60 fps steady up to 500 boxes on M1 Mac + mid-2022 mobile.
- 30 fps degraded floor above 500 boxes acceptable.

**Known risk:** `<Edges>` + instancing has a reported bug on some Android GPUs. Verify on a real device before public launch.

---

## 7. Responsive breakpoints

Two separate axes — don't confuse them:

### 7.1 Tailwind CSS breakpoints (layout)
| Breakpoint | Min width | Layout |
|---|---|---|
| (base) | 0 | Single column. Form full width, 3D below (50vh). |
| `sm` | 640 px | Still single column, wider gutter. |
| `md` | 768 px | 3D canvas grows to 60vh. |
| `lg` | 1024 px | 2-column. 40% form, 60% 3D. |
| `xl` | 1280 px | 2-column, max-width 1440px, centered. |

### 7.2 Playwright test viewports (regression)
375 (iPhone 12), 768 (iPad portrait), 1280 (laptop), 1920 (desktop) — chosen to exercise each Tailwind breakpoint at its mid-point.

Hero heading: 48 → 32 → 24 px across breakpoints (text-5xl → text-3xl → text-2xl).

---

## 8. Accessibility baseline

- All interactive elements focusable via keyboard; visible focus ring (never `outline: none` without replacement).
- Form inputs: `<label>` associated via `htmlFor`.
- Error messages linked via `aria-describedby`.
- Button loading state: `aria-busy="true"` and visible spinner.
- Color contrast: AAA for body text (7:1 on dark bg), AA for large / UI (4.5:1).
- 3D view: `role="img"` on Canvas with `aria-label` describing current state (e.g., "3D view of 20ft container with 480 boxes fitted"). Alternative: text summary table below for screen readers.
- Reduced motion: honor `prefers-reduced-motion` — 3D camera auto-rotates stop; form animations instant.
- Skip-to-content link on page load.
- All copy in English, UTF-8, no icon-only buttons.

---

## 9. Microcopy (UI strings, source of truth)

```
Hero title:         "How many boxes fit in a 20ft container?"
Hero subtitle:      "Free · No signup · 3D preview"

Form labels:
  "Box L × W × H (cm)"   (label swaps to "(in)" when units toggle = in)
  "Quantity"
  "Container"
  (No weight field in Phase A — non-goal #2. Label added back in Phase B when weight constraints ship.)

Units toggle (top-right of form):
  "cm / in"              (segmented control; default = cm)
  Aria-label:            "Switch between centimetres and inches"

Container options:
  "20ft standard"
  "40ft standard"
  "40ft high cube"

Button:             "Calculate"
Button (loading):   "Calculating…"
Button (retry):     "Try again"

Result labels:
  "Fitted"
  "Didn't fit"
  "Utilization"

Share:              "Share this plan"
Share success:      "Link copied"

Errors:
  "Dimensions must be greater than 0"
  "Quantity must be between 1 and 5000"
  "Couldn't calculate. Retry."
  "Something went wrong. Try again in a moment."

3D fallback:        "3D view requires WebGL. Your browser does not support it."

Waitlist:
  Heading:          "Unlimited plans + save + PDF export"
  Body:             "Join the waitlist — we'll email when the paid app launches."
  Input:            "Email address"
  CTA:              "Join waitlist"
  Success:          "You're in."
```

---

## 10. Visual regression + manual QA

- Playwright visual snapshots at: sm (375px), md (768px), lg (1280px), xl (1920px). One snapshot per page state.
- Manual QA matrix: Chrome / Safari / Firefox, mouse / touch, light reader mode (just confirm it works), high-contrast mode.

---

## 11. Assets

Bundle, no external CDN:
- Favicon (packing-icon.svg)
- OG image (1200×630, auto-generated server-side via @vercel/og; copy: "Free container load calculator — 3D preview")
- No external fonts (Inter self-hosted via `next/font`).

---

## Open design questions

- [ ] Does hero include a "watch 15-sec demo" video alongside the Calculator CTA? **Default: no, keep page lean v1.**
- [ ] Should we show an "API preview" code block below the calculator (seed for Phase D)? **Default: yes, drives curiosity without distraction.**
- [ ] Container wireframe transparency — fully transparent (lines only) or 10% tinted? **Default: lines only, cleaner.**
- [ ] Do we animate the boxes dropping in on calculate? **Default: no — cute but burns perf budget on first impression.**
