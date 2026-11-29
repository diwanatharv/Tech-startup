"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SpacePicker } from "@/components/workbench";
import {
  TRUCK_PRESETS,
  TRUCK_ORDER_US,
  TRUCK_ORDER_EU,
  type SpacePreset,
  type TruckPresetId,
} from "@/lib/presets";
import {
  planTruck,
  type TruckMode,
  type TruckPlan,
} from "@/lib/truck-engine";
import { cmToIn, inToCm, roundTo, type Units } from "@/lib/units";
import { UnitsToggle } from "./units-toggle";
import { cn } from "@/lib/utils";

export type RotationLock = "allow" | "long-side" | "short-side";

export interface TruckFormValue {
  truckId: TruckPresetId;
  mode: TruckMode;
  rotationLock: RotationLock;
  boxes: Array<{ name: string; l: number; w: number; h: number; qty: number; weight?: number }>;
  pallets: Array<{
    name: string;
    l: number;
    w: number;
    h: number;
    qty: number;
    weight?: number;
    stackable: boolean;
    maxStackLayers?: number;
  }>;
  units: Units;
}

interface Props {
  initial: TruckFormValue;
  onPlanChange: (plan: TruckPlan | null, truck: SpacePreset) => void;
}

export function TruckForm({ initial, onPlanChange }: Props) {
  const [v, setV] = useState<TruckFormValue>(initial);

  useEffect(() => {
    try {
      const truck = TRUCK_PRESETS[v.truckId];
      const conv = v.units === "in" ? inToCm : (x: number) => x;
      const boxes = v.boxes.map((b) => ({
        name: b.name,
        qty: b.qty,
        l: conv(b.l),
        w: conv(b.w),
        h: conv(b.h),
        weight: b.weight,
      })).filter((b) => b.l > 0 && b.w > 0 && b.h > 0 && b.qty > 0);
      const pallets = v.pallets.map((p) => ({
        name: p.name,
        qty: p.qty,
        l: conv(p.l),
        w: conv(p.w),
        h: conv(p.h),
        weight: p.weight,
        stackable: p.stackable,
        maxStackLayers: p.maxStackLayers,
      })).filter((p) => p.l > 0 && p.w > 0 && p.h > 0 && p.qty > 0);

      const plan = planTruck({
        truck,
        mode: v.mode,
        rotationLock: v.rotationLock,
        boxes,
        pallets,
      });
      onPlanChange(plan, truck);
    } catch {
      onPlanChange(null, TRUCK_PRESETS[v.truckId]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(v)]);

  function setMode(mode: TruckMode) {
    setV((p) => ({ ...p, mode }));
  }
  function setTruck(id: string) {
    setV((p) => ({ ...p, truckId: id as TruckPresetId }));
  }
  function setUnits(next: Units) {
    if (next === v.units) return;
    const conv = v.units === "cm" && next === "in" ? cmToIn : inToCm;
    setV((p) => ({
      ...p,
      units: next,
      boxes: p.boxes.map((b) => ({
        ...b,
        l: roundTo(conv(b.l), 2),
        w: roundTo(conv(b.w), 2),
        h: roundTo(conv(b.h), 2),
      })),
      pallets: p.pallets.map((pl) => ({
        ...pl,
        l: roundTo(conv(pl.l), 2),
        w: roundTo(conv(pl.w), 2),
        h: roundTo(conv(pl.h), 2),
      })),
    }));
  }
  function setRotation(lock: RotationLock) {
    setV((p) => ({ ...p, rotationLock: lock }));
  }

  function updateBox(i: number, patch: Partial<TruckFormValue["boxes"][number]>) {
    setV((p) => ({ ...p, boxes: p.boxes.map((b, idx) => (idx === i ? { ...b, ...patch } : b)) }));
  }
  function addBox() {
    setV((p) => ({
      ...p,
      boxes: [...p.boxes, { name: `Box ${String.fromCharCode(65 + p.boxes.length)}`, l: 50, w: 40, h: 30, qty: 50 }],
    }));
  }
  function removeBox(i: number) {
    setV((p) => ({ ...p, boxes: p.boxes.filter((_, idx) => idx !== i) }));
  }

  function updatePallet(i: number, patch: Partial<TruckFormValue["pallets"][number]>) {
    setV((p) => ({ ...p, pallets: p.pallets.map((pl, idx) => (idx === i ? { ...pl, ...patch } : pl)) }));
  }
  function addPallet() {
    setV((p) => ({
      ...p,
      pallets: [
        ...p.pallets,
        { name: `Pallet ${String.fromCharCode(65 + p.pallets.length)}`, l: 120, w: 80, h: 150, qty: 10, stackable: false },
      ],
    }));
  }
  function removePallet(i: number) {
    setV((p) => ({ ...p, pallets: p.pallets.filter((_, idx) => idx !== i) }));
  }

  const truck = TRUCK_PRESETS[v.truckId];
  const regionOrder: string[] =
    truck.region === "eu" ? TRUCK_ORDER_EU : TRUCK_ORDER_US;
  const picker: Record<string, SpacePreset> = TRUCK_PRESETS;

  const unitShort = v.units === "in" ? "in" : "cm";

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label>Truck</Label>
        <UnitsToggle value={v.units} onValueChange={setUnits} />
      </div>
      <div className="flex gap-0.5">
        {([
          ["us", "US", TRUCK_ORDER_US],
          ["eu", "EU", TRUCK_ORDER_EU],
        ] as const).map(([key, label, order]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTruck(order[0])}
            aria-pressed={truck.region === key}
            className={cn(
              "h-[22px] px-[9px] rounded-chip text-[11.5px] font-semibold transition-colors",
              truck.region === key
                ? "bg-lilac text-on-accent"
                : "text-lilac hover:bg-control",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <SpacePicker
        value={v.truckId}
        presets={picker}
        order={regionOrder}
        onValueChange={setTruck}
        ariaLabel="Truck"
      />

      <div className="space-y-2">
        <Label>Load mode</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("boxes")}
            aria-pressed={v.mode === "boxes"}
            className={cn(
              "group rounded-lg px-3 py-2 text-left transition-colors press",
              v.mode === "boxes" ? "bg-lime text-on-accent" : "bg-control text-milk hover:bg-control-selected",
            )}
          >
            <div className="text-[13.5px] font-bold">Boxes</div>
            <div className="text-[11px] font-medium text-lilac-text group-aria-pressed:text-on-accent-62">free-packing cartons</div>
          </button>
          <button
            type="button"
            onClick={() => setMode("pallets")}
            aria-pressed={v.mode === "pallets"}
            className={cn(
              "group rounded-lg px-3 py-2 text-left transition-colors press",
              v.mode === "pallets" ? "bg-lime text-on-accent" : "bg-control text-milk hover:bg-control-selected",
            )}
          >
            <div className="text-[13.5px] font-bold">Pallets</div>
            <div className="text-[11px] font-medium text-lilac-text group-aria-pressed:text-on-accent-62">loaded, upright, LDM</div>
          </button>
        </div>
      </div>

      {v.mode === "pallets" ? (
        <div className="space-y-2">
          <Label>Orientation</Label>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            {([
              ["allow", "Allow rotation"],
              ["long-side", "Long side along length"],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setRotation(key)}
                aria-pressed={v.rotationLock === key}
                className={cn(
                  "rounded-lg px-2 py-1.5 font-semibold transition-colors press",
                  v.rotationLock === key
                    ? "bg-lime text-on-accent"
                    : "bg-control text-milk hover:bg-control-selected",
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {v.mode === "boxes" ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Boxes</Label>
            <Button type="button" size="sm" variant="outline" onClick={addBox}>
              + Add
            </Button>
          </div>
          <div className="space-y-2">
            {v.boxes.map((b, i) => (
              <div key={i} className="rounded-lg bg-paper p-2 space-y-2">
                <div className="flex items-center gap-2">
                  <Input value={b.name} onChange={(e) => updateBox(i, { name: e.target.value })} className="h-8 text-sm" />
                  {v.boxes.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove ${b.name}`}
                      onClick={() => removeBox(i)}
                      className="h-8 w-8 rounded-md text-lilac hover:bg-control-selected"
                    >
                      ×
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <Input type="number" step="any" value={b.l} onChange={(e) => updateBox(i, { l: Number(e.target.value) || 0 })} lead="L" aria-label="Length" placeholder={unitShort} className="h-8 text-sm font-mono tabular" />
                  <Input type="number" step="any" value={b.w} onChange={(e) => updateBox(i, { w: Number(e.target.value) || 0 })} lead="W" aria-label="Width" placeholder={unitShort} className="h-8 text-sm font-mono tabular" />
                  <Input type="number" step="any" value={b.h} onChange={(e) => updateBox(i, { h: Number(e.target.value) || 0 })} lead="H" aria-label="Height" placeholder={unitShort} className="h-8 text-sm font-mono tabular" />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <Input type="number" step="1" value={b.qty} onChange={(e) => updateBox(i, { qty: Number(e.target.value) || 0 })} lead="Qty" aria-label="Quantity" className="h-8 text-sm font-mono tabular" />
                  <Input type="number" step="any" value={b.weight ?? ""} onChange={(e) => updateBox(i, { weight: e.target.value === "" ? undefined : Number(e.target.value) })} lead="kg" placeholder="per box" aria-label="Weight per box in kg" className="h-8 text-sm font-mono tabular" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Pallets</Label>
            <Button type="button" size="sm" variant="outline" onClick={addPallet}>
              + Add
            </Button>
          </div>
          <div className="space-y-2">
            {v.pallets.map((p, i) => (
              <div key={i} className="rounded-lg bg-paper p-2 space-y-2">
                <div className="flex items-center gap-2">
                  <Input value={p.name} onChange={(e) => updatePallet(i, { name: e.target.value })} className="h-8 text-sm" />
                  {v.pallets.length > 1 ? (
                    <button
                      type="button"
                      aria-label={`Remove ${p.name}`}
                      onClick={() => removePallet(i)}
                      className="h-8 w-8 rounded-md text-lilac hover:bg-control-selected"
                    >
                      ×
                    </button>
                  ) : null}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  <Input type="number" step="any" value={p.l} onChange={(e) => updatePallet(i, { l: Number(e.target.value) || 0 })} lead="L" aria-label="Length" placeholder={unitShort} className="h-8 text-sm font-mono tabular" />
                  <Input type="number" step="any" value={p.w} onChange={(e) => updatePallet(i, { w: Number(e.target.value) || 0 })} lead="W" aria-label="Width" placeholder={unitShort} className="h-8 text-sm font-mono tabular" />
                  <Input type="number" step="any" value={p.h} onChange={(e) => updatePallet(i, { h: Number(e.target.value) || 0 })} lead="H" aria-label="Height" placeholder={unitShort} className="h-8 text-sm font-mono tabular" />
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <Input type="number" step="1" value={p.qty} onChange={(e) => updatePallet(i, { qty: Number(e.target.value) || 0 })} lead="Qty" aria-label="Quantity" className="h-8 text-sm font-mono tabular" />
                  <Input type="number" step="any" value={p.weight ?? ""} onChange={(e) => updatePallet(i, { weight: e.target.value === "" ? undefined : Number(e.target.value) })} lead="kg" placeholder="per pallet" aria-label="Weight per pallet in kg" className="h-8 text-sm font-mono tabular" />
                </div>
                <label className="flex items-center gap-2 text-[11px] text-steel-700">
                  <input type="checkbox" checked={p.stackable} onChange={(e) => updatePallet(i, { stackable: e.target.checked })} />
                  Stackable
                </label>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
