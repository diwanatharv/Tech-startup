"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type Snap = "peek" | "half" | "full";

interface Props {
  children: React.ReactNode;
  snap: Snap;
  onSnap: (s: Snap) => void;
}

/**
 * Three-snap bottom sheet (brief §6 mobile). Peek shows ~120 px, half ~50 svh,
 * full ~90 svh. Pointer-drag reposition + flick-velocity switch.
 */
export function BottomSheet({ children, snap, onSnap }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({
    startY: 0,
    startH: 0,
    lastY: 0,
    lastT: 0,
    velocity: 0,
    active: false,
  });
  const [heightPx, setHeightPx] = useState<number | null>(null);

  function targetFor(s: Snap): number {
    const vh = window.innerHeight;
    if (s === "peek") return 120;
    if (s === "half") return Math.round(vh * 0.5);
    return Math.round(vh * 0.9);
  }

  useEffect(() => {
    setHeightPx(targetFor(snap));
    function onResize() {
      setHeightPx(targetFor(snap));
    }
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snap]);

  function onDown(e: React.PointerEvent<HTMLDivElement>) {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = {
      startY: e.clientY,
      startH: heightPx ?? targetFor(snap),
      lastY: e.clientY,
      lastT: performance.now(),
      velocity: 0,
      active: true,
    };
  }
  function onMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!drag.current.active) return;
    const dy = drag.current.startY - e.clientY;
    const now = performance.now();
    drag.current.velocity =
      (drag.current.lastY - e.clientY) / Math.max(1, now - drag.current.lastT);
    drag.current.lastY = e.clientY;
    drag.current.lastT = now;
    const next = Math.max(60, Math.min(window.innerHeight * 0.95, drag.current.startH + dy));
    setHeightPx(next);
  }
  function onUp() {
    if (!drag.current.active) return;
    drag.current.active = false;
    const h = heightPx ?? targetFor(snap);
    const v = drag.current.velocity; // px/ms, positive = flicking up
    // Flick threshold 0.11 px/ms (brief §6).
    const flickUp = v > 0.11;
    const flickDown = v < -0.11;
    let target: Snap = snap;
    if (flickUp) target = snap === "peek" ? "half" : "full";
    else if (flickDown) target = snap === "full" ? "half" : "peek";
    else {
      const peek = targetFor("peek");
      const half = targetFor("half");
      const full = targetFor("full");
      const nearest = [peek, half, full]
        .map((t, i) => ({ t, s: (["peek", "half", "full"] as const)[i] }))
        .reduce((a, b) => (Math.abs(a.t - h) < Math.abs(b.t - h) ? a : b));
      target = nearest.s;
    }
    onSnap(target);
  }

  return (
    <div
      ref={ref}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 rounded-t-2xl bg-surface border-t border-steel-200 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] lg:hidden",
        "transition-[height] duration-280 ease-drawer",
      )}
      style={{ height: `${heightPx ?? 0}px` }}
      role="dialog"
      aria-label="Manifest sheet"
    >
      <div
        className="h-7 flex items-center justify-center cursor-grab touch-none"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <div className="h-1.5 w-10 rounded-full bg-steel-300" />
      </div>
      <div
        className="h-[calc(100%-28px)] overflow-y-auto overscroll-contain pb-6"
        aria-hidden={snap === "peek"}
      >
        {children}
      </div>
    </div>
  );
}
