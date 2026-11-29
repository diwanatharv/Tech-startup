import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface ChoiceRowProps {
  title: string;
  description: string;
  selected: boolean;
  onSelect: () => void;
  glyph?: ReactNode;
}

/**
 * One option in a pick-one list. Rest: milk name, lilac-text description.
 * Hover: control fill. Selected: lime fill, on-accent text and a checkmark,
 * so the choice never depends on colour alone.
 */
export function ChoiceRow({ title, description, selected, onSelect, glyph }: ChoiceRowProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={cn(
        "key group w-full min-h-[44px] flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-left",
        selected ? "bg-lime text-on-accent" : "bg-control text-milk hover:bg-control-selected",
      )}
    >
      {glyph ? (
        <span
          aria-hidden
          className={cn("shrink-0", selected ? "text-on-accent" : "text-lilac")}
        >
          {glyph}
        </span>
      ) : null}
      <span className="flex-1 min-w-0 flex flex-col gap-px">
        <span className="text-[13.5px] font-bold leading-[1.2] truncate">{title}</span>
        <span
          className={cn(
            "text-[11px] font-medium leading-[1.2] tabular truncate",
            selected ? "text-on-accent-62" : "text-lilac-text",
          )}
        >
          {description}
        </span>
      </span>
      {selected ? (
        <svg viewBox="0 0 12 10" className="h-2.5 w-3 shrink-0" aria-hidden>
          <path
            d="M1 5.2 4.3 8.5 11 1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : null}
    </button>
  );
}
