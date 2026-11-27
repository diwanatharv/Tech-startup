"use client";

import { cn } from "@/lib/utils";
import type { ViewPreset } from "@/components/three/container-viewer";

interface Props {
  view: ViewPreset;
  onView: (v: ViewPreset) => void;
  onScreenshot: () => void;
  playing: boolean;
  onPlay: () => void;
  onReset: () => void;
  stepIndex: number;
  totalSteps: number;
  onStep: (i: number) => void;
}

export function ViewerToolbar({
  view,
  onView,
  onScreenshot,
  playing,
  onPlay,
  onReset,
  stepIndex,
  totalSteps,
  onStep,
}: Props) {
  return (
    <div className="absolute bottom-7 left-3 right-3 flex flex-wrap items-center gap-2 pointer-events-auto">
      <ViewGroup value={view} onChange={onView} />
      <div className="flex-1 min-w-0 flex items-center gap-2 bg-stage-raised border border-stage-line rounded-md px-2 py-1">
        <IconButton
          label={playing ? "Pause" : "Play"}
          onClick={onPlay}
          disabled={totalSteps === 0}
        >
          {playing ? (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="currentColor">
              <path d="M4 2l10 6-10 6V2z" />
            </svg>
          )}
        </IconButton>
        <input
          type="range"
          min={0}
          max={totalSteps}
          step={1}
          value={stepIndex}
          onChange={(e) => onStep(Number(e.target.value))}
          className="flex-1 accent-orange-600 h-1"
          aria-label="Loading step"
          disabled={totalSteps === 0}
        />
        <span className="text-[11px] font-mono text-stage-muted tabular shrink-0 w-24 text-right">
          {totalSteps > 0 ? `Step ${stepIndex} / ${totalSteps}` : "—"}
        </span>
      </div>
      <IconButton label="Reset camera (R)" onClick={onReset}>
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M3 8a5 5 0 1 0 1.5-3.5" />
          <path d="M3 3v4h4" strokeLinecap="round" />
        </svg>
      </IconButton>
      <IconButton label="Screenshot (S)" onClick={onScreenshot}>
        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" />
          <circle cx="8" cy="8" r="2.5" />
        </svg>
      </IconButton>
    </div>
  );
}

function ViewGroup({
  value,
  onChange,
}: {
  value: ViewPreset;
  onChange: (v: ViewPreset) => void;
}) {
  const views: Array<{ v: ViewPreset; label: string; key: string }> = [
    { v: "iso", label: "3D", key: "1" },
    { v: "front", label: "Front", key: "2" },
    { v: "side", label: "Side", key: "3" },
    { v: "top", label: "Top", key: "4" },
    { v: "loader", label: "Loader", key: "5" },
  ];
  return (
    <div
      role="tablist"
      aria-label="Camera view"
      className="inline-flex rounded-md border border-stage-line bg-stage-raised p-0.5"
    >
      {views.map(({ v, label, key }) => (
        <button
          key={v}
          type="button"
          role="tab"
          aria-selected={value === v}
          onClick={() => onChange(v)}
          title={`${label} (${key})`}
          className={cn(
            "px-2.5 h-7 text-[11px] font-medium rounded transition-colors",
            value === v
              ? "bg-orange-700 text-white"
              : "text-stage-muted hover:text-stage-text",
          )}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function IconButton({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center h-7 w-7 rounded-md border border-stage-line bg-stage-raised text-stage-text hover:text-orange-600 disabled:opacity-50 disabled:cursor-not-allowed",
      )}
    >
      {children}
    </button>
  );
}
