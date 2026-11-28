import type { Metadata } from "next";
import { FaqStructuredData, LandingShell } from "@/components/landing/landing-shell";
import { planTruck } from "@/lib/truck-engine";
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
  openGraph: { type: "website", url: URL, siteName: "Loadplot", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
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
      { name: "48 × 40 in", l: 121.92, w: 101.6, h: 150, qty: 40, stackable: false },
    ],
  });
  const hcEurStackable = planTruck({
    truck: makeContainer(CONTAINER_PRESETS["40ft_hc"]),
    mode: "pallets",
    rotationLock: "allow",
    pallets: [
      { name: "EUR 1", l: 120, w: 80, h: 130, qty: 60, stackable: true, maxStackLayers: 2 },
    ],
  });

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
      <FaqStructuredData items={faq} />
      <LandingShell
        eyebrow="Container loading · 40 ft"
        title="How many pallets fit in a 40 ft container?"
        lede="Live engine answer for EUR and US pallets, standard and high-cube, with or without stacking."
        cta={{ href: "/container-load-calculator", label: "Open the container calculator" }}
        answer={
          <div className="rounded-lg border border-steel-200 bg-surface p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-steel-500">EUR 1 · 40 ft standard</div>
                <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{stdEur.palletsFitted}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-steel-500">US 48 × 40 · 40 ft standard</div>
                <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{stdUs.palletsFitted}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-steel-500">EUR 1 · high-cube, stacked 2×</div>
                <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{hcEurStackable.palletsFitted}</div>
              </div>
            </div>
          </div>
        }
        faq={faq}
        seeAlso={[
          { href: "/container-load-calculator", label: "Container calculator", hint: "boxes + 3D" },
          { href: "/how-many-pallets-fit-in-a-53-ft-trailer", label: "53 ft trailer", hint: "same question, road" },
          { href: "/pallet-loading-calculator", label: "Pallet loading", hint: "LDM + floor plan" },
        ]}
      />
    </>
  );
}
