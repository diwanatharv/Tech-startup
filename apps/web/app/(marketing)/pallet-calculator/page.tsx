import type { Metadata } from "next";
import { PalletIsland } from "./pallet-island";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
const PAGE_URL = `${SITE}/pallet-calculator`;
const TITLE = "Pallet Calculator — Ti × Hi, Boxes Per Pallet, 3D Preview";
const DESCRIPTION =
  "Free pallet calculator. Enter boxes and pick EUR 1, EUR 2, EUR 6 or US 48 × 40 to compute Ti × Hi, boxes per pallet, pallets needed, total height and gross weight — with a live 3D view and a printable first-layer pattern.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "pallet calculator",
    "Ti Hi calculator",
    "pallet configuration calculator",
    "boxes per pallet",
    "EUR pallet calculator",
    "US pallet calculator",
    "pallet loading calculator",
    "pallet pattern generator",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    url: PAGE_URL,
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
  name: "Loadplot Pallet Calculator",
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
    { "@type": "ListItem", position: 2, name: "Pallet Calculator", item: PAGE_URL },
  ],
};

export default function Page() {
  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }} />
      <section className="max-w-[1440px] mx-auto px-4 pt-8 md:pt-10 pb-6">
        <div className="inline-flex items-center gap-2 h-7 px-2.5 rounded-chip border border-steel-200 bg-surface text-[11px] text-steel-500 uppercase tracking-wider font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Free · No sign-up · Ti × Hi + 3D
        </div>
        <h1
          className="mt-5 font-display font-extrabold tracking-tight text-ink max-w-4xl"
          style={{ fontSize: "clamp(34px, 5.5vw, 54px)", lineHeight: 1.03, letterSpacing: "-0.02em" }}
        >
          Pallet calculator — Ti × Hi, boxes per pallet, live 3D.
        </h1>
        <p className="mt-4 text-steel-700 max-w-2xl" style={{ fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.55 }}>
          Enter boxes, pick EUR 1, EUR 2, EUR 6 or US 48 × 40, and the engine
          computes Ti, Hi, boxes per pallet, total height and gross weight.
          Step through the 3D plan or print a first-layer pattern for the dock.
        </p>
      </section>
      <PalletIsland />
    </main>
  );
}
