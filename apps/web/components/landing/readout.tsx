import type { CSSProperties, ReactNode } from "react";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

/** Dot grid behind every dark screen, like a plotting sheet (and Clicky's tone pad). */
export const SCREEN_DOTS: CSSProperties = {
  backgroundImage: "radial-gradient(var(--stage-grid) 1px, transparent 1.5px)",
  backgroundSize: "14px 14px",
  backgroundPosition: "7px 7px",
};

/** A dark screen with an engine answer in lime readout digits and a small diagram. */
export function ReadoutScreen({
  value,
  unit,
  visual,
  size = "md",
  className,
}: {
  value: string;
  unit?: string;
  visual?: ReactNode;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <Reveal
      className={cn(
        "theme-dark flex flex-col gap-4 rounded-[14px] bg-stage p-4",
        size === "lg" && "gap-5 p-5 md:p-6",
        className,
      )}
      style={SCREEN_DOTS}
    >
      <span className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span
          className={cn(
            "font-display font-extrabold leading-none tracking-[-0.03em] tabular text-lime [font-stretch:82%]",
            size === "lg" ? "text-[64px] md:text-[84px]" : "text-[40px]",
          )}
        >
          {value}
        </span>
        {unit ? (
          <span
            className={cn(
              "font-semibold text-lilac",
              size === "lg" ? "text-[15px]" : "text-[12px]",
            )}
          >
            {unit}
          </span>
        ) : null}
      </span>
      {visual}
    </Reveal>
  );
}

/** A dot-matrix of the answer: one lit pip per pallet or carton, in its grid. */
export function Pips({
  cols,
  rows,
  size = 16,
}: {
  cols: number;
  rows: number;
  size?: number;
}) {
  return (
    <span
      aria-hidden
      className="grid gap-[3px]"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        maxWidth: `${cols * size}px`,
      }}
    >
      {Array.from({ length: cols * rows }, (_, i) => (
        <span
          key={i}
          className="plot-drop aspect-square rounded-[2px] bg-lime"
          style={{ "--i": (i % cols) * 0.7 } as CSSProperties}
        />
      ))}
    </span>
  );
}

/** A fill meter along a trailer: loading metres used out of its length. */
export function Meter({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <span aria-hidden className="flex flex-col gap-1.5">
      <span className="relative h-3 overflow-hidden rounded-[3px] bg-plum3">
        <span
          className="plot-drop absolute inset-y-0 left-0 bg-lime"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="flex justify-between text-[10px] font-semibold tabular text-lilac-text">
        <span>0 m</span>
        <span>{max.toFixed(1)} m</span>
      </span>
    </span>
  );
}

export function ArrowGlyph() {
  return (
    <svg viewBox="0 0 12 10" className="h-2.5 w-3" aria-hidden>
      <path
        d="M1 5h9M6.5 1.5 10 5 6.5 8.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
