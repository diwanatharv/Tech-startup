"use client";

/**
 * Generic preset picker — replaces the container-only ContainerPicker.
 * Renders a pick-one list of rows from any list of `SpacePreset`.
 */

import { ChoiceRow } from "@/components/choice-row";
import type { SpacePreset } from "@/lib/presets";

interface SpacePickerProps {
  value: string;
  presets: Record<string, SpacePreset>;
  order: string[];
  onValueChange: (id: string) => void;
  /** Render override for a row's glyph icon. Optional — default omits it. */
  renderGlyph?: (id: string) => React.ReactNode;
  /** Append the deck height to the description (pallets). Default false. */
  showDeckHeight?: boolean;
  ariaLabel?: string;
}

function describe(p: SpacePreset, showDeckHeight: boolean): string {
  const parts = [`${p.l} × ${p.w} × ${p.h} cm`, `${((p.l * p.w * p.h) / 1_000_000).toFixed(1)} m³`];
  if (p.max_payload_kg) parts.push(`${p.max_payload_kg.toLocaleString()} kg`);
  if (showDeckHeight && p.deck_height_cm) parts.push(`deck ${p.deck_height_cm} cm`);
  return parts.join(" · ");
}

export function SpacePicker({
  value,
  presets,
  order,
  onValueChange,
  renderGlyph,
  showDeckHeight = false,
  ariaLabel,
}: SpacePickerProps) {
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="space-y-0.5 -mx-2.5">
      {order.map((id) => {
        const p = presets[id];
        if (!p) return null;
        return (
          <ChoiceRow
            key={id}
            title={p.name}
            description={describe(p, showDeckHeight)}
            selected={id === value}
            onSelect={() => onValueChange(id)}
            glyph={renderGlyph ? renderGlyph(id) : undefined}
          />
        );
      })}
    </div>
  );
}
