"use client";

/**
 * Generic preset picker — replaces the container-only ContainerPicker.
 * Renders a grid of selectable cards from any list of `SpacePreset`.
 */

import { Card } from "@/components/ui/card";
import type { SpacePreset } from "@/lib/presets";
import { cn } from "@/lib/utils";

interface SpacePickerProps {
  value: string;
  presets: Record<string, SpacePreset>;
  order: string[];
  onValueChange: (id: string) => void;
  /** Render override for a card's glyph icon. Optional — default omits it. */
  renderGlyph?: (id: string) => React.ReactNode;
  /** Show deck-height row (pallets). Default false. */
  showDeckHeight?: boolean;
}

export function SpacePicker({
  value,
  presets,
  order,
  onValueChange,
  renderGlyph,
  showDeckHeight = false,
}: SpacePickerProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {order.map((id) => {
        const p = presets[id];
        if (!p) return null;
        const active = id === value;
        const cbm = (p.l * p.w * p.h) / 1_000_000;
        return (
          <button
            key={id}
            type="button"
            onClick={() => onValueChange(id)}
            className="text-left"
            aria-pressed={active}
          >
            <Card
              className={cn(
                "p-3 cursor-pointer h-full",
                active
                  ? "border-primary bg-surface-2 ring-1 ring-primary/50"
                  : "hover:bg-surface-2 hover:border-border-strong",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-medium">{p.name}</div>
                {renderGlyph ? renderGlyph(id) : null}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1 tabular-nums">
                {p.l} × {p.w} × {p.h} cm
              </div>
              <div className="text-[11px] text-subtle-foreground mt-0.5 tabular-nums">
                {cbm.toFixed(1)} m³
                {p.max_payload_kg ? (
                  <span className="ml-1">
                    · {p.max_payload_kg.toLocaleString()} kg
                  </span>
                ) : null}
              </div>
              {showDeckHeight && p.deck_height_cm ? (
                <div className="text-[10px] text-subtle-foreground mt-0.5 tabular-nums">
                  deck {p.deck_height_cm} cm
                </div>
              ) : null}
            </Card>
          </button>
        );
      })}
    </div>
  );
}
