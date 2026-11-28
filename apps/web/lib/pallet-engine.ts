/**
 * Pallet planning on top of the single engine. Translates pallet-UI concepts
 * (pallet type, height-limit mode, overhang, mixed items) into the engine's
 * `Space` + `Item[]` shape and derives pallet-specific readouts (Ti, Hi,
 * boxes per pallet, total height incl. pallet, gross weight, limiting
 * factor, pallets needed).
 *
 * The packer itself is untouched — pallets re-use the parity-locked single
 * and multi-SKU paths in `@loadplot/engine`.
 */

import { pack, type PackResult } from "@loadplot/engine";
import type { SpacePreset } from "./presets";

export type HeightMode = "total_including_pallet" | "load_only";
export type LimitingFactor = "height" | "weight" | "footprint" | "none";

export interface PalletItem {
  name: string;
  l: number;
  w: number;
  h: number;
  qty: number;
  /** Per-unit weight, kg. Optional. */
  weight?: number;
}

export interface PalletInput {
  pallet: SpacePreset;
  /** Default: cap is total height including the pallet. */
  heightMode: HeightMode;
  /** The cap, cm. */
  heightCapCm: number;
  /** Max load weight on the pallet, kg. Optional. */
  maxLoadKg?: number;
  /** Allowed overhang per side, cm (0 = flush with pallet). */
  overhangCm?: number;
  /** One or more box types. */
  items: PalletItem[];
}

export interface PalletPlan {
  /** Boxes fitting on one pallet (across every SKU, Ti × Hi equivalent). */
  boxesPerPallet: number;
  /** Boxes left after filling one pallet, given input qty. */
  boxesLeftOver: number;
  /** Floor layers (nz) in the single-SKU case; = layers over all SKUs max in
   *  the mixed case. Named "Hi" in pallet jargon. */
  layers: number;
  /** Boxes per layer on the single-SKU case. "Ti" in pallet jargon. For
   *  mixed cargo this is only the dominant layer count — read placements for
   *  detail. */
  boxesPerLayer: number;
  /** Total stack height including the pallet deck (when known), cm. */
  totalHeightCm: number;
  /** Gross weight on the pallet (load only — the pallet deck is listed
   *  separately in UI), kg. */
  grossWeightKg: number;
  /** Volume used relative to the usable pallet volume (0-100 %). */
  utilizationPct: number;
  /** Which input bounded the plan. */
  limiting: LimitingFactor;
  /** How many pallets the full qty needs. */
  palletsNeeded: number;
  /** Raw engine output for the first pallet — drives the 3D viewer. */
  pack: PackResult;
}

/**
 * Compute a pallet plan for the given input. All geometry and weight logic
 * runs inside `@loadplot/engine`; this function wraps the inputs, derives
 * the pallet-specific metrics, and does not re-implement packing.
 */
export function planPallet(input: PalletInput): PalletPlan {
  const deckCm = input.pallet.deck_height_cm ?? 0;
  const usableHeightCm =
    input.heightMode === "total_including_pallet"
      ? Math.max(0, input.heightCapCm - deckCm)
      : input.heightCapCm;

  const overhang = input.overhangCm ?? 0;
  const footprintL = input.pallet.l + 2 * overhang;
  const footprintW = input.pallet.w + 2 * overhang;

  const space = { l: footprintL, w: footprintW, h: usableHeightCm };

  const result = pack(input.items, space, input.maxLoadKg);
  const fitted = result.fitted_count;

  const dominantSku = input.items[0];
  let boxesPerLayer = 0;
  let layers = 0;
  if (fitted > 0 && dominantSku) {
    const rows = new Set<string>();
    for (const p of result.placements) {
      rows.add(`${p.z.toFixed(4)}`);
    }
    layers = rows.size;
    boxesPerLayer = Math.ceil(fitted / Math.max(1, layers));
  }

  const grossWeightKg = sumBy(input.items, (it) => {
    const share = Math.min(it.qty, fitted);
    return share * (it.weight ?? 0);
  });
  const totalHeightCm = (maxZTop(result) ?? 0) + deckCm;

  const totalQty = sumBy(input.items, (it) => it.qty);
  const palletsNeeded =
    fitted === 0 ? 0 : Math.ceil(totalQty / Math.max(1, fitted));

  const limiting = inferLimiting({
    fitted,
    totalQty,
    maxLoadKg: input.maxLoadKg,
    grossWeightOnePallet: grossWeightKg,
    usableHeightCm,
    dominantSkuHeight: dominantSku?.h ?? 0,
    layers,
  });

  return {
    boxesPerPallet: fitted,
    boxesLeftOver: Math.max(0, totalQty - fitted),
    layers,
    boxesPerLayer,
    totalHeightCm,
    grossWeightKg,
    utilizationPct: result.utilization_pct,
    limiting,
    palletsNeeded,
    pack: result,
  };
}

function sumBy<T>(xs: T[], f: (x: T) => number): number {
  let s = 0;
  for (const x of xs) s += f(x);
  return s;
}

function maxZTop(result: PackResult): number | null {
  if (result.placements.length === 0) return null;
  let m = 0;
  for (const p of result.placements) m = Math.max(m, p.z + p.h);
  return m;
}

function inferLimiting({
  fitted,
  totalQty,
  maxLoadKg,
  grossWeightOnePallet,
  usableHeightCm,
  dominantSkuHeight,
  layers,
}: {
  fitted: number;
  totalQty: number;
  maxLoadKg?: number;
  grossWeightOnePallet: number;
  usableHeightCm: number;
  dominantSkuHeight: number;
  layers: number;
}): LimitingFactor {
  if (fitted === 0) return "footprint";
  if (fitted >= totalQty) return "none";
  // Weight: if a weight cap is set and we're within 1 unit of it.
  if (maxLoadKg != null && maxLoadKg > 0) {
    const perBoxWeight =
      fitted > 0 ? grossWeightOnePallet / fitted : 0;
    const weightCap =
      perBoxWeight > 0 ? Math.floor(maxLoadKg / perBoxWeight) : Infinity;
    if (fitted === weightCap) return "weight";
  }
  // Height: layers × box h reaches usable height within one box h.
  if (
    dominantSkuHeight > 0 &&
    layers > 0 &&
    layers * dominantSkuHeight + dominantSkuHeight > usableHeightCm
  ) {
    return "height";
  }
  return "footprint";
}
