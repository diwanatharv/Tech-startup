"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
        <nav className="flex items-center gap-1 text-sm">
          <Link
            href="/container-load-calculator"
            className="px-3 py-1.5 rounded-md text-steel-700 hover:bg-steel-100 transition-colors"
          >
            Calculators
          </Link>
          <span className="px-3 py-1.5 rounded-md text-steel-500">Pricing</span>
          <span className="px-3 py-1.5 rounded-md text-steel-500">
            API <span className="text-[10px] text-steel-500/80">(soon)</span>
          </span>
          <span className="hidden md:inline-flex ml-3 items-center gap-1 text-[11px] font-mono text-steel-500 border border-steel-200 rounded-md px-1.5 py-0.5">
            ⌘K
          </span>
          <button
            type="button"
            className="ml-3 h-9 px-3 rounded-md border border-steel-200 text-sm hover:bg-steel-100"
          >
            Sign in
          </button>
          <button
            type="button"
            className="ml-2 h-9 px-3 rounded-md bg-orange-700 text-white text-sm font-medium hover:bg-orange-800 transition-colors"
          >
            Try Pro
          </button>
        </nav>
      </div>
    </header>
  );
}
