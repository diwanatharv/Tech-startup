"use client";

/**
 * 2D top-down SVG of the first-layer pattern. Printable on A4/Letter as the
 * pallet loader's reference. Pure SVG — no WebGL — so it survives print.
 */

import type { PackResult } from "@loadplot/engine";

interface Props {
  result: PackResult;
  /** cm. Sets the SVG viewBox. */
  palletL: number;
  palletW: number;
  /** Only draw placements whose z is within `epsilonCm` of z=0. */
  epsilonCm?: number;
}

const ITEM_COLORS = [
  "#56B4E9",
  "#009E73",
  "#F0E442",
  "#0072B2",
  "#D55E00",
  "#CC79A7",
  "#E69F00",
];

function colorFor(name: string): string {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) | 0;
  return ITEM_COLORS[Math.abs(h) % ITEM_COLORS.length];
}

export function LayerTopDown({
  result,
  palletL,
  palletW,
  epsilonCm = 0.1,
}: Props) {
  const firstLayer = result.placements.filter((p) => p.z < epsilonCm);
  const padding = 4;
  const viewBox = `${-padding} ${-padding} ${palletL + 2 * padding} ${palletW + 2 * padding}`;

  return (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label={`${firstLayer.length} boxes in the first pallet layer`}
      className="w-full h-auto"
      style={{ aspectRatio: `${palletL} / ${palletW}` }}
    >
      <rect
        x={0}
        y={0}
        width={palletL}
        height={palletW}
        fill="var(--paper)"
        stroke="var(--steel-300)"
        strokeWidth={0.6}
      />
      {firstLayer.map((p, i) => (
        <g key={i}>
          <rect
            x={p.x}
            y={p.y}
            width={p.l}
            height={p.w}
            fill={colorFor(p.item_name)}
            fillOpacity={0.85}
            stroke="var(--on-accent)"
            strokeWidth={0.25}
          />
          <text
            x={p.x + p.l / 2}
            y={p.y + p.w / 2}
            fontSize={Math.min(p.l, p.w) * 0.35}
            textAnchor="middle"
            dominantBaseline="middle"
            fill="var(--on-accent)"
            fontFamily="var(--font-sans)"
            fontWeight={700}
          >
            {i + 1}
          </text>
        </g>
      ))}
      {/* Pallet-edge labels. */}
      <text
        x={palletL / 2}
        y={-1}
        fontSize={Math.max(3, palletL * 0.025)}
        textAnchor="middle"
        fill="var(--steel-500)"
        fontFamily="var(--font-sans)"
      >
        {palletL.toFixed(0)} cm
      </text>
      <text
        x={-1}
        y={palletW / 2}
        fontSize={Math.max(3, palletW * 0.03)}
        textAnchor="middle"
        fill="var(--steel-500)"
        fontFamily="var(--font-sans)"
        transform={`rotate(-90 ${-1} ${palletW / 2})`}
      >
        {palletW.toFixed(0)} cm
      </text>
    </svg>
  );
}
