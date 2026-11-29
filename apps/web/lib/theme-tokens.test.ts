import { describe, expect, it } from "vitest";
import { TOKENS as t, contrast, type TokenName } from "./theme-tokens";

/**
 * WCAG 2.1 §1.4.3 contrast checks:
 *   - 4.5:1 for every text-on-surface pair the UI uses
 *   - 3.0:1 for the focus ring and other UI indicators
 * If a token changes, update `theme-tokens.ts` to match the CSS and keep
 * this suite green.
 */

const AA_TEXT = 4.5;
const AA_UI = 3.0;

const TEXT_PAIRS: Array<[TokenName, TokenName]> = [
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
  ["on_accent", "lilac"],
  ["on_accent", "danger"],
  ["lime", "plum"],
  ["lime", "plum2"],
  ["warning", "plum"],
  ["warning", "plum2"],
  ["danger", "plum"],
  ["danger", "plum2"],
];

describe("text contrast ≥ 4.5", () => {
  it.each(TEXT_PAIRS)("%s on %s", (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe("UI contrast ≥ 3.0", () => {
  it.each<[TokenName, TokenName]>([
    ["lilac", "plum"],
    ["lilac", "plum2"],
    ["lilac", "control"],
    ["lime", "plum3"],
    ["lilac", "plum3"],
  ])("%s on %s", (fg, bg) => {
    expect(contrast(t[fg], t[bg])).toBeGreaterThanOrEqual(AA_UI);
  });
});
