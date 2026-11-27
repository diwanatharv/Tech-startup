"use client";

import type { PackResult } from "@packing-app/types";
import { cn } from "@/lib/utils";

const ITEM_COLORS = [
  "#56B4E9",
  "#009E73",
  "#F0E442",
  "#0072B2",
  "#D55E00",
  "#CC79A7",
  "#E69F00",
  "#8CD17D",
  "#B6992D",
  "#499894",
  "#A0CBE8",
  "#FF9D9A",
];

function nameToColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return ITEM_COLORS[Math.abs(hash) % ITEM_COLORS.length];
}

interface Props {
  result: PackResult | null;
  focusName: string | null;
  onFocus: (name: string | null) => void;
}

/** Group placements by item_name; one row per SKU with colour swatch. */
export function ItemRows({ result, focusName, onFocus }: Props) {
  if (!result || result.placements.length === 0) return null;

  const groups = new Map<
    string,
    { count: number; l: number; w: number; h: number }
  >();
  for (const p of result.placements) {
    const g = groups.get(p.item_name);
    if (g) {
      g.count += 1;
    } else {
      groups.set(p.item_name, { count: 1, l: p.l, w: p.w, h: p.h });
    }
  }

  const rows = Array.from(groups.entries());
  return (
    <div className="mt-4 space-y-1.5">
      <div className="section-label">Items</div>
      <ul className="rounded-md border border-steel-200 divide-y divide-steel-200 overflow-hidden">
        {rows.map(([name, g], i) => {
          const active = focusName === name;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => onFocus(active ? null : name)}
                className={cn(
                  "w-full flex items-center gap-2 px-3 py-2 text-left transition-colors",
                  active ? "bg-steel-100" : "hover:bg-steel-100/60",
                )}
                aria-pressed={active}
              >
                <span className="w-5 shrink-0 text-center text-[11px] font-mono text-steel-500">
                  {i + 1}
                </span>
                <span
                  className="h-4 w-4 rounded-sm border border-steel-300 shrink-0"
                  style={{ background: nameToColor(name) }}
                  aria-hidden
                />
                <span className="flex-1 min-w-0 text-sm text-ink truncate">
                  {name}
                </span>
                <span className="text-[11px] font-mono tabular text-steel-500 shrink-0">
                  {g.l.toFixed(0)}×{g.w.toFixed(0)}×{g.h.toFixed(0)}
                </span>
                <span className="text-[11px] font-mono tabular text-steel-700 shrink-0 w-10 text-right">
                  ×{g.count}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
