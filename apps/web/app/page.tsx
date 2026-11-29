import Link from "next/link";
import type { Metadata } from "next";
import { HeroLoadGrid } from "@/components/landing/hero-load-grid";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";

export const metadata: Metadata = {
  title: {
    absolute: "Loadplot — Free Load Calculator for Containers, Trucks & Pallets",
  },
  description:
    "Free 3D load calculator for 20 ft / 40 ft shipping containers, US and EU trucks, and EUR / US pallets. See live fit, Ti × Hi, LDM and pallet count in seconds. No sign-up.",
  alternates: { canonical: SITE },
};

const CALCS = [
  {
    href: "/container-load-calculator",
    label: "Container Load Calculator",
    keyword: "20 ft, 40 ft, high cube, reefer, open top",
    body: "Pack boxes into a 20-foot or 40-foot shipping container. Live 3D plan, CBM, loading order and a printable plot sheet.",
  },
  {
    href: "/truck-load-calculator",
    label: "Truck Load Calculator",
    keyword: "US dry vans, EU curtainsiders, LDM",
    body: "Fit cartons or pallets into US 53 ft / 48 ft dry vans and EU 13.6 m trailers. Loading metres (LDM), rotation hints and payload warnings.",
  },
  {
    href: "/pallet-calculator",
    label: "Pallet Calculator (Ti × Hi)",
    keyword: "EUR 1/2/6, US 48 × 40, custom",
    body: "Compute boxes per layer (Ti), layers (Hi) and boxes per pallet for EUR and US pallets. Printable first-layer pattern included.",
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Loadplot",
  url: SITE,
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE}/container-load-calculator?qty={qty}&l={l}&w={w}&h={h}`,
    "query-input": "required name=qty",
  },
};

export default function HomePage() {
  return (
    <main className="max-w-[1180px] mx-auto px-4 pt-10 md:pt-16 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:items-center">
        <div>
          <div
            className="inline-flex items-center gap-2 h-7 px-3 rounded-chip bg-surface text-[11.5px] font-semibold text-lilac rise"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            Free · No sign-up · Live 3D
          </div>
          <h1
            className="mt-5 font-bold text-milk"
            style={{ fontSize: "clamp(38px, 5.4vw, 64px)", lineHeight: 1.03 }}
          >
            Free load calculator for containers, trucks and pallets.
          </h1>
          <p
            className="mt-5 text-lilac font-medium max-w-xl"
            style={{ fontSize: "clamp(15px, 1.3vw, 18px)", lineHeight: 1.55 }}
          >
            Plan shipments in seconds. Enter box dimensions and quantity — Loadplot
            computes the fit, utilisation, pallet count and LDM live, with a 3D
            preview you can rotate, slice and print. No sign-up, no upload, no
            credit card.
          </p>
          <div
            className="mt-8 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-3 rise"
            style={{ "--d": "0.06s" } as React.CSSProperties}
          >
            <Link
              href="/container-load-calculator"
              className="inline-flex items-center justify-center whitespace-nowrap h-[42px] px-6 rounded-chip bg-lime text-on-accent font-bold text-[14px] hover:bg-lime-press press"
            >
              Open the container calculator
            </Link>
            <Link
              href="/pallet-calculator"
              className="inline-flex items-center justify-center whitespace-nowrap h-[42px] px-6 rounded-chip bg-control text-milk font-semibold text-[14px] hover:bg-control-selected press"
            >
              Open the pallet calculator
            </Link>
          </div>
        </div>
        <HeroLoadGrid />
      </div>

      <section aria-labelledby="calcs" className="mt-20">
        <h2 id="calcs" className="text-[24px] md:text-[28px] font-bold text-milk">
          Pick a calculator
        </h2>
        <p className="mt-2 text-lilac font-medium max-w-2xl text-15">
          Every tool is free, works in the browser and shares a URL you can
          paste into email.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {CALCS.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="flex flex-col rounded-xl bg-surface p-5 hover:bg-control transition-colors"
            >
              <h3 className="text-[15px] font-bold text-milk">{c.label}</h3>
              <div className="text-[11.5px] font-medium text-lilac-text mt-1">{c.keyword}</div>
              <p className="text-[13px] font-medium text-lilac mt-3 leading-relaxed">{c.body}</p>
              <div className="mt-auto pt-4 text-[12.5px] text-lilac font-semibold">Open calculator</div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="why" className="mt-16">
        <h2 id="why" className="text-[24px] md:text-[28px] font-bold text-milk">
          Why Loadplot
        </h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          <Bullet title="Live 3D">
            Rotate, slice layers, step through loading order. WebGL in every
            modern browser — nothing to install.
          </Bullet>
          <Bullet title="Engine correct">
            Every answer comes from the same packing engine. Over 20 000
            cross-engine parity cases pass with zero drift.
          </Bullet>
          <Bullet title="Yours to keep">
            Share the URL — the whole plan is in the link. Print a plot sheet
            for the loading bay. Nothing leaves your browser.
          </Bullet>
        </div>
      </section>

      <section aria-labelledby="deep-links" className="mt-16">
        <h2 id="deep-links" className="text-[24px] md:text-[28px] font-bold text-milk">
          Common questions
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          <DeepLink href="/how-many-pallets-fit-in-a-53-ft-trailer">
            How many pallets fit in a 53 ft trailer?
          </DeepLink>
          <DeepLink href="/how-many-pallets-fit-in-a-40ft-container">
            How many pallets fit in a 40 ft container?
          </DeepLink>
          <DeepLink href="/pallet-configuration-calculator">
            What is Ti × Hi? Pallet configuration calculator.
          </DeepLink>
          <DeepLink href="/pallet-loading-calculator">
            Pallet loading calculator with LDM.
          </DeepLink>
        </ul>
      </section>
    </main>
  );
}

function Bullet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl bg-surface p-5">
      <h3 className="section-label">{title}</h3>
      <p className="mt-2 text-lilac text-[13.5px] font-medium leading-relaxed">{children}</p>
    </div>
  );
}

function DeepLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="flex items-center min-h-[44px] rounded-lg bg-surface px-4 py-3 text-[13.5px] font-semibold text-milk hover:bg-control transition-colors"
      >
        {children}
      </Link>
    </li>
  );
}
