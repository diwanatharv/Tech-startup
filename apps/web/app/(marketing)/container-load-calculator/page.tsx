import type { Metadata } from "next";
import { CalculatorIsland } from "./calculator-island";
import { SeoTable } from "@/components/seo-table";
import { WaitlistCapture } from "@/components/calculator/waitlist-capture";
import { strings } from "@/lib/strings";
import { parseUrlState } from "@/lib/url-state";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://loadplot.com";
const PAGE_URL = `${SITE}/container-load-calculator`;
const TITLE = "Container Load Calculator — 20 ft & 40 ft 3D Load Plan";
const DESCRIPTION =
  "Free container load calculator. Enter box dimensions and quantity to see how many fit in a 20 ft, 40 ft, 40 ft high cube, reefer or open-top container — with a live 3D preview, CBM and loading order. No sign-up.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  keywords: [
    "container load calculator",
    "20ft container calculator",
    "40ft container calculator",
    "40 high cube loading calculator",
    "container packing calculator",
    "CBM calculator",
    "shipping container load planner",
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
  name: "Loadplot Container Load Calculator",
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
    {
      "@type": "ListItem",
      position: 2,
      name: "Container Load Calculator",
      item: PAGE_URL,
    },
  ],
};

type PageSearchParams = Record<string, string | string[] | undefined>;

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<PageSearchParams>;
}) {
  const params = await searchParams;
  const initial = parseUrlState(params);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <section className="max-w-[1440px] mx-auto px-4 pt-8 md:pt-10 pb-6">
        <div className="inline-flex items-center gap-2 h-7 px-2.5 rounded-chip border border-steel-200 bg-surface text-[11px] text-steel-500 uppercase tracking-wider font-medium">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Free · No sign-up · Live 3D
        </div>
        <h1
          className="mt-5 font-display font-extrabold tracking-tight text-ink max-w-4xl"
          style={{ fontSize: "clamp(34px, 5.5vw, 54px)", lineHeight: 1.03, letterSpacing: "-0.02em" }}
        >
          Container load calculator — see exactly what fits in a 20 ft or 40 ft.
        </h1>
        <p className="mt-4 text-steel-700 max-w-2xl" style={{ fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.55 }}>
          {strings.hero.title} Enter carton dimensions and quantity — the 3D
          load plan, CBM and loading order update live for 20 ft, 40 ft, 40 ft
          high cube, reefer and open-top containers.
        </p>
      </section>

      <CalculatorIsland initial={initial} />

      <SeoTable />

      <section className="max-w-[1440px] mx-auto px-4 pb-20">
        <WaitlistCapture />
      </section>
    </main>
  );
}
