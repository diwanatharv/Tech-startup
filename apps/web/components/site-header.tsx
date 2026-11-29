"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Brand } from "@/components/brand";
import { cn } from "@/lib/utils";

interface CalcLink {
  href: string;
  label: string;
  hint: string;
}

const CALCULATORS: CalcLink[] = [
  {
    href: "/container-load-calculator",
    label: "Container",
    hint: "20 ft, 40 ft, HC, reefer, open-top",
  },
  {
    href: "/truck-load-calculator",
    label: "Truck",
    hint: "US dry vans, box trucks, EU curtainsiders",
  },
  {
    href: "/pallet-calculator",
    label: "Pallet",
    hint: "EUR 1/2/6, US 48 × 40, custom",
  },
];

export function SiteHeader() {
  const pathname = usePathname();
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
        "sticky top-0 z-30 h-[60px] transition-colors",
        scrolled ? "bg-surface" : "bg-paper",
      )}
    >
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4">
        <div className="flex items-center gap-1 md:gap-5">
          <Link href="/" aria-label="Loadplot home" className="-ml-1 flex items-center rounded-lg p-1">
            <Brand />
          </Link>
          {/* Plain text links, the current calculator in a soft lilac pill. */}
          <nav aria-label="Calculators" className="flex items-center gap-0.5">
            {CALCULATORS.map((c) => {
              const current = pathname?.startsWith(c.href) ?? false;
              return (
                <Link
                  key={c.href}
                  href={c.href}
                  title={c.hint}
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "inline-flex h-8 items-center rounded-[10px] px-2.5 text-[14px] font-semibold transition-colors sm:px-3",
                    current ? "bg-lilac-fill text-on-accent" : "text-milk hover:bg-control",
                  )}
                >
                  {c.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <span className="hidden items-center gap-1.5 text-[14px] font-semibold text-milk lg:inline-flex">
            API <span className="text-[12px] font-medium text-lilac-text">soon</span>
          </span>
          <Link
            href="/container-load-calculator"
            className="key hidden h-9 items-center rounded-[10px] bg-on-accent px-3.5 text-[14px] font-bold text-lime md:inline-flex"
          >
            Open calculator
          </Link>
        </div>
      </div>
    </header>
  );
}
