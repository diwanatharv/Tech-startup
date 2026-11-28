#!/usr/bin/env tsx
/**
 * Multi-SKU parity harness. Compares py3dbp (Python, canonical) to the TS
 * `packMulti` port. Writes reports/engine-parity-multi-*.md and exits 1 on
 * any mismatch.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { Container, Item, PackResult } from "../src/index.ts";
import { packMulti } from "../src/multi.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COUNT = Number(process.argv[2] ?? 1000);
const SEED = String(process.argv[3] ?? "loadplot-multi-v1");

const PRESETS: Record<string, Container> = {
  "20ft_standard": { l: 589, w: 234, h: 239 },
  "40ft_standard": { l: 1203, w: 234, h: 239 },
  "40ft_hc": { l: 1203, w: 234, h: 269 },
  "40ft_reefer": { l: 1157, w: 228, h: 222 },
  "40ft_open_top": { l: 1203, w: 234, h: 229 },
};

interface Case {
  id: number | string;
  seed: string;
  items: Item[];
  container: { type: string; max_weight_kg: number | null };
}

function generate(): Case[] {
  const gen = spawnSync(
    process.execPath,
    [path.join(__dirname, "generate-multi-cases.mjs"), String(COUNT), SEED],
    { encoding: "utf8", maxBuffer: 1024 * 1024 * 512 },
  );
  if (gen.status !== 0) {
    console.error(gen.stderr);
    process.exit(2);
  }
  return JSON.parse(gen.stdout);
}

function runPython(cases: Case[]): Promise<PackResult[]> {
  const py = path.resolve(__dirname, "../../../apps/api/.venv/bin/python");
  return new Promise((resolve, reject) => {
    const proc = spawn(py, [path.join(__dirname, "run_python_multi.py")]);
    let out = "";
    let err = "";
    proc.stdout.on("data", (b: Buffer) => (out += b.toString()));
    proc.stderr.on("data", (b: Buffer) => (err += b.toString()));
    proc.on("close", (c) => {
      if (c !== 0) return reject(new Error(`py exit ${c}: ${err}`));
      resolve(out.split("\n").filter(Boolean).map((l) => JSON.parse(l)));
    });
    proc.stdin.write(JSON.stringify(cases));
    proc.stdin.end();
  });
}

function runTs(cases: Case[]): PackResult[] {
  // Call packMulti directly — the harness compares py3dbp to the TS port,
  // bypassing the single-SKU grid fast-path.
  return cases.map((c) =>
    packMulti(c.items, PRESETS[c.container.type], c.container.max_weight_kg),
  );
}

function diff(py: PackResult, ts: PackResult): string[] {
  const d: string[] = [];
  if (py.fitted_count !== ts.fitted_count)
    d.push(`fitted py=${py.fitted_count} ts=${ts.fitted_count}`);
  if (py.unfit_count !== ts.unfit_count)
    d.push(`unfit py=${py.unfit_count} ts=${ts.unfit_count}`);
  if (py.utilization_pct !== ts.utilization_pct)
    d.push(`util py=${py.utilization_pct} ts=${ts.utilization_pct}`);
  if (py.placements.length !== ts.placements.length) {
    d.push(`placements.length py=${py.placements.length} ts=${ts.placements.length}`);
    return d;
  }
  const keys = ["item_name", "x", "y", "z", "l", "w", "h"] as const;
  for (let i = 0; i < py.placements.length; i++) {
    for (const k of keys) {
      if (py.placements[i][k] !== ts.placements[i][k]) {
        d.push(
          `placements[${i}].${k} py=${py.placements[i][k]} ts=${ts.placements[i][k]}`,
        );
        return d;
      }
    }
  }
  return d;
}

(async () => {
  const cases = generate();
  console.log(`Generated ${cases.length} multi-SKU cases (seed=${SEED})`);
  console.log("Running py3dbp…");
  const py = await runPython(cases);
  console.log("Running TypeScript packMulti…");
  const ts = runTs(cases);
  if (py.length !== ts.length) {
    console.error(`length mismatch py=${py.length} ts=${ts.length}`);
    process.exit(2);
  }
  const miss: { case: Case; py: PackResult; ts: PackResult; diffs: string[] }[] =
    [];
  for (let i = 0; i < cases.length; i++) {
    const d = diff(py[i], ts[i]);
    if (d.length) miss.push({ case: cases[i], py: py[i], ts: ts[i], diffs: d });
  }
  const dir = path.resolve(__dirname, "../../../reports");
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const out = path.join(dir, `engine-parity-multi-${stamp}.md`);
  const lines = [
    `# Multi-SKU engine parity`,
    ``,
    `- seed: \`${SEED}\``,
    `- cases: ${cases.length}`,
    `- matches: ${cases.length - miss.length}`,
    `- mismatches: ${miss.length}`,
    `- generated: ${new Date().toISOString()}`,
    ``,
  ];
  if (miss.length === 0) {
    lines.push("All cases match. TS `packMulti` is bit-identical to py3dbp.");
  } else {
    lines.push(`## First ${Math.min(50, miss.length)} mismatches`);
    for (const m of miss.slice(0, 50)) {
      lines.push(`### case ${m.case.id}`);
      lines.push("```json");
      lines.push(JSON.stringify(m.case, null, 2));
      lines.push("```");
      lines.push(
        `py: fitted=${m.py.fitted_count} unfit=${m.py.unfit_count} util=${m.py.utilization_pct}`,
      );
      lines.push(
        `ts: fitted=${m.ts.fitted_count} unfit=${m.ts.unfit_count} util=${m.ts.utilization_pct}`,
      );
      lines.push(`diffs: ${m.diffs.join("; ")}`);
      lines.push("");
    }
  }
  writeFileSync(out, lines.join("\n"));
  console.log(`Report: ${out}`);
  console.log(
    `matches=${cases.length - miss.length}/${cases.length} mismatches=${miss.length}`,
  );
  if (miss.length > 0) process.exit(1);
})();
