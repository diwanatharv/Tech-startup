"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Chapter {
  id: string;
  label: string;
}

/**
 * A floating row of keys at the bottom of the page, one per section. The
 * section you are reading lights lime; pressing a key scrolls to it.
 */
export function ChapterDock({ chapters }: { chapters: Chapter[] }) {
  const [active, setActive] = useState(chapters[0]?.id);

  useEffect(() => {
    const els = chapters
      .map((c) => document.getElementById(c.id))
      .filter((el): el is HTMLElement => el !== null);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting);
        if (seen.length) setActive(seen[seen.length - 1].target.id);
      },
      // A section counts once it crosses the middle band of the screen.
      { rootMargin: "-45% 0px -45% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [chapters]);

  function go(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }

  return (
    <nav
      aria-label="Sections"
      className="no-print fixed bottom-4 left-1/2 z-40 -translate-x-1/2 rounded-[20px] bg-on-accent p-1.5 pb-2.5 shadow-menu"
    >
      <ul className="flex items-center gap-1.5">
        {chapters.map((c) => {
          const on = c.id === active;
          return (
            <li key={c.id}>
              <button
                type="button"
                aria-current={on ? "true" : undefined}
                onClick={() => go(c.id)}
                className={cn(
                  "key h-9 whitespace-nowrap rounded-[12px] px-3 text-[13px] font-bold sm:px-3.5",
                  on ? "bg-lime text-on-accent" : "bg-surface text-on-accent hover:bg-control",
                )}
              >
                {c.label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
