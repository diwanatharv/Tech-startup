"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

export type ThemeChoice = "light" | "dark";
const STORAGE_KEY = "loadplot.theme";
const META_LIGHT = "#F4F2EE";
const META_DARK = "#0D1015";

export function applyTheme(choice: ThemeChoice) {
  if (typeof document === "undefined") return;
  const html = document.documentElement;
  html.classList.add("theme-switching");
  if (choice === "dark") html.setAttribute("data-theme", "dark");
  else html.removeAttribute("data-theme");

  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta instanceof HTMLMetaElement) {
    meta.content = choice === "dark" ? META_DARK : META_LIGHT;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => html.classList.remove("theme-switching"));
  });
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>("light");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    const resolved: ThemeChoice = stored === "dark" ? "dark" : "light";
    setChoice(resolved);
  }, []);

  function flip() {
    const next: ThemeChoice = choice === "dark" ? "light" : "dark";
    setChoice(next);
    localStorage.setItem(STORAGE_KEY, next);
    applyTheme(next);
  }

  return (
    <button
      type="button"
      aria-label={choice === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      aria-pressed={choice === "dark"}
      onClick={flip}
      className={cn(
        "h-8 w-8 inline-flex items-center justify-center rounded-md transition-colors",
        "text-steel-700 hover:bg-steel-100",
      )}
    >
      {choice === "dark" ? <MoonGlyph /> : <SunGlyph />}
    </button>
  );
}

function SunGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <circle cx="8" cy="8" r="3" />
      <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.5 1.5M11.5 11.5L13 13M3 13l1.5-1.5M11.5 4.5L13 3" />
    </svg>
  );
}

function MoonGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" fill="currentColor" aria-hidden>
      <path d="M6 1.5a6.5 6.5 0 108.5 8.5A5.5 5.5 0 016 1.5z" />
    </svg>
  );
}
