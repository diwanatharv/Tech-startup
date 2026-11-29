"use client";

import type { ContainerType } from "@packing-app/types";
import { ChoiceRow } from "@/components/choice-row";
import { CONTAINER_ORDER, CONTAINER_PRESETS } from "@/lib/containers";
import { strings } from "@/lib/strings";

interface ContainerPickerProps {
  value: ContainerType;
  onValueChange: (value: ContainerType) => void;
}

function ContainerGlyph() {
  return (
    <svg viewBox="0 0 24 16" className="h-3.5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="1" y="2" width="22" height="12" rx="2" />
      <path d="M7 2v12M12 2v12M17 2v12" />
    </svg>
  );
}

export function ContainerPicker({ value, onValueChange }: ContainerPickerProps) {
  return (
    <div role="radiogroup" aria-label={strings.form.container} className="space-y-0.5 -mx-2.5">
      {CONTAINER_ORDER.map((key) => {
        const p = CONTAINER_PRESETS[key];
        const m3 = (p.l * p.w * p.h) / 1_000_000;
        return (
          <ChoiceRow
            key={key}
            title={strings.container[key]}
            description={`${p.l} × ${p.w} × ${p.h} cm · ${m3.toFixed(1)} m³`}
            selected={key === value}
            onSelect={() => onValueChange(key)}
            glyph={<ContainerGlyph />}
          />
        );
      })}
    </div>
  );
}
