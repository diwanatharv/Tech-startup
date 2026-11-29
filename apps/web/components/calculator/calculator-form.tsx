"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { ContainerType, PackResult } from "@packing-app/types";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { analytics } from "@/lib/analytics";
import { ApiError, packApi } from "@/lib/api-client";
import { parseDimensions } from "@/lib/parse-dimensions";
import { calculatorFormSchema, type CalculatorFormValues } from "@/lib/schemas";
import { strings } from "@/lib/strings";
import { cmToIn, inToCm, roundTo, type Units } from "@/lib/units";
import { ContainerPicker } from "./container-picker";
import { QuickStart, type Preset } from "./quick-start";
import { RulesSection, type Rules } from "./rules-section";
import { UnitsToggle } from "./units-toggle";

interface CalculatorFormProps {
  initial: CalculatorFormValues;
  onResult: (result: PackResult | null) => void;
  onLoadingChange: (loading: boolean) => void;
  onContainerChange?: (container: ContainerType) => void;
  /** Bumped by the parent to request a container swap (e.g. fix suggestion). */
  containerOverride?: { value: ContainerType; nonce: number };
}

export function CalculatorForm({
  initial,
  onResult,
  onLoadingChange,
  onContainerChange,
  containerOverride,
}: CalculatorFormProps) {
  const form = useForm<CalculatorFormValues>({
    resolver: zodResolver(calculatorFormSchema),
    defaultValues: initial,
    mode: "onChange",
  });

  const { register, handleSubmit, watch, setValue, formState } = form;
  const units = watch("units");
  const container = watch("container");
  const abortRef = useRef<AbortController | null>(null);

  // Stable key for value-change effects. `watch([...])` returns a fresh array identity each render,
  // which combined with React Strict Mode (dev) re-mounts caused the abort controller to cancel
  // live fetches in a loop. Keying on the serialized values breaks that loop.
  const [l, w, h, qty, containerKey, unitsKey] = watch(["l", "w", "h", "qty", "container", "units"]);
  const fieldsKey = `${l}|${w}|${h}|${qty}|${containerKey}|${unitsKey}`;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const values = form.getValues();
    const params = new URLSearchParams();
    // URL always carries cm — convert display values if units === "in".
    const lCm = values.units === "in" ? inToCm(Number(values.l)) : Number(values.l);
    const wCm = values.units === "in" ? inToCm(Number(values.w)) : Number(values.w);
    const hCm = values.units === "in" ? inToCm(Number(values.h)) : Number(values.h);
    params.set("l", String(roundTo(lCm, 2)));
    params.set("w", String(roundTo(wCm, 2)));
    params.set("h", String(roundTo(hCm, 2)));
    params.set("qty", String(values.qty));
    params.set("container", values.container);
    params.set("u", values.units);
    window.history.replaceState(null, "", `?${params.toString()}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldsKey]);

  // External container swap (fix suggestion). Re-fires whenever `nonce` ticks.
  useEffect(() => {
    if (!containerOverride) return;
    setValue("container", containerOverride.value, { shouldValidate: true });
    onContainerChange?.(containerOverride.value);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerOverride?.nonce]);

  // Validate once on mount so defaults hydrate `formState.isValid` for the auto-recalc below.
  useEffect(() => {
    void form.trigger();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-recalc when valid.
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    if (!formState.isValid) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      void submitForm(form.getValues());
    }, 150);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fieldsKey, formState.isValid]);

  async function submitForm(values: CalculatorFormValues) {
    const asCm = {
      l: values.units === "in" ? inToCm(values.l) : values.l,
      w: values.units === "in" ? inToCm(values.w) : values.w,
      h: values.units === "in" ? inToCm(values.h) : values.h,
    };
    abortRef.current?.abort();
    abortRef.current = new AbortController();
    onLoadingChange(true);
    try {
      const result = await packApi(
        {
          items: [{ name: "Box A", qty: values.qty, ...asCm }],
          container: { type: values.container },
        },
        abortRef.current.signal,
      );
      onResult(result);
      analytics.calculate({
        container: values.container,
        items: values.qty,
        units: values.units,
      });
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (err instanceof ApiError && err.status === 429) {
        toast.error(strings.errors.rateLimited);
      } else {
        toast.error(strings.errors.calculationFailed);
      }
      onResult(null);
    } finally {
      onLoadingChange(false);
    }
  }

  function handleUnitsChange(next: Units) {
    const prev = units;
    if (prev === next) return;
    const convert = prev === "cm" && next === "in" ? cmToIn : inToCm;
    setValue("l", roundTo(convert(Number(watch("l"))), 2), { shouldValidate: true });
    setValue("w", roundTo(convert(Number(watch("w"))), 2), { shouldValidate: true });
    setValue("h", roundTo(convert(Number(watch("h"))), 2), { shouldValidate: true });
    setValue("units", next, { shouldValidate: true });
    analytics.unitToggle(next);
  }

  function applyPreset(p: Preset) {
    // Presets are in cm; convert to current display unit if inches active.
    const scale = units === "in" ? cmToIn : (x: number) => x;
    setValue("l", roundTo(scale(p.l), 2), { shouldValidate: true });
    setValue("w", roundTo(scale(p.w), 2), { shouldValidate: true });
    setValue("h", roundTo(scale(p.h), 2), { shouldValidate: true });
    setValue("qty", p.qty, { shouldValidate: true });
  }

  function handlePaste(e: React.ClipboardEvent<HTMLInputElement>) {
    const text = e.clipboardData.getData("text");
    const parsed = parseDimensions(text);
    if (!parsed || !parsed.l || !parsed.w || !parsed.h) return;
    e.preventDefault();
    setValue("l", roundTo(parsed.l, 2), { shouldValidate: true });
    setValue("w", roundTo(parsed.w, 2), { shouldValidate: true });
    setValue("h", roundTo(parsed.h, 2), { shouldValidate: true });
    if (parsed.qty) setValue("qty", parsed.qty, { shouldValidate: true });
    toast.success("Pasted L × W × H" + (parsed.qty ? " × qty" : ""));
  }

  const [rules, setRules] = useState<Rules>({
    maxHeightCm: null,
    maxWeightKg: null,
    allowRotation: true,
    keepTogether: false,
  });

  return (
    <form
      onSubmit={handleSubmit(submitForm)}
      className="space-y-4"
    >
      <div>
        <div className="text-[11px] text-muted-foreground mb-2">
          Quick start
        </div>
        <QuickStart onPick={applyPreset} />
      </div>

      <div className="flex items-start justify-between gap-4 pt-2">
        <Label className="mb-0">
          {units === "in" ? strings.form.boxDimensions.in : strings.form.boxDimensions.cm}
        </Label>
        <UnitsToggle value={units} onValueChange={handleUnitsChange} />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Input
          type="number"
          step="any"
          defaultValue={initial.l}
          {...register("l")}
          onPaste={handlePaste}
          aria-invalid={!!formState.errors.l}
          lead="L"
          aria-label="Length"
          title="Tip: paste '40x30x20' to fill all three"
        />
        <Input
          type="number"
          step="any"
          defaultValue={initial.w}
          {...register("w")}
          aria-invalid={!!formState.errors.w}
          lead="W"
          aria-label="Width"
        />
        <Input
          type="number"
          step="any"
          defaultValue={initial.h}
          {...register("h")}
          aria-invalid={!!formState.errors.h}
          lead="H"
          aria-label="Height"
        />
      </div>
      {(formState.errors.l || formState.errors.w || formState.errors.h) && (
        <p className="text-xs text-destructive">
          {strings.errors.dimensionOutOfRange}
        </p>
      )}

      <div>
        <Label htmlFor="qty-input">{strings.form.quantity}</Label>
        <Input
          id="qty-input"
          lead="Qty"
          type="number"
          step="1"
          defaultValue={initial.qty}
          {...register("qty")}
          aria-invalid={!!formState.errors.qty}
        />
        {formState.errors.qty ? (
          <p className="text-xs text-destructive mt-1">
            {strings.errors.quantityOutOfRange}
          </p>
        ) : null}
      </div>

      <div>
        <Label>{strings.form.container}</Label>
        <ContainerPicker
          value={container}
          onValueChange={(c: ContainerType) => {
            setValue("container", c, { shouldValidate: true });
            onContainerChange?.(c);
          }}
        />
      </div>

      <RulesSection value={rules} onChange={setRules} />

      <div className="flex gap-2 pt-2">
        <Button type="submit" size="lg" disabled={!formState.isValid}>
          {formState.isSubmitting ? strings.form.calculating : strings.form.calculate}
        </Button>
      </div>
    </form>
  );
}
