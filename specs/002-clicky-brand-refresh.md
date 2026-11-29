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
- **Light, with dark screens.** First shipped dark only (as the kit and 001-design §1 say); switched to light on request (2026-11-29). The page runs a light palette derived from the kit: lavender-white ground, white cards, plum ink, lilac and lime as accents. The 3D stage and the home floor plan use `.theme-dark`, which restores the kit's dark palette, so they read as screens inside the page. There is still no theme toggle.
- **Type and UI from the Clicking site (useclicking.vercel.app).** Headlines use Bricolage Grotesque, heavy and condensed (weight 800, 82–88 % width, tight tracking); body and UI use Hanken Grotesk. Both are self-hosted through `next/font`. Numbers use tabular figures. Buttons are extruded keycaps: a solid side in a darker tint of the face that sinks when pressed (lime → olive, plum → purple, light → lilac). Pages are full-width colour bands (lilac, milk, lime) with a bento of colourful cards, a dark plum header button with lime text, a "Fair questions" FAQ in ruled rows, and a floating chapter dock on the home page that lights the current section lime.
- **Item colours stay the colour-blind-safe palette.** They are data, not chrome. Item swatches are drawn as keycaps.

## 2. Tokens

Brand values live in `apps/web/app/globals.css`; existing app token names (`paper`, `surface`, `ink`, `steel-*`, `orange-*`, `stage-*`) now resolve to them, so components keep compiling. `lib/theme-tokens.ts` mirrors the values for the contrast test.

Token names are roles; values differ per scope.

| Role | Token | Light (page) | Dark (`.theme-dark`) |
|---|---|---|---|
| Ground | `plum` → `paper` | `#F4F1FA` | `#1C1231` |
| Raised surface (cards, aside) | `plum2` → `surface` | `#FFFFFF` | `#2A1C48` |
| Off track, hairline | `plum3` | `#DCD3EF` | `#3A2A62` |
| Key face / selected | `control` / `control-selected` | `#ECE7F7` / `#DFD8F2` | `#392E56` / `#52486B` |
| Primary text | `milk` → `ink` | `#1C1231` | `#F5F1FF` |
| Secondary text | `lilac` | `#4A3C78` | `#CEBDFC` |
| Navigation selection fill | `lilac-fill` | `#CEBDFC` | `#CEBDFC` |
| Subtitles | `lilac-text` | `#5E5289` | `#B3A4DB` |
| Focus ring, fill bars | `select` | `#6A4FD6` | `#CEBDFC` |
| On, selected, primary action (fills only) | `lime` | `#D6F74C` | `#D6F74C` |
| Text on lime / lilac fills | `on-accent` | `#1C1231` | `#1C1231` |
| Success text / warning / danger | `success-text` / `warning` / `danger` | `#4C6A00` / `#8A5A00` / `#C2244A` | `#D6F74C` / `#F5C451` / `#FF6B85` |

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
6. Home page rebuilt around a live question: "How many L × W × H cm boxes fit in a [container]?" The dimensions are editable keys and the container is a custom dropdown (normal-size options with spec lines; arrow keys, Enter and Escape work). The engine answers as you type, with a count-up number and a dark floor plan that loads column by column from the door. Below it, "One engine, three ways in" draws each calculator's worked example as a plot-sheet drawing on a dark screen (container from above and from the side, numbered pallets on a 53 ft trailer floor with hidden axles dashed, a EUR pallet's first layer and side profile), with hairline joints, hatched free space, the door in lime and dimension lines. "Quick answers" shows four engine readouts (lime digits plus a pip matrix or LDM meter). Drawings play once when scrolled into view and show finished without JavaScript or with reduced motion.
8. Quick-answer pages (53 ft trailer, 40 ft container, Ti × Hi, LDM) are answer-first: the engine's short answer sits beside the question as a lime readout with a pip matrix or LDM meter, then other cases (stacked, rotated, other pallets) as readout cards, the plan drawn as a plot sheet, inside dimensions, an accordion FAQ and "Keep going" link cards. On phones the short answer comes straight after the question. All numbers are engine-computed at build time.
7. Buttons never wrap their label (`whitespace-nowrap`, `shrink-0`); the waitlist form stacks on phones and its email field has a label and `autocomplete="email"`.

## 5. Acceptance

- `pnpm --filter web type-check`, `test`, `lint` and `scripts/check-no-raw-hex.mjs` pass.
- Contrast suite (`lib/theme-tokens.test.ts`) passes: 4.5:1 for every text pair used, 3:1 for the focus ring and switch tracks.
- Every page renders on plum at 375 px and 1280 px with no light surfaces; print still renders on white.
- E2E smoke updated: header nav marks the current calculator; no theme toggle exists.

## Out of scope

- Copy changes beyond sentence case on labels.
- Light mode (Phase B, if ever).
- The pre-existing hydration warning from the locale-formatted print date.
