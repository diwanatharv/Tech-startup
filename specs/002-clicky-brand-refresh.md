# Brand refresh — Clicky design language

**Spec ID:** 002
**Phase:** A
**Status:** Draft
**Author:** @Vishal
**Date:** 2026-11-29

Restyle the Loadplot web app (`apps/web`) in the visual language of the uploaded Clicky design kit, and fix the UI/UX issues found while doing it. Supersedes §2 (tokens) and the colour/typography parts of §4 in `specs/001-container-calculator-design.md`. No behaviour, engine or API changes.

---

## 1. Decisions

- **Name stays Loadplot.** Only the visual language changes. The new mark is a lime carton drawn in Clicky's keycap construction (flat faces separated by tone, rim hairline). Clicky's own keycap mark is not reused.
- **Dark only.** Matches both the kit ("the interface is dark only") and 001-design §1 ("dark mode default, no light mode in Phase A"). The theme toggle, the no-FOUC script and the light palette are removed. Print still renders on white.
- **One family: the system sans.** Archivo and IBM Plex are dropped (no web-font download). Numbers use tabular figures; `font-mono` now means "tabular sans".
- **Item colours stay the colour-blind-safe palette.** They are data, not chrome. Item swatches are drawn as keycaps.

## 2. Tokens

Brand values live in `apps/web/app/globals.css`; existing app token names (`paper`, `surface`, `ink`, `steel-*`, `orange-*`, `stage-*`) now resolve to them, so components keep compiling. `lib/theme-tokens.ts` mirrors the values for the contrast test.

| Role | Token | Value |
|---|---|---|
| Page ground | `plum` → `paper` | `#1C1231` |
| Raised surface (cards, aside, stage) | `plum2` → `surface` | `#2A1C48` |
| Off track, hairline | `plum3` | `#3A2A62` |
| Control fill / selected | `control` / `control-selected` | `#392E56` / `#52486B` |
| Primary text | `milk` → `ink` | `#F5F1FF` |
| Secondary text, nav selection, focus ring | `lilac` | `#CEBDFC` |
| Subtitles | `lilac-text` | `#B3A4DB` |
| Dense descriptions (plum/plum2 only) | `muted-text` | `#9689BB` |
| On, selected, now, primary action | `lime` → `primary` | `#D6F74C` |
| Text on lime/lilac | `on-accent` | `#1C1231` |
| Warning / danger | `warning` / `danger` | `#F5C451` / `#FF6B85` |

Radii by role: 6 controls, 7 tracks, 12 rows, 14–16 pads and panels, 20 cards, full pills for switches, pills and the primary button.

## 3. Component rules

- **Every button is a tactile keycap** (`.key` in `globals.css`): the element's fill is the face, with a darker 4px lip along the bottom and a light top rim. Pressing pushes the key down 3px; a selected key (`aria-pressed`, `aria-checked`, `aria-selected`, `aria-current`) stays latched 2px down. Corners are keycap radii (6–12px), not pills.
- **Primary button:** lime key, on-accent bold label. One per screen. **Soft button:** control key.
- **Segmented control** (units, camera views): keys in a plum well; the selected key is `control-selected` (or lilac for camera views).
- **Small keys** (quick start, US/EU, header nav): control face with lilac text; selected is a lilac face with on-accent text.
- **Pick-one lists** (containers, trucks, pallets) and item rows: control keys with name and one-line spec; the selected key is lime with a checkmark. State never relies on colour alone.
- **Switches:** 36 × 21 pill; off is a lilac knob on plum3, on is an on-accent knob on lime.
- **Cards:** plum2, radius 20, no border or shadow. Section labels are sentence case, bold, never uppercase or tracked.
- **Inputs:** control fill, no border, lilac focus ring. Dimension and quantity fields carry a caption (L, W, H, Qty, kg) and an accessible name.
- **3D stage:** plum2 background, plum floor, lilac container edges, lime selection outline.

## 4. UX fixes in scope

1. Header shows the three calculators as pills with the current page marked (`aria-current`), replacing the dropdown. The non-interactive ⌘K chip is removed from the header (the manifest panel keeps its working ⌘K button).
2. Calculator pages use a compact hero so the workbench is above the fold at 1280 × 800.
3. Pickers become rows: names no longer wrap over three lines, and selection shows a checkmark.
4. Filled dimension inputs keep their meaning (L/W/H captions).
5. Hero CTAs never wrap inside the pill; on phones they stack full width.
6. Home hero gains a top-down load plan drawn as keycaps that light from the door (CSS only, static under reduced motion).

## 5. Acceptance

- `pnpm --filter web type-check`, `test`, `lint` and `scripts/check-no-raw-hex.mjs` pass.
- Contrast suite (`lib/theme-tokens.test.ts`) passes: 4.5:1 for every text pair used, 3:1 for the focus ring and switch tracks.
- Every page renders on plum at 375 px and 1280 px with no light surfaces; print still renders on white.
- E2E smoke updated: header nav marks the current calculator; no theme toggle exists.

## Out of scope

- Copy changes beyond sentence case on labels.
- Light mode (Phase B, if ever).
- The pre-existing hydration warning from the locale-formatted print date.
