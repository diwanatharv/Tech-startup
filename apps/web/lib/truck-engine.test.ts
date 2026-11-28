import { describe, expect, it } from "vitest";
import { planTruck, ldmForEuPallets } from "./truck-engine";
import { TRUCK_PRESETS } from "./presets";
import type { SpacePreset } from "./presets";

function customTruck(l: number, w: number, h: number, maxPayload?: number): SpacePreset {
  return {
    id: "test",
    type: "truck",
    name: "Test space",
    region: "eu",
    l,
    w,
    h,
    max_payload_kg: maxPayload,
    sources: ["https://x", "https://y"] as const,
    checked: "2026-11-28",
    note: "test",
  };
}

describe("truck plan — QA phase 3 geometry tests", () => {
  // Space 1360 x 245 x 270 cm with non-stackable pallets of 120 x 80 x 150 cm.
  // Rotation allowed: 34 (2 across × 17 rows). Long side fixed: 33.
  it("1360×245×270 cm + 120×80×150 cm non-stackable, rotation allowed → 34", () => {
    const plan = planTruck({
      truck: customTruck(1360, 245, 270),
      mode: "pallets",
      rotationLock: "allow",
      pallets: [
        { name: "P", l: 120, w: 80, h: 150, qty: 100, stackable: false },
      ],
    });
    expect(plan.palletsFitted).toBe(34);
    expect(plan.rotationHint).toBe("34 if loaded crosswise, 33 if loaded lengthwise");
  });

  it("…same space + long-side fixed → 33", () => {
    const plan = planTruck({
      truck: customTruck(1360, 245, 270),
      mode: "pallets",
      rotationLock: "long-side",
      pallets: [
        { name: "P", l: 120, w: 80, h: 150, qty: 100, stackable: false },
      ],
    });
    expect(plan.palletsFitted).toBe(33);
  });

  // Same space with stackable pallets of 120 x 80 x 120 cm, 2 high: 68.
  it("1360×245×270 cm + 120×80×120 cm stackable 2-high → 68", () => {
    const plan = planTruck({
      truck: customTruck(1360, 245, 270),
      mode: "pallets",
      rotationLock: "allow",
      pallets: [
        { name: "P", l: 120, w: 80, h: 120, qty: 200, stackable: true },
      ],
    });
    expect(plan.palletsFitted).toBe(68);
  });

  // 33 EUR pallets, not stacked: 13.2 LDM.
  it("33 EUR pallets not stacked → 13.2 LDM (brief formula)", () => {
    const ldm = ldmForEuPallets({
      count: 33,
      palletLcm: 120,
      palletWcm: 80,
      layersStacked: 1,
    });
    expect(ldm).toBeCloseTo(13.2, 3);
  });

  // Space 630 x 100 x 108 in with non-stackable pallets of 48 x 40 x 60 in.
  // Rotation allowed: 30. 48-side fixed along length: 26.
  it("630×100×108 in + 48×40×60 in non-stackable, rotation allowed → 30", () => {
    const inToCm = (i: number) => (i * 254) / 100;
    const plan = planTruck({
      truck: customTruck(inToCm(630), inToCm(100), inToCm(108)),
      mode: "pallets",
      rotationLock: "allow",
      pallets: [
        {
          name: "P",
          l: inToCm(48),
          w: inToCm(40),
          h: inToCm(60),
          qty: 100,
          stackable: false,
        },
      ],
    });
    expect(plan.palletsFitted).toBe(30);
  });

  it("…same + 48-side fixed → 26", () => {
    const inToCm = (i: number) => (i * 254) / 100;
    const plan = planTruck({
      truck: customTruck(inToCm(630), inToCm(100), inToCm(108)),
      mode: "pallets",
      rotationLock: "long-side",
      pallets: [
        {
          name: "P",
          l: inToCm(48),
          w: inToCm(40),
          h: inToCm(60),
          qty: 100,
          stackable: false,
        },
      ],
    });
    expect(plan.palletsFitted).toBe(26);
  });
});

describe("truck plan — Boxes mode and payload", () => {
  it("fits boxes + no payload warning under 98%", () => {
    const plan = planTruck({
      truck: { ...TRUCK_PRESETS.eu_13_6m_curtainsider },
      mode: "boxes",
      boxes: [{ name: "Box", l: 50, w: 40, h: 30, qty: 100, weight: 15 }],
    });
    expect(plan.itemsFitted).toBe(100);
    expect(plan.payloadKgUsed).toBe(100 * 15);
    expect(plan.payloadWarning).toBe(false);
  });

  it("payloadWarning flips when fitted weight nears the cap", () => {
    const plan = planTruck({
      truck: customTruck(1360, 245, 270, 1000),
      mode: "boxes",
      boxes: [{ name: "Box", l: 50, w: 40, h: 30, qty: 1000, weight: 50 }],
    });
    // Engine caps fitted to floor(1000/50)=20. 20×50=1000 kg → warning on.
    expect(plan.payloadKgUsed).toBeLessThanOrEqual(1000);
    expect(plan.payloadWarning).toBe(true);
  });
});
