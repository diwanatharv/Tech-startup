/**
 * Multi-SKU packer — bit-identical port of py3dbp 1.1.2.
 *
 * Reference: `apps/api/.venv/lib/python3.14/site-packages/py3dbp/main.py`.
 *
 * All geometry runs in integer **micrometres** (1 cm = 10 000 µm; 1 in
 * = 25 400 µm). Weights run in integer milligrams (kg × 1 000 000) so Decimal
 * arithmetic from Python matches BigInt arithmetic here.
 *
 * Algorithm (do not modify without updating the parity harness):
 *   1. Sort items by volume descending (stable).
 *   2. For each item, try to place it at origin if the bin is empty; else
 *      iterate axes WIDTH → HEIGHT → DEPTH, and within each axis iterate
 *      the already-placed items in insertion order. The pivot is
 *      `placed.position + placed.dimension[axis]` on that axis, keeping the
 *      other two coordinates from the placed item.
 *   3. For each pivot, call `putItem` which enumerates rotations 0..5.
 *      Returns on the FIRST rotation that fits the bin bounds (py3dbp
 *      quirk — it does not try later rotations once one fits bounds, even
 *      if that rotation then intersects an existing item).
 *   4. Weight check after geometry check; failure returns without placing.
 */

import type { Container, Item, PackResult, Placement } from "./index";
import { MAX_RETURNED_PLACEMENTS, U_PER_CM } from "./index";

/** Milligrams per kilogram. Mirrors py3dbp's Decimal precision at 3 dp. */
const MG_PER_KG = 1_000_000;

enum Axis {
  WIDTH = 0,
  HEIGHT = 1,
  DEPTH = 2,
}

/** py3dbp.RotationType.ALL ordering — do not reorder. */
const ROTATIONS = [0, 1, 2, 3, 4, 5] as const;

type Vec3 = [number, number, number];

interface PlacedItem {
  sourceName: string; // original item.name, used for Placement
  w: number; // µm
  h: number; // µm
  d: number; // µm
  weight: number; // mg
  position: Vec3;
  rotation: number;
  // For stable sort tie-break. Py3dbp sorts by volume desc; ties keep source
  // order. We preserve `insertionOrder` from the caller.
  insertionOrder: number;
}

function toU(cm: number): number {
  return Math.round(cm * U_PER_CM);
}
function fromU(u: number): number {
  return Math.round(u) / U_PER_CM;
}
function weightMg(kg: number | undefined): number {
  return kg == null ? 0 : Math.round(kg * MG_PER_KG);
}

function dimensionOf(p: PlacedItem, rot: number): Vec3 {
  switch (rot) {
    case 0:
      return [p.w, p.h, p.d];
    case 1:
      return [p.h, p.w, p.d];
    case 2:
      return [p.h, p.d, p.w];
    case 3:
      return [p.d, p.h, p.w];
    case 4:
      return [p.d, p.w, p.h];
    case 5:
      return [p.w, p.d, p.h];
    default:
      return [0, 0, 0];
  }
}

function intersects(a: PlacedItem, b: PlacedItem): boolean {
  const da = dimensionOf(a, a.rotation);
  const db = dimensionOf(b, b.rotation);
  // Standard AABB; equivalent to py3dbp's center-based `<` test.
  return (
    a.position[0] < b.position[0] + db[0] &&
    b.position[0] < a.position[0] + da[0] &&
    a.position[1] < b.position[1] + db[1] &&
    b.position[1] < a.position[1] + da[1] &&
    a.position[2] < b.position[2] + db[2] &&
    b.position[2] < a.position[2] + da[2]
  );
}

interface Bin {
  W: number;
  H: number;
  D: number;
  maxWeightMg: number;
  placed: PlacedItem[];
  totalWeightMg: number;
}

function putItem(bin: Bin, item: PlacedItem, pivot: Vec3): boolean {
  const savedPosition = item.position;
  item.position = pivot;
  for (const r of ROTATIONS) {
    item.rotation = r;
    const [dw, dh, dd] = dimensionOf(item, r);
    if (
      bin.W < pivot[0] + dw ||
      bin.H < pivot[1] + dh ||
      bin.D < pivot[2] + dd
    ) {
      continue;
    }
    // py3dbp returns on the first bounds-fitting rotation, even if this
    // rotation then intersects. Replicate.
    let fit = true;
    for (const other of bin.placed) {
      if (intersects(other, item)) {
        fit = false;
        break;
      }
    }
    if (fit) {
      if (bin.totalWeightMg + item.weight > bin.maxWeightMg) {
        item.position = savedPosition;
        return false;
      }
      bin.placed.push(item);
      bin.totalWeightMg += item.weight;
      return true;
    }
    if (!fit) item.position = savedPosition;
    return fit;
  }
  item.position = savedPosition;
  return false;
}

function packToBin(bin: Bin, item: PlacedItem): boolean {
  if (bin.placed.length === 0) {
    return putItem(bin, item, [0, 0, 0]);
  }
  for (const axis of [Axis.WIDTH, Axis.HEIGHT, Axis.DEPTH]) {
    for (const placed of bin.placed) {
      const [pw, ph, pd] = dimensionOf(placed, placed.rotation);
      let pivot: Vec3;
      if (axis === Axis.WIDTH)
        pivot = [placed.position[0] + pw, placed.position[1], placed.position[2]];
      else if (axis === Axis.HEIGHT)
        pivot = [placed.position[0], placed.position[1] + ph, placed.position[2]];
      else
        pivot = [placed.position[0], placed.position[1], placed.position[2] + pd];
      if (putItem(bin, item, pivot)) return true;
    }
  }
  return false;
}

export function packMulti(
  items: Item[],
  container: Container,
  maxWeightKg?: number | null,
): PackResult {
  const bin: Bin = {
    // Our wrapper maps container.{l,w,h} to py3dbp.{width,height,depth}.
    W: toU(container.l),
    H: toU(container.w),
    D: toU(container.h),
    maxWeightMg:
      maxWeightKg == null ? Number.MAX_SAFE_INTEGER : weightMg(maxWeightKg),
    placed: [],
    totalWeightMg: 0,
  };

  // Expand multiplicity — one PlacedItem per unit — exactly like the Python
  // wrapper does with `for i in range(item.qty): add_item(...)`.
  const expanded: PlacedItem[] = [];
  let insertion = 0;
  for (const it of items) {
    for (let i = 0; i < it.qty; i++) {
      expanded.push({
        sourceName: it.name,
        w: toU(it.l),
        h: toU(it.w),
        d: toU(it.h),
        weight: weightMg(it.weight ?? 1),
        position: [0, 0, 0],
        rotation: 0,
        insertionOrder: insertion++,
      });
    }
  }

  // Stable volume desc sort. Ties keep insertion order.
  const withIndex = expanded.map((v, i) => ({ v, i }));
  withIndex.sort((a, b) => {
    const va = BigInt(a.v.w) * BigInt(a.v.h) * BigInt(a.v.d);
    const vb = BigInt(b.v.w) * BigInt(b.v.h) * BigInt(b.v.d);
    if (va > vb) return -1;
    if (va < vb) return 1;
    return a.i - b.i;
  });
  const sorted = withIndex.map((x) => x.v);

  const unfit: PlacedItem[] = [];
  for (const it of sorted) {
    if (!packToBin(bin, it)) unfit.push(it);
  }

  const containerVol =
    BigInt(bin.W) * BigInt(bin.H) * BigInt(bin.D);
  let usedVol = 0n;
  for (const p of bin.placed) {
    usedVol +=
      BigInt(p.w) * BigInt(p.h) * BigInt(p.d);
  }
  // Display-only — round-half-up at 2 dp (same rule as grid pack).
  let util = 0;
  if (containerVol > 0n) {
    const scaled = (usedVol * 10000n + containerVol / 2n) / containerVol;
    util = Number(scaled) / 100;
  }

  const placements: Placement[] = [];
  const emitCap = Math.min(bin.placed.length, MAX_RETURNED_PLACEMENTS);
  for (let i = 0; i < emitCap; i++) {
    const p = bin.placed[i];
    const [dw, dh, dd] = dimensionOf(p, p.rotation);
    placements.push({
      item_name: p.sourceName,
      x: fromU(p.position[0]),
      y: fromU(p.position[1]),
      z: fromU(p.position[2]),
      l: fromU(dw),
      w: fromU(dh),
      h: fromU(dd),
      // Phase A Placement.rotation is 0 | 90 only. Report 0 for py3dbp
      // rotation type 0, 90 for all other orientations (the user-visible
      // flag is "is it turned on the vertical axis?"). Deep rotations are
      // informational and preserved in parity tests via `__rotRaw`.
      rotation: p.rotation === 0 ? 0 : 90,
    });
  }

  return {
    fitted_count: bin.placed.length,
    unfit_count: unfit.length,
    utilization_pct: util,
    container,
    placements,
  };
}
