"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { SpacePicker } from "@/components/workbench";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  PALLET_PRESETS,
  PALLET_ORDER,
  type PalletPresetId,
  type SpacePreset,
} from "@/lib/presets";
import {
  planPallet,
  type HeightMode,
  type PalletItem,
  type PalletPlan,
} from "@/lib/pallet-engine";
import { parseDimensions } from "@/lib/parse-dimensions";
import { cmToIn, inToCm, roundTo, type Units } from "@/lib/units";
import { UnitsToggle } from "./units-toggle";
import { cn } from "@/lib/utils";

export interface PalletFormValue {
  palletId: PalletPresetId | "custom";
  customPallet?: { name: string; l: number; w: number; deck: number };
  heightMode: HeightMode;
  heightCapCm: number;
  maxLoadKg: number | null;
  overhangCm: number;
  items: PalletItem[];
  units: Units;
}

interface PalletFormProps {
  initial: PalletFormValue;
  onPlanChange: (plan: PalletPlan | null, pallet: SpacePreset) => void;
}

export function PalletForm({ initial, onPlanChange }: PalletFormProps) {
  const [value, setValue] = useState<PalletFormValue>(initial);
  const planRef = useRef<PalletPlan | null>(null);

  // Recompute on every value change (fast — engine is a few µs for these inputs).
  useEffect(() => {
    try {
      const pallet =
        value.palletId === "custom"
          ? buildCustomPallet(value.customPallet)
          : PALLET_PRESETS[value.palletId];
      const asCm = value.items.map<PalletItem>((it) => ({
        name: it.name,
        qty: it.qty,
        l: value.units === "in" ? inToCm(it.l) : it.l,
        w: value.units === "in" ? inToCm(it.w) : it.w,
        h: value.units === "in" ? inToCm(it.h) : it.h,
        weight: it.weight,
      }));
      const heightCapCm =
        value.units === "in" ? inToCm(value.heightCapCm) : value.heightCapCm;
      const plan = planPallet({
        pallet,
        heightMode: value.heightMode,
        heightCapCm,
        maxLoadKg: value.maxLoadKg ?? undefined,
        overhangCm:
          value.units === "in" ? inToCm(value.overhangCm) : value.overhangCm,
        items: asCm.filter(
          (it) => it.l > 0 && it.w > 0 && it.h > 0 && it.qty > 0,
        ),
      });
      planRef.current = plan;
      onPlanChange(plan, pallet);
    } catch {
      onPlanChange(null, PALLET_PRESETS.eur1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(value)]);

  function setPallet(id: PalletPresetId | "custom") {
    setValue((v) => ({ ...v, palletId: id }));
  }

  function setHeightMode(mode: HeightMode) {
    setValue((v) => ({ ...v, heightMode: mode }));
  }

  function setHeightCap(n: number) {
    setValue((v) => ({ ...v, heightCapCm: n }));
  }

  function setMaxLoad(n: number | null) {
    setValue((v) => ({ ...v, maxLoadKg: n }));
  }

  function setOverhang(n: number) {
    setValue((v) => ({ ...v, overhangCm: n }));
  }

  function setUnits(next: Units) {
    if (next === value.units) return;
    const conv = value.units === "cm" && next === "in" ? cmToIn : inToCm;
    setValue((v) => ({
      ...v,
      units: next,
      heightCapCm: roundTo(conv(v.heightCapCm), 2),
      overhangCm: roundTo(conv(v.overhangCm), 2),
      items: v.items.map((it) => ({
        ...it,
        l: roundTo(conv(it.l), 2),
        w: roundTo(conv(it.w), 2),
        h: roundTo(conv(it.h), 2),
      })),
    }));
  }

  function updateItem(index: number, patch: Partial<PalletItem>) {
    setValue((v) => ({
      ...v,
      items: v.items.map((it, i) => (i === index ? { ...it, ...patch } : it)),
    }));
  }

  function addItem() {
    setValue((v) => ({
      ...v,
      items: [
        ...v.items,
        { name: `Box ${String.fromCharCode(65 + v.items.length)}`, l: 40, w: 30, h: 20, qty: 10 },
      ],
    }));
  }

  function removeItem(index: number) {
    setValue((v) => ({
      ...v,
      items: v.items.filter((_, i) => i !== index),
    }));
  }

  function handlePaste(
    index: number,
    e: React.ClipboardEvent<HTMLInputElement>,
  ) {
    const text = e.clipboardData.getData("text");
    const parsed = parseDimensions(text);
    if (!parsed || !parsed.l || !parsed.w || !parsed.h) return;
    e.preventDefault();
    updateItem(index, {
      l: roundTo(parsed.l, 2),
      w: roundTo(parsed.w, 2),
      h: roundTo(parsed.h, 2),
      ...(parsed.qty ? { qty: parsed.qty } : {}),
    });
    toast.success("Pasted L × W × H" + (parsed.qty ? " × qty" : ""));
  }

  const unitShort = value.units === "in" ? "in" : "cm";
  const palletChoices: Record<string, SpacePreset> = {
    ...PALLET_PRESETS,
    custom: buildCustomPallet(value.customPallet),
  };
  const order: string[] = [...PALLET_ORDER, "custom"];

  return (
    <div className="space-y-4">
      <div>
        <div className="flex items-center justify-between">
          <Label>Pallet</Label>
          <UnitsToggle value={value.units} onValueChange={setUnits} />
        </div>
        <SpacePicker
          value={value.palletId}
          presets={palletChoices}
          order={order}
          onValueChange={(id) => setPallet(id as PalletPresetId | "custom")}
          showDeckHeight
          ariaLabel="Pallet"
        />
      </div>

      <div className="space-y-2">
        <Label>Height limit</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setHeightMode("total_including_pallet")}
            aria-pressed={value.heightMode === "total_including_pallet"}
            className={cn(
              "group rounded-lg px-3 py-2 text-left transition-colors press",
              value.heightMode === "total_including_pallet"
                ? "bg-lime text-on-accent"
                : "bg-control text-milk hover:bg-control-selected",
            )}
          >
            <div className="text-[13.5px] font-bold">Total height</div>
            <div className="text-[11px] font-medium text-lilac-text group-aria-pressed:text-on-accent-62">incl. pallet deck</div>
          </button>
          <button
            type="button"
            onClick={() => setHeightMode("load_only")}
            aria-pressed={value.heightMode === "load_only"}
            className={cn(
              "group rounded-lg px-3 py-2 text-left transition-colors press",
              value.heightMode === "load_only"
                ? "bg-lime text-on-accent"
                : "bg-control text-milk hover:bg-control-selected",
            )}
          >
            <div className="text-[13.5px] font-bold">Load height</div>
            <div className="text-[11px] font-medium text-lilac-text group-aria-pressed:text-on-accent-62">above the pallet</div>
          </button>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            step="any"
            value={value.heightCapCm}
            onChange={(e) =>
              setHeightCap(Number(e.target.value) || 0)
            }
            className="font-mono tabular"
          />
          <span className="text-xs text-steel-500">{unitShort}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Max load weight</Label>
          <span className="text-[11px] text-steel-500">
            pallet alone ≈{" "}
            <span className="font-mono tabular">
              {palletWeightHint(value.palletId)}
            </span>
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            step="any"
            placeholder="No limit"
            value={value.maxLoadKg ?? ""}
            onChange={(e) =>
              setMaxLoad(e.target.value === "" ? null : Number(e.target.value))
            }
            className="font-mono tabular"
          />
          <span className="text-xs text-steel-500">kg</span>
        </div>
      </div>

      <div className="space-y-2">
        <Label>Allowed overhang per side</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            step="any"
            value={value.overhangCm}
            onChange={(e) => setOverhang(Number(e.target.value) || 0)}
            className="font-mono tabular"
          />
          <span className="text-xs text-steel-500">{unitShort}</span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label>Boxes</Label>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={addItem}
            aria-label="Add box type"
          >
            + Add box type
          </Button>
        </div>
        <div className="space-y-2">
          {value.items.map((it, i) => (
            <div
              key={i}
              className="rounded-lg bg-paper p-2 space-y-2"
            >
              <div className="flex items-center gap-2">
                <Input
                  value={it.name}
                  onChange={(e) =>
                    updateItem(i, { name: e.target.value })
                  }
                  placeholder="Name"
                  aria-label="Box name"
                  className="h-8 text-sm"
                />
                {value.items.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    aria-label={`Remove ${it.name}`}
                    className="h-8 w-8 rounded-md text-lilac hover:bg-control-selected"
                  >
                    ×
                  </button>
                ) : null}
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <Input
                  type="number"
                  step="any"
                  value={it.l}
                  onPaste={(e) => handlePaste(i, e)}
                  onChange={(e) =>
                    updateItem(i, { l: Number(e.target.value) || 0 })
                  }
                  lead="L"
                  aria-label="Length"
                  className="h-8 text-sm font-mono tabular"
                />
                <Input
                  type="number"
                  step="any"
                  value={it.w}
                  onChange={(e) =>
                    updateItem(i, { w: Number(e.target.value) || 0 })
                  }
                  lead="W"
                  aria-label="Width"
                  className="h-8 text-sm font-mono tabular"
                />
                <Input
                  type="number"
                  step="any"
                  value={it.h}
                  onChange={(e) =>
                    updateItem(i, { h: Number(e.target.value) || 0 })
                  }
                  lead="H"
                  aria-label="Height"
                  className="h-8 text-sm font-mono tabular"
                />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <Input
                    type="number"
                    step="1"
                    value={it.qty}
                    onChange={(e) =>
                      updateItem(i, { qty: Number(e.target.value) || 0 })
                    }
                    lead="Qty"
                    className="h-8 text-sm font-mono tabular"
                    aria-label="Quantity"
                  />
                </div>
                <div>
                  <Input
                    type="number"
                    step="any"
                    value={it.weight ?? ""}
                    onChange={(e) =>
                      updateItem(i, {
                        weight:
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value),
                      })
                    }
                    lead="kg"
                    placeholder="per box"
                    className="h-8 text-sm font-mono tabular"
                    aria-label="Box weight in kg"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function buildCustomPallet(custom?: PalletFormValue["customPallet"]): SpacePreset {
  const c = custom ?? { name: "Custom pallet", l: 120, w: 100, deck: 14 };
  return {
    id: "custom",
    type: "pallet",
    name: c.name,
    region: "global",
    l: c.l,
    w: c.w,
    h: 220,
    deck_height_cm: c.deck,
    sources: [
      "https://www.iso.org/standard/62568.html",
      "https://www.mhi.org/downloads/learning/plipmh/standards-for-pallets.pdf",
    ],
    checked: "2026-11-28",
    note: "Custom pallet. Enter your own equipment's internal dims.",
  };
}

function palletWeightHint(id: PalletPresetId | "custom"): string {
  switch (id) {
    case "eur1":
      return "25 kg";
    case "eur2":
      return "33 kg";
    case "eur6":
      return "9 kg";
    case "us_48x40":
      return "14–30 kg";
    default:
      return "—";
  }
}
