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
    <div className="pt-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-left"
        aria-expanded={open}
      >
        <span className="section-label">Rules</span>
        <span className="text-[12px] font-semibold text-lilac flex items-center gap-1.5">
          {activeCount > 0 ? (
            <span className="h-[18px] min-w-[18px] inline-flex items-center justify-center px-1.5 text-[11px] rounded-chip bg-lime text-on-accent font-bold tabular">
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
          className="h-9 w-full rounded-md bg-control pl-3 pr-10 text-[13.5px] text-milk tabular placeholder:text-lilac-text"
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
        <span className="text-[13.5px] font-semibold text-milk block">{label}</span>
        {hint ? (
          <span className="text-[11.5px] font-medium text-lilac-text block mt-[3px]">{hint}</span>
        ) : null}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={cn(
          "relative h-[21px] w-9 shrink-0 rounded-chip transition-colors shadow-[inset_0_0_0_1px_var(--key-edge)]",
          value ? "bg-lime" : "bg-plum3",
        )}
      >
        <span
          className={cn(
            "absolute top-[2.5px] left-[2.5px] h-4 w-4 rounded-full transition-[transform,background-color] duration-[250ms] ease-spring",
            value ? "translate-x-[15px] bg-on-accent" : "translate-x-0 bg-lilac",
          )}
        />
      </button>
    </label>
  );
}
