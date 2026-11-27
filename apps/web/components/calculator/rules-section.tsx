"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export interface Rules {
  maxHeightCm: number | null;
  maxWeightKg: number | null;
  allowRotation: boolean;
  keepTogether: boolean;
}

interface Props {
  value: Rules;
  onChange: (v: Rules) => void;
}

export function RulesSection({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const activeCount =
    (value.maxHeightCm ? 1 : 0) +
    (value.maxWeightKg ? 1 : 0) +
    (value.allowRotation ? 0 : 1) +
    (value.keepTogether ? 1 : 0);

  return (
    <div className="border-t border-steel-200 -mx-4 px-4 pt-3 mt-1">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-left"
        aria-expanded={open}
      >
        <span className="section-label">Rules</span>
        <span className="text-xs text-steel-500 flex items-center gap-1.5">
          {activeCount > 0 ? (
            <span className="h-4 min-w-4 inline-flex items-center justify-center px-1 text-[10px] rounded-chip bg-orange-700 text-white font-medium">
              {activeCount}
            </span>
          ) : (
            <span>No limits set</span>
          )}
          <svg
            viewBox="0 0 16 16"
            className={cn("h-3 w-3 transition-transform", open && "rotate-180")}
            fill="currentColor"
          >
            <path d="M3 6l5 5 5-5H3z" />
          </svg>
        </span>
      </button>
      {open ? (
        <div className="mt-3 space-y-3">
          <NumberRule
            label="Max load height"
            unit="cm"
            value={value.maxHeightCm}
            placeholder="No limit"
            onChange={(v) => onChange({ ...value, maxHeightCm: v })}
          />
          <NumberRule
            label="Max weight"
            unit="kg"
            value={value.maxWeightKg}
            placeholder="No limit"
            onChange={(v) => onChange({ ...value, maxWeightKg: v })}
          />
          <Toggle
            label="Allow rotation"
            hint="Try 90° orientations"
            value={value.allowRotation}
            onChange={(v) => onChange({ ...value, allowRotation: v })}
          />
          <Toggle
            label="Keep same type together"
            hint="Group identical boxes"
            value={value.keepTogether}
            onChange={(v) => onChange({ ...value, keepTogether: v })}
          />
          <p className="text-[11px] text-steel-500">
            Weight and height limits are applied in the next engine release. The
            toggles are saved to the share link.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function NumberRule({
  label,
  unit,
  value,
  placeholder,
  onChange,
}: {
  label: string;
  unit: string;
  value: number | null;
  placeholder: string;
  onChange: (v: number | null) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-ink">{label}</span>
      <div className="relative w-32">
        <input
          type="number"
          inputMode="decimal"
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(e) => {
            const n = Number(e.target.value);
            onChange(e.target.value === "" || !Number.isFinite(n) ? null : n);
          }}
          className="h-9 w-full rounded-md border border-steel-200 bg-surface pl-3 pr-10 text-sm font-mono tabular focus:outline-none focus:ring-2 focus:ring-select"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-steel-500">
          {unit}
        </span>
      </div>
    </div>
  );
}

function Toggle({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 cursor-pointer">
      <span className="flex-1">
        <span className="text-sm text-ink block">{label}</span>
        {hint ? (
          <span className="text-[11px] text-steel-500 block">{hint}</span>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={cn(
          "relative h-5 w-9 rounded-full border transition-colors",
          value
            ? "bg-orange-700 border-orange-700"
            : "bg-steel-100 border-steel-200",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform shadow",
            value ? "translate-x-4" : "translate-x-0.5",
          )}
        />
      </button>
    </label>
  );
}
