import type { Metadata } from "next";
import {
  FaqStructuredData,
  LandingShell,
} from "@/components/landing/landing-shell";
import { TruckPlot } from "@/components/landing/plots";
import { Meter } from "@/components/landing/readout";
import { nameToColor } from "@/lib/item-colours";
import { planTruck } from "@/lib/truck-engine";
import { PALLET_PRESETS, TRUCK_PRESETS } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
const URL = `${SITE}/pallet-loading-calculator`;
const TITLE = "Pallet Loading Calculator — LDM, Floor Rows, 3D Plan";
const DESCRIPTION =
  "Free pallet loading calculator for trucks and containers. Compute loading metres (LDM), floor rows, rotation gain and payload — with a printable floor plan. EUR 1 / 2 / 6 and US 48 × 40 supported.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "pallet loading calculator",
    "LDM calculator",
    "loading metres",
    "pallet into truck",
    "pallet into container",
    "pallet floor plan",
    "33 pallets truck",
  ],
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    siteName: "Loadplot",
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Loadplot Pallet Loading Calculator",
  url: URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    {
      "@type": "ListItem",
      position: 2,
      name: "Truck load calculator",
      item: `${SITE}/truck-load-calculator/`,
    },
    { "@type": "ListItem", position: 3, name: "Pallet loading", item: URL },
  ],
};

export default function Page() {
  // Example: 33 EUR 1 pallets (not stacked) into a 13.6 m curtainsider.
  const ldmExample = planTruck({
    truck: TRUCK_PRESETS.eu_13_6m_curtainsider,
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      {
        name: "EUR 1",
        l: PALLET_PRESETS.eur1.l,
        w: PALLET_PRESETS.eur1.w,
        h: 150,
        qty: 33,
        stackable: false,
      },
    ],
  });

  const trailer = TRUCK_PRESETS.eu_13_6m_curtainsider;
  const stacked = planTruck({
    truck: trailer,
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      {
        name: "EUR 1",
        l: PALLET_PRESETS.eur1.l,
        w: PALLET_PRESETS.eur1.w,
        h: 120,
        qty: 66,
        stackable: true,
        maxStackLayers: 2,
      },
    ],
  });
  const eur2 = planTruck({
    truck: trailer,
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      {
        name: "EUR 2",
        l: PALLET_PRESETS.eur2.l,
        w: PALLET_PRESETS.eur2.w,
        h: 150,
        qty: 40,
        stackable: false,
      },
    ],
  });
  const floor = ldmExample.pack.placements
    .filter((p) => p.z < 0.1)
    .map(({ x, y, l, w }) => ({ x, y, l, w }));
  const lengthM = trailer.l / 100;
  const m = (cm: number) => (cm / 100).toFixed(2);

  const faq = [
    {
      q: "What is LDM?",
      a: "Loading metres (Ladenmeter) measure how much of a trailer's length a shipment occupies at 2.4 m wide. One full-width layer of 1 m long cargo equals 1 LDM. EU freight is priced by LDM.",
    },
    {
      q: "How do I compute LDM from pallets?",
      a: "Floor area in m² ÷ 2.4. For single-layer pallets that's N × L × W / 2.4 in metres. Stacking pallets halves the LDM at no extra cost.",
    },
    {
      q: "Can I fit more pallets by rotating them?",
      a: "Sometimes — yes. Loadplot computes both orientations and tells you if one yields more pallets. Example: 1360 × 245 cm trailer + 120 × 80 cm pallets = 34 crosswise vs 33 lengthwise.",
    },
    {
      q: "Does the plan survive print?",
      a: "Yes. The pallet calculator renders a 2D top-down SVG; the truck plan prints the floor plan with a title block.",
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <FaqStructuredData items={faq} />
      <LandingShell
        eyebrow="Pallet loading · LDM"
        title="Pallet loading calculator — LDM, floor rows and printable plans"
        lede="Load EUR or US pallets into trucks and shipping containers. Loadplot computes loading metres (LDM), floor rows, rotation hints and payload in seconds — with a printable floor plan for the dock."
        cta={{
          href: "/truck-load-calculator?mode=pallets",
          label: "Open the truck calculator",
        }}
        answers={[
          {
            label: `${ldmExample.palletsFitted} EUR 1 pallets, 13.6 m curtainsider`,
            value: ldmExample.ldm.toFixed(1),
            unit: "LDM",
            note: "One layer. LDM is floor area ÷ 2.4 m, so each 1.2 × 0.8 m EUR pallet takes 0.4 m of the trailer.",
            visual: <Meter value={ldmExample.ldm} max={lengthM} />,
          },
          {
            label: "EUR 1 stacked two high",
            value: stacked.ldm.toFixed(1),
            unit: "LDM",
            note: `${stacked.palletsFitted} pallets, 1.2 m tall, in two layers: twice the pallets in the same loading metres.`,
            visual: <Meter value={stacked.ldm} max={lengthM} />,
          },
          {
            label: "EUR 2 (1.2 × 1.0 m), one layer",
            value: eur2.ldm.toFixed(1),
            unit: "LDM",
            note: `${eur2.palletsFitted} pallets on the floor.`,
            visual: <Meter value={eur2.ldm} max={lengthM} />,
          },
        ]}
        plot={{
          title: "The plan, drawn",
          caption: `Where the engine puts ${ldmExample.palletsFitted} EUR 1 pallets on a 13.6 m curtainsider, in loading order from the door.`,
          node: (
            <TruckPlot
              length={trailer.l}
              width={trailer.w}
              pallets={floor}
              colour={nameToColor("EUR 1")}
              title="13.6 m curtainsider floor, from above"
            />
          ),
        }}
        specs={[
          { label: "Inside length", value: `${m(trailer.l)} m` },
          { label: "Inside width", value: `${m(trailer.w)} m` },
          { label: "Inside height", value: `${m(trailer.h)} m` },
        ]}
        faq={faq}
        seeAlso={[
          {
            href: "/pallet-calculator",
            label: "Pallet calculator",
            hint: "Ti × Hi",
          },
          {
            href: "/truck-load-calculator",
            label: "Truck load calculator",
            hint: "Trucks + LDM",
          },
          {
            href: "/how-many-pallets-fit-in-a-53-ft-trailer",
            label: "53 ft trailer",
            hint: "Quick answer",
          },
        ]}
      />
    </>
  );
}
