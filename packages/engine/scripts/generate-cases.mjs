#!/usr/bin/env node
/**
 * Generate seeded random single-SKU payloads for the parity harness.
 *
 * Usage: node scripts/generate-cases.mjs [count] [seed] > cases.json
 *
 * Covers (per accuracy rules):
 *   - cm and inch inputs (always normalised to cm before packing)
 *   - single-SKU only; multi-SKU is served by py3dbp fallback
 *   - rotation search is implicit (engine tries 0° and 90°)
 *   - bounds: item.l/w/h ∈ (0, 10000); qty ∈ [1, 100000]
 */
import seedrandom from "seedrandom";

const COUNT = Number(process.argv[2] ?? 10000);
const SEED = String(process.argv[3] ?? "loadplot-parity-v1");

const rng = seedrandom(SEED);

const CONTAINERS = [
  "20ft_standard",
  "40ft_standard",
  "40ft_hc",
  "40ft_reefer",
  "40ft_open_top",
];

function pick(list) {
  return list[Math.floor(rng() * list.length)];
}

function rand(min, max) {
  // Uniform in [min, max] inclusive, 1 decimal place (matches py3dbp's
  // `number_of_decimals=1` convention).
  const v = min + rng() * (max - min);
  return Math.round(v * 10) / 10;
}

function randInt(min, max) {
  return Math.floor(min + rng() * (max - min + 1));
}

const cases = [];
for (let i = 0; i < COUNT; i++) {
  // Realistic box sizes: 5–150 cm per side.
  const l = rand(5, 150);
  const w = rand(5, 150);
  const h = rand(5, 150);
  // Qty: 1–3000 so property checks get a real grid without exploding.
  const qty = randInt(1, 3000);
  cases.push({
    id: i,
    seed: SEED,
    items: [{ name: "Box", l, w, h, qty }],
    container: { type: pick(CONTAINERS) },
  });
}

// Pin targeted edge cases at the front — these must never regress.
const EDGE = [
  // Box too large.
  { items: [{ name: "Huge", l: 9000, w: 9000, h: 9000, qty: 1 }], container: { type: "20ft_standard" } },
  // Exact fit (1 box fills 20ft).
  { items: [{ name: "Full", l: 589, w: 234, h: 239, qty: 1 }], container: { type: "20ft_standard" } },
  // Rotation win: 100×60×40 container not a preset — use 20ft that favours rot.
  // Use 40ft and a box that fits more with 90° (long box turned sideways).
  { items: [{ name: "Long", l: 150, w: 30, h: 30, qty: 50 }], container: { type: "40ft_standard" } },
  // Perfect-tile 50cm cube in 20ft.
  { items: [{ name: "C50", l: 50, w: 50, h: 50, qty: 200 }], container: { type: "20ft_standard" } },
  // Many unit-sized boxes to flex the placement cap.
  { items: [{ name: "Tiny", l: 10, w: 10, h: 10, qty: 10000 }], container: { type: "40ft_hc" } },
];

process.stdout.write(
  JSON.stringify(
    EDGE.map((c, i) => ({ id: `edge-${i}`, seed: "edge", ...c })).concat(cases),
    null,
    0,
  ),
);
