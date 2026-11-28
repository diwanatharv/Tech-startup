import type { Metadata } from "next";
import { FaqStructuredData, LandingShell } from "@/components/landing/landing-shell";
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
  openGraph: { type: "website", url: URL, siteName: "Loadplot", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Page() {
  // Engine-computed worked example — never typed by hand.
  const example = planPallet({
    pallet: PALLET_PRESETS.eur1,
    heightMode: "load_only",
    heightCapCm: 100,
    items: [{ name: "Box", l: 40, w: 30, h: 20, qty: 1000 }],
  });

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
      <FaqStructuredData items={faq} />
      <LandingShell
        eyebrow="Pallet configuration · Ti × Hi"
        title="Pallet configuration calculator — Ti × Hi for every pallet"
        lede="Enter a box size and pallet type. Loadplot computes Ti (boxes per layer), Hi (layers) and boxes per pallet live, with a 3D view and a printable first-layer pattern."
        cta={{ href: "/pallet-calculator", label: "Open the full calculator" }}
        answer={
          <div className="rounded-lg border border-steel-200 bg-surface p-5">
            <div className="text-[11px] uppercase tracking-wider text-steel-500">
              Worked example · 40 × 30 × 20 cm box, EUR 1, 100 cm load height
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-8 gap-y-3">
              <KeyNum label="Ti" value={String(example.boxesPerLayer)} />
              <KeyNum label="Hi" value={String(example.layers)} />
              <KeyNum label="Boxes / pallet" value={String(example.boxesPerPallet)} />
              <KeyNum label="Volume used" value={`${example.utilizationPct.toFixed(0)}%`} />
            </div>
            <p className="mt-3 text-[12px] text-steel-500">
              Computed live by the Loadplot engine.
            </p>
          </div>
        }
        faq={faq}
        seeAlso={[
          { href: "/pallet-calculator", label: "Pallet calculator", hint: "full 3D plan" },
          { href: "/pallet-loading-calculator", label: "Pallet loading calculator", hint: "truck loading plan" },
          { href: "/truck-load-calculator", label: "Truck load calculator", hint: "fit pallets into trucks" },
        ]}
      />
    </>
  );
}

function KeyNum({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wider text-steel-500">{label}</div>
      <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{value}</div>
    </div>
  );
}
