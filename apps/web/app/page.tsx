import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChapterDock } from "@/components/landing/chapter-dock";
import { FaqRules } from "@/components/landing/faq-rules";
import { FitQuestion } from "@/components/landing/fit-question";
import {
  FaqStructuredData,
  type FaqItem,
} from "@/components/landing/landing-shell";
import {
  ContainerPlot,
  PalletPlot,
  TruckPlot,
} from "@/components/landing/plots";
import {
  ArrowGlyph,
  Meter,
  Pips,
  ReadoutScreen,
  SCREEN_DOTS,
} from "@/components/landing/readout";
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

const HOME_FAQ: FaqItem[] = [
  {
    q: "Is Loadplot free?",
    a: "Yes. The container, truck and pallet calculators are free and need no account. Saved plans and PDF export are coming in a paid app; you can join the waitlist on the container calculator.",
  },
  {
    q: "Do my box sizes leave my computer?",
    a: "No. The packing maths runs in your browser, and your plan lives in the page link, so sharing the link shares the plan. If analytics is on, it counts anonymous events such as which container was picked, never your sizes.",
  },
  {
    q: "How exact are the counts?",
    a: "Every number comes from the same engine: boxes stacked in a straight grid, turned only around the vertical axis. Hand-built pinwheel layouts can sometimes squeeze in one or two more. Loadplot gives you the safe number.",
  },
  {
    q: "Which containers, trucks and pallets are in it?",
    a: "Containers: 20 ft, 40 ft, 40 ft high cube, reefer and open top. Trucks: US 53 ft and 48 ft dry vans, box trucks, a cargo van, EU 13.6 m curtainsiders and mega trailers, 7.5 t and 3.5 t trucks. Pallets: EUR 1, 2 and 6, US 48 × 40 in, or your own size.",
  },
  {
    q: "Can I work in inches?",
    a: "Yes. Switch between cm and in on any calculator. Shared links always store centimetres, so they open the same for everyone.",
  },
  {
    q: "Can I print the plan for the loading bay?",
    a: "Yes. Printing a calculator gives a clean plot sheet with the plan, the counts and a title block.",
  },
];

const CHAPTERS = [
  { id: "start", label: "Start" },
  { id: "tools", label: "Tools" },
  { id: "answers", label: "Answers" },
  { id: "questions", label: "Questions" },
];

export default function HomePage() {
  const ex = examples();

  return (
    <main className="pb-28">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <FaqStructuredData items={HOME_FAQ} />

      <section
        id="start"
        aria-labelledby="hero"
        className="scroll-mt-16 bg-band-lilac"
      >
        <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-8 md:pb-24 md:pt-14">
          <h1
            id="hero"
            className="flex items-center gap-2 font-sans text-[13px] font-semibold tracking-normal text-lilac [font-stretch:100%] md:text-[14px]"
          >
            <span
              className="h-1.5 w-1.5 rounded-full bg-on-accent"
              aria-hidden
            />
            Free load calculator for containers, trucks and pallets ·
            deploy-check
          </h1>
          <div className="mt-5">
            <FitQuestion />
          </div>
        </div>
      </section>

      <section
        id="tools"
        aria-labelledby="tools-title"
        className="scroll-mt-16"
      >
        <div className="mx-auto max-w-[1180px] px-4 py-20 md:py-28">
          <SectionHead
            id="tools-title"
            title="One engine, three ways in"
            lede="Each calculator, drawn from a real answer. The plans below come straight out of the packing engine the calculators use."
          />
          <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-6">
            <ToolCard
              tone="white"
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
              tone="lime"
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
              tone="pink"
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
        </div>
      </section>

      <section
        id="answers"
        aria-labelledby="answers-title"
        className="scroll-mt-16 bg-lime"
      >
        <div className="mx-auto max-w-[1180px] px-4 py-20 md:py-28">
          <SectionHead
            id="answers-title"
            title="Quick answers"
            lede="The questions people search for. Every answer below was worked out by the engine, not typed in."
          />
          <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
        </div>
      </section>

      <section
        id="questions"
        aria-labelledby="questions-title"
        className="scroll-mt-16"
      >
        <div className="mx-auto grid max-w-[1180px] gap-10 px-4 py-20 md:py-28 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-start">
          <h2
            id="questions-title"
            className="text-milk lg:sticky lg:top-24"
            style={{ fontSize: "clamp(44px, 7vw, 92px)", lineHeight: 0.95 }}
          >
            Fair questions
          </h2>
          <FaqRules items={HOME_FAQ} />
        </div>
      </section>

      <ChapterDock chapters={CHAPTERS} />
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
    <div className="max-w-3xl">
      <h2
        id={id}
        className="text-milk"
        style={{ fontSize: "clamp(40px, 6vw, 76px)", lineHeight: 0.98 }}
      >
        {title}
      </h2>
      <p className="mt-4 max-w-2xl text-[16px] font-medium leading-relaxed text-lilac md:text-[17px]">
        {lede}
      </p>
    </div>
  );
}

type Tone = "white" | "lime" | "pink";

const TONE: Record<Tone, { card: string; glyph: string; chip: string }> = {
  white: {
    card: "bg-surface",
    glyph: "bg-control",
    chip: "bg-control text-lilac",
  },
  lime: {
    card: "bg-lime",
    glyph: "bg-surface",
    chip: "bg-white/70 text-on-accent",
  },
  pink: {
    card: "bg-pink",
    glyph: "bg-surface",
    chip: "bg-white/70 text-on-accent",
  },
};

function ToolCard({
  tone,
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
  tone: Tone;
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
  const t = TONE[tone];
  return (
    <Link
      href={href}
      className={cn(
        "group flex min-w-0 flex-col gap-5 rounded-[28px] p-5 md:p-6",
        t.card,
        className,
      )}
    >
      <span className="flex items-center gap-3">
        <span
          className={cn(
            "key grid h-11 w-11 shrink-0 place-items-center rounded-[12px] text-on-accent",
            t.glyph,
          )}
          aria-hidden
        >
          {glyph}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-display text-[24px] font-extrabold leading-none tracking-[-0.02em] text-milk [font-stretch:85%]">
            {name} calculator
          </span>
          <span className="truncate text-[12.5px] font-semibold text-lilac">
            {covers}
          </span>
        </span>
        <span className="key inline-flex h-9 shrink-0 items-center gap-1.5 rounded-[10px] bg-on-accent px-3.5 text-[13px] font-bold text-lime">
          Open
          <ArrowGlyph />
        </span>
      </span>

      {/* The screen: a dot grid like a plotting sheet (and Clicky's tone pad). */}
      <Reveal
        className="theme-dark flex-1 rounded-[18px] bg-stage p-3 md:p-4"
        style={SCREEN_DOTS}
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
          <span className="font-display text-[52px] font-extrabold leading-none tracking-[-0.03em] text-milk tabular [font-stretch:85%]">
            {value}
          </span>
          <span className="text-[14px] font-semibold text-lilac">
            {caption}
          </span>
        </span>
        <span
          className={cn("flex flex-wrap gap-1.5", wide && "md:justify-end")}
        >
          {chips.map((c) => (
            <span
              key={c}
              className={cn(
                "inline-flex h-7 items-center rounded-[8px] px-2.5 text-[12px] font-semibold tabular",
                t.chip,
              )}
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
        className="group flex h-full flex-col gap-3 rounded-[24px] bg-surface p-5"
      >
        <span className="min-h-[2.4em] font-display text-[20px] font-extrabold leading-[1.1] tracking-[-0.015em] text-milk [font-stretch:88%]">
          {q}
        </span>
        <ReadoutScreen value={value} unit={unit} visual={visual} />
        <span className="text-[12.5px] font-medium leading-relaxed text-lilac">
          {detail}
        </span>
        <span className="key mt-auto inline-flex h-9 w-fit items-center gap-1.5 rounded-[10px] bg-on-accent px-3.5 text-[13px] font-bold text-lime">
          Full answer
          <ArrowGlyph />
        </span>
      </Link>
    </li>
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
