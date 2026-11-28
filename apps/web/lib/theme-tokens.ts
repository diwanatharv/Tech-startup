/**
 * Canonical theme token values. Mirrors `app/globals.css` — both files must
 * agree. The contrast test in `theme-tokens.test.ts` reads this map and
 * walks every text/background pair, so drift between CSS and this file
 * fails the build.
 */

export type ThemeMode = "light" | "dark";

export type TokenMap = {
  paper: string;
  surface: string;
  ink: string;
  steel_700: string;
  steel_500: string;
  steel_300: string;
  steel_200: string;
  steel_100: string;
  orange_600: string;
  orange_700: string;
  orange_800: string;
  accent_text: string;
  input_border: string;
  select: string;
  success_text: string;
  warning_text: string;
  danger_text: string;
  primary_fg: string;
};

export const LIGHT: TokenMap = {
  paper: "#F4F2EE",
  surface: "#FFFFFF",
  ink: "#0E1116",
  steel_700: "#2B3440",
  steel_500: "#5B6675",
  steel_300: "#A9B2BE",
  steel_200: "#D3D9E0",
  steel_100: "#EBEEF2",
  orange_600: "#E8590C",
  orange_700: "#C2410C",
  orange_800: "#9A3412",
  accent_text: "#9A3412",
  input_border: "#7D8796",
  select: "#2F81F7",
  success_text: "#1A7F37",
  warning_text: "#8A5A00",
  danger_text: "#B42318",
  primary_fg: "#FFFFFF",
};

export const DARK: TokenMap = {
  paper: "#0D1015",
  surface: "#151A21",
  ink: "#E8ECF1",
  steel_700: "#C2C9D2",
  steel_500: "#8D97A5",
  steel_300: "#3C4553",
  steel_200: "#2A323D",
  steel_100: "#1C222B",
  orange_600: "#E8590C",
  orange_700: "#C2410C",
  orange_800: "#9A3412",
  accent_text: "#FF8C4D",
  input_border: "#6E7988",
  select: "#4C93FF",
  success_text: "#5CD07A",
  warning_text: "#FFB86B",
  danger_text: "#FF7B72",
  primary_fg: "#FFFFFF",
};

export const THEMES: Record<ThemeMode, TokenMap> = { light: LIGHT, dark: DARK };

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
