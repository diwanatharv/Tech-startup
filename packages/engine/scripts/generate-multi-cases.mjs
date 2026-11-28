#!/usr/bin/env node
/**
 * Generate seeded multi-SKU payloads for the py3dbp ⟷ TS parity harness.
 *
 *   node scripts/generate-multi-cases.mjs [count] [seed]
 *
 * Each case has 2–6 distinct SKUs. Dims/weights are 1-dp (match py3dbp's
 * `number_of_decimals=1` so quantisation is a no-op). Qty per SKU is small
 * so the per-case runtime stays under a second for the full 10 000-case run.
 */
import seedrandom from "seedrandom";

const COUNT = Number(process.argv[2] ?? 10000);
const SEED = String(process.argv[3] ?? "loadplot-multi-v1");

const rng = seedrandom(SEED);

const CONTAINERS = [
  "20ft_standard",
  "40ft_standard",
  "40ft_hc",
  "40ft_reefer",
  "40ft_open_top",
];

const pick = (list) => list[Math.floor(rng() * list.length)];
const rand = (min, max) => Math.round((min + rng() * (max - min)) * 10) / 10;
const randInt = (min, max) => Math.floor(min + rng() * (max - min + 1));

const cases = [];
for (let i = 0; i < COUNT; i++) {
  const nSku = randInt(2, 6);
  const items = [];
  for (let s = 0; s < nSku; s++) {
    items.push({
      name: `S${s}`,
      l: rand(10, 120),
      w: rand(10, 120),
      h: rand(10, 120),
      qty: randInt(1, 30),
      // Random weights help exercise the weight-limit path; a share of cases
      // leave weight unset so the volume-only path is also hit.
      ...(rng() < 0.6 ? { weight: rand(1, 30) } : {}),
    });
  }
  // Half the cases set a payload cap.
  const maxWeightKg = rng() < 0.5 ? rand(100, 2000) : null;
  cases.push({
    id: i,
    seed: SEED,
    items,
    container: { type: pick(CONTAINERS), max_weight_kg: maxWeightKg },
  });
}

// Pinned edge cases.
const EDGE = [
  {
    items: [
      { name: "A", l: 100, w: 50, h: 50, qty: 1 },
      { name: "B", l: 50, w: 50, h: 25, qty: 4 },
    ],
    container: { type: "20ft_standard", max_weight_kg: null },
  },
  {
    items: [
      { name: "A", l: 40, w: 30, h: 20, qty: 50, weight: 30 },
    ],
    container: { type: "20ft_standard", max_weight_kg: 1000 },
  },
];

process.stdout.write(
  JSON.stringify(
    EDGE.map((c, i) => ({ id: `edge-${i}`, seed: "edge", ...c })).concat(cases),
  ),
);
