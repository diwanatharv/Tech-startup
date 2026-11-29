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
      <div className="max-w-[1440px] mx-auto px-4 h-full flex items-center justify-between gap-3">
        <Link href="/" aria-label="Loadplot home" className="flex items-center rounded-lg -ml-1 p-1">
          <Brand />
        </Link>
        {/* Three calculators: pills, with the current one filled in lilac. */}
        <nav aria-label="Calculators" className="flex items-center gap-1.5">
          {CALCULATORS.map((c) => {
            const current = pathname?.startsWith(c.href) ?? false;
            return (
              <Link
                key={c.href}
                href={c.href}
                title={c.hint}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "key h-8 px-3 inline-flex items-center rounded-[10px] text-[13.5px] font-semibold",
                  current ? "bg-lilac-fill text-on-accent" : "bg-control text-lilac hover:text-milk",
                )}
              >
                {c.label}
              </Link>
            );
          })}
          <span className="hidden md:inline-flex h-8 ml-2 px-3 items-center gap-1.5 text-[13.5px] font-semibold text-lilac-text">
            API <span className="text-[11.5px] font-medium text-muted-text">soon</span>
          </span>
        </nav>
      </div>
    </header>
  );
}
