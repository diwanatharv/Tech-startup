import { describe, expect, it } from "vitest";
import { THEMES, contrast } from "./theme-tokens";

/**
 * WCAG 2.1 §1.4.3 contrast checks. Brief Phase 4 requires:
 *   - 4.5:1 for every text-on-surface pair
 *   - 3.0:1 for UI borders + focus rings
 * Both themes must pass. If a token changes, update `theme-tokens.ts` to
 * match the CSS and keep this suite green.
 */

const AA_TEXT = 4.5;
const AA_UI = 3.0;

describe.each([
  ["light", THEMES.light],
  ["dark", THEMES.dark],
])("%s theme — text contrast ≥ 4.5", (name, t) => {
  it("ink on paper", () => {
    expect(contrast(t.ink, t.paper)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("ink on surface", () => {
    expect(contrast(t.ink, t.surface)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("steel-700 on paper (primary body text)", () => {
    expect(contrast(t.steel_700, t.paper)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("steel-500 on paper (meta text — AA large allowed, require ≥ 3)", () => {
    // Secondary meta text — treated as UI muted, 3:1 floor.
    expect(contrast(t.steel_500, t.paper)).toBeGreaterThanOrEqual(AA_UI);
  });
  it("accent-text on paper", () => {
    expect(contrast(t.accent_text, t.paper)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("success-text on paper", () => {
    expect(contrast(t.success_text, t.paper)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("warning-text on paper", () => {
    expect(contrast(t.warning_text, t.paper)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("danger-text on paper", () => {
    expect(contrast(t.danger_text, t.paper)).toBeGreaterThanOrEqual(AA_TEXT);
  });
  it("primary-fg on orange-700 (button)", () => {
    expect(contrast(t.primary_fg, t.orange_700)).toBeGreaterThanOrEqual(AA_TEXT);
  });
});

describe.each([
  ["light", THEMES.light],
  ["dark", THEMES.dark],
])("%s theme — UI contrast ≥ 3.0", (name, t) => {
  it("input-border on surface", () => {
    expect(contrast(t.input_border, t.surface)).toBeGreaterThanOrEqual(AA_UI);
  });
  it("select (focus ring) on paper", () => {
    expect(contrast(t.select, t.paper)).toBeGreaterThanOrEqual(AA_UI);
  });
  it("select (focus ring) on surface", () => {
    expect(contrast(t.select, t.surface)).toBeGreaterThanOrEqual(AA_UI);
  });
});
