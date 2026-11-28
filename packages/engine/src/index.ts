/**
 * Loadplot grid-pack engine — TypeScript reference port of
 * `apps/api/app/engine/packer.py:_grid_pack`.
 *
 * Accuracy rules (locked by product):
 *  - Python engine is the reference; this module must produce bit-identical
 *    results for every parity payload.
 *  - All geometry is computed in integer units of 0.01 mm. 1 inch = 25.4 mm
 *    exactly. No float comparisons drive packing decisions.
 *  - Deterministic: same input bytes → same output bytes.
 */

export interface Item {
  name: string;
  l: number; // cm
  w: number; // cm
  h: number; // cm
  qty: number;
  /** Per-unit weight in kg. Optional. */
  weight?: number;
  /** Max vertical copies of this item (grid pack only). Default: unlimited.
   *  Used for "non-stackable" pallets (= 1) and fixed-layer stacking (= N). */
  max_stack_layers?: number;
}

export interface PackOptions {
  /** When false, grid pack only tries the item's natural (0°) orientation.
   *  Default: true. Used for "keep long side along truck length". */
  allowRotation?: boolean;
}

export interface Container {
  l: number; // cm
  w: number; // cm
  h: number; // cm
}

export interface Placement {
  item_name: string;
  x: number; // cm
  y: number; // cm
  z: number; // cm
  l: number; // cm
  w: number; // cm
  h: number; // cm
  rotation: 0 | 90;
}

export interface PackResult {
  fitted_count: number;
  unfit_count: number;
  utilization_pct: number;
  container: Container;
  placements: Placement[];
}

/** Micrometres per centimetre. 1 cm = 10 000 µm; 1 in = 25 400 µm exact. */
export const U_PER_CM = 10000;
export const U_PER_INCH = 25400;

// Forward-import after the shared types above so `multi.ts` can reuse them.
import { packMulti } from "./multi";

/** Scale cm (float) → micrometres (int). */
function toU(cm: number): number {
  return Math.round(cm * U_PER_CM);
}

/** Inverse: µm int → cm. */
function fromU(u: number): number {
  return Math.round(u) / U_PER_CM;
}

export function pack(
  items: Item[],
  container: Container,
  maxWeightKg?: number | null,
  options?: PackOptions,
): PackResult {
  if (items.length === 1) return gridPack(items[0], container, maxWeightKg, options);
  return packMulti(items, container, maxWeightKg);
}

function gridPack(
  item: Item,
  container: Container,
  maxWeightKg?: number | null,
  options?: PackOptions,
): PackResult {
  const CL = toU(container.l);
  const CW = toU(container.w);
  const CH = toU(container.h);
  const IL = toU(item.l);
  const IW = toU(item.w);
  const IH = toU(item.h);
  // Container and unit volumes overflow JS safe-int (2^53) for any realistic
  // container measured in 0.01 mm cubed. Use BigInt for the volume ratio.
  const containerVolumeU = BigInt(CL) * BigInt(CW) * BigInt(CH);

  /**
   * Mirror Python:
   *     cand = [
   *         (0,  item.l, item.w, grid_for(item.l, item.w)),
   *         (90, item.w, item.l, grid_for(item.w, item.l)),
   *     ]
   *     cand.sort(key=lambda c: c[3][0]*c[3][1]*c[3][2], reverse=True)
   *     rotation, eff_l, eff_w, (nx, ny, nz) = cand[0]
   *
   * Python's `sort` is stable. If capacities tie, rotation 0 keeps its index
   * (first) and wins. We replicate that ordering with an explicit tie-break
   * that prefers rotation 0.
   */
  const candidates: Array<{
    rotation: 0 | 90;
    effL: number;
    effW: number;
    nx: number;
    ny: number;
    nz: number;
  }> = [];

  const addCand = (rot: 0 | 90, effL: number, effW: number) => {
    const nx = effL > 0 ? Math.floor(CL / effL) : 0;
    const ny = effW > 0 ? Math.floor(CW / effW) : 0;
    const nz = IH > 0 ? Math.floor(CH / IH) : 0;
    candidates.push({ rotation: rot, effL, effW, nx, ny, nz });
  };
  addCand(0, IL, IW);
  if (options?.allowRotation !== false) addCand(90, IW, IL);

  // Python sort is stable and `reverse=True` keeps first-of-equal first. The
  // native JS sort is stable too; compare on capacity desc, no tie-breaker.
  candidates.sort(
    (a, b) => b.nx * b.ny * b.nz - a.nx * a.ny * a.nz,
  );
  const best = candidates[0];

  // Non-stackable / N-layer stacking cap (clamps the vertical dimension only).
  const zCap =
    item.max_stack_layers != null && item.max_stack_layers >= 0
      ? Math.min(best.nz, item.max_stack_layers)
      : best.nz;
  const capacity = best.nx * best.ny * zCap;
  let fittedCount = Math.min(item.qty, capacity);
  // Weight cap: if both set, cap fitted so total weight ≤ limit (floor).
  if (maxWeightKg != null && item.weight != null && item.weight > 0) {
    const weightCap = Math.floor(maxWeightKg / item.weight);
    fittedCount = Math.min(fittedCount, weightCap);
  }

  const placements: Placement[] = [];
  let remaining = fittedCount;
  const emitCap = Math.min(fittedCount, MAX_RETURNED_PLACEMENTS);
  for (let iz = 0; iz < zCap && remaining > 0; iz++) {
    for (let iy = 0; iy < best.ny && remaining > 0; iy++) {
      for (let ix = 0; ix < best.nx && remaining > 0; ix++) {
        if (placements.length < emitCap) {
          placements.push({
            item_name: item.name,
            x: fromU(ix * best.effL),
            y: fromU(iy * best.effW),
            z: fromU(iz * IH),
            l: fromU(best.effL),
            w: fromU(best.effW),
            h: fromU(IH),
            rotation: best.rotation,
          });
        }
        remaining -= 1;
      }
    }
  }

  // Display-only: round `used * 100 / container` to 2 dp using round-half-up.
  // Both engines use the same explicit integer rule — no float promotion —
  // so the 2-dp display value is identical byte-for-byte across platforms.
  const unitVolumeU = BigInt(IL) * BigInt(IW) * BigInt(IH);
  const usedVolumeU = BigInt(fittedCount) * unitVolumeU;
  let utilization = 0;
  if (containerVolumeU > 0n) {
    utilization = roundHalfUp2dp(usedVolumeU, containerVolumeU);
  }

  return {
    fitted_count: fittedCount,
    unfit_count: item.qty - fittedCount,
    utilization_pct: utilization,
    container,
    placements,
  };
}

/** Integer round-half-up at the 2-dp digit. Mirror of Python
 * `_round_half_up_2dp` in `apps/api/app/engine/packer.py`. */
function roundHalfUp2dp(numerator: bigint, denominator: bigint): number {
  // floor((num * 10000 + denom/2) / denom) / 100 → 2 dp, half-up.
  const scaled = numerator * 10000n;
  const rounded = (scaled + denominator / 2n) / denominator;
  // Max observed `rounded` is 10 000 (= 100.00 %) — well within Number safe int.
  return Number(rounded) / 100;
}

/** Keep in sync with `apps/api/app/engine/packer.py:MAX_RETURNED_PLACEMENTS`. */
export const MAX_RETURNED_PLACEMENTS = 20000;

export { roundHalfUp2dp as __roundHalfUp2dp, toU as __toU };
