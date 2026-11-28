#!/usr/bin/env tsx
/**
 * Prove the Python `_grid_pack` refactor changed nothing that matters.
 *
 * Runs every generated case through the LEGACY (pre-refactor) Python engine
 * and the NEW (current) Python engine. The accuracy contract per the user:
 *
 *   - `fitted_count` and `unfit_count` must match exactly.
 *   - Position coordinates (x, y, z, l, w, h) may differ by at most 0.001 mm,
 *     i.e. `|new - legacy| ≤ 0.0001 cm`. This covers legacy's raw-float output
 *     like 437.40000000000003 cm vs new's clean 437.4 cm.
 *   - `utilization_pct` is the 2 dp display value; a 0.01 pp drift is allowed
 *     here (legacy drifted via raw float; new uses explicit rounding).
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { PackResult } from "../src/index.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COUNT = Number(process.argv[2] ?? 500);
const SEED = String(process.argv[3] ?? "legacy-vs-new");

const POS_TOL_CM = 0.0001; // = 0.001 mm
const UTIL_TOL_PP = 0.01; // 1 cent of a percentage point

interface Case {
  id: number | string;
  seed: string;
  items: { name: string; l: number; w: number; h: number; qty: number }[];
  container: { type: string };
}

function generate(): Case[] {
  const gen = spawnSync(
    process.execPath,
    [path.join(__dirname, "generate-cases.mjs"), String(COUNT), SEED],
    { encoding: "utf8", maxBuffer: 1024 * 1024 * 512 },
  );
  if (gen.status !== 0) throw new Error(gen.stderr);
  return JSON.parse(gen.stdout);
}

function runPython(
  script: string,
  cases: Case[],
): Promise<PackResult[]> {
  const pythonBin = path.resolve(__dirname, "../../../apps/api/.venv/bin/python");
  return new Promise((resolve, reject) => {
    const proc = spawn(pythonBin, [script], { stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    proc.stdout.on("data", (b: Buffer) => (out += b.toString()));
    proc.stderr.on("data", (b: Buffer) => (err += b.toString()));
    proc.on("close", (code) => {
      if (code !== 0) return reject(new Error(`exit ${code}: ${err}`));
      resolve(
        out.split("\n").filter(Boolean).map((l) => JSON.parse(l)),
      );
    });
    proc.stdin.write(JSON.stringify(cases));
    proc.stdin.end();
  });
}

function diff(legacy: PackResult, now: PackResult): string[] {
  const d: string[] = [];
  if (legacy.fitted_count !== now.fitted_count)
    d.push(`fitted_count legacy=${legacy.fitted_count} new=${now.fitted_count}`);
  if (legacy.unfit_count !== now.unfit_count)
    d.push(`unfit_count legacy=${legacy.unfit_count} new=${now.unfit_count}`);
  if (Math.abs(legacy.utilization_pct - now.utilization_pct) > UTIL_TOL_PP)
    d.push(
      `utilization_pct legacy=${legacy.utilization_pct} new=${now.utilization_pct}`,
    );
  if (legacy.placements.length !== now.placements.length) {
    d.push(
      `placements.length legacy=${legacy.placements.length} new=${now.placements.length}`,
    );
    return d;
  }
  const keys = ["x", "y", "z", "l", "w", "h"] as const;
  for (let i = 0; i < legacy.placements.length; i++) {
    for (const k of keys) {
      const a = legacy.placements[i][k];
      const b = now.placements[i][k];
      if (Math.abs(a - b) > POS_TOL_CM) {
        d.push(
          `placements[${i}].${k} legacy=${a} new=${b} (diff ${Math.abs(a - b)})`,
        );
        return d;
      }
    }
    if (legacy.placements[i].item_name !== now.placements[i].item_name) {
      d.push(`placements[${i}].item_name mismatch`);
      return d;
    }
    if (legacy.placements[i].rotation !== now.placements[i].rotation) {
      d.push(`placements[${i}].rotation mismatch`);
      return d;
    }
  }
  return d;
}

(async () => {
  const cases = generate();
  console.log(`Generated ${cases.length} cases (seed=${SEED})`);
  console.log("Running legacy Python…");
  const legacy = await runPython(path.join(__dirname, "run_python_legacy.py"), cases);
  console.log("Running new Python…");
  const now = await runPython(path.join(__dirname, "run_python.py"), cases);
  if (legacy.length !== now.length || legacy.length !== cases.length) {
    console.error("count mismatch");
    process.exit(2);
  }
  const miss: {
    case: Case;
    legacy: PackResult;
    now: PackResult;
    diffs: string[];
  }[] = [];
  for (let i = 0; i < cases.length; i++) {
    const d = diff(legacy[i], now[i]);
    if (d.length)
      miss.push({ case: cases[i], legacy: legacy[i], now: now[i], diffs: d });
  }
  const dir = path.resolve(__dirname, "../../../reports");
  mkdirSync(dir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const out = path.join(dir, `python-legacy-vs-new-${stamp}.md`);
  const lines = [
    `# Python legacy vs refactor`,
    ``,
    `- seed: \`${SEED}\``,
    `- cases: ${cases.length}`,
    `- matches (within tolerance): ${cases.length - miss.length}`,
    `- mismatches: ${miss.length}`,
    `- position tolerance: ${POS_TOL_CM} cm (= 0.001 mm)`,
    `- utilization tolerance: ${UTIL_TOL_PP} pp (display display-only drift)`,
    `- generated: ${new Date().toISOString()}`,
    ``,
  ];
  if (miss.length === 0) {
    lines.push(
      `Every case agrees on fitted_count and unfit_count. Positions and utilization are within the stated tolerances. The Python rewrite is counting-equivalent.`,
    );
  } else {
    lines.push(`## First ${Math.min(50, miss.length)} mismatches`);
    for (const m of miss.slice(0, 50)) {
      lines.push(`### case ${m.case.id}`);
      lines.push("```json");
      lines.push(JSON.stringify(m.case, null, 2));
      lines.push("```");
      lines.push(
        `legacy: fitted=${m.legacy.fitted_count} unfit=${m.legacy.unfit_count} util=${m.legacy.utilization_pct}`,
      );
      lines.push(
        `new:    fitted=${m.now.fitted_count} unfit=${m.now.unfit_count} util=${m.now.utilization_pct}`,
      );
      lines.push(`diffs: ${m.diffs.join("; ")}`);
      lines.push(``);
    }
  }
  writeFileSync(out, lines.join("\n"));
  console.log(`Report: ${out}`);
  console.log(
    `matches=${cases.length - miss.length}/${cases.length} mismatches=${miss.length}`,
  );
  if (miss.length > 0) process.exit(1);
})();
