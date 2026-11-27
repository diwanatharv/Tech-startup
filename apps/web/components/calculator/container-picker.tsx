"use client";

import type { ContainerType } from "@packing-app/types";
import { Card } from "@/components/ui/card";
import { CONTAINER_ORDER, CONTAINER_PRESETS } from "@/lib/containers";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

interface ContainerPickerProps {
  value: ContainerType;
  onValueChange: (value: ContainerType) => void;
}

function ContainerGlyph() {
  return (
    <svg
      viewBox="0 0 24 16"
      className="h-3.5 w-5 text-muted-foreground shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      aria-hidden
    >
      <rect x="1" y="2" width="22" height="12" rx="1" />
      <path d="M1 5h22M1 11h22" />
    </svg>
  );
}

export function ContainerPicker({ value, onValueChange }: ContainerPickerProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
      {CONTAINER_ORDER.map((key) => {
        const active = key === value;
        const preset = CONTAINER_PRESETS[key];
        return (
          <button
            key={key}
            type="button"
            onClick={() => onValueChange(key)}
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
                <div className="text-sm font-medium">{strings.container[key]}</div>
                <ContainerGlyph />
              </div>
              <div className="text-[11px] text-muted-foreground mt-1 tabular-nums">
                {preset.l} × {preset.w} × {preset.h} cm
              </div>
              <div className="text-[11px] text-subtle-foreground mt-0.5 tabular-nums">
                {((preset.l * preset.w * preset.h) / 1_000_000).toFixed(1)} m³
              </div>
            </Card>
          </button>
        );
      })}
    </div>
  );
}
