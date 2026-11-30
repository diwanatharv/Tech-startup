import type { Metadata } from "next";
import {
  FaqStructuredData,
  LandingShell,
} from "@/components/landing/landing-shell";
import { PalletPlot } from "@/components/landing/plots";
import { Pips } from "@/components/landing/readout";
import { nameToColor } from "@/lib/item-colours";
import { planPallet } from "@/lib/pallet-engine";
import { PALLET_PRESETS } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
const URL = `${SITE}/pallet-configuration-calculator`;
const TITLE = "Pallet Configuration Calculator — Ti × Hi Boxes Per Pallet";
const DESCRIPTION =
  "Work out your Ti × Hi pallet configuration in seconds. Enter box size and pick EUR 1 / 2 / 6 or US 48 × 40 to get boxes per layer, layers and total boxes per pallet — with a live 3D view. Free, no sign-up.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "pallet configuration calculator",
    "Ti Hi calculator",
    "boxes per pallet",
    "pallet pattern",
    "EUR pallet Ti Hi",
    "GMA pallet Ti Hi",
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
  name: "Loadplot Pallet Configuration Calculator",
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
      name: "Pallet calculator",
      item: `${SITE}/pallet-calculator/`,
    },
    { "@type": "ListItem", position: 3, name: "Pallet configuration", item: URL },
  ],
};

export default function Page() {
  // Engine-computed worked example — never typed by hand.
  const example = planPallet({
    pallet: PALLET_PRESETS.eur1,
    heightMode: "load_only",
    heightCapCm: 100,
    items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 1000 }],
  });

  // The same carton on the other common pallets, same 1 m of load.
  const onPallet = (
    pallet: (typeof PALLET_PRESETS)[keyof typeof PALLET_PRESETS],
  ) =>
    planPallet({
      pallet,
      heightMode: "load_only",
      heightCapCm: 100,
      items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 1000 }],
    });
  const eur2 = onPallet(PALLET_PRESETS.eur2);
  const us = onPallet(PALLET_PRESETS.us_48x40);
  const eur1 = PALLET_PRESETS.eur1;
  const layer = example.pack.placements
    .filter((p) => p.z < 0.01)
    .map(({ x, y, l, w }) => ({ x, y, l, w }));
  const side = example.pack.placements
    .filter((p) => p.y < 0.01)
    .map(({ x, z, l, h }) => ({ x, z, l, h }));

  const faq = [
    {
      q: "What is Ti × Hi?",
      a: "Ti is the number of boxes per layer. Hi is the number of layers stacked on the pallet. Ti × Hi is the total boxes per pallet. Common synonym: pallet configuration.",
    },
    {
      q: "What size pallet should I use?",
      a: "Europe standardises on EUR 1 (1200 × 800 mm) and EUR 2 (1200 × 1000 mm). North America uses the 48 × 40 in GMA pallet. Pick the pallet your warehouse already handles — it saves relocation time downstream.",
    },
    {
      q: "Can Loadplot show the first-layer pattern?",
      a: "Yes. The full pallet calculator renders a printable top-down diagram of the first layer so loaders can match the carton order on the floor.",
    },
    {
      q: "Does it handle mixed-SKU pallets?",
      a: "Yes. Add more box types in the box table and Loadplot computes the fit for each.",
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
        eyebrow="Pallet configuration · Ti × Hi"
        title="Pallet configuration calculator — Ti × Hi for every pallet"
        lede="Enter a box size and pallet type. Loadplot computes Ti (boxes per layer), Hi (layers) and boxes per pallet live, with a 3D view and a printable first-layer pattern."
        cta={{ href: "/pallet-calculator", label: "Open the full calculator" }}
        answers={[
          {
            label: "40 × 30 × 20 cm boxes on a EUR 1, 1 m of load",
            value: `${example.boxesPerLayer} × ${example.layers}`,
            unit: `= ${example.boxesPerPallet} boxes`,
            note: `Ti is boxes per layer (${example.boxesPerLayer}), Hi is layers (${example.layers}). Ti × Hi is the boxes on one pallet. This load uses ${example.utilizationPct.toFixed(0)} % of the space.`,
            visual: (
              <Pips
                cols={example.boxesPerLayer}
                rows={example.layers}
                size={20}
              />
            ),
          },
          {
            label: "Same box on a EUR 2 (1.2 × 1.0 m)",
            value: `${eur2.boxesPerLayer} × ${eur2.layers}`,
            unit: `= ${eur2.boxesPerPallet}`,
            note: `${eur2.utilizationPct.toFixed(0)} % of the space used.`,
            visual: <Pips cols={eur2.boxesPerLayer} rows={eur2.layers} />,
          },
          {
            label: "Same box on a US 48 × 40 in",
            value: `${us.boxesPerLayer} × ${us.layers}`,
            unit: `= ${us.boxesPerPallet}`,
            note: `${us.utilizationPct.toFixed(0)} % of the space used.`,
            visual: <Pips cols={us.boxesPerLayer} rows={us.layers} />,
          },
        ]}
        plot={{
          title: "The plan, drawn",
          caption:
            "The first layer as the engine lays it, numbered in placing order, and the stack from the side on a EUR 1.",
          node: (
            <div className="mx-auto max-w-2xl">
              <PalletPlot
                length={eur1.l}
                width={eur1.w}
                deck={eur1.deck_height_cm ?? 0}
                layer={layer}
                side={side}
                colour={nameToColor("Box")}
              />
            </div>
          ),
        }}
        specs={[
          { label: "EUR 1 pallet", value: "1.20 × 0.80 m" },
          {
            label: "Deck height",
            value: `${((eur1.deck_height_cm ?? 0) / 100).toFixed(3)} m`,
          },
          { label: "Load height", value: "1.00 m" },
        ]}
        faq={faq}
        seeAlso={[
          {
            href: "/pallet-calculator",
            label: "Pallet calculator",
            hint: "Full 3D plan",
          },
          {
            href: "/pallet-loading-calculator",
            label: "Pallet loading calculator",
            hint: "Truck loading plan",
          },
          {
            href: "/truck-load-calculator",
            label: "Truck load calculator",
            hint: "Fit pallets into trucks",
          },
        ]}
      />
    </>
  );
}
