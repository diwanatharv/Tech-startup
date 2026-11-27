import { describe, expect, it } from "vitest";
import { parseUrlState } from "./url-state";

describe("parseUrlState", () => {
  it("falls back to presets for empty input", () => {
    const s = parseUrlState({});
    expect(s.l).toBe(40);
    expect(s.w).toBe(30);
    expect(s.h).toBe(25);
    expect(s.qty).toBe(500);
    expect(s.container).toBe("20ft_standard");
    expect(s.u).toBe("cm");
  });

  it("clamps out-of-range dimension to default", () => {
    const s = parseUrlState({ l: "0", w: "20000", h: "-5" });
    expect(s.l).toBe(40);
    expect(s.w).toBe(30);
    expect(s.h).toBe(25);
  });

  it("clamps out-of-range quantity to default", () => {
    expect(parseUrlState({ qty: "0" }).qty).toBe(500);
    expect(parseUrlState({ qty: "200000" }).qty).toBe(500);
  });

  it("accepts quantity up to 100 000", () => {
    expect(parseUrlState({ qty: "100000" }).qty).toBe(100000);
    expect(parseUrlState({ qty: "50000" }).qty).toBe(50000);
  });

  it("rejects unknown container preset", () => {
    expect(parseUrlState({ container: "48ft_fake" }).container).toBe(
      "20ft_standard",
    );
  });

  it("reads units toggle", () => {
    expect(parseUrlState({ u: "in" }).u).toBe("in");
    expect(parseUrlState({ u: "cm" }).u).toBe("cm");
  });
});
