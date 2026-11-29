import { describe, expect, it } from "vitest";
import { DARK, TOKENS, contrast, type TokenName } from "./theme-tokens";

/**
 * WCAG 2.1 §1.4.3 contrast checks for both scopes:
 *   - 4.5:1 for every text-on-surface pair the UI uses
 *   - 3.0:1 for the focus ring and other UI indicators
 * If a token changes, update `theme-tokens.ts` to match the CSS and keep
 * this suite green.
 */

const AA_TEXT = 4.5;
const AA_UI = 3.0;

type Pair = [TokenName, TokenName];

const LIGHT_TEXT: Pair[] = [
  ["milk", "plum"],
  ["milk", "plum2"],
  ["milk", "control"],
  ["milk", "control_selected"],
  ["lilac", "plum"],
  ["lilac", "plum2"],
  ["lilac", "control"],
  ["lilac_text", "plum"],
  ["lilac_text", "plum2"],
  ["lilac_text", "control"],
  ["muted_text", "plum"],
  ["muted_text", "plum2"],
  ["on_accent", "lime"],
  ["on_accent", "lime_press"],
  ["on_accent", "lilac_fill"],
  ["success_text", "plum2"],
  ["warning", "plum2"],
  ["danger", "plum2"],
];

const DARK_TEXT: Pair[] = [
  ["milk", "plum"],
  ["milk", "plum2"],
  ["milk", "control"],
  ["lilac", "plum2"],
  ["lilac", "control"],
  ["lilac_text", "plum2"],
  ["lilac_text", "control"],
  ["on_accent", "lime"],
  ["on_accent", "lilac_fill"],
  ["success_text", "plum2"],
  ["warning", "plum2"],
  ["danger", "plum2"],
];

describe.each([
  ["light page", TOKENS, LIGHT_TEXT],
  ["dark stage", DARK, DARK_TEXT],
] as const)("%s — text contrast ≥ 4.5", (_name, t, pairs) => {
  it.each(pairs)("%s on %s", (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe.each([
  ["light page", TOKENS],
  ["dark stage", DARK],
] as const)("%s — UI contrast ≥ 3.0", (_name, t) => {
  it.each<Pair>([
    ["select", "plum"],
    ["select", "plum2"],
    ["lilac", "plum3"],
  ])("%s on %s", (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(AA_UI);
  });
});
