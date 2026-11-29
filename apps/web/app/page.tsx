import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { FitQuestion } from "@/components/landing/fit-question";
import {
  ContainerPlot,
  PalletPlot,
  TruckPlot,
} from "@/components/landing/plots";
import { Reveal } from "@/components/landing/reveal";
import { gridFit } from "@/lib/grid-fit";
import { nameToColor } from "@/lib/item-colours";
import { planPallet } from "@/lib/pallet-engine";
import {
  CONTAINER_PRESETS,
  PALLET_PRESETS,
  TRUCK_PRESETS,
} from "@/lib/presets";
import { planTruck } from "@/lib/truck-engine";
import { cn } from "@/lib/utils";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";

export const metadata: Metadata = {
  title: {
    absolute:
      "Loadplot — Free Load Calculator for Containers, Trucks & Pallets",
  },
  description:
    "Free 3D load calculator for 20 ft / 40 ft shipping containers, US and EU trucks, and EUR / US pallets. See live fit, Ti × Hi, LDM and pallet count in seconds. No sign-up.",
  alternates: { canonical: SITE },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Loadplot",
  url: SITE,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE}/container-load-calculator?qty={qty}&l={l}&w={w}&h={h}`,
    "query-input": "required name=qty",
  },
};

const fmt = new Intl.NumberFormat("en-US");

/** Worked examples, computed by the engine at build time. Never typed by hand. */
function examples() {
  const c20 = CONTAINER_PRESETS["20ft_standard"];
  const shoe = gridFit({ l: 35, w: 20, h: 13 }, c20);

  const trailer = TRUCK_PRESETS.us_53ft_dry_van;
  const truck = planTruck({
    truck: trailer,
    mode: "pallets",
    rotationLock: "long-side",
    pallets: [
      {
        name: "48 × 40 in",
        l: 121.92,
        w: 101.6,
        h: 150,
        qty: 60,
        stackable: false,
      },
    ],
  });
  const pallets = truck.pack.placements
    .filter((p) => p.z < 0.1)
    .map(({ x, y, l, w }) => ({ x, y, l, w }));
  const truckFloorPct = Math.round(
    (pallets.reduce((a, p) => a + p.l * p.w, 0) / (trailer.l * trailer.w)) *
      100,
  );
  const rowsAcross = new Set(pallets.map((p) => p.y)).size;
  const rowsDeep = new Set(pallets.map((p) => p.x)).size;

  const c40 = planTruck({
    truck: { ...CONTAINER_PRESETS["40ft_standard"] },
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      { name: "EUR 1", l: 120, w: 80, h: 150, qty: 40, stackable: false },
    ],
  });
  const c40Floor = c40.pack.placements.filter((p) => p.z < 0.1);
  const eurIn40 = {
    count: c40.palletsFitted,
    deep: new Set(c40Floor.map((p) => p.x)).size,
    across: new Set(c40Floor.map((p) => p.y)).size,
  };

  // Ti × Hi for US cartons on a US pallet, 48 in of load.
  const usTiHi = planPallet({
    pallet: PALLET_PRESETS.us_48x40,
    heightMode: "load_only",
    heightCapCm: 121.92,
    items: [{ name: "Carton", l: 30.48, w: 25.4, h: 20.32, qty: 1000 }],
  });

  // Loading metres for EUR pallets filling an EU 13.6 m trailer.
  const euTrailer = TRUCK_PRESETS.eu_13_6m_curtainsider;
  const eu = planTruck({
    truck: euTrailer,
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      { name: "EUR 1", l: 120, w: 80, h: 150, qty: 40, stackable: false },
    ],
  });

  const eur1 = PALLET_PRESETS.eur1;
  const pallet = planPallet({
    pallet: eur1,
    heightMode: "load_only",
    heightCapCm: 100,
    items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 1000 }],
  });
  const layer = pallet.pack.placements
    .filter((p) => p.z < 0.01)
    .map(({ x, y, l, w }) => ({ x, y, l, w }));
  const side = pallet.pack.placements
    .filter((p) => p.y < 0.01)
    .map(({ x, z, l, h }) => ({ x, z, l, h }));

  return {
    c20,
    shoe,
    trailer,
    truck,
    pallets,
    truckFloorPct,
    rowsAcross,
    rowsDeep,
    eurIn40,
    usTiHi,
    euTrailer,
    eu,
    eur1,
    pallet,
    layer,
    side,
  };
}

export default function HomePage() {
  const ex = examples();

  return (
    <main className="max-w-[1180px] mx-auto px-4 pt-8 md:pt-14 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />

      <section aria-labelledby="hero">
        <h1
          id="hero"
          className="flex items-center gap-2 text-[13px] md:text-[14px] font-semibold text-lilac"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden />
          Free load calculator for containers, trucks and pallets
        </h1>
        <div className="mt-5">
          <FitQuestion />
        </div>
      </section>

      <section aria-labelledby="tools" className="mt-24">
        <SectionHead
          id="tools"
          title="One engine, three ways in"
          lede="Each calculator, drawn from a real answer. The plans below come straight out of the packing engine the calculators use. Pick the space you are filling."
        />
        <div className="mt-8 grid grid-cols-1 gap-3 lg:grid-cols-6">
          <ToolCard
            className="lg:col-span-4"
            href="/container-load-calculator"
            glyph={<ContainerGlyph />}
            name="Container"
            covers="20 ft, 40 ft, high cube, reefer, open top"
            value={fmt.format(ex.shoe.fitted)}
            caption="shoe boxes in a 20 ft standard"
            chips={[
              "35 × 20 × 13 cm",
              `${ex.shoe.nx} × ${ex.shoe.ny} per layer`,
              `${ex.shoe.nz} layers`,
              `${Math.round(ex.shoe.utilization)} % of the space`,
            ]}
            plot={
              <ContainerPlot
                length={ex.c20.l}
                width={ex.c20.w}
                height={ex.c20.h}
                fit={ex.shoe}
                colour={nameToColor("Shoe box")}
              />
            }
          />
          <ToolCard
            className="lg:col-span-2"
            href="/pallet-calculator"
            glyph={<PalletGlyph />}
            name="Pallet"
            covers="EUR 1, 2, 6, US 48 × 40, custom"
            value={`${ex.pallet.boxesPerLayer} × ${ex.pallet.layers}`}
            caption={`= ${ex.pallet.boxesPerPallet} cartons on a EUR 1`}
            chips={[
              "40 × 30 × 20 cm",
              "1 m load",
              `${Math.round(ex.pallet.utilizationPct)} % used`,
            ]}
            plot={
              <PalletPlot
                length={ex.eur1.l}
                width={ex.eur1.w}
                deck={ex.eur1.deck_height_cm ?? 0}
                layer={ex.layer}
                side={ex.side}
                colour={nameToColor("Box")}
              />
            }
          />
          <ToolCard
            className="lg:col-span-6"
            wide
            href="/truck-load-calculator"
            glyph={<TruckGlyph />}
            name="Truck"
            covers="US dry vans, box trucks, EU curtainsiders, LDM"
            value={String(ex.truck.palletsFitted)}
            caption="US pallets on the floor of a 53 ft dry van"
            chips={[
              "48 × 40 in pallets",
              "Long side along the trailer",
              `${ex.rowsAcross} across, ${ex.rowsDeep} deep`,
              `${ex.truckFloorPct} % of the floor`,
            ]}
            plot={
              <TruckPlot
                length={ex.trailer.l}
                width={ex.trailer.w}
                pallets={ex.pallets}
                colour={nameToColor("48 × 40 in")}
              />
            }
          />
        </div>
      </section>

      <section aria-labelledby="answers" className="mt-24">
        <SectionHead
          id="answers"
          title="Quick answers"
          lede="The questions people search for. Every answer below was worked out by the engine, not typed in."
        />
        <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Readout
            href="/how-many-pallets-fit-in-a-53-ft-trailer"
            q="How many pallets fit in a 53 ft trailer?"
            value={String(ex.truck.palletsFitted)}
            unit="pallets"
            detail={`48 × 40 in, long side along the trailer, one layer: ${ex.rowsAcross} across, ${ex.rowsDeep} deep.`}
            visual={<Pips cols={ex.rowsDeep} rows={ex.rowsAcross} />}
          />
          <Readout
            href="/how-many-pallets-fit-in-a-40ft-container"
            q="How many pallets fit in a 40 ft container?"
            value={String(ex.eurIn40.count)}
            unit="EUR pallets"
            detail={`EUR 1 on the floor of a 40 ft standard, turned for the best fit: ${ex.eurIn40.across} across, ${ex.eurIn40.deep} deep.`}
            visual={<Pips cols={ex.eurIn40.deep} rows={ex.eurIn40.across} />}
          />
          <Readout
            href="/pallet-configuration-calculator"
            q="What is Ti × Hi, and what is mine?"
            value={`${ex.usTiHi.boxesPerLayer} × ${ex.usTiHi.layers}`}
            unit={`= ${ex.usTiHi.boxesPerPallet} cartons`}
            detail="Ti is cartons per layer, Hi is layers. Here: 12 × 10 × 8 in cartons on a 48 × 40 in pallet, 48 in of load."
            visual={
              <Pips cols={ex.usTiHi.boxesPerLayer} rows={ex.usTiHi.layers} />
            }
          />
          <Readout
            href="/pallet-loading-calculator"
            q="How many loading metres do my pallets take?"
            value={ex.eu.ldm.toFixed(1)}
            unit="LDM"
            detail={`${ex.eu.palletsFitted} EUR pallets on a ${(ex.euTrailer.l / 100).toFixed(1)} m trailer, single stacked. Each EUR pallet takes 0.4 m.`}
            visual={<Meter value={ex.eu.ldm} max={ex.euTrailer.l / 100} />}
          />
        </ul>
      </section>
    </main>
  );
}

function SectionHead({
  id,
  title,
  lede,
}: {
  id: string;
  title: string;
  lede: string;
}) {
  return (
    <div className="max-w-2xl">
      <h2
        id={id}
        className="text-[26px] md:text-[32px] leading-[1.15] font-bold text-milk"
      >
        {title}
      </h2>
      <p className="mt-2 text-[14px] md:text-[15px] leading-relaxed font-medium text-lilac">
        {lede}
      </p>
    </div>
  );
}

function ToolCard({
  href,
  glyph,
  name,
  covers,
  value,
  caption,
  chips,
  plot,
  wide = false,
  className,
}: {
  href: string;
  glyph: ReactNode;
  name: string;
  covers: string;
  value: string;
  caption: string;
  chips: string[];
  plot: ReactNode;
  wide?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-w-0 flex-col gap-4 rounded-xl bg-surface p-4 md:p-5",
        className,
      )}
    >
      <span className="flex items-center gap-3">
        <span
          className="key grid h-10 w-10 shrink-0 place-items-center rounded-[12px] bg-control text-lilac"
          aria-hidden
        >
          {glyph}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-[17px] font-bold leading-tight text-milk">
            {name} calculator
          </span>
          <span className="truncate text-[12px] font-medium text-lilac-text">
            {covers}
          </span>
        </span>
        <span className="key inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-control px-3 text-[12.5px] font-semibold text-lilac group-hover:bg-lime group-hover:text-on-accent">
          Open
          <svg viewBox="0 0 12 10" className="h-2.5 w-3" aria-hidden>
            <path
              d="M1 5h9M6.5 1.5 10 5 6.5 8.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </span>

      {/* The screen: a dot grid like a plotting sheet (and Clicky's tone pad). */}
      <Reveal
        className="theme-dark flex-1 rounded-[14px] bg-stage p-3 md:p-4"
        style={{
          backgroundImage:
            "radial-gradient(var(--stage-grid) 1px, transparent 1.5px)",
          backgroundSize: "16px 16px",
          backgroundPosition: "8px 8px",
        }}
      >
        {plot}
      </Reveal>

      <span
        className={cn(
          "flex flex-col gap-3",
          wide && "md:flex-row md:items-end md:justify-between md:gap-8",
        )}
      >
        <span className="flex flex-col gap-1">
          <span className="text-[40px] leading-none font-bold tabular text-milk">
            {value}
          </span>
          <span className="text-[13px] font-medium text-lilac">{caption}</span>
        </span>
        <span
          className={cn("flex flex-wrap gap-1.5", wide && "md:justify-end")}
        >
          {chips.map((c) => (
            <span
              key={c}
              className="inline-flex h-6 items-center rounded-md bg-control px-2 text-[11.5px] font-semibold tabular text-lilac"
            >
              {c}
            </span>
          ))}
        </span>
      </span>
    </Link>
  );
}

/** A question answered on a small screen: lime readout digits and a diagram. */
function Readout({
  href,
  q,
  value,
  unit,
  detail,
  visual,
}: {
  href: string;
  q: string;
  value: string;
  unit: string;
  detail: string;
  visual: ReactNode;
}) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        className="group flex h-full flex-col gap-3 rounded-xl bg-surface p-4"
      >
        <span className="min-h-[2.6em] text-[15px] font-bold leading-snug text-milk">
          {q}
        </span>
        <Reveal
          className="theme-dark flex flex-col gap-4 rounded-[14px] bg-stage p-4"
          style={{
            backgroundImage:
              "radial-gradient(var(--stage-grid) 1px, transparent 1.5px)",
            backgroundSize: "14px 14px",
            backgroundPosition: "7px 7px",
          }}
        >
          <span className="flex items-baseline gap-2">
            <span className="text-[40px] leading-none font-bold tabular text-lime">
              {value}
            </span>
            <span className="text-[12px] font-semibold text-lilac">{unit}</span>
          </span>
          {visual}
        </Reveal>
        <span className="text-[12.5px] font-medium leading-relaxed text-lilac">
          {detail}
        </span>
        <span className="key mt-auto inline-flex h-8 w-fit items-center gap-1.5 rounded-md bg-control px-3 text-[12.5px] font-semibold text-lilac group-hover:bg-lime group-hover:text-on-accent">
          Full answer
          <svg viewBox="0 0 12 10" className="h-2.5 w-3" aria-hidden>
            <path
              d="M1 5h9M6.5 1.5 10 5 6.5 8.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </Link>
    </li>
  );
}

/** A dot-matrix of the answer: one lit pip per pallet or carton, in its grid. */
function Pips({ cols, rows }: { cols: number; rows: number }) {
  return (
    <span
      aria-hidden
      className="grid gap-[3px]"
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        maxWidth: `${cols * 16}px`,
      }}
    >
      {Array.from({ length: cols * rows }, (_, i) => (
        <span
          key={i}
          className="plot-drop aspect-square rounded-[2px] bg-lime"
          style={{ "--i": (i % cols) * 0.7 } as CSSProperties}
        />
      ))}
    </span>
  );
}

/** A fill meter along a trailer: loading metres used out of its length. */
function Meter({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <span aria-hidden className="flex flex-col gap-1.5">
      <span className="relative h-3 overflow-hidden rounded-[3px] bg-plum3">
        <span
          className="plot-drop absolute inset-y-0 left-0 bg-lime"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="flex justify-between text-[10px] font-semibold tabular text-lilac-text">
        <span>0 m</span>
        <span>{max.toFixed(1)} m</span>
      </span>
    </span>
  );
}

function ContainerGlyph() {
  return (
    <svg
      viewBox="0 0 24 16"
      className="h-4 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
    >
      <rect x="1" y="2" width="22" height="12" rx="2" />
      <path d="M7 2v12M12 2v12M17 2v12" />
    </svg>
  );
}

function TruckGlyph() {
  return (
    <svg
      viewBox="0 0 26 16"
      className="h-4 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <rect x="1" y="2" width="15" height="10" rx="1.5" />
      <path d="M16 5h4.5l3.5 3.5V12h-8z" />
      <circle cx="6" cy="13.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="20" cy="13.5" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PalletGlyph() {
  return (
    <svg
      viewBox="0 0 24 18"
      className="h-4 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinejoin="round"
    >
      <rect x="3" y="1" width="8" height="6" rx="1" />
      <rect x="13" y="1" width="8" height="6" rx="1" />
      <path d="M1 10h22M3 10v6M12 10v6M21 10v6M1 16h22" />
    </svg>
  );
}
