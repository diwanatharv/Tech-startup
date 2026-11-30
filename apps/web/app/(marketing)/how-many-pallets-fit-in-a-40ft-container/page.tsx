import type { Metadata } from "next";
import {
  FaqStructuredData,
  LandingShell,
} from "@/components/landing/landing-shell";
import { Pips } from "@/components/landing/readout";
import { TruckPlot } from "@/components/landing/plots";
import { nameToColor } from "@/lib/item-colours";
import { planTruck, type TruckPlan } from "@/lib/truck-engine";
import { CONTAINER_PRESETS, type SpacePreset } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
const URL = `${SITE}/how-many-pallets-fit-in-a-40ft-container`;
const TITLE = "How Many Pallets Fit in a 40 ft Container? Live Answer";
const DESCRIPTION =
  "How many EUR or US pallets fit in a 40 ft shipping container? Engine-computed answer for standard and high-cube, with and without stacking. Includes inside dimensions.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "how many pallets in a 40ft container",
    "40 ft container pallet count",
    "pallets per 40 foot container",
    "EUR pallets in a 40ft container",
    "48x40 pallets in a 40ft container",
    "40 ft high cube pallets",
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

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    {
      "@type": "ListItem",
      position: 2,
      name: "Container load calculator",
      item: `${SITE}/container-load-calculator/`,
    },
    { "@type": "ListItem", position: 3, name: "40 ft pallet fit", item: URL },
  ],
};

export default function Page() {
  // Re-use the pallet planner on top of each 40ft container preset.
  const makeContainer = (c: SpacePreset): SpacePreset => ({ ...c });

  const stdEur = planTruck({
    truck: makeContainer(CONTAINER_PRESETS["40ft_standard"]),
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      { name: "EUR 1", l: 120, w: 80, h: 150, qty: 40, stackable: false },
    ],
  });
  const stdUs = planTruck({
    truck: makeContainer(CONTAINER_PRESETS["40ft_standard"]),
    mode: "pallets",
    rotationLock: "long-side",
    pallets: [
      {
        name: "48 × 40 in",
        l: 121.92,
        w: 101.6,
        h: 150,
        qty: 40,
        stackable: false,
      },
    ],
  });
  const hcEurStackable = planTruck({
    truck: makeContainer(CONTAINER_PRESETS["40ft_hc"]),
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      {
        name: "EUR 1",
        l: 120,
        w: 80,
        h: 130,
        qty: 60,
        stackable: true,
        maxStackLayers: 2,
      },
    ],
  });

  const eur = floorOf(stdEur);
  const usf = floorOf(stdUs);
  const std = CONTAINER_PRESETS["40ft_standard"];
  const hc = CONTAINER_PRESETS["40ft_hc"];
  const m = (cm: number) => (cm / 100).toFixed(2);

  const faq = [
    {
      q: "How many EUR pallets fit in a 40 ft container?",
      a: `Loadplot computes ${stdEur.palletsFitted} pallets on the floor in a standard 40 ft (${CONTAINER_PRESETS["40ft_standard"].l / 100} m interior) when rotation is allowed. Pinwheel packing can push this to 24 — but requires floor-level planning.`,
    },
    {
      q: "How many US pallets (48 × 40 in) fit in a 40 ft container?",
      a: `${stdUs.palletsFitted} pallets fit lengthwise on the floor of a 40 ft standard.`,
    },
    {
      q: "Can I stack pallets?",
      a: `Stacking is routine in a 40 ft high-cube (interior ${CONTAINER_PRESETS["40ft_hc"].h / 100} m). Example: EUR 1 × 1.30 m tall, stacked two-high → ${hcEurStackable.palletsFitted} pallets.`,
    },
    {
      q: "What are the inside dimensions of a 40 ft container?",
      a: `Standard: ${CONTAINER_PRESETS["40ft_standard"].l / 100} × ${CONTAINER_PRESETS["40ft_standard"].w / 100} × ${CONTAINER_PRESETS["40ft_standard"].h / 100} m. High-cube adds roughly 30 cm of headroom.`,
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
        eyebrow="Container loading · 40 ft"
        title="How many pallets fit in a 40 ft container?"
        lede="Live engine answer for EUR and US pallets, standard and high-cube, with or without stacking."
        cta={{
          href: "/container-load-calculator",
          label: "Open the container calculator",
        }}
        answers={[
          {
            label: "EUR 1 pallets, 40 ft standard",
            value: String(stdEur.palletsFitted),
            unit: "pallets",
            note: `One layer, turned for the best fit: ${eur.across} across, ${eur.deep} deep. A hand-built pinwheel layout can reach 24, but needs planning at the dock.`,
            visual: <Pips cols={eur.deep} rows={eur.across} size={18} />,
          },
          {
            label: "48 × 40 in pallets, 40 ft standard",
            value: String(stdUs.palletsFitted),
            unit: "pallets",
            note: `One layer, lengthwise: ${usf.across} across, ${usf.deep} deep.`,
            visual: <Pips cols={usf.deep} rows={usf.across} />,
          },
          {
            label: "EUR 1, high cube, stacked two high",
            value: String(hcEurStackable.palletsFitted),
            unit: "pallets",
            note: `Pallets 1.3 m tall, two layers under the ${m(hc.h)} m roof.`,
          },
        ]}
        plot={{
          title: "The plan, drawn",
          caption:
            "Where the engine puts EUR 1 pallets on the floor of a 40 ft standard, in loading order from the door.",
          node: (
            <TruckPlot
              length={std.l}
              width={std.w}
              pallets={eur.floor}
              colour={nameToColor("EUR 1")}
              title="40 ft standard floor, from above"
              runningGear={false}
            />
          ),
        }}
        specs={[
          { label: "Inside length", value: `${m(std.l)} m` },
          { label: "Inside width", value: `${m(std.w)} m` },
          { label: "Height, standard", value: `${m(std.h)} m` },
          { label: "Height, high cube", value: `${m(hc.h)} m` },
        ]}
        faq={faq}
        seeAlso={[
          {
            href: "/container-load-calculator",
            label: "Container calculator",
            hint: "Boxes + 3D",
          },
          {
            href: "/how-many-pallets-fit-in-a-53-ft-trailer",
            label: "53 ft trailer",
            hint: "Same question, road",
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
