"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface Command {
  id: string;
  label: string;
  hint?: string;
  keys?: string;
  run: () => void;
}

interface Props {
  open: boolean;
  onClose: () => void;
  commands: Command[];
}

export function CommandPalette({ open, onClose, commands }: Props) {
  const [q, setQ] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = commands.filter((c) =>
    c.label.toLowerCase().includes(q.toLowerCase()),
  );

  useEffect(() => {
    if (!open) return;
    setQ("");
    setCursor(0);
    setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setCursor((c) => Math.min(c + 1, filtered.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setCursor((c) => Math.max(c - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const cmd = filtered[cursor];
        if (cmd) {
          cmd.run();
          onClose();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, filtered, cursor, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-label="Command palette"
        aria-modal
        onClick={(e) => e.stopPropagation()}
        className="mx-auto mt-[12vh] max-w-xl rounded-xl bg-surface shadow-menu overflow-hidden p-2"
      >
        <div className="flex items-center gap-2 rounded-lg bg-control px-3 mb-1">
          <svg viewBox="0 0 16 16" className="h-4 w-4 text-lilac" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="7" cy="7" r="4.5" />
            <path d="M11 11l3 3" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setCursor(0);
            }}
            placeholder="Type a command…"
            className="flex-1 h-10 bg-transparent focus:outline-none text-[13.5px] text-milk placeholder:text-lilac-text"
          />
          <span className="text-[11px] font-semibold text-milk bg-control-selected rounded-md px-1.5 py-0.5">
            Esc
          </span>
        </div>
        <ul role="listbox" className="max-h-80 overflow-auto space-y-0.5">
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-[12.5px] font-medium text-lilac">No matches.</li>
          ) : (
            filtered.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={i === cursor}
                  onMouseEnter={() => setCursor(i)}
                  onClick={() => {
                    c.run();
                    onClose();
                  }}
                  className={cn(
                    "w-full flex items-center justify-between min-h-[40px] px-3 py-2 rounded-lg text-left text-[13.5px] font-semibold",
                    i === cursor ? "bg-control text-milk" : "text-lilac",
                  )}
                >
                  <span>{c.label}</span>
                  <span className="flex items-center gap-2">
                    {c.hint ? (
                      <span className="text-[11.5px] font-medium text-lilac-text">{c.hint}</span>
                    ) : null}
                    {c.keys ? (
                      <span className="text-[11px] font-semibold text-milk bg-control-selected rounded-md px-1.5 py-0.5">
                        {c.keys}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
