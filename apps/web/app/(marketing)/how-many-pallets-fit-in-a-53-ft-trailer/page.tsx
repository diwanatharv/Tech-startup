import type { Metadata } from "next";
import { FaqStructuredData, LandingShell } from "@/components/landing/landing-shell";
import { planTruck } from "@/lib/truck-engine";
import { TRUCK_PRESETS } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://loadplot.com";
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
  openGraph: { type: "website", url: URL, siteName: "Loadplot", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

export default function Page() {
  const truck = TRUCK_PRESETS.us_53ft_dry_van;

  const usNonStack = planTruck({
    truck,
    mode: "pallets",
    rotationLock: "long-side",
    pallets: [
      { name: "48 × 40 in", l: 121.92, w: 101.6, h: 150, qty: 60, stackable: false },
    ],
  });
  const usStackable2 = planTruck({
    truck,
    mode: "pallets",
    rotationLock: "long-side",
    pallets: [
      { name: "48 × 40 in", l: 121.92, w: 101.6, h: 120, qty: 60, stackable: true, maxStackLayers: 2 },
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
      <FaqStructuredData items={faq} />
      <LandingShell
        eyebrow="Trailer loading · 53 ft dry van"
        title="How many pallets fit in a 53 ft trailer?"
        lede={`Live engine answer for US 48 × 40 in and EUR 1 pallets. Interior ${truck.l / 100} × ${truck.w / 100} × ${truck.h / 100} m.`}
        cta={{ href: "/truck-load-calculator?mode=pallets&truck=us_53ft_dry_van", label: "Open the 3D plan" }}
        answer={
          <div className="rounded-lg border border-steel-200 bg-surface p-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-steel-500">US 48 × 40 in · 1 layer</div>
                <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{usNonStack.palletsFitted}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-steel-500">US 48 × 40 in · stacked 2×</div>
                <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{usStackable2.palletsFitted}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-steel-500">EUR 1 · 1 layer, rotation allowed</div>
                <div className="text-3xl font-semibold tabular-nums mt-1 text-ink">{eurNonStack.palletsFitted}</div>
              </div>
            </div>
            <p className="mt-3 text-[12px] text-steel-500">
              Computed live by the Loadplot engine from the 53 ft trailer preset.
            </p>
          </div>
        }
        faq={faq}
        seeAlso={[
          { href: "/truck-load-calculator", label: "Truck load calculator", hint: "pick other trucks" },
          { href: "/how-many-pallets-fit-in-a-40ft-container", label: "40 ft container", hint: "same question, ocean" },
          { href: "/pallet-loading-calculator", label: "Pallet loading", hint: "LDM + floor plan" },
        ]}
      />
    </>
  );
}
