"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Brand } from "@/components/brand";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

interface CalcLink {
  href: string;
  label: string;
  hint: string;
  live: boolean;
}

const CALCULATORS: CalcLink[] = [
  {
    href: "/container-load-calculator",
    label: "Container",
    hint: "20 ft, 40 ft, HC, reefer, open-top",
    live: true,
  },
  {
    href: "/truck-load-calculator",
    label: "Truck",
    hint: "US dry vans, box trucks, EU curtainsiders",
    live: true,
  },
  {
    href: "/pallet-calculator",
    label: "Pallet",
    hint: "EUR 1/2/6, US 48 × 40, custom",
    live: true,
  },
];

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 h-[52px] bg-paper/85 backdrop-blur transition-colors",
        scrolled ? "border-b border-steel-200" : "border-b border-transparent",
      )}
    >
      <div className="max-w-[1440px] mx-auto px-4 h-full flex items-center justify-between">
        <Link
          href="/"
          className="flex items-center rounded-md -ml-1 px-1 py-1 hover:bg-steel-100"
        >
          <Brand />
        </Link>
        <nav className="flex items-center gap-1 text-sm" aria-label="Primary">
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="px-3 py-1.5 rounded-md text-steel-700 hover:bg-steel-100 transition-colors inline-flex items-center gap-1.5"
            >
              Calculators
              <svg
                viewBox="0 0 12 12"
                className={cn(
                  "h-2.5 w-2.5 transition-transform",
                  open && "rotate-180",
                )}
                fill="currentColor"
                aria-hidden
              >
                <path d="M2 4l4 4 4-4H2z" />
              </svg>
            </button>
            {open ? (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1.5 w-[280px] rounded-lg border border-steel-200 bg-surface shadow-lg p-1.5"
              >
                {CALCULATORS.map((c) =>
                  c.live ? (
                    <Link
                      key={c.href}
                      href={c.href}
                      role="menuitem"
                      onClick={() => setOpen(false)}
                      className="block px-2.5 py-2 rounded-md hover:bg-steel-100"
                    >
                      <div className="text-sm text-ink font-medium">
                        {c.label}
                      </div>
                      <div className="text-[11px] text-steel-500 mt-0.5">
                        {c.hint}
                      </div>
                    </Link>
                  ) : (
                    <div
                      key={c.href}
                      role="menuitem"
                      aria-disabled="true"
                      className="block px-2.5 py-2 rounded-md opacity-70 cursor-not-allowed"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-ink font-medium">
                          {c.label}
                        </span>
                        <span className="text-[10px] text-steel-500 uppercase tracking-wider">
                          soon
                        </span>
                      </div>
                      <div className="text-[11px] text-steel-500 mt-0.5">
                        {c.hint}
                      </div>
                    </div>
                  ),
                )}
              </div>
            ) : null}
          </div>
          <span className="px-3 py-1.5 rounded-md text-steel-500">
            API <span className="text-[10px] text-steel-500/80">(soon)</span>
          </span>
          <ThemeToggle />
          <span className="hidden md:inline-flex ml-3 items-center gap-1 text-[11px] font-mono text-steel-500 border border-steel-200 rounded-md px-1.5 py-0.5">
            ⌘K
          </span>
        </nav>
      </div>
    </header>
  );
}
