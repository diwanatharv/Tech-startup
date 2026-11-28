/**
 * Truck planning. Translates the Boxes / Pallets UI mode into the engine's
 * `Space` + `Item[]` call. Adds LDM (loading metres) for EU trailers.
 *
 * Packing is delegated to `@loadplot/engine`; this file does not re-implement
 * fit arithmetic. Derived readouts:
 *   - palletsFitted (= fitted_count in Pallets mode)
 *   - floorRows      (ground-plane positions in Pallets mode)
 *   - payloadKgUsed  (sum of placed-item weights × qty)
 *   - ldm            (per-pallet × count / layers_stacked, metres)
 *   - rotationHint   ("34 if loaded crosswise, 33 if loaded lengthwise")
 */

import { pack, type Item, type PackResult } from "@loadplot/engine";
import type { SpacePreset } from "./presets";

export type TruckMode = "boxes" | "pallets";

export interface TruckBoxItem {
  name: string;
  l: number;
  w: number;
  h: number;
  qty: number;
  weight?: number;
}

export interface TruckPalletItem {
  name: string;
  l: number;
  w: number;
  h: number;
  qty: number;
  weight?: number;
  stackable: boolean;
  /** Max vertical stack when stackable. Default: unlimited (clamped by h). */
  maxStackLayers?: number;
}

export interface TruckInput {
  truck: SpacePreset;
  mode: TruckMode;
  boxes?: TruckBoxItem[];
  pallets?: TruckPalletItem[];
  /** User-selected rotation lock. "allow" keeps engine default. "long-side" locks rot 0. */
  rotationLock?: "allow" | "long-side" | "short-side";
}

export interface TruckPlan {
  itemsFitted: number;
  itemsUnfit: number;
  utilizationPct: number;
  /** Only for Pallets mode. */
  palletsFitted: number;
  /** Floor positions (z=0 placements). */
  floorRows: number;
  /** Payload used, kg. */
  payloadKgUsed: number;
  payloadLimitKg?: number;
  payloadWarning: boolean;
  /** EU trailer "loading metres". 0 for Boxes mode. */
  ldm: number;
  /** Explainer comparing rotation choices (truck Pallets mode). */
  rotationHint?: string;
  pack: PackResult;
}

export function planTruck(input: TruckInput): TruckPlan {
  const truck = { l: input.truck.l, w: input.truck.w, h: input.truck.h };

  let items: Item[];
  if (input.mode === "boxes") {
    items = (input.boxes ?? []).map<Item>((b) => ({
      name: b.name,
      l: b.l,
      w: b.w,
      h: b.h,
      qty: b.qty,
      weight: b.weight,
    }));
  } else {
    items = (input.pallets ?? []).map<Item>((p) => ({
      name: p.name,
      l: p.l,
      w: p.w,
      h: p.h,
      qty: p.qty,
      weight: p.weight,
      max_stack_layers: p.stackable
        ? (p.maxStackLayers ?? undefined)
        : 1,
    }));
  }

  const allowRotation = input.rotationLock !== "long-side";
  const payload = input.truck.max_payload_kg;
  const result = pack(items, truck, payload, { allowRotation });

  // Compare orientations for the rotation hint (Pallets mode, single SKU only).
  let rotationHint: string | undefined;
  if (input.mode === "pallets" && items.length === 1 && input.rotationLock === "allow") {
    const rot = result.fitted_count;
    const fixed = pack(items, truck, payload, { allowRotation: false });
    if (rot !== fixed.fitted_count) {
      rotationHint =
        rot > fixed.fitted_count
          ? `${rot} if loaded crosswise, ${fixed.fitted_count} if loaded lengthwise`
          : `${fixed.fitted_count} if loaded lengthwise, ${rot} if loaded crosswise`;
    }
  }

  const floorRows = result.placements.filter((p) => p.z < 0.1).length;
  const totalItems = items.reduce((s, i) => s + i.qty, 0);
  const payloadKgUsed = sumPlacedWeights(result, items);

  // Layers used in the stack (for LDM).
  const zs = new Set(
    result.placements.map((p) => Math.round(p.z * 10) / 10),
  );
  const layers = Math.max(1, zs.size);

  let ldm = 0;
  if (input.mode === "pallets" && input.truck.region === "eu") {
    // LDM per pallet = L_m × W_m / 2.4; total = count × per / layers_stacked.
    const palletLm = (input.pallets?.[0]?.l ?? 0) / 100;
    const palletWm = (input.pallets?.[0]?.w ?? 0) / 100;
    const perPallet = (palletLm * palletWm) / 2.4;
    ldm = (result.fitted_count * perPallet) / layers;
  }

  return {
    itemsFitted: result.fitted_count,
    itemsUnfit: totalItems - result.fitted_count,
    utilizationPct: result.utilization_pct,
    palletsFitted: input.mode === "pallets" ? result.fitted_count : 0,
    floorRows,
    payloadKgUsed,
    payloadLimitKg: payload,
    payloadWarning: payload != null && payloadKgUsed > payload * 0.98,
    ldm,
    rotationHint,
    pack: result,
  };
}

function sumPlacedWeights(result: PackResult, items: Item[]): number {
  const w = new Map<string, number>(
    items.map((i) => [i.name, i.weight ?? 0]),
  );
  let s = 0;
  for (const p of result.placements) s += w.get(p.item_name) ?? 0;
  return s;
}

/** Pure LDM formula from the brief — exposed for the SEO landing pages. */
export function ldmForEuPallets({
  count,
  palletLcm,
  palletWcm,
  layersStacked,
}: {
  count: number;
  palletLcm: number;
  palletWcm: number;
  layersStacked: number;
}): number {
  const perPallet = ((palletLcm / 100) * (palletWcm / 100)) / 2.4;
  return (count * perPallet) / Math.max(1, layersStacked);
}
