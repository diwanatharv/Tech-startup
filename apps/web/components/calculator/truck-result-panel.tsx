"use client";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { TruckPlan } from "@/lib/truck-engine";

export function TruckResultPanel({ plan }: { plan: TruckPlan | null }) {
  if (!plan) {
    return (
      <Card className="text-sm text-muted-foreground">
        Enter dimensions to see truck fit.
      </Card>
    );
  }

  const payloadPct =
    plan.payloadLimitKg && plan.payloadLimitKg > 0
      ? Math.min(100, (plan.payloadKgUsed / plan.payloadLimitKg) * 100)
      : 0;

  return (
    <Card className="space-y-5">
      <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3">
        <Stat label="Fitted" value={plan.itemsFitted.toLocaleString()} />
        <Stat
          label="Floor rows"
          value={plan.floorRows.toLocaleString()}
        />
        <Stat
          label="Volume used"
          value={`${plan.utilizationPct.toFixed(1)}%`}
        />
        {plan.palletsFitted > 0 ? (
          <Stat
            label="Pallets"
            value={plan.palletsFitted.toLocaleString()}
          />
        ) : null}
        {plan.ldm > 0 ? (
          <Stat label="LDM" value={plan.ldm.toFixed(1)} hint="loading metres" />
        ) : null}
      </div>

      <FillBar pct={plan.utilizationPct} />

      {plan.rotationHint ? (
        <p className="text-[12px] text-select">{plan.rotationHint}.</p>
      ) : null}

      {plan.payloadLimitKg ? (
        <div className="pt-3 border-t border-border space-y-1.5">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-wider text-muted-foreground">
            <span>Payload</span>
            <span
              className={cn(
                "font-mono tabular",
                plan.payloadWarning ? "text-warning" : "text-steel-700",
              )}
            >
              {plan.payloadKgUsed.toLocaleString()} / {plan.payloadLimitKg.toLocaleString()} kg
            </span>
          </div>
          <FillBar pct={payloadPct} tone={plan.payloadWarning ? "warning" : "primary"} />
          {plan.payloadWarning ? (
            <p className="text-sm text-warning">
              Payload near the truck&apos;s limit — verify axle weights.
            </p>
          ) : null}
        </div>
      ) : null}

      {plan.itemsUnfit > 0 ? (
        <p className="text-sm text-muted-foreground">
          {plan.itemsUnfit.toLocaleString()} did not fit. Try a larger truck or split the shipment.
        </p>
      ) : null}
    </Card>
  );
}

function Stat({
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
      <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-3xl font-semibold tabular-nums mt-1 text-foreground">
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

function FillBar({
  pct,
  tone = "default",
}: {
  pct: number;
  tone?: "default" | "warning" | "primary";
}) {
  const c = Math.max(0, Math.min(100, pct));
  const cls =
    tone === "warning"
      ? "bg-warning"
      : tone === "primary"
        ? "bg-primary"
        : c >= 80
          ? "bg-success"
          : c >= 50
            ? "bg-primary"
            : "bg-warning";
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(c)}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-2 w-full rounded-full bg-surface-2 overflow-hidden"
    >
      <div
        className={cn("h-full rounded-full transition-[width] duration-300", cls)}
        style={{ width: `${c}%` }}
      />
    </div>
  );
}
