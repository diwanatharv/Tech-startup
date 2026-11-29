"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Feature {
  digit: string;
  name: string;
  says: string;
}

const FEATURES: Feature[] = [
  {
    digit: "1",
    name: "Slice",
    says: "Drag the layer slider to look inside the load, one layer at a time.",
  },
  {
    digit: "2",
    name: "Play",
    says: "Step through the loading order, box by box.",
  },
  {
    digit: "3",
    name: "Rotate",
    says: "On trucks, let pallets turn for the best fit, or keep the long side along the trailer.",
  },
  {
    digit: "4",
    name: "Ti × Hi",
    says: "Boxes per layer and layers per pallet, for EUR and US pallets.",
  },
  {
    digit: "5",
    name: "LDM",
    says: "Loading metres for EU trailers, worked out as you type.",
  },
  {
    digit: "6",
    name: "Print",
    says: "A plot sheet for the loading bay: the plan, the counts and a title block.",
  },
  {
    digit: "7",
    name: "Share",
    says: "The whole plan lives in the link. Paste it into an email.",
  },
  {
    digit: "8",
    name: "⌘K",
    says: "Every view and action from the keyboard. Press ⌘K inside a calculator.",
  },
];

const IDLE = "Press 1 to 8, or click a key.";

function isTyping(el: EventTarget | null): boolean {
  return (
    el instanceof HTMLElement &&
    (el.isContentEditable ||
      ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName))
  );
}

export function FeatureKeys() {
  const [active, setActive] = useState<Feature | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target)) return;
      const f = FEATURES.find((x) => x.digit === e.key);
      if (f) setActive(f);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="rounded-xl bg-surface p-5 md:p-6">
      {/* The notch: pure black so it reads as hardware, like a display strip. */}
      <div
        className="mx-auto flex items-center gap-3 min-h-[56px] max-w-xl rounded-[28px] bg-black px-5 py-3 shadow-menu"
        aria-live="polite"
      >
        <span
          className={cn(
            "h-2.5 w-2.5 shrink-0 rounded-full",
            active ? "bg-lime" : "bg-white/30",
          )}
          aria-hidden
        />
        <p
          key={active?.digit ?? "idle"}
          className="rise text-[13px] font-semibold leading-snug text-white"
        >
          {active ? (
            <>
              <span className="text-lime">{active.name}.</span> {active.says}
            </>
          ) : (
            <span className="text-white/50">{IDLE}</span>
          )}
        </p>
      </div>

      {/* Two staggered rows, like a real keyboard. */}
      <div className="mt-6 space-y-2 sm:space-y-2.5">
        {[FEATURES.slice(0, 4), FEATURES.slice(4)].map((row, r) => (
          <div
            key={r}
            className={cn(
              "grid grid-cols-4 gap-2 sm:gap-2.5",
              r === 0 ? "sm:pr-[6%]" : "sm:pl-[6%]",
            )}
          >
            {row.map((f) => (
              <button
                key={f.digit}
                type="button"
                aria-pressed={active?.digit === f.digit}
                onClick={() => setActive(f)}
                className={cn(
                  "key relative flex flex-col justify-between aspect-[5/4] sm:aspect-[4/3] rounded-[14px] p-2.5 sm:p-3 text-left",
                  active?.digit === f.digit
                    ? "bg-lilac-fill text-on-accent"
                    : "bg-control text-milk hover:bg-control-selected",
                )}
              >
                <span
                  className={cn(
                    "text-[11px] font-semibold tabular",
                    active?.digit === f.digit
                      ? "text-on-accent-62"
                      : "text-lilac-text",
                  )}
                >
                  {f.digit}
                </span>
                <span className="text-[13px] sm:text-[15px] font-bold leading-tight">
                  {f.name}
                </span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
