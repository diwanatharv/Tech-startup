"use client";

import { Tabs } from "@/components/ui/tabs";
import { strings } from "@/lib/strings";
import type { Units } from "@/lib/units";

interface UnitsToggleProps {
  value: Units;
  onValueChange: (value: Units) => void;
}

const UNITS_OPTIONS = [
  { value: "cm" as const, label: "cm" },
  { value: "in" as const, label: "in" },
];

export function UnitsToggle({ value, onValueChange }: UnitsToggleProps) {
  return (
    <Tabs
      value={value}
      onValueChange={onValueChange}
      options={UNITS_OPTIONS}
      ariaLabel={strings.form.unitsAriaLabel}
    />
  );
}
