"use client";

import type { ContainerType } from "@packing-app/types";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { CONTAINER_ORDER, CONTAINER_PRESETS } from "@/lib/containers";
import { cn } from "@/lib/utils";

interface ContainerMenuProps {
  value: ContainerType;
  labels: Record<ContainerType, string>;
  onChange: (value: ContainerType) => void;
}

function spec(k: ContainerType): string {
  const p = CONTAINER_PRESETS[k];
  const m = (cm: number) => (cm / 100).toFixed(2);
  return `${m(p.l)} × ${m(p.w)} × ${m(p.h)} m · ${((p.l * p.w * p.h) / 1_000_000).toFixed(1)} m³`;
}

/**
 * Inline container picker for the hero sentence. The trigger takes the
 * sentence's display size; the menu is a normal-size list so options stay
 * readable. Arrow keys move, Enter picks, Escape closes.
 */
export function ContainerMenu({ value, labels, onChange }: ContainerMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    optionRefs.current[CONTAINER_ORDER.indexOf(value)]?.focus();
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open, value]);

  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }

  function onListKey(e: KeyboardEvent<HTMLDivElement>) {
    const i = optionRefs.current.findIndex((el) => el === document.activeElement);
    const last = CONTAINER_ORDER.length - 1;
    const go = (n: number) => {
      e.preventDefault();
      optionRefs.current[Math.max(0, Math.min(last, n))]?.focus();
    };
    if (e.key === "ArrowDown") go(i + 1);
    else if (e.key === "ArrowUp") go(i - 1);
    else if (e.key === "Home") go(0);
    else if (e.key === "End") go(last);
    else if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") setOpen(false);
  }

  return (
    <div ref={rootRef} className="relative inline-block align-baseline">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`Container: ${labels[value]}`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className="key key-lg inline-flex items-center gap-[0.2em] rounded-[0.2em] bg-on-accent pl-[0.25em] pr-[0.3em] text-lime hover:brightness-[1.15] aria-expanded:brightness-[1.15]"
      >
        {labels[value]}
        <svg
          aria-hidden
          viewBox="0 0 12 8"
          className={cn("w-[0.42em] transition-transform", open && "rotate-180")}
        >
          <path
            d="M1 1.5 6 6.5 11 1.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open ? (
        <div
          id={listId}
          role="listbox"
          aria-label="Container"
          onKeyDown={onListKey}
          className="rise absolute left-0 top-full z-30 mt-2 w-[min(300px,calc(100vw-2rem))] space-y-0.5 rounded-panel bg-surface p-1.5 text-left text-[13.5px] font-normal leading-normal tracking-normal shadow-menu ring-1 ring-plum3"
          style={{ "--d": "0s" } as CSSProperties}
        >
          {CONTAINER_ORDER.map((k, i) => {
            const selected = k === value;
            return (
              <button
                key={k}
                ref={(el) => {
                  optionRefs.current[i] = el;
                }}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(k);
                  close();
                }}
                className={cn(
                  "flex w-full items-center gap-2.5 min-h-[44px] rounded-lg px-2.5 py-1.5 text-left",
                  selected
                    ? "bg-lime text-on-accent"
                    : "text-milk hover:bg-control focus-visible:bg-control",
                )}
              >
                <span className="flex min-w-0 flex-1 flex-col gap-px">
                  <span className="text-[13.5px] font-bold leading-tight">{labels[k]}</span>
                  <span
                    className={cn(
                      "text-[11px] font-medium tabular",
                      selected ? "text-on-accent-62" : "text-lilac-text",
                    )}
                  >
                    {spec(k)}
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
          })}
        </div>
      ) : null}
    </div>
  );
}
