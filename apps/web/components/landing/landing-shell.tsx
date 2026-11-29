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
          <div className="inline-flex items-center gap-2 h-7 px-3 rounded-chip bg-surface text-[11.5px] font-semibold text-lilac">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            {eyebrow}
          </div>
        ) : null}
        <h1
          className="mt-5 font-bold text-milk max-w-4xl"
          style={{ fontSize: "clamp(34px, 5.5vw, 54px)", lineHeight: 1.03, letterSpacing: "-0.02em" }}
        >
          {title}
        </h1>
        <p className="mt-4 text-lilac font-medium max-w-2xl" style={{ fontSize: "clamp(15px, 1.25vw, 17px)", lineHeight: 1.55 }}>{lede}</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link
            href={cta.href}
            className="inline-flex items-center justify-center whitespace-nowrap w-full sm:w-auto h-[42px] px-6 rounded-chip bg-lime text-on-accent font-bold text-[14px] hover:bg-lime-press press"
          >
            {cta.label}
          </Link>
          <span className="text-[12px] font-medium text-lilac-text">Free, no sign-up</span>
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
              className="rounded-lg bg-surface px-4 py-3"
            >
              <summary className="cursor-pointer text-[13.5px] font-bold text-milk">
                {q}
              </summary>
              <p className="mt-2 text-lilac text-[13.5px] font-medium leading-relaxed">{a}</p>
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
              className="block rounded-xl bg-surface p-4 hover:bg-control transition-colors"
            >
              <div className="text-[13.5px] font-bold text-milk">{x.label}</div>
              <div className="text-[11.5px] font-medium text-lilac-text mt-0.5">{x.hint}</div>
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
