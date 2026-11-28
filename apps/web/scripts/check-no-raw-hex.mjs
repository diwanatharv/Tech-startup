#!/usr/bin/env node
/**
 * CI gate: block raw hex colors (#rgb or #rrggbb) in React component files.
 * Theme tokens must flow through CSS variables so dark mode can cascade.
 *
 * Allowed:
 *   - lib/theme-tokens.ts (canonical token map)
 *   - app/globals.css (variable definitions)
 *   - components/brand.tsx (favicon SVG; brand mark keeps literal orange)
 *
 * Fails CI with a list of offenders otherwise.
 */

import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";

const ALLOWLIST = new Set([
  "lib/theme-tokens.ts",
  "lib/theme-tokens.test.ts",
  "app/globals.css",
  "components/brand.tsx",
  "components/favicon.tsx",
  // Bootstrap: inline no-FOUC script + PWA manifest + design-token showcase.
  "app/layout.tsx",
  "app/manifest.ts",
  "app/design/page.tsx",
  // Item/box colours are *data*, not UI chrome — they identify SKUs in the
  // manifest and 3D view, and stay the same in light and dark mode per brief.
  "components/calculator/item-rows.tsx",
  "components/calculator/layer-top-down.tsx",
  // The 3D stage keeps its dark palette in both modes per brief §4.
  "components/three/container-viewer.tsx",
]);

// Hex pattern. Matches "#F4F2EE" / "#fff" / "#0E1116"; excludes anchors + ids.
const HEX = /#[0-9A-Fa-f]{3}(?:[0-9A-Fa-f]{3})?\b/;

// Walk the TS/TSX files inside `apps/web/components/` and `apps/web/app/`.
const WHERE = ["components", "app"];
const files = execSync(
  `git ls-files ${WHERE.map((w) => `'${w}/*.ts' '${w}/*.tsx'`).join(" ")}`,
  { cwd: process.cwd(), encoding: "utf8" },
)
  .split("\n")
  .map((s) => s.trim())
  .filter(Boolean);

const offenders = [];
for (const rel of files) {
  if (ALLOWLIST.has(rel)) continue;
  const src = readFileSync(rel, "utf8");
  src.split("\n").forEach((line, i) => {
    if (
      HEX.test(line) &&
      // Allow the item-color palette in `item-rows.tsx`, viewer, and layer-top-down.
      !line.includes("// token-literal-ok")
    ) {
      // Skip hex-looking fragments inside CSS vars.
      if (line.includes("var(--")) return;
      offenders.push(`${rel}:${i + 1}  ${line.trim()}`);
    }
  });
}

if (offenders.length > 0) {
  console.error("Raw hex colors found in component files:");
  for (const o of offenders) console.error("  " + o);
  console.error(
    "\nUse a CSS variable (`var(--token-name)`) or add `// token-literal-ok` on an intentional palette line.",
  );
  process.exit(1);
}

console.log(`✓ no raw hex colours in ${files.length} component/app files`);
