import type { Metadata } from "next";
import { CalculatorIsland } from "./calculator-island";
import { SeoTable } from "@/components/seo-table";
import { WaitlistCapture } from "@/components/calculator/waitlist-capture";
import { strings } from "@/lib/strings";
import { parseUrlState } from "@/lib/url-state";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://loadplot.com";
const PAGE_URL = `${SITE}/container-load-calculator`;
const DESCRIPTION =
  "Free 3D container load planner. Enter box dimensions and quantity — see exactly what fits in a 20ft or 40ft container. No sign-up.";

export const metadata: Metadata = {
  title: "Container Load Calculator — Free 3D Load Plan | Loadplot",
  description: DESCRIPTION,
  robots: "index, follow",
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    siteName: "Loadplot",
    title: "Container Load Calculator — Free 3D Load Plan",
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: "Container Load Calculator — Free 3D Load Plan",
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
          className="mt-4 font-display font-extrabold tracking-tight text-ink max-w-3xl"
          style={{ fontSize: "clamp(32px, 5vw, 48px)", lineHeight: 1.05 }}
        >
          See exactly what fits.
        </h1>
        <p className="mt-3 text-steel-700 max-w-2xl text-16">
          {strings.hero.title} Enter your carton dimensions and quantity — the
          3D load plan, CBM and loading order update live.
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
