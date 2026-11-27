import type { PackResult } from "@packing-app/types";
import { Card } from "@/components/ui/card";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

interface PackResultPanelProps {
  result: PackResult | null;
  isLoading: boolean;
}

export function PackResultPanel({ result, isLoading }: PackResultPanelProps) {
  if (isLoading) return <SkeletonPanel />;
  if (!result) {
    return (
      <Card className="text-sm text-muted-foreground">
        Enter dimensions to see fit stats.
      </Card>
    );
  }

  const containerM3 =
    (result.container.l * result.container.w * result.container.h) / 1_000_000;
  const util = result.utilization_pct;
  const usedM3 = (containerM3 * util) / 100;
  const layers = countLayers(result);
  const total = result.fitted_count + result.unfit_count;
  const partial = result.unfit_count > 0 && result.fitted_count > 0;
  const noFit = result.fitted_count === 0;

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
        <Stat
          label={strings.result.fitted}
          value={result.fitted_count.toLocaleString()}
          hint={`of ${total.toLocaleString()}`}
        />
        <Stat
          label={strings.result.didntFit}
          value={result.unfit_count.toLocaleString()}
          tone={partial || noFit ? "warning" : "default"}
        />
        <Stat
          label={strings.result.utilization}
          value={`${util.toFixed(1)}%`}
          tone={noFit ? "warning" : "default"}
        />
      </div>

      <FillBar pct={util} />

      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
        <MiniStat
          label="CBM used"
          value={`${usedM3.toFixed(2)} m³`}
          hint={`of ${containerM3.toFixed(2)} m³`}
        />
        <MiniStat label="Layers" value={String(layers)} hint="stacked" />
        <MiniStat
          label="Per unit"
          value={
            result.fitted_count > 0
              ? `${((usedM3 * 1000) / result.fitted_count).toFixed(1)} L`
              : "—"
          }
          hint="volume"
        />
      </div>

      {noFit ? (
        <p className="text-sm text-warning">{strings.result.boxTooLarge}</p>
      ) : partial ? (
        <p className="text-sm text-muted-foreground">
          {result.unfit_count.toLocaleString()} unit
          {result.unfit_count === 1 ? "" : "s"} did not fit. Try a larger container
          or fewer units.
        </p>
      ) : null}
    </Card>
  );
}

function countLayers(result: PackResult): number {
  if (result.placements.length === 0) return 0;
  const zs = new Set(result.placements.map((p) => Math.round(p.z * 10) / 10));
  return zs.size;
}

function FillBar({ pct }: { pct: number }) {
  const clamped = Math.max(0, Math.min(100, pct));
  const tone =
    clamped >= 80 ? "bg-success" : clamped >= 50 ? "bg-primary" : "bg-warning";
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={`Volume used ${clamped.toFixed(1)}%`}
      className="h-2 w-full rounded-full bg-surface-2 overflow-hidden"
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
  tone?: "default" | "warning";
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div
        className={cn(
          "text-3xl font-semibold tabular-nums mt-1",
          tone === "warning" ? "text-warning" : "text-foreground",
        )}
      >
        {value}
      </div>
      {hint ? (
        <div className="text-xs text-muted-foreground tabular-nums mt-0.5">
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
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-base font-medium tabular-nums mt-0.5">{value}</div>
      {hint ? (
        <div className="text-[11px] text-subtle-foreground">{hint}</div>
      ) : null}
    </div>
  );
}

function SkeletonPanel() {
  return (
    <Card className="space-y-5">
      <div className="flex gap-8">
        <SkeletonStat label={strings.result.fitted} />
        <SkeletonStat label={strings.result.didntFit} />
        <SkeletonStat label={strings.result.utilization} />
      </div>
      <div className="h-2 rounded-full bg-surface-2 animate-pulse" />
      <div className="grid grid-cols-3 gap-4 pt-4 border-t border-border">
        <SkeletonMini />
        <SkeletonMini />
        <SkeletonMini />
      </div>
    </Card>
  );
}

function SkeletonStat({ label }: { label: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="h-9 w-20 mt-1 rounded bg-surface-2 animate-pulse" />
    </div>
  );
}

function SkeletonMini() {
  return (
    <div>
      <div className="h-3 w-14 rounded bg-surface-2 animate-pulse" />
      <div className="h-5 w-20 mt-1 rounded bg-surface-2 animate-pulse" />
    </div>
  );
}
