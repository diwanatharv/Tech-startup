"use client";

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
 * Segmented control as a row of keys in a plum well. The selected key is
 * latched half-down in `control-selected`.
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
      className={cn("inline-flex items-center gap-1 rounded-lg bg-paper p-1", className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "key min-w-[40px] h-7 px-2.5 text-[13px] rounded-md text-milk",
              active ? "bg-control-selected font-semibold" : "bg-control font-normal hover:text-lilac",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
