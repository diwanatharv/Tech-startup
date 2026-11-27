"use client";

import { useEffect } from "react";

type Modifier = "mod" | "shift";

interface Shortcut {
  key: string;
  modifiers?: Modifier[];
  when?: () => boolean;
  handler: (e: KeyboardEvent) => void;
}

function targetIsEditable(e: KeyboardEvent): boolean {
  const t = e.target as HTMLElement | null;
  if (!t) return false;
  const tag = t.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    t.isContentEditable
  );
}

export function useShortcuts(shortcuts: Shortcut[]) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      for (const s of shortcuts) {
        if (e.key.toLowerCase() !== s.key.toLowerCase()) continue;
        const mods = s.modifiers ?? [];
        const needMod = mods.includes("mod");
        const needShift = mods.includes("shift");
        const hasMod = e.ctrlKey || e.metaKey;
        if (needMod !== hasMod) continue;
        if (needShift !== e.shiftKey) continue;
        // Skip plain-key shortcuts when typing in a field.
        if (!needMod && targetIsEditable(e)) continue;
        if (s.when && !s.when()) continue;
        e.preventDefault();
        s.handler(e);
        return;
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcuts]);
}
