// Phase A: cm is the canonical unit. Inches exist only for UI display / input.

const CM_PER_INCH = 2.54;

export function cmToIn(cm: number): number {
  return cm / CM_PER_INCH;
}

export function inToCm(inches: number): number {
  return inches * CM_PER_INCH;
}

export function roundTo(value: number, places: number): number {
  const m = 10 ** places;
  return Math.round(value * m) / m;
}

export type Units = "cm" | "in";
