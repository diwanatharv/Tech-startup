"use client";

import { pack } from "@loadplot/engine";
import type { ContainerType } from "@packing-app/types";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { nameToColor } from "@/components/calculator/item-rows";
import { PRESETS } from "@/components/calculator/quick-start";
import { ContainerMenu } from "@/components/landing/container-menu";
import { CONTAINER_PRESETS } from "@/lib/containers";
import { cn } from "@/lib/utils";

const LABELS: Record<ContainerType, string> = {
  "20ft_standard": "20 ft standard",
  "40ft_standard": "40 ft standard",
  "40ft_hc": "40 ft high cube",
  "40ft_reefer": "40 ft reefer",
  "40ft_open_top": "40 ft open top",
};

const MIN_CM = 5;
const MAX_CM = 2000;
const U = 10000; // engine units per cm
const LIME = "#D6F74C"; // token-literal-ok: data-URI tiles can't read CSS variables
const ITEM = nameToColor("Box A"); // same colour the 3D plan gives the first box
const fmt = new Intl.NumberFormat("en-US");

interface Fit {
  fitted: number;
  nx: number;
  ny: number;
  nz: number;
  effL: number;
  effW: number;
  utilization: number;
}

function parseCm(raw: string): number | null {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) && n >= MIN_CM && n <= MAX_CM ? n : null;
}

/** Ask the packing engine how many of one box fit, and how the floor is laid. */
function solve(l: number, w: number, h: number, container: ContainerType): Fit {
  const c = CONTAINER_PRESETS[container];
  const r = pack([{ name: "Box A", l, w, h, qty: 1_000_000 }], c);
  const first = r.placements[0];
  if (!first)
    return { fitted: 0, nx: 0, ny: 0, nz: 0, effL: l, effW: w, utilization: 0 };
  const nx = Math.floor(Math.round(c.l * U) / Math.round(first.l * U));
  const ny = Math.floor(Math.round(c.w * U) / Math.round(first.w * U));
  const nz = Math.floor(Math.round(c.h * U) / Math.round(h * U));
  return {
    fitted: r.fitted_count,
    nx,
    ny,
    nz,
    effL: first.l,
    effW: first.w,
    utilization: r.utilization_pct,
  };
}

function darken(hex: string, k: number): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = (s: number) =>
    Math.round(((v >> s) & 255) * k)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

/** One carton seen from above, drawn as a keycap: skirt, lit face, rim. */
function tile(colour: string, a: number, b: number): string {
  const m = Math.min(a, b);
  const g = m * 0.05;
  const sw = a - 2 * g;
  const sh = b - 2 * g;
  const r = m * 0.2;
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${a} ${b}">` +
    `<rect x="${g}" y="${g}" width="${sw}" height="${sh}" rx="${r}" fill="${darken(colour, 0.62)}"/>` +
    `<rect x="${g + sw * 0.09}" y="${g + sh * 0.07}" width="${sw * 0.82}" height="${sh * 0.73}" rx="${r * 0.8}" fill="${colour}" stroke="rgba(255,255,255,0.28)" stroke-width="${m * 0.02}"/>` +
    `</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

function useCountUp(target: number): number {
  const [shown, setShown] = useState(target);
  const from = useRef(target);
  useEffect(() => {
    const start = from.current;
    if (start === target) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      from.current = target;
      setShown(target);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / 450);
      const v = Math.round(start + (target - start) * (1 - Math.pow(1 - p, 3)));
      from.current = v;
      setShown(v);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return shown;
}

function DimInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const bad = parseCm(value) === null;
  return (
    <input
      type="text"
      inputMode="decimal"
      aria-label={`${label} in cm`}
      aria-invalid={bad}
      value={value}
      onChange={(e) =>
        onChange(e.target.value.replace(/[^\d.,]/g, "").slice(0, 6))
      }
      onFocus={(e) => e.currentTarget.select()}
      style={{ width: `${Math.max(1, value.length) + 0.7}ch` }}
      className={cn(
        "key inline-block align-baseline mx-[0.06em] px-[0.12em] rounded-[0.22em] bg-control text-center tabular",
        "text-lilac caret-select hover:bg-control-selected focus:bg-control-selected",
        bad && "text-danger",
      )}
    />
  );
}

export function FitQuestion() {
  const [l, setL] = useState("40");
  const [w, setW] = useState("30");
  const [h, setH] = useState("25");
  const [container, setContainer] = useState<ContainerType>("40ft_hc");

  const dims = { l: parseCm(l), w: parseCm(w), h: parseCm(h) };
  const valid = dims.l !== null && dims.w !== null && dims.h !== null;
  const fit = useMemo(
    () => (valid ? solve(dims.l!, dims.w!, dims.h!, container) : null),
    [valid, dims.l, dims.w, dims.h, container],
  );
  const shown = useCountUp(fit?.fitted ?? 0);
  const c = CONTAINER_PRESETS[container];

  const href = fit
    ? `/container-load-calculator?l=${dims.l}&w=${dims.w}&h=${dims.h}&qty=${Math.min(Math.max(fit.fitted, 1), 100000)}&container=${container}&u=cm`
    : "/container-load-calculator";

  return (
    <div>
      <div
        className="font-bold text-milk max-w-[19ch] sm:max-w-none"
        style={{ fontSize: "clamp(30px, 4.6vw, 58px)", lineHeight: 1.22 }}
      >
        How many{" "}
        <span className="whitespace-nowrap">
          <DimInput label="Length" value={l} onChange={setL} />×
          <DimInput label="Width" value={w} onChange={setW} />×
          <DimInput label="Height" value={h} onChange={setH} />
          <span className="text-lilac"> cm</span>
        </span>{" "}
        boxes fit in a{" "}
        <ContainerMenu value={container} labels={LABELS} onChange={setContainer} />
        ?
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-[12px] font-semibold text-lilac-text mr-1">
          Try
        </span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setL(String(p.l));
              setW(String(p.w));
              setH(String(p.h));
            }}
            className="key h-7 px-2.5 rounded-md bg-control text-[11.5px] font-semibold text-lilac hover:text-milk"
          >
            {p.label.toLowerCase()}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span
              className="font-bold text-milk tabular leading-none"
              style={{ fontSize: "clamp(64px, 9vw, 120px)" }}
              aria-hidden
            >
              {fit ? fmt.format(shown) : "–"}
            </span>
            <span className="text-[20px] md:text-[24px] font-bold text-milk">
              {fit?.fitted === 1 ? "box" : "boxes"}
            </span>
          </div>
          <p
            className="mt-3 text-[14px] md:text-[15px] font-medium text-lilac max-w-xl"
            aria-live="polite"
          >
            {!fit
              ? `Type a size between ${MIN_CM} and ${fmt.format(MAX_CM)} cm.`
              : fit.fitted === 0
                ? `That box is bigger than the inside of a ${LABELS[container]}. Try a bigger container or a smaller box.`
                : `${fmt.format(fit.fitted)} fit: ${fit.nx} along, ${fit.ny} across, ${fit.nz} high. Straight stacking, one box type.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href={href}
            className="key inline-flex items-center justify-center h-11 px-6 rounded-lg bg-lime text-on-accent font-bold text-[14px] hover:bg-lime-press"
          >
            See it in 3D
          </Link>
          <span className="text-[12px] font-medium text-lilac-text">
            Free. No sign-up.
          </span>
        </div>
      </div>

      <FloorPlan fit={fit} length={c.l} width={c.w} />
    </div>
  );
}

function FloorPlan({
  fit,
  length,
  width,
}: {
  fit: Fit | null;
  length: number;
  width: number;
}) {
  const has = fit !== null && fit.fitted > 0;
  const cols = has ? fit.nx : 1;
  const rows = has ? fit.ny : 1;
  const cellW = has ? (fit.effL / length) * 100 : 0;
  const cellH = has ? (fit.effW / width) * 100 : 0;
  const dur = Math.min(1600, Math.max(500, cols * 40));
  // Remount on every new layout so the load replays from the door.
  const runKey = has ? `${fit.nx}x${fit.ny}x${fit.effL}x${fit.effW}` : "empty";
  const unit = has ? 100 : 1;
  const ratio = has ? fit.effW / fit.effL : 1;
  const floorPct = has
    ? Math.round(
        ((fit.nx * fit.effL * fit.ny * fit.effW) / (length * width)) * 100,
      )
    : 0;

  return (
    <figure className="theme-dark mt-10 rounded-xl bg-stage p-3 md:p-4">
      <div className="flex items-stretch gap-3">
        <div className="flex w-3 flex-col items-center gap-1.5" aria-hidden>
          <span className="flex-1 w-1.5 rounded-chip bg-lime" />
          <span className="text-[10px] font-semibold text-lilac-text [writing-mode:vertical-rl] rotate-180">
            Door
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div
            role="img"
            aria-label={
              has
                ? `Floor plan from above: ${fit.nx} boxes along the length, ${fit.ny} across, ${fmt.format(fit.nx * fit.ny)} per layer.`
                : "Empty container floor."
            }
            className="relative rounded-[12px] bg-paper ring-1 ring-inset ring-plum3 overflow-hidden"
            style={{ aspectRatio: `${length} / ${width}` }}
          >
            {has ? (
              <>
                <div
                  key={runKey}
                  className="floor-fill absolute left-0 top-0"
                  style={
                    {
                      width: `${cols * cellW}%`,
                      height: `${rows * cellH}%`,
                      backgroundImage: tile(ITEM, unit, unit * ratio),
                      backgroundSize: `${100 / cols}% ${100 / rows}%`,
                      "--cols": cols,
                      "--dur": `${dur}ms`,
                    } as CSSProperties
                  }
                />
                <div
                  key={`${runKey}-front`}
                  className="floor-front absolute left-0 top-0"
                  style={
                    {
                      width: `${cellW}%`,
                      height: `${rows * cellH}%`,
                      backgroundImage: tile(LIME, unit, unit * ratio),
                      backgroundSize: `100% ${100 / rows}%`,
                      "--cols": cols,
                      "--dur": `${dur}ms`,
                    } as CSSProperties
                  }
                />
              </>
            ) : null}
          </div>
        </div>
      </div>
      <figcaption className="mt-3 pl-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[12px] font-medium text-lilac tabular">
        <span>
          Floor, seen from above ·{" "}
          <span className="font-bold text-milk">
            {(length / 100).toFixed(2)} m
          </span>{" "}
          ×{" "}
          <span className="font-bold text-milk">
            {(width / 100).toFixed(2)} m
          </span>
        </span>
        <span className="flex flex-wrap gap-x-5 gap-y-1">
          <span>
            <span className="font-bold text-milk">
              {has ? fmt.format(fit.nx * fit.ny) : 0}
            </span>{" "}
            per layer
          </span>
          <span>
            <span className="font-bold text-milk">{has ? fit.nz : 0}</span>{" "}
            layers
          </span>
          <span>
            <span className="font-bold text-milk">{floorPct} %</span> of the
            floor
          </span>
          <span>
            <span className="font-bold text-milk">
              {has ? Math.round(fit.utilization) : 0} %
            </span>{" "}
            of the space
          </span>
        </span>
      </figcaption>
    </figure>
  );
}
