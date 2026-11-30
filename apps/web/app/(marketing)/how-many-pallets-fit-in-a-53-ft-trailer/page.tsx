import type { Metadata } from "next";
import {
  FaqStructuredData,
  LandingShell,
} from "@/components/landing/landing-shell";
import { Pips } from "@/components/landing/readout";
import { TruckPlot } from "@/components/landing/plots";
import { nameToColor } from "@/lib/item-colours";
import { planTruck, type TruckPlan } from "@/lib/truck-engine";
import { TRUCK_PRESETS } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
const URL = `${SITE}/how-many-pallets-fit-in-a-53-ft-trailer`;
const TITLE = "How Many Pallets Fit in a 53 ft Trailer? Live Answer";
const DESCRIPTION =
  "How many pallets fit in a 53 ft dry van? Engine-computed answer for US 48 × 40 in and EUR 1 pallets — single layer and stacked, lengthwise and rotated. Includes trailer interior dimensions.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "how many pallets in a 53 ft trailer",
    "53 foot trailer pallet count",
    "pallets per 53 ft dry van",
    "48x40 pallets in a 53 ft trailer",
    "EUR pallets in a 53 ft trailer",
    "dry van inside dimensions",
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
    { "@type": "ListItem", position: 3, name: "53 ft trailer pallet fit", item: URL },
  ],
};

/** Floor positions of a plan, and how many across and deep. */
function floorOf(plan: TruckPlan) {
  const floor = plan.pack.placements
    .filter((p) => p.z < 0.1)
    .map(({ x, y, l, w }) => ({ x, y, l, w }));
  return {
    floor,
    across: new Set(floor.map((p) => p.y)).size,
    deep: new Set(floor.map((p) => p.x)).size,
  };
}

export default function Page() {
  const truck = TRUCK_PRESETS.us_53ft_dry_van;

  const usNonStack = planTruck({
    truck,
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
  const usStackable2 = planTruck({
    truck,
    mode: "pallets",
    rotationLock: "long-side",
    pallets: [
      {
        name: "48 × 40 in",
        l: 121.92,
        w: 101.6,
        h: 120,
        qty: 60,
        stackable: true,
        maxStackLayers: 2,
      },
    ],
  });
  const eurNonStack = planTruck({
    truck,
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      { name: "EUR 1", l: 120, w: 80, h: 150, qty: 60, stackable: false },
    ],
  });

  const us = floorOf(usNonStack);
  const eur = floorOf(eurNonStack);
  const m = (cm: number) => (cm / 100).toFixed(2);

  const faq = [
    {
      q: "How many 48 × 40 in pallets fit in a 53 ft dry van?",
      a: `Loadplot computes ${usNonStack.palletsFitted} pallets loaded lengthwise on the floor. Stacked two-high with 1.2 m clear height, it fits ${usStackable2.palletsFitted}.`,
    },
    {
      q: "How many EUR 1 pallets fit in a 53 ft dry van?",
      a: `${eurNonStack.palletsFitted} pallets fit on the floor when the engine is allowed to rotate them for best coverage.`,
    },
    {
      q: "What are the inside dimensions of a 53 ft dry van?",
      a: `Typical interior ${truck.l / 100} × ${truck.w / 100} × ${truck.h / 100} m (from Great Dane and DAT spec sheets). Verify against your carrier's spec — tare and door openings vary.`,
    },
    {
      q: "Can pinwheel layouts fit more?",
      a: "Yes, hand-tuned pinwheel layouts can add 1–2 pallets in some configurations. Loadplot's engine is rectangular-grid, so it never over-promises; use it as the safe floor-plan count.",
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <FaqStructuredData items={faq} />
      <LandingShell
        eyebrow="Trailer loading · 53 ft dry van"
        title="How many pallets fit in a 53 ft trailer?"
        lede={`Live engine answer for US 48 × 40 in and EUR 1 pallets. Interior ${truck.l / 100} × ${truck.w / 100} × ${truck.h / 100} m.`}
        cta={{
          href: "/truck-load-calculator?mode=pallets&truck=us_53ft_dry_van",
          label: "Open the 3D plan",
        }}
        answers={[
          {
            label: "48 × 40 in pallets, one layer",
            value: String(usNonStack.palletsFitted),
            unit: "pallets",
            note: `Long side along the trailer: ${us.across} across, ${us.deep} deep. This is the safe floor count; hand-built pinwheel layouts can sometimes add one or two.`,
            visual: <Pips cols={us.deep} rows={us.across} size={18} />,
          },
          {
            label: "48 × 40 in, stacked two high",
            value: String(usStackable2.palletsFitted),
            unit: "pallets",
            note: "Pallets 1.2 m tall, two layers under the 2.79 m roof.",
          },
          {
            label: "EUR 1, one layer",
            value: String(eurNonStack.palletsFitted),
            unit: "pallets",
            note: `Turned for the best fit: ${eur.across} across, ${eur.deep} deep.`,
            visual: <Pips cols={eur.deep} rows={eur.across} />,
          },
        ]}
        plot={{
          title: "The plan, drawn",
          caption:
            "Where the engine puts 48 × 40 in pallets on a 53 ft dry van floor, in loading order from the door.",
          node: (
            <TruckPlot
              length={truck.l}
              width={truck.w}
              pallets={us.floor}
              colour={nameToColor("48 × 40 in")}
              title="53 ft dry van floor, from above"
            />
          ),
        }}
        specs={[
          { label: "Inside length", value: `${m(truck.l)} m` },
          { label: "Inside width", value: `${m(truck.w)} m` },
          { label: "Inside height", value: `${m(truck.h)} m` },
        ]}
        faq={faq}
        seeAlso={[
          {
            href: "/truck-load-calculator",
            label: "Truck load calculator",
            hint: "Pick other trucks",
          },
          {
            href: "/how-many-pallets-fit-in-a-40ft-container",
            label: "40 ft container",
            hint: "Same question, ocean",
          },
          {
            href: "/pallet-loading-calculator",
            label: "Pallet loading",
            hint: "LDM + floor plan",
          },
        ]}
      />
    </>
  );
}
