import Link from "next/link";
import type { ReactNode } from "react";

export interface FaqItem {
  q: string;
  a: string;
}

export interface LandingShellProps {
  eyebrow?: string;
  title: string;
  lede: string;
  cta: { href: string; label: string };
  answer?: ReactNode;
  body?: ReactNode;
  faq: FaqItem[];
  seeAlso: Array<{ href: string; label: string; hint: string }>;
}

/**
 * Shared template for Phase 5 SEO landing pages. Each caller passes the
 * engine-derived answer. Pages are server components so the maths runs at
 * build time — never retyped by hand.
 */
export function LandingShell({
  eyebrow,
  title,
  lede,
  cta,
  answer,
  body,
  faq,
  seeAlso,
}: LandingShellProps) {
  return (
    <main>
      <section className="max-w-[1100px] mx-auto px-4 pt-10 md:pt-14 pb-6">
        {eyebrow ? (
          <div className="inline-flex items-center gap-2 h-7 px-2.5 rounded-chip border border-steel-200 bg-surface text-[11px] text-steel-500 uppercase tracking-wider font-medium">
            <span className="h-1.5 w-1.5 rounded-full bg-success" />
            {eyebrow}
          </div>
        ) : null}
        <h1
          className="mt-5 font-display font-extrabold tracking-tight text-ink max-w-4xl"
          style={{ fontSize: "clamp(34px, 5.5vw, 54px)", lineHeight: 1.03, letterSpacing: "-0.02em" }}
        >
          {title}
        </h1>
        <p className="mt-4 text-steel-700 max-w-2xl" style={{ fontSize: "clamp(16px, 1.25vw, 18px)", lineHeight: 1.55 }}>{lede}</p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            href={cta.href}
            className="inline-flex items-center h-10 px-4 rounded-md bg-primary text-primary-foreground font-medium hover:bg-orange-800 transition-colors"
          >
            {cta.label}
          </Link>
          <span className="text-[12px] text-steel-500">Free · No sign-up</span>
        </div>
      </section>

      {answer ? (
        <section className="max-w-[1100px] mx-auto px-4 pb-6">{answer}</section>
      ) : null}

      {body ? (
        <section className="max-w-[1100px] mx-auto px-4 pb-8 prose-loadplot">
          {body}
        </section>
      ) : null}

      <section className="max-w-[1100px] mx-auto px-4 pb-10">
        <h2 className="section-label mb-3">Frequently asked</h2>
        <div className="space-y-3">
          {faq.map(({ q, a }, i) => (
            <details
              key={i}
              className="rounded-md border border-steel-200 bg-surface px-4 py-3"
            >
              <summary className="cursor-pointer text-ink font-medium">
                {q}
              </summary>
              <p className="mt-2 text-steel-700 text-sm leading-relaxed">{a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="max-w-[1100px] mx-auto px-4 pb-20">
        <h2 className="section-label mb-3">See also</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {seeAlso.map((x) => (
            <Link
              key={x.href}
              href={x.href}
              className="block rounded-md border border-steel-200 bg-surface p-4 hover:bg-steel-100"
            >
              <div className="text-sm font-medium text-ink">{x.label}</div>
              <div className="text-[12px] text-steel-500 mt-0.5">{x.hint}</div>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

export function FaqStructuredData({ items }: { items: FaqItem[] }) {
  const json = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(json) }}
    />
  );
}
