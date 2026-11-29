import { pack } from "@loadplot/engine";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { FeatureKeys } from "@/components/landing/feature-keys";
import { FitQuestion } from "@/components/landing/fit-question";
import { planPallet } from "@/lib/pallet-engine";
import { CONTAINER_PRESETS, PALLET_PRESETS, TRUCK_PRESETS } from "@/lib/presets";
import { planTruck } from "@/lib/truck-engine";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";

export const metadata: Metadata = {
  title: {
    absolute: "Loadplot — Free Load Calculator for Containers, Trucks & Pallets",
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
  const shoeBoxes = pack(
    [{ name: "Shoe box", l: 35, w: 20, h: 13, qty: 1_000_000 }],
    CONTAINER_PRESETS["20ft_standard"],
  ).fitted_count;
  const usPallets53 = planTruck({
    truck: TRUCK_PRESETS.us_53ft_dry_van,
    mode: "pallets",
    rotationLock: "long-side",
    pallets: [{ name: "48 × 40 in", l: 121.92, w: 101.6, h: 150, qty: 60, stackable: false }],
  }).palletsFitted;
  const eurPallets40 = planTruck({
    truck: { ...CONTAINER_PRESETS["40ft_standard"] },
    mode: "pallets",
    rotationLock: "allow",
    pallets: [{ name: "EUR 1", l: 120, w: 80, h: 150, qty: 40, stackable: false }],
  }).palletsFitted;
  const eurBoxes = planPallet({
    pallet: PALLET_PRESETS.eur1,
    heightMode: "load_only",
    heightCapCm: 100,
    items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 1000 }],
  });
  return { shoeBoxes, usPallets53, eurPallets40, eurBoxes };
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
        <h1 id="hero" className="flex items-center gap-2 text-[13px] md:text-[14px] font-semibold text-lilac">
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
          lede="Every number on this page comes from the same packing engine the calculators use. Pick the space you are filling."
        />
        <div className="mt-6 space-y-2.5">
          <ToolRow
            href="/container-load-calculator"
            glyph={<ContainerGlyph />}
            name="Container"
            about="20 ft, 40 ft, high cube, reefer and open top. Live 3D plan, CBM, loading order and a plot sheet."
            value={fmt.format(ex.shoeBoxes)}
            caption="shoe boxes in a 20 ft standard"
          />
          <ToolRow
            href="/truck-load-calculator"
            glyph={<TruckGlyph />}
            name="Truck"
            about="US dry vans, box trucks and EU curtainsiders. Floor rows, payload and loading metres."
            value={String(ex.usPallets53)}
            caption="US pallets on the floor of a 53 ft dry van"
          />
          <ToolRow
            href="/pallet-calculator"
            glyph={<PalletGlyph />}
            name="Pallet"
            about="EUR 1, 2 and 6, US 48 × 40 or your own size. Ti × Hi, stack height and a first-layer pattern."
            value={`${ex.eurBoxes.boxesPerLayer} × ${ex.eurBoxes.layers}`}
            caption={`${ex.eurBoxes.boxesPerPallet} cartons of 40 × 30 × 20 cm on a EUR 1, 1 m high`}
          />
        </div>
      </section>

      <section
        aria-labelledby="keys"
        className="mt-24 grid gap-8 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center"
      >
        <SectionHead
          id="keys"
          title="Press a key"
          lede="Everything the calculators can do, one key each. Type 1 to 8 or click. There is no account to make and nothing to install: the packing maths runs in your browser."
        />
        <FeatureKeys />
      </section>

      <section aria-labelledby="answers" className="mt-24">
        <SectionHead id="answers" title="Quick answers" lede="The questions people search for, answered by the engine." />
        <ul className="mt-6 grid gap-2.5 md:grid-cols-2">
          <Answer
            href="/how-many-pallets-fit-in-a-53-ft-trailer"
            q="How many pallets fit in a 53 ft trailer?"
            value={String(ex.usPallets53)}
            unit="48 × 40 in, one layer"
          />
          <Answer
            href="/how-many-pallets-fit-in-a-40ft-container"
            q="How many pallets fit in a 40 ft container?"
            value={String(ex.eurPallets40)}
            unit="EUR 1, one layer"
          />
          <Answer
            href="/pallet-configuration-calculator"
            q="What is Ti × Hi?"
            value="Ti × Hi"
            unit="boxes per layer × layers"
          />
          <Answer
            href="/pallet-loading-calculator"
            q="How do I work out loading metres?"
            value="LDM"
            unit="EU trailers, in metres"
          />
        </ul>
      </section>
    </main>
  );
}

function SectionHead({ id, title, lede }: { id: string; title: string; lede: string }) {
  return (
    <div className="max-w-2xl">
      <h2 id={id} className="text-[26px] md:text-[32px] leading-[1.15] font-bold text-milk">
        {title}
      </h2>
      <p className="mt-2 text-[14px] md:text-[15px] leading-relaxed font-medium text-lilac">{lede}</p>
    </div>
  );
}

function ToolRow({
  href,
  glyph,
  name,
  about,
  value,
  caption,
}: {
  href: string;
  glyph: ReactNode;
  name: string;
  about: string;
  value: string;
  caption: string;
}) {
  return (
    <Link
      href={href}
      className="group grid gap-4 rounded-xl bg-surface p-5 md:p-6 transition-colors hover:bg-control md:grid-cols-[auto_minmax(0,1.1fr)_minmax(0,1fr)_auto] md:items-center md:gap-6"
    >
      <span className="key grid h-12 w-12 place-items-center rounded-[14px] bg-plum3 text-lilac" aria-hidden>
        {glyph}
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-[17px] font-bold text-milk">{name} calculator</span>
        <span className="text-[13px] font-medium leading-relaxed text-lilac">{about}</span>
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[32px] leading-none font-bold text-milk tabular">{value}</span>
        <span className="text-[12px] font-medium text-lilac-text">{caption}</span>
      </span>
      <span className="justify-self-start md:justify-self-end text-[13px] font-semibold text-lilac group-hover:text-milk">
        Open calculator
      </span>
    </Link>
  );
}

function Answer({ href, q, value, unit }: { href: string; q: string; value: string; unit: string }) {
  return (
    <li>
      <Link
        href={href}
        className="flex h-full items-center justify-between gap-4 rounded-lg bg-surface px-5 py-4 transition-colors hover:bg-control"
      >
        <span className="text-[14px] font-bold text-milk">{q}</span>
        <span className="shrink-0 text-right">
          <span className="block text-[20px] leading-tight font-bold text-milk tabular">{value}</span>
          <span className="block text-[11.5px] font-medium text-lilac-text">{unit}</span>
        </span>
      </Link>
    </li>
  );
}

function ContainerGlyph() {
  return (
    <svg viewBox="0 0 24 16" className="h-4 w-6" fill="none" stroke="currentColor" strokeWidth="1.6">
      <rect x="1" y="2" width="22" height="12" rx="2" />
      <path d="M7 2v12M12 2v12M17 2v12" />
    </svg>
  );
}

function TruckGlyph() {
  return (
    <svg viewBox="0 0 26 16" className="h-4 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="1" y="2" width="15" height="10" rx="1.5" />
      <path d="M16 5h4.5l3.5 3.5V12h-8z" />
      <circle cx="6" cy="13.5" r="1.8" fill="currentColor" stroke="none" />
      <circle cx="20" cy="13.5" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function PalletGlyph() {
  return (
    <svg viewBox="0 0 24 18" className="h-4 w-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <rect x="3" y="1" width="8" height="6" rx="1" />
      <rect x="13" y="1" width="8" height="6" rx="1" />
      <path d="M1 10h22M3 10v6M12 10v6M21 10v6M1 16h22" />
    </svg>
  );
}
