#!/usr/bin/env node
/**
 * End-to-end parity runner.
 *
 *   node scripts/parity-report.mjs [count] [seed]
 *
 * Steps:
 *   1. Generate cases (seeded).
 *   2. Run through the Python reference engine via a subprocess.
 *   3. Run through the TypeScript engine in-process.
 *   4. Diff `fitted_count`, `unfit_count`, `utilization_pct` and every
 *      placement tuple. First placement mismatch per case stops that case.
 *   5. Write reports/engine-parity-<timestamp>.md and exit 1 on any mismatch.
 *
 * TS has to match Python exactly — any diff is a bug.
 */
import { spawn, spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONTAINER_PRESETS, pack } from "./engine-shim.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const COUNT = Number(process.argv[2] ?? 500);
const SEED = String(process.argv[3] ?? "loadplot-parity-v1");

function generateCases() {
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

function runPython(cases) {
  // Use the venv Python so py3dbp and Pydantic resolve.
  const pythonBin = path.resolve(
    __dirname,
    "../../../apps/api/.venv/bin/python",
  );
  const runner = path.join(__dirname, "run_python.py");
  return new Promise((resolve, reject) => {
    const proc = spawn(pythonBin, [runner], { stdio: ["pipe", "pipe", "pipe"] });
    let out = "";
    let err = "";
    proc.stdout.on("data", (b) => (out += b.toString()));
    proc.stderr.on("data", (b) => (err += b.toString()));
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

function runTypescript(cases) {
  return cases.map((c) => {
    const container = CONTAINER_PRESETS[c.container.type];
    return pack(c.items, container);
  });
}

function diffPair(c, py, ts) {
  const diffs = [];
  if (py.fitted_count !== ts.fitted_count)
    diffs.push(`fitted_count py=${py.fitted_count} ts=${ts.fitted_count}`);
  if (py.unfit_count !== ts.unfit_count)
    diffs.push(`unfit_count py=${py.unfit_count} ts=${ts.unfit_count}`);
  if (py.utilization_pct !== ts.utilization_pct)
    diffs.push(
      `utilization_pct py=${py.utilization_pct} ts=${ts.utilization_pct}`,
    );
  const n = Math.min(py.placements.length, ts.placements.length);
  for (let i = 0; i < n; i++) {
    const a = py.placements[i];
    const b = ts.placements[i];
    const keys = ["item_name", "x", "y", "z", "l", "w", "h", "rotation"];
    for (const k of keys) {
      if (a[k] !== b[k]) {
        diffs.push(`placements[${i}].${k} py=${a[k]} ts=${b[k]}`);
        break;
      }
    }
    if (diffs.length) break;
  }
  if (py.placements.length !== ts.placements.length)
    diffs.push(
      `placements.length py=${py.placements.length} ts=${ts.placements.length}`,
    );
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
    const d = diffPair(cases[i], pyResults[i], tsResults[i]);
    if (d.length) mismatches.push({ case: cases[i], py: pyResults[i], ts: tsResults[i], diffs: d });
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
    lines.push(`All cases match. TS engine is bit-identical to the Python reference for this sample.`);
  } else {
    lines.push(`## First ${Math.min(50, mismatches.length)} mismatches`);
    lines.push(``);
    for (const m of mismatches.slice(0, 50)) {
      lines.push(`### case ${m.case.id}`);
      lines.push("```json");
      lines.push(JSON.stringify(m.case, null, 2));
      lines.push("```");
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
