"use client";

import type { ContainerType } from "@packing-app/types";
import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { PRESETS } from "@/components/calculator/quick-start";
import { ContainerMenu } from "@/components/landing/container-menu";
import { CONTAINER_PRESETS } from "@/lib/containers";
import { gridFit, type GridFit } from "@/lib/grid-fit";
import { darken, nameToColor } from "@/lib/item-colours";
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
const LIME = "#D6F74C"; // token-literal-ok: data-URI tiles can't read CSS variables
const ITEM = nameToColor("Box A"); // same colour the 3D plan gives the first box
const fmt = new Intl.NumberFormat("en-US");

type Fit = GridFit;

function parseCm(raw: string): number | null {
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) && n >= MIN_CM && n <= MAX_CM ? n : null;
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
        "key key-lg inline-block align-baseline mx-[0.06em] px-[0.12em] rounded-[0.2em] bg-surface text-center tabular",
        "text-grape caret-select hover:bg-paper focus:bg-paper",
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
    () =>
      valid
        ? gridFit(
            { l: dims.l!, w: dims.w!, h: dims.h! },
            CONTAINER_PRESETS[container],
          )
        : null,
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
        className="max-w-[16ch] font-display font-extrabold tracking-[-0.03em] text-milk [font-stretch:82%] sm:max-w-none"
        style={{ fontSize: "clamp(40px, 6.6vw, 96px)", lineHeight: 1.12 }}
      >
        How many{" "}
        <span className="whitespace-nowrap">
          <DimInput label="Length" value={l} onChange={setL} />×
          <DimInput label="Width" value={w} onChange={setW} />×
          <DimInput label="Height" value={h} onChange={setH} />
          <span className="text-on-accent"> cm</span>
        </span>{" "}
        boxes fit in a{" "}
        <ContainerMenu
          value={container}
          labels={LABELS}
          onChange={setContainer}
        />
        ?
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-[13px] font-semibold text-lilac">Try</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setL(String(p.l));
              setW(String(p.w));
              setH(String(p.h));
            }}
            className="key h-8 rounded-[10px] bg-surface px-3 text-[13px] font-bold text-on-accent hover:bg-paper"
          >
            {p.label.toLowerCase()}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span
              className="font-display font-extrabold leading-none tracking-[-0.035em] text-milk tabular [font-stretch:82%]"
              style={{ fontSize: "clamp(80px, 12vw, 168px)" }}
              aria-hidden
            >
              {fit ? fmt.format(shown) : "–"}
            </span>
            <span className="font-display text-[26px] font-extrabold tracking-[-0.02em] text-milk [font-stretch:85%] md:text-[32px]">
              {fit?.fitted === 1 ? "box" : "boxes"}
            </span>
          </div>
          <p
            className="mt-3 max-w-xl text-[16px] font-medium leading-relaxed text-lilac md:text-[17px]"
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
            className="key key-lg inline-flex h-14 items-center justify-center rounded-[14px] bg-on-accent px-7 text-[17px] font-bold text-white"
          >
            See it in 3D
          </Link>
          <span className="text-[13px] font-medium text-lilac">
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
    <figure className="mt-12">
      <div className="theme-dark rounded-[22px] border-[6px] border-on-accent bg-stage p-3 md:p-5">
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
      </div>
      {/* The base, so the screen reads as a laptop like the rest of the page. */}
      <div
        aria-hidden
        className="mx-auto h-3 w-[104%] -translate-x-[2%] rounded-b-[14px] bg-[var(--edge-lilac)]"
      />
    </figure>
  );
}
