"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Keep up to 50 snapshots of a serialised form state. Debounce pushes so
 * typing bursts collapse into one history entry (brief §5 "Nothing lost").
 *
 * This hook is deliberately decoupled from react-hook-form so the undo stack
 * can observe the URL-synced state (apps/web/components/calculator/calculator-form.tsx
 * writes URLSearchParams on every edit). Callers push the current serialised
 * state; the hook returns `undo` / `redo` that pop snapshots back into the form.
 */
export function useFormHistory<T>(current: T, apply: (snapshot: T) => void) {
  const stackRef = useRef<T[]>([current]);
  const indexRef = useRef(0);
  const pendingRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [, bump] = useState(0);

  // Push the latest state 400 ms after the last change; cap the stack at 50.
  useEffect(() => {
    if (pendingRef.current) clearTimeout(pendingRef.current);
    pendingRef.current = setTimeout(() => {
      const top = stackRef.current[indexRef.current];
      if (JSON.stringify(top) === JSON.stringify(current)) return;
      // Drop any redo tail when a fresh edit happens.
      stackRef.current = stackRef.current.slice(0, indexRef.current + 1);
      stackRef.current.push(current);
      if (stackRef.current.length > 50) stackRef.current.shift();
      indexRef.current = stackRef.current.length - 1;
      bump((n) => n + 1);
    }, 400);
    return () => {
      if (pendingRef.current) clearTimeout(pendingRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(current)]);

  const canUndo = indexRef.current > 0;
  const canRedo = indexRef.current < stackRef.current.length - 1;

  const undo = () => {
    if (!canUndo) return;
    indexRef.current -= 1;
    apply(stackRef.current[indexRef.current]);
    bump((n) => n + 1);
  };
  const redo = () => {
    if (!canRedo) return;
    indexRef.current += 1;
    apply(stackRef.current[indexRef.current]);
    bump((n) => n + 1);
  };

  return { undo, redo, canUndo, canRedo };
}
