import { describe, expect, it } from "vitest";
import { cmToIn, inToCm, roundTo } from "./units";

describe("units", () => {
  it("round-trips cm → in → cm within 0.01 cm", () => {
    for (const cm of [1, 40, 239, 1203, 9999]) {
      expect(inToCm(cmToIn(cm))).toBeCloseTo(cm, 2);
    }
  });

  it("40 cm equals 15.75 in rounded to 2 places", () => {
    expect(roundTo(cmToIn(40), 2)).toBe(15.75);
  });

  it("inch round-trip stays stable (no exponential growth)", () => {
    // Regression for BUG-003: previously a cm value was treated as inches on
    // reload, causing values to multiply by 2.54 on every navigation.
    let v = 40;
    for (let i = 0; i < 5; i++) v = cmToIn(inToCm(v));
    expect(v).toBeCloseTo(40, 6);
  });
});
