"use client";

import type { PackResult } from "@packing-app/types";
import { KeycapSwatch } from "@/components/keycap-swatch";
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

export function nameToColor(name: string): string {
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
      <ul className="space-y-1.5">
        {rows.map(([name, g], i) => {
          const active = focusName === name;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => onFocus(active ? null : name)}
                className={cn(
                  "key group w-full flex items-center gap-2.5 h-11 px-2.5 rounded-lg text-left",
                  active ? "bg-lime text-on-accent" : "bg-control text-milk hover:bg-control-selected",
                )}
                aria-pressed={active}
              >
                <span className="w-4 shrink-0 text-center text-[11px] font-semibold tabular text-lilac-text group-aria-pressed:text-on-accent-62">
                  {i + 1}
                </span>
                <KeycapSwatch colour={nameToColor(name)} size={24} />
                <span className="flex-1 min-w-0 text-[13.5px] font-bold truncate">
                  {name}
                </span>
                <span className="text-[11px] font-medium tabular text-lilac-text group-aria-pressed:text-on-accent-62 shrink-0">
                  {g.l.toFixed(0)}×{g.w.toFixed(0)}×{g.h.toFixed(0)}
                </span>
                <span className="text-[11px] font-semibold tabular text-lilac group-aria-pressed:text-on-accent shrink-0 w-10 text-right">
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
