"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PalletPlan, LimitingFactor } from "@/lib/pallet-engine";

interface Props {
  plan: PalletPlan | null;
}

export function PalletResultPanel({ plan }: Props) {
  if (!plan) {
    return (
      <Card className="text-[12.5px] font-medium text-lilac">
        Enter dimensions to see pallet fit.
      </Card>
    );
  }
  const {
    boxesPerPallet,
    boxesPerLayer,
    layers,
    palletsNeeded,
    totalHeightCm,
    grossWeightKg,
    utilizationPct,
    limiting,
    boxesLeftOver,
  } = plan;

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
        <Stat
          label="Ti · boxes / layer"
          value={boxesPerLayer.toLocaleString()}
        />
        <Stat label="Hi · layers" value={layers.toLocaleString()} />
        <Stat
          label="Boxes / pallet"
          value={boxesPerPallet.toLocaleString()}
          hint={
            boxesLeftOver > 0
              ? `${boxesLeftOver.toLocaleString()} left over`
              : undefined
          }
        />
        <Stat
          label="Pallets needed"
          value={palletsNeeded.toLocaleString()}
          tone={palletsNeeded > 1 ? "accent" : "default"}
        />
      </div>

      <FillBar pct={utilizationPct} />

      <div className="grid grid-cols-3 gap-4 pt-1">
        <MiniStat
          label="Total height"
          value={`${totalHeightCm.toFixed(0)} cm`}
          hint="with pallet deck"
        />
        <MiniStat
          label="Gross weight"
          value={
            grossWeightKg > 0 ? `${grossWeightKg.toFixed(0)} kg` : "—"
          }
          hint="boxes only"
        />
        <MiniStat label="Volume used" value={`${utilizationPct.toFixed(1)}%`} />
      </div>

      <LimitingBadge factor={limiting} />
    </Card>
  );
}

function LimitingBadge({ factor }: { factor: LimitingFactor }) {
  if (factor === "none") {
    return (
      <p className="text-[12.5px] font-medium text-lilac">
        All input boxes fit on a single pallet.
      </p>
    );
  }
  const tone =
    factor === "weight"
      ? "text-warning"
      : "text-lilac";
  const label =
    factor === "weight"
      ? "Weight is the limiting factor"
      : factor === "height"
        ? "Height is the limiting factor"
        : "Footprint is the limiting factor";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 h-7 px-3 rounded-chip bg-control text-[12px] font-semibold",
        tone,
      )}
    >
      {label}
    </span>
  );
}

function FillBar({ pct }: { pct: number }) {
  const clamped = Math.max(0, Math.min(100, pct));
  const tone =
    clamped >= 80 ? "bg-lime" : "bg-lilac";
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Volume used ${clamped.toFixed(1)}%`}
      className="h-2.5 w-full rounded-chip bg-plum3 overflow-hidden"
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-300", tone)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

function Stat({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "accent";
}) {
  return (
    <div>
      <div className="text-[12.5px] font-semibold text-lilac">
        {label}
      </div>
      <div
        className={cn(
          "text-[28px] leading-[1.2] font-bold tabular-nums mt-1",
          tone === "accent" ? "text-lime" : "text-foreground",
        )}
      >
        {value}
      </div>
      {hint ? (
        <div className="text-[11.5px] font-medium text-lilac-text tabular-nums mt-0.5">
          {hint}
        </div>
      ) : null}
    </div>
  );
}

function MiniStat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div>
      <div className="text-[11.5px] font-semibold text-lilac">
        {label}
      </div>
      <div className="text-[15px] font-bold text-milk tabular-nums mt-0.5">{value}</div>
      {hint ? (
        <div className="text-[11px] font-medium text-muted-text">{hint}</div>
      ) : null}
    </div>
  );
}
