import type { Metadata } from "next";
import { TruckIsland } from "./truck-island";
import type { TruckFormValue } from "@/components/calculator/truck-form";
import type { TruckPresetId } from "@/lib/presets";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
const PAGE_URL = `${SITE}/truck-load-calculator`;
const TITLE = "Truck Load Calculator — US & EU Trucks, LDM, 3D Fit";
const DESCRIPTION =
  "Free truck load calculator. Load boxes or pallets into US 53 ft / 48 ft dry vans, box trucks, and EU 13.6 m curtainsiders and mega trailers. See fit, floor rows, LDM and payload warnings with a live 3D preview. No sign-up.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "truck load calculator",
    "53 ft trailer calculator",
    "48 ft dry van calculator",
    "LDM calculator",
    "loading metres calculator",
    "curtainsider load planner",
    "truck pallet calculator",
    "box truck calculator",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: { type: "website", url: PAGE_URL, siteName: "Loadplot", title: TITLE, description: DESCRIPTION },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Loadplot Truck Load Calculator",
  url: PAGE_URL,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

const breadcrumbLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE}/` },
    { "@type": "ListItem", position: 2, name: "Truck Load Calculator", item: PAGE_URL },
  ],
};

type PageSearchParams = Record<string, string | string[] | undefined>;

export default async function Page({ searchParams }: { searchParams: Promise<PageSearchParams> }) {
  const params = await searchParams;
  const initial = parseInitial(params);
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <section className="max-w-[1440px] mx-auto px-4 pt-8 md:pt-10 pb-6">
        <div className="inline-flex items-center gap-2 h-7 px-2.5 rounded-chip border border-steel-200 bg-surface text-[11px] text-steel-500 uppercase tracking-wider font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Free · No sign-up · LDM + 3D
        </div>
        <h1
          className="mt-5 font-display font-extrabold tracking-tight text-ink max-w-4xl"
          style={{ fontSize: "clamp(34px, 5.5vw, 54px)", lineHeight: 1.03, letterSpacing: "-0.02em" }}
        >
          Truck load calculator — US &amp; EU trucks, LDM, live 3D.
        </h1>
        <p className="mt-4 text-steel-700 max-w-2xl" style={{ fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.55 }}>
          Pick a US 53 ft / 48 ft dry van, box truck or EU 13.6 m curtainsider,
          load boxes or pallets, and get floor rows, payload used and loading
          metres (LDM) live — with a 3D preview you can print.
        </p>
      </section>
      <TruckIsland initial={initial} />
    </main>
  );
}

function parseInitial(params: PageSearchParams): TruckFormValue {
  const asStr = (k: string) =>
    typeof params[k] === "string" ? (params[k] as string) : undefined;
  const asNum = (k: string) => {
    const s = asStr(k);
    if (s == null) return undefined;
    const n = Number(s);
    return Number.isFinite(n) ? n : undefined;
  };
  const mode = asStr("mode") === "pallets" ? "pallets" as const : "boxes" as const;
  const pl = asNum("pl");
  const pw = asNum("pw");
  const ph = asNum("ph");
  const pkg = asNum("pkg");
  const n = asNum("n");

  const prefilledPallets = mode === "pallets" && pl && pw && ph && n ? [
    { name: "Pallet", l: pl, w: pw, h: ph, qty: n, weight: pkg ?? undefined, stackable: false },
  ] : [
    { name: "Pallet A", l: 120, w: 80, h: 150, qty: 10, stackable: false },
  ];

  return {
    truckId: (asStr("truck") as TruckPresetId) ?? "eu_13_6m_curtainsider",
    mode,
    rotationLock: "allow",
    boxes: [{ name: "Box A", l: 50, w: 40, h: 30, qty: 50 }],
    pallets: prefilledPallets,
    units: "cm",
  };
}
