"use client";

import { cn } from "@/lib/utils";

export interface Preset {
  label: string;
  l: number;
  w: number;
  h: number;
  qty: number;
}

const PRESETS: Preset[] = [
  { label: "Shoe box", l: 35, w: 20, h: 13, qty: 500 },
  { label: "Standard carton", l: 40, w: 30, h: 25, qty: 500 },
  { label: "Wine case", l: 36, w: 28, h: 32, qty: 300 },
  { label: "Pallet-friendly", l: 60, w: 40, h: 40, qty: 200 },
  { label: "Moving box", l: 46, w: 46, h: 46, qty: 150 },
];

interface QuickStartProps {
  onPick: (preset: Preset) => void;
  activeLabel?: string;
}

export function QuickStart({ onPick, activeLabel }: QuickStartProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {PRESETS.map((p) => {
        const active = p.label === activeLabel;
        return (
          <button
            key={p.label}
            type="button"
            onClick={() => onPick(p)}
            className={cn(
              "text-xs px-2.5 py-1 rounded-full border transition-colors",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
              active
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-surface-1 text-muted-foreground hover:text-foreground hover:bg-surface-2",
            )}
            aria-pressed={active}
          >
            {p.label}
          </button>
        );
      })}
    </div>
  );
}

export { PRESETS };
