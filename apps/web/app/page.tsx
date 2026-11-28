import Link from "next/link";
import type { Metadata } from "next";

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
    <main className="max-w-[1100px] mx-auto px-4 pt-10 md:pt-16 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <div className="inline-flex items-center gap-2 h-7 px-2.5 rounded-chip border border-steel-200 bg-surface text-[11px] text-steel-500 uppercase tracking-wider font-medium">
        <span className="h-1.5 w-1.5 rounded-full bg-success" />
        Free · No sign-up · Live 3D
      </div>
      <h1
        className="mt-5 font-display font-extrabold tracking-tight text-ink max-w-4xl"
        style={{ fontSize: "clamp(40px, 7vw, 68px)", lineHeight: 1.02, letterSpacing: "-0.02em" }}
      >
        Free load calculator for containers, trucks and pallets.
      </h1>
      <p className="mt-5 text-steel-700 max-w-2xl" style={{ fontSize: "clamp(16px, 1.3vw, 19px)", lineHeight: 1.55 }}>
        Plan shipments in seconds. Enter box dimensions and quantity — Loadplot
        computes the fit, utilisation, pallet count and LDM live, with a 3D
        preview you can rotate, slice and print. No sign-up, no upload, no
        credit card.
      </p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Link
          href="/container-load-calculator"
          className="inline-flex items-center h-11 px-5 rounded-md bg-primary text-primary-foreground font-medium hover:bg-orange-800 transition-colors"
        >
          Open the container calculator
        </Link>
        <Link
          href="/pallet-calculator"
          className="inline-flex items-center h-11 px-5 rounded-md border border-steel-200 bg-surface text-ink font-medium hover:bg-steel-100 transition-colors"
        >
          Open the pallet calculator
        </Link>
      </div>

      <section aria-labelledby="calcs" className="mt-14">
        <h2 id="calcs" className="font-display text-2xl md:text-3xl font-bold text-ink tracking-tight">
          Pick a calculator
        </h2>
        <p className="mt-2 text-steel-700 max-w-2xl text-15">
          Every tool is free, works in the browser and shares a URL you can
          paste into email.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {CALCS.map((c) => (
            <Link
              key={c.href}
              href={c.href}
              className="block rounded-lg border border-steel-200 bg-surface p-5 hover:bg-steel-100 transition-colors"
            >
              <h3 className="text-base font-semibold text-ink">{c.label}</h3>
              <div className="text-[12px] text-steel-500 mt-1">{c.keyword}</div>
              <p className="text-[13px] text-steel-700 mt-3 leading-relaxed">{c.body}</p>
              <div className="mt-4 text-[12px] text-accent-text font-medium">Open →</div>
            </Link>
          ))}
        </div>
      </section>

      <section aria-labelledby="why" className="mt-16">
        <h2 id="why" className="font-display text-2xl md:text-3xl font-bold text-ink tracking-tight">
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
        <h2 id="deep-links" className="font-display text-2xl md:text-3xl font-bold text-ink tracking-tight">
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
    <div>
      <h3 className="section-label">{title}</h3>
      <p className="mt-2 text-steel-700 text-sm leading-relaxed">{children}</p>
    </div>
  );
}

function DeepLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link
        href={href}
        className="block rounded-md border border-steel-200 bg-surface px-4 py-3 text-sm text-ink hover:bg-steel-100"
      >
        {children}
      </Link>
    </li>
  );
}
