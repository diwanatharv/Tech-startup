#!/usr/bin/env tsx
/**
 * Parity runner. Runs every seeded case through the Python reference engine
 * and the TS engine, writes a diff report to reports/, exits 1 on mismatch.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pack, type Container, type Item, type PackResult } from "../src/index.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COUNT = Number(process.argv[2] ?? 500);
const SEED = String(process.argv[3] ?? "loadplot-parity-v1");

// Must mirror apps/api/app/containers.py.
const CONTAINER_PRESETS: Record<string, Container> = {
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
  container: { type: string };
}

function generateCases(): Case[] {
  const gen = spawnSync(
    process.execPath,
    [path.join(__dirname, "generate-cases.mjs"), String(COUNT), SEED],
    { encoding: "utf8", maxBuffer: 1024 * 1024 * 512 },
  );
  if (gen.status !== 0) {
    console.error("generate-cases failed", gen.stderr);
    process.exit(2);
  }
  return JSON.parse(gen.stdout);
}

function runPython(cases: Case[]): Promise<PackResult[]> {
  const pythonBin = path.resolve(
    __dirname,
    "../../../apps/api/.venv/bin/python",
  );
  const runner = path.join(__dirname, "run_python.py");
  return new Promise((resolve, reject) => {
    const proc = spawn(pythonBin, [runner], { stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    proc.stdout.on("data", (b: Buffer) => (out += b.toString()));
    proc.stderr.on("data", (b: Buffer) => (err += b.toString()));
    proc.on("close", (code) => {
      if (code !== 0) {
        reject(new Error(`python exited ${code}: ${err}`));
        return;
      }
      const lines = out.split("\n").filter(Boolean);
      resolve(lines.map((l) => JSON.parse(l)));
    });
    proc.stdin.write(JSON.stringify(cases));
    proc.stdin.end();
  });
}

function runTypescript(cases: Case[]): PackResult[] {
  return cases.map((c) => {
    const container = CONTAINER_PRESETS[c.container.type];
    return pack(c.items, container);
  });
}

function diffPair(py: PackResult, ts: PackResult): string[] {
  const diffs: string[] = [];
  if (py.fitted_count !== ts.fitted_count)
    diffs.push(`fitted_count py=${py.fitted_count} ts=${ts.fitted_count}`);
  if (py.unfit_count !== ts.unfit_count)
    diffs.push(`unfit_count py=${py.unfit_count} ts=${ts.unfit_count}`);
  if (py.utilization_pct !== ts.utilization_pct)
    diffs.push(
      `utilization_pct py=${py.utilization_pct} ts=${ts.utilization_pct}`,
    );
  if (py.placements.length !== ts.placements.length) {
    diffs.push(
      `placements.length py=${py.placements.length} ts=${ts.placements.length}`,
    );
    return diffs;
  }
  const keys = ["item_name", "x", "y", "z", "l", "w", "h", "rotation"] as const;
  for (let i = 0; i < py.placements.length; i++) {
    for (const k of keys) {
      const a = py.placements[i][k];
      const b = ts.placements[i][k];
      if (a !== b) {
        diffs.push(`placements[${i}].${k} py=${a} ts=${b}`);
        return diffs;
      }
    }
  }
  return diffs;
}

(async () => {
  const cases = generateCases();
  console.log(`Generated ${cases.length} cases (seed=${SEED})`);
  console.log("Running Python reference…");
  const pyResults = await runPython(cases);
  console.log("Running TypeScript engine…");
  const tsResults = runTypescript(cases);

  if (pyResults.length !== tsResults.length) {
    console.error(
      `length mismatch py=${pyResults.length} ts=${tsResults.length}`,
    );
    process.exit(2);
  }

  const mismatches = [];
  for (let i = 0; i < cases.length; i++) {
    const d = diffPair(pyResults[i], tsResults[i]);
    if (d.length)
      mismatches.push({
        case: cases[i],
        py: pyResults[i],
        ts: tsResults[i],
        diffs: d,
      });
  }

  const outDir = path.resolve(__dirname, "../../../reports");
  mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const outPath = path.join(outDir, `engine-parity-${stamp}.md`);

  const lines = [
    `# Engine parity report`,
    ``,
    `- seed: \`${SEED}\``,
    `- cases: ${cases.length}`,
    `- matches: ${cases.length - mismatches.length}`,
    `- mismatches: ${mismatches.length}`,
    `- generated: ${new Date().toISOString()}`,
    ``,
  ];
  if (mismatches.length === 0) {
    lines.push(
      `All cases match. TS engine is bit-identical to the Python reference for this sample.`,
    );
  } else {
    lines.push(`## First ${Math.min(50, mismatches.length)} mismatches`);
    lines.push(``);
    for (const m of mismatches.slice(0, 50)) {
      lines.push(`### case ${m.case.id}`);
      lines.push("```json");
      lines.push(JSON.stringify(m.case, null, 2));
      lines.push("```");
      lines.push(
        `py: fitted=${m.py.fitted_count} unfit=${m.py.unfit_count} util=${m.py.utilization_pct} placements=${m.py.placements.length}`,
      );
      lines.push(
        `ts: fitted=${m.ts.fitted_count} unfit=${m.ts.unfit_count} util=${m.ts.utilization_pct} placements=${m.ts.placements.length}`,
      );
      lines.push(`diffs: ${m.diffs.join("; ")}`);
      lines.push(``);
    }
  }
  writeFileSync(outPath, lines.join("\n"));
  console.log(`Report: ${outPath}`);
  console.log(
    `matches=${cases.length - mismatches.length}/${cases.length} mismatches=${mismatches.length}`,
  );
  if (mismatches.length > 0) process.exit(1);
})();
