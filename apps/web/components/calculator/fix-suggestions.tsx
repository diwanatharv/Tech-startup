"use client";

import type { ContainerType, PackResult } from "@packing-app/types";
import { CONTAINER_ORDER, CONTAINER_PRESETS } from "@/lib/containers";

interface Props {
  result: PackResult | null;
  current: ContainerType;
  onApply: (next: ContainerType) => void;
}

/**
 * Show up to three fixes that would reduce unfit_count. Phase A: volume-based
 * — swap container preset. Real re-run per fix (brief §7.6) can come with the
 * Web Worker pass; for now we use container volume as the heuristic since the
 * grid engine is volume-bound for a single SKU.
 */
export function FixSuggestions({ result, current, onApply }: Props) {
  if (!result || result.unfit_count === 0) return null;

  // Required volume per unit = CBM used / fitted_count (if any fitted).
  const containerCm3 =
    result.container.l * result.container.w * result.container.h;
  const usedCm3 = (containerCm3 * result.utilization_pct) / 100;
  const unitCm3 =
    result.fitted_count > 0 ? usedCm3 / result.fitted_count : usedCm3;
  const totalNeeded = unitCm3 * (result.fitted_count + result.unfit_count);

  const better = CONTAINER_ORDER.filter((key) => {
    if (key === current) return false;
    const p = CONTAINER_PRESETS[key];
    return p.l * p.w * p.h >= totalNeeded;
  }).slice(0, 2);

  if (better.length === 0) return null;

  return (
    <div className="absolute bottom-10 left-3 flex flex-wrap gap-1.5 pointer-events-auto">
      {better.map((key) => {
        const p = CONTAINER_PRESETS[key];
        const label = containerLabel(key);
        return (
          <button
            key={key}
            type="button"
            onClick={() => onApply(key)}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-chip bg-stage-raised border border-stage-line text-stage-text text-[12px] hover:border-orange-700 transition-colors"
          >
            <svg viewBox="0 0 16 16" className="h-3 w-3 text-orange-600" aria-hidden>
              <path
                d="M4 8h8M8 4l4 4-4 4"
                stroke="currentColor"
                strokeWidth="1.8"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            Switch to {label}
            <span className="text-stage-muted font-mono">
              {" "}
              · {((p.l * p.w * p.h) / 1_000_000).toFixed(1)} m³
            </span>
          </button>
        );
      })}
    </div>
  );
}

function containerLabel(key: ContainerType): string {
  return {
    "20ft_standard": "20ft",
    "40ft_standard": "40ft",
    "40ft_hc": "40ft HC",
    "40ft_reefer": "40ft reefer",
    "40ft_open_top": "40ft open-top",
  }[key];
}
