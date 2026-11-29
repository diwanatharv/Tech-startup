import type { Metadata } from "next";
import { CalculatorIsland } from "./calculator-island";
import { SeoTable } from "@/components/seo-table";
import { WaitlistCapture } from "@/components/calculator/waitlist-capture";
import { strings } from "@/lib/strings";
import { parseUrlState } from "@/lib/url-state";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";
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
      <section className="max-w-[1440px] mx-auto px-4 pt-5 md:pt-7 pb-5">
        <div className="inline-flex items-center gap-2 h-7 px-3 rounded-chip bg-surface text-[11.5px] font-semibold text-lilac">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" />
          Free · No sign-up · Live 3D
        </div>
        <h1
          className="mt-3 font-bold text-milk max-w-5xl"
          style={{ fontSize: "clamp(26px, 3.2vw, 38px)", lineHeight: 1.12 }}
        >
          Container load calculator — see exactly what fits in a 20 ft or 40 ft.
        </h1>
        <p className="mt-2 text-lilac font-medium max-w-3xl text-[14px] md:text-[15px] leading-[1.5]">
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
