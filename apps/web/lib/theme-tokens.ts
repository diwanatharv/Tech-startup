/**
 * Canonical brand token values. Mirrors `app/globals.css` — both files must
 * agree. The contrast test in `theme-tokens.test.ts` walks every text and
 * background pair the UI uses, so drift between CSS and this file fails the
 * build. The interface is dark only.
 */

export const TOKENS = {
  plum: "#1C1231",
  plum2: "#2A1C48",
  plum3: "#3A2A62",
  control: "#392E56",
  control_selected: "#52486B",
  milk: "#F5F1FF",
  lilac: "#CEBDFC",
  lilac_text: "#B3A4DB",
  muted_text: "#9689BB",
  lime: "#D6F74C",
  lime_press: "#C4E43F",
  on_accent: "#1C1231",
  warning: "#F5C451",
  danger: "#FF6B85",
} as const;

export type TokenName = keyof typeof TOKENS;

/** sRGB → linear. Per WCAG 2.1 §1.4.3. */
function srgbChannel(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function luminance(hex: string): number {
  const m = hex.replace("#", "");
  const r = srgbChannel(parseInt(m.slice(0, 2), 16));
  const g = srgbChannel(parseInt(m.slice(2, 4), 16));
  const b = srgbChannel(parseInt(m.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio. ≥ 4.5 for normal text, ≥ 3 for large text + UI. */
export function contrast(fg: string, bg: string): number {
  const L1 = luminance(fg);
  const L2 = luminance(bg);
  const [lo, hi] = L1 < L2 ? [L1, L2] : [L2, L1];
  return (hi + 0.05) / (lo + 0.05);
}
