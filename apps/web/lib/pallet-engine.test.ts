import { describe, expect, it } from "vitest";
import { planPallet } from "./pallet-engine";
import { PALLET_PRESETS } from "./presets";

/**
 * QA Section A cases for pallets. See brief Phase 2 "Exact tests".
 * The engine itself is parity-locked; this suite covers the pallet
 * wrapper's inputs/outputs.
 */

describe("pallet plan — QA section A", () => {
  it("A4: EUR pallet, load height 100 cm, 40×30×20 boxes qty 50 → 40 fit (8 per layer × 5)", () => {
    const plan = planPallet({
      pallet: PALLET_PRESETS.eur1,
      heightMode: "load_only",
      heightCapCm: 100,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 50 }],
    });
    expect(plan.boxesPerPallet).toBe(40);
    expect(plan.layers).toBe(5);
    expect(plan.boxesPerLayer).toBe(8);
    expect(plan.boxesLeftOver).toBe(10);
    // Total height = layers × box h + deck.
    expect(plan.totalHeightCm).toBeCloseTo(5 * 20 + 14.4, 1);
  });

  it("A5: same as A4 + 30 kg boxes + 1000 kg limit → 33 boxes, weight limits", () => {
    const plan = planPallet({
      pallet: PALLET_PRESETS.eur1,
      heightMode: "load_only",
      heightCapCm: 100,
      maxLoadKg: 1000,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 50, weight: 30 }],
    });
    expect(plan.boxesPerPallet).toBe(33);
    expect(plan.boxesLeftOver).toBe(17);
    expect(plan.limiting).toBe("weight");
    expect(plan.grossWeightKg).toBe(33 * 30);
  });

  it("US 48×40 in pallet, 12×10×8 in boxes, max load height 48 in → 16/layer × 6 = 96", () => {
    // Inputs in cm using the exact 1 in = 2.54 cm definition.
    const inToCm = (i: number) => (i * 254) / 100;
    const plan = planPallet({
      pallet: PALLET_PRESETS.us_48x40,
      heightMode: "load_only",
      heightCapCm: inToCm(48),
      items: [
        {
          name: "Carton",
          l: inToCm(12),
          w: inToCm(10),
          h: inToCm(8),
          qty: 100,
        },
      ],
    });
    expect(plan.boxesPerPallet).toBe(96);
    expect(plan.layers).toBe(6);
    expect(plan.boxesPerLayer).toBe(16);
  });
});

describe("pallet plan — derived metrics", () => {
  it("palletsNeeded = ceil(qty / boxesPerPallet)", () => {
    const plan = planPallet({
      pallet: PALLET_PRESETS.eur1,
      heightMode: "load_only",
      heightCapCm: 100,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 101 }],
    });
    expect(plan.boxesPerPallet).toBe(40);
    expect(plan.palletsNeeded).toBe(Math.ceil(101 / 40));
  });

  it("limiting = 'height' when stack reaches the cap before footprint fills", () => {
    const plan = planPallet({
      pallet: PALLET_PRESETS.eur1,
      heightMode: "load_only",
      heightCapCm: 60,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 1000 }],
    });
    expect(plan.layers).toBe(3);
    expect(plan.limiting).toBe("height");
  });

  it("limiting = 'none' when every box fits", () => {
    const plan = planPallet({
      pallet: PALLET_PRESETS.eur1,
      heightMode: "load_only",
      heightCapCm: 100,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 10 }],
    });
    expect(plan.boxesLeftOver).toBe(0);
    expect(plan.limiting).toBe("none");
  });

  it("heightMode='total_including_pallet' subtracts deck from usable height", () => {
    // EUR deck = 14.4 cm. Total cap 100 → usable 85.6 cm → floor(85.6/20)=4 layers.
    const plan = planPallet({
      pallet: PALLET_PRESETS.eur1,
      heightMode: "total_including_pallet",
      heightCapCm: 100,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 50 }],
    });
    expect(plan.layers).toBe(4);
    expect(plan.boxesPerPallet).toBe(8 * 4);
  });
});
