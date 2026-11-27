"use client";

interface Props {
  maxHeightCm: number;
  value: number; // threshold in cm
  onChange: (v: number) => void;
}

export function LayerSlider({ maxHeightCm, value, onChange }: Props) {
  return (
    <div className="absolute right-3 top-24 bottom-24 w-10 flex flex-col items-center gap-2 pointer-events-auto">
      <span className="text-[10px] font-mono text-stage-muted">
        {(maxHeightCm / 100).toFixed(1)}m
      </span>
      <input
        type="range"
        min={0}
        max={maxHeightCm}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 w-1 accent-orange-600"
        style={
          {
            writingMode: "vertical-rl",
            WebkitAppearance: "slider-vertical",
            direction: "rtl",
          } as React.CSSProperties
        }
        aria-label="Hide layers above"
      />
      <span className="text-[10px] font-mono text-stage-muted tabular">
        {(value / 100).toFixed(2)}
      </span>
    </div>
  );
}
