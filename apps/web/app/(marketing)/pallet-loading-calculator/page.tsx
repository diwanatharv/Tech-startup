import type { Metadata } from "next";
import { FaqStructuredData, LandingShell } from "@/components/landing/landing-shell";
import { planTruck } from "@/lib/truck-engine";
import { PALLET_PRESETS, TRUCK_PRESETS } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://loadplot.com";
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
  openGraph: { type: "website", url: URL, siteName: "Loadplot", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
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
      <FaqStructuredData items={faq} />
      <LandingShell
        eyebrow="Pallet loading · LDM"
        title="Pallet loading calculator — LDM, floor rows and printable plans"
        lede="Load EUR or US pallets into trucks and shipping containers. Loadplot computes loading metres (LDM), floor rows, rotation hints and payload in seconds — with a printable floor plan for the dock."
        cta={{ href: "/truck-load-calculator?mode=pallets", label: "Open the truck calculator" }}
        answer={
          <div className="rounded-lg border border-steel-200 bg-surface p-5">
            <div className="text-[11px] uppercase tracking-wider text-steel-500">
              Example · 33 EUR 1 pallets · 13.6 m curtainsider
            </div>
            <div className="mt-2 flex flex-wrap items-baseline gap-x-8 gap-y-3">
              <KeyNum label="Pallets fit" value={String(ldmExample.palletsFitted)} />
              <KeyNum label="LDM" value={ldmExample.ldm.toFixed(1)} />
              <KeyNum label="Floor rows" value={String(ldmExample.floorRows)} />
            </div>
            <p className="mt-3 text-[12px] text-steel-500">
              Computed live by the Loadplot engine. LDM = N × L × W / 2.4.
            </p>
          </div>
        }
        faq={faq}
        seeAlso={[
          { href: "/pallet-calculator", label: "Pallet calculator", hint: "Ti × Hi" },
          { href: "/truck-load-calculator", label: "Truck load calculator", hint: "trucks + LDM" },
          { href: "/how-many-pallets-fit-in-a-53-ft-trailer", label: "53 ft trailer", hint: "quick answer" },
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
