"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TabOption<T extends string> {
  value: T;
  label: string;
}

export interface TabsProps<T extends string> {
  value: T;
  onValueChange: (value: T) => void;
  options: readonly TabOption<T>[];
  ariaLabel?: string;
  className?: string;
}

/*
 * Segmented control: a `control` track (7px) with the selected segment in
 * `control-selected` (6px). A 1px divider separates unselected neighbours
 * and disappears beside the selection.
 */
export function Tabs<T extends string>({
  value,
  onValueChange,
  options,
  ariaLabel,
  className,
}: TabsProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn("inline-flex items-center rounded-track bg-control", className)}
    >
      {options.map((option, i) => {
        const active = option.value === value;
        const prevActive = i > 0 && options[i - 1].value === value;
        return (
          <React.Fragment key={option.value}>
            {i > 0 ? (
              <span
                aria-hidden
                className={cn(
                  "h-3.5 w-px shrink-0",
                  active || prevActive ? "bg-transparent" : "bg-segment-divider",
                )}
              />
            ) : null}
            <button
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onValueChange(option.value)}
              className={cn(
                "min-w-[44px] h-7 px-3 text-[13px] rounded-md text-milk transition-colors",
                active ? "bg-control-selected font-semibold" : "font-normal hover:text-lilac",
              )}
            >
              {option.label}
            </button>
          </React.Fragment>
        );
      })}
    </div>
  );
}
