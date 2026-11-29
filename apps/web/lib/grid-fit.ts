import { pack } from "@loadplot/engine";

export interface GridFit {
  fitted: number;
  /** Boxes along the length, across the width, and layers high. */
  nx: number;
  ny: number;
  nz: number;
  /** Footprint of one box as placed (after the engine's rotation choice), cm. */
  effL: number;
  effW: number;
  h: number;
  utilization: number;
}

const U = 10000; // engine units per cm

/**
 * How many of one box fit by straight stacking, and the grid the engine
 * chose. Uses the engine's own integer units so the grid matches its count.
 */
export function gridFit(
  box: { l: number; w: number; h: number },
  space: { l: number; w: number; h: number },
): GridFit {
  const r = pack([{ name: "Box A", ...box, qty: 1_000_000 }], space);
  const first = r.placements[0];
  if (!first) {
    return {
      fitted: 0,
      nx: 0,
      ny: 0,
      nz: 0,
      effL: box.l,
      effW: box.w,
      h: box.h,
      utilization: 0,
    };
  }
  const n = (outer: number, inner: number) =>
    Math.floor(Math.round(outer * U) / Math.round(inner * U));
  return {
    fitted: r.fitted_count,
    nx: n(space.l, first.l),
    ny: n(space.w, first.w),
    nz: n(space.h, box.h),
    effL: first.l,
    effW: first.w,
    h: box.h,
    utilization: r.utilization_pct,
  };
}
