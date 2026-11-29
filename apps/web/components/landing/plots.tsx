import type { CSSProperties, ReactNode } from "react";
import type { GridFit } from "@/lib/grid-fit";
import { darken, inkOn } from "@/lib/item-colours";

/*
 * Plot-sheet drawings of real engine results, in centimetres, drawn the way a
 * load plan is drawn: flat cartons with hairline joints, hatching for free
 * space, the door marked in lime, hidden parts dashed, dimension lines with
 * end ticks. Lines use `non-scaling-stroke` so they stay 1px at any size.
 * They sit on a `.theme-dark` screen, so colours come from the dark palette.
 */

export interface Rect {
  x: number;
  y: number;
  l: number;
  w: number;
}

const m = (cm: number) => `${(cm / 100).toFixed(2)} m`;

const OUTLINE = "var(--lilac-text)";
const FAINT = "var(--segment-divider)";
const FLOOR = "var(--plum)";
const DOOR = "var(--lime)";
const hair = { vectorEffect: "non-scaling-stroke" as const, fill: "none" };

/* ---------- drawing primitives ---------- */

function Hatch({ id, size }: { id: string; size: number }) {
  return (
    <pattern
      id={id}
      width={size}
      height={size}
      patternUnits="userSpaceOnUse"
      patternTransform="rotate(45)"
    >
      <line
        x1={0}
        y1={0}
        x2={0}
        y2={size}
        stroke={FAINT}
        strokeWidth={size * 0.14}
      />
    </pattern>
  );
}

/** A block of identical cartons: one fill and a path of joint lines. */
function CartonGrid({
  x,
  y,
  nx,
  ny,
  cw,
  ch,
  colour,
}: {
  x: number;
  y: number;
  nx: number;
  ny: number;
  cw: number;
  ch: number;
  colour: string;
}) {
  const d: string[] = [];
  for (let i = 0; i <= nx; i++) d.push(`M${x + i * cw} ${y}V${y + ny * ch}`);
  for (let j = 0; j <= ny; j++) d.push(`M${x} ${y + j * ch}H${x + nx * cw}`);
  return (
    <>
      <rect
        x={x}
        y={y}
        width={nx * cw}
        height={ny * ch}
        fill={colour}
        fillOpacity={0.9}
      />
      <path
        d={d.join("")}
        stroke={darken(colour, 0.42)}
        strokeWidth={1}
        {...hair}
      />
    </>
  );
}

/** One placed item with its loading-order number. */
function Item({
  r,
  colour,
  n,
  i,
  fontSize,
  inset = 0,
}: {
  r: Rect;
  colour: string;
  n?: number;
  i: number;
  fontSize: number;
  inset?: number;
}) {
  return (
    <g className="plot-drop" style={{ "--i": i } as CSSProperties}>
      <rect
        x={r.x + inset}
        y={r.y + inset}
        width={r.l - 2 * inset}
        height={r.w - 2 * inset}
        fill={colour}
        fillOpacity={0.9}
      />
      <rect
        x={r.x + inset}
        y={r.y + inset}
        width={r.l - 2 * inset}
        height={r.w - 2 * inset}
        stroke={darken(colour, 0.42)}
        strokeWidth={1}
        {...hair}
      />
      {n != null ? (
        <text
          x={r.x + r.l / 2}
          y={r.y + r.w / 2}
          fontSize={fontSize}
          fontWeight={700}
          fontFamily="var(--font-sans)"
          textAnchor="middle"
          dominantBaseline="central"
          fill={inkOn(colour)}
          fillOpacity={0.85}
        >
          {n}
        </text>
      ) : null}
    </g>
  );
}

/* ---------- dimensions and frames (HTML, so labels stay crisp) ---------- */

function HDim({ label }: { label: string }) {
  return (
    <div
      className="flex items-center gap-1.5 text-[10px] font-semibold tabular text-lilac-text"
      aria-hidden
    >
      <span className="h-2 w-px bg-lilac-text" />
      <span className="h-px flex-1 bg-segment-divider" />
      <span>{label}</span>
      <span className="h-px flex-1 bg-segment-divider" />
      <span className="h-2 w-px bg-lilac-text" />
    </div>
  );
}

function VDim({ label }: { label: string }) {
  return (
    <div
      className="flex flex-col items-center gap-1.5 text-[10px] font-semibold tabular text-lilac-text"
      aria-hidden
    >
      <span className="h-px w-2 bg-lilac-text" />
      <span className="w-px flex-1 bg-segment-divider" />
      <span className="rotate-180 [writing-mode:vertical-rl]">{label}</span>
      <span className="w-px flex-1 bg-segment-divider" />
      <span className="h-px w-2 bg-lilac-text" />
    </div>
  );
}

function Drawing({
  title,
  note,
  width,
  height,
  children,
}: {
  title: string;
  note?: string;
  width: string;
  height: string;
  children: ReactNode;
}) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <figcaption className="flex items-baseline justify-between gap-3 text-[10.5px] font-semibold">
        <span className="text-lilac">{title}</span>
        {note ? <span className="truncate text-lilac-text">{note}</span> : null}
      </figcaption>
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-2 gap-y-1.5">
        <div className="min-w-0">{children}</div>
        <VDim label={height} />
        <HDim label={width} />
      </div>
    </figure>
  );
}

/* ---------- the three plots ---------- */

/** Container from above and from the side, filled with one box type. */
export function ContainerPlot({
  length,
  width,
  height,
  fit,
  colour,
}: {
  length: number;
  width: number;
  height: number;
  fit: GridFit;
  colour: string;
}) {
  const runL = fit.nx * fit.effL;
  const runW = fit.ny * fit.effW;
  const stackH = fit.nz * fit.h;
  const pad = 3;
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Drawing
        title="From above"
        note="Door on the left"
        width={m(length)}
        height={m(width)}
      >
        <svg
          viewBox={`${-pad} ${-pad} ${length + 2 * pad} ${width + 2 * pad}`}
          className="block h-auto w-full"
          aria-hidden
        >
          <defs>
            <Hatch id="plot-hatch-top" size={9} />
          </defs>
          <rect width={length} height={width} fill={FLOOR} />
          <rect
            x={runL}
            width={length - runL}
            height={width}
            fill="url(#plot-hatch-top)"
          />
          <rect
            y={runW}
            width={runL}
            height={width - runW}
            fill="url(#plot-hatch-top)"
          />
          <CartonGrid
            x={0}
            y={0}
            nx={fit.nx}
            ny={fit.ny}
            cw={fit.effL}
            ch={fit.effW}
            colour={colour}
          />
          <rect
            className="plot-cover-x"
            width={runL + 1}
            height={runW}
            fill={FLOOR}
            style={{ "--n": fit.nx } as CSSProperties}
          />
          <rect
            width={length}
            height={width}
            stroke={OUTLINE}
            strokeWidth={1.25}
            {...hair}
          />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={width}
            stroke={DOOR}
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </Drawing>
      <Drawing
        title="From the side"
        note={`${fit.nz} layers`}
        width={m(length)}
        height={m(height)}
      >
        <svg
          viewBox={`${-pad} ${-pad} ${length + 2 * pad} ${height + 2 * pad}`}
          className="block h-auto w-full"
          aria-hidden
        >
          <defs>
            <Hatch id="plot-hatch-side" size={9} />
          </defs>
          <rect width={length} height={height} fill={FLOOR} />
          <rect
            width={length}
            height={height - stackH}
            fill="url(#plot-hatch-side)"
          />
          <rect
            x={runL}
            y={height - stackH}
            width={length - runL}
            height={stackH}
            fill="url(#plot-hatch-side)"
          />
          <CartonGrid
            x={0}
            y={height - stackH}
            nx={fit.nx}
            ny={fit.nz}
            cw={fit.effL}
            ch={fit.h}
            colour={colour}
          />
          <rect
            className="plot-cover-y"
            y={height - stackH - 1}
            width={runL}
            height={stackH + 1}
            fill={FLOOR}
            style={{ "--n": fit.nz } as CSSProperties}
          />
          <rect
            width={length}
            height={height}
            stroke={OUTLINE}
            strokeWidth={1.25}
            {...hair}
          />
          <line
            x1={0}
            y1={0}
            x2={0}
            y2={height}
            stroke={DOOR}
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </Drawing>
    </div>
  );
}

/** Trailer floor from above, every pallet where the engine put it, numbered. */
export function TruckPlot({
  length,
  width,
  pallets,
  colour,
  title = "Trailer floor, from above",
  runningGear = true,
  hatchId = "plot-hatch-truck",
}: {
  length: number;
  width: number;
  pallets: Rect[];
  colour: string;
  title?: string;
  /** Trailers: draw the hidden axles and kingpin. Containers: leave off. */
  runningGear?: boolean;
  hatchId?: string;
}) {
  const pad = 14;
  const usedL = pallets.reduce((a, p) => Math.max(a, p.x + p.l), 0);
  // Sliding tandem near the rear and the kingpin near the nose, drawn hidden.
  const axles = runningGear ? [150, 275] : [];
  return (
    <Drawing
      title={title}
      note="Door on the left · numbers are loading order"
      width={m(length)}
      height={m(width)}
    >
      <svg
        viewBox={`${-pad} ${-pad} ${length + 2 * pad} ${width + 2 * pad}`}
        className="block h-auto w-full"
        aria-hidden
      >
        <defs>
          <Hatch id={hatchId} size={16} />
        </defs>
        <rect width={length} height={width} fill={FLOOR} />
        <rect
          x={usedL}
          width={length - usedL}
          height={width}
          fill={`url(#${hatchId})`}
        />
        {axles.map((ax) => (
          <rect
            key={ax}
            x={ax}
            y={-10}
            width={36}
            height={width + 20}
            rx={6}
            stroke={OUTLINE}
            strokeWidth={1}
            strokeDasharray="4 3"
            strokeOpacity={0.6}
            {...hair}
          />
        ))}
        {runningGear ? (
          <circle
            cx={length - 90}
            cy={width / 2}
            r={12}
            stroke={OUTLINE}
            strokeWidth={1}
            strokeDasharray="3 3"
            strokeOpacity={0.6}
            {...hair}
          />
        ) : null}
        {pallets.map((p, i) => (
          <Item
            key={i}
            r={p}
            colour={colour}
            n={i + 1}
            i={i}
            fontSize={26}
            inset={2}
          />
        ))}
        <rect
          width={length}
          height={width}
          stroke={OUTLINE}
          strokeWidth={1.25}
          {...hair}
        />
        <line
          x1={0}
          y1={0}
          x2={0}
          y2={width}
          stroke={DOOR}
          strokeWidth={3}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </Drawing>
  );
}

/** A pallet: the first layer from above and the stack from the side. */
export function PalletPlot({
  length,
  width,
  deck,
  layer,
  side,
  colour,
}: {
  length: number;
  width: number;
  deck: number;
  layer: Rect[];
  side: Array<{ x: number; z: number; l: number; h: number }>;
  colour: string;
}) {
  const loadTop = side.reduce((t, b) => Math.max(t, b.z + b.h), 0);
  const layers = new Set(side.map((b) => b.z)).size;
  const total = loadTop + deck;
  const board = deck * 0.15;
  const blockW = length * 0.12;
  const pad = 2;
  return (
    <div className="grid grid-cols-2 gap-4">
      <Drawing
        title="First layer"
        note={`${layer.length} boxes`}
        width={m(length)}
        height={m(width)}
      >
        <svg
          viewBox={`${-pad} ${-pad} ${length + 2 * pad} ${width + 2 * pad}`}
          className="block h-auto w-full"
          aria-hidden
        >
          <rect width={length} height={width} fill={FLOOR} />
          {layer.map((b, i) => (
            <Item key={i} r={b} colour={colour} n={i + 1} i={i} fontSize={9} />
          ))}
          <rect
            width={length}
            height={width}
            stroke={OUTLINE}
            strokeWidth={1.25}
            {...hair}
          />
        </svg>
      </Drawing>
      <Drawing
        title="From the side"
        note={`${layers} layers`}
        width={m(length)}
        height={m(total)}
      >
        <svg
          viewBox={`${-pad} ${-pad} ${length + 2 * pad} ${total + 2 * pad}`}
          className="block h-auto w-full"
          aria-hidden
        >
          {/* Pallet profile: top boards, blocks, bottom boards. */}
          <rect
            y={total - deck}
            width={length}
            height={board}
            stroke={OUTLINE}
            strokeWidth={1}
            {...hair}
          />
          {[0, (length - blockW) / 2, length - blockW].map((x) => (
            <rect
              key={x}
              x={x}
              y={total - deck + board}
              width={blockW}
              height={deck - 2 * board}
              stroke={OUTLINE}
              strokeWidth={1}
              {...hair}
            />
          ))}
          <rect
            y={total - board}
            width={length}
            height={board}
            stroke={OUTLINE}
            strokeWidth={1}
            {...hair}
          />
          {side.map((b, i) => (
            <Item
              key={i}
              r={{ x: b.x, y: total - deck - b.z - b.h, l: b.l, w: b.h }}
              colour={colour}
              i={i * 1.6}
              fontSize={0}
            />
          ))}
        </svg>
      </Drawing>
    </div>
  );
}
