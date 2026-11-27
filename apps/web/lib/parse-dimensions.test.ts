import { describe, expect, it } from "vitest";
import { parseDimensions } from "./parse-dimensions";

describe("parseDimensions", () => {
  it("parses x-separated", () => {
    expect(parseDimensions("40x30x20")).toEqual({ l: 40, w: 30, h: 20, qty: undefined });
  });
  it("parses × with units + spaces", () => {
    expect(parseDimensions("40 × 30 × 20 cm")).toEqual({
      l: 40,
      w: 30,
      h: 20,
      qty: undefined,
    });
  });
  it("parses comma-separated", () => {
    expect(parseDimensions("40, 30, 20, 150")).toEqual({
      l: 40,
      w: 30,
      h: 20,
      qty: 150,
    });
  });
  it("parses decimal comma", () => {
    expect(parseDimensions("12,5x7,5x3,0")).toMatchObject({
      l: 12.5,
      w: 7.5,
      h: 3,
    });
  });
  it("picks first line of TSV paste", () => {
    expect(parseDimensions("40\t30\t20\t150\n50\t40\t30")).toMatchObject({
      l: 40,
      w: 30,
      h: 20,
      qty: 150,
    });
  });
  it("returns null on garbage", () => {
    expect(parseDimensions("no numbers here")).toBeNull();
    expect(parseDimensions("")).toBeNull();
    expect(parseDimensions("40")).toBeNull();
  });
});
