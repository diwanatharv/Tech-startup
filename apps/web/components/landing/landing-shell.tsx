import Link from "next/link";
import type { ReactNode } from "react";
import {
  ArrowGlyph,
  ReadoutScreen,
  SCREEN_DOTS,
} from "@/components/landing/readout";
import { Reveal } from "@/components/landing/reveal";
import { cn } from "@/lib/utils";

export interface FaqItem {
  q: string;
  a: string;
}

export interface Answer {
  /** What was measured: "48 × 40 in pallets, one layer". */
  label: string;
  value: string;
  unit?: string;
  /** One line on how the engine got there. */
  note?: string;
  visual?: ReactNode;
}

export interface LandingShellProps {
  eyebrow?: string;
  title: string;
  lede: string;
  cta: { href: string; label: string };
  /** The first answer is the short answer shown beside the question. */
  answers: Answer[];
  plot?: { title: string; caption: string; node: ReactNode };
  specs?: Array<{ label: string; value: string }>;
  body?: ReactNode;
  faq: FaqItem[];
  seeAlso: Array<{ href: string; label: string; hint: string }>;
}

/**
 * Shared template for the quick-answer SEO pages. Answer first: the engine's
 * number sits beside the question, the drawing shows the plan, and the FAQ
 * covers the variants. Pages are server components so the maths runs at
 * build time — never retyped by hand.
 */
export function LandingShell({
  eyebrow,
  title,
  lede,
  cta,
  answers,
  plot,
  specs,
  body,
  faq,
  seeAlso,
}: LandingShellProps) {
  const [short, ...more] = answers;
  return (
    <main className="mx-auto max-w-[1180px] px-4 pb-24 pt-6 md:pt-10">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-[12px] font-semibold text-lilac-text"
      >
        <Link href="/" className="hover:text-milk">
          Loadplot
        </Link>
        <span aria-hidden>/</span>
        <span className="text-lilac">Quick answer</span>
      </nav>

      <section className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:grid-rows-[auto_1fr]">
        <div className="flex flex-col lg:col-start-1 lg:row-start-1">
          {eyebrow ? (
            <span className="inline-flex w-fit items-center gap-2 h-7 px-3 rounded-chip bg-surface text-[11.5px] font-semibold text-lilac">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" aria-hidden />
              {eyebrow}
            </span>
          ) : null}
          <h1
            className="mt-4 font-bold text-milk"
            style={{ fontSize: "clamp(30px, 4.4vw, 48px)", lineHeight: 1.08 }}
          >
            {title}
          </h1>
          <p className="mt-4 max-w-xl text-[15px] md:text-[16px] font-medium leading-relaxed text-lilac">
            {lede}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link
              href={cta.href}
              className="key inline-flex h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-lime px-6 text-[14px] font-bold text-on-accent hover:bg-lime-press sm:w-auto"
            >
              {cta.label}
              <ArrowGlyph />
            </Link>
            <span className="text-[12px] font-medium text-lilac-text">
              Free. No sign-up.
            </span>
          </div>
        </div>

        {short ? (
          <div className="flex flex-col gap-4 rounded-xl bg-surface p-4 md:p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <span className="flex items-center justify-between gap-3">
              <span className="text-[13px] font-bold text-milk">
                Short answer
              </span>
              <span className="truncate text-[12px] font-semibold text-lilac-text">
                {short.label}
              </span>
            </span>
            <ReadoutScreen
              value={short.value}
              unit={short.unit}
              visual={short.visual}
              size="lg"
              className="flex-1"
            />
            {short.note ? (
              <p className="text-[13.5px] font-medium leading-relaxed text-lilac">
                {short.note}
              </p>
            ) : null}
          </div>
        ) : null}
        {specs?.length ? (
          <dl className="flex flex-wrap gap-x-6 gap-y-3 lg:col-start-1 lg:row-start-2 lg:self-end">
            {specs.map((s) => (
              <div key={s.label} className="flex flex-col gap-0.5">
                <dt className="text-[11.5px] font-semibold text-lilac-text">
                  {s.label}
                </dt>
                <dd className="text-[14px] font-bold tabular text-milk">
                  {s.value}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
      </section>

      {more.length ? (
        <section aria-labelledby="more" className="mt-16">
          <SectionTitle id="more" title="Other ways to load it" />
          <ul
            className={cn(
              "mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2",
              more.length >= 3 && "lg:grid-cols-3",
            )}
          >
            {more.map((a) => (
              <li
                key={a.label}
                className="flex min-w-0 flex-col gap-3 rounded-xl bg-surface p-4"
              >
                <span className="text-[14px] font-bold leading-snug text-milk">
                  {a.label}
                </span>
                <ReadoutScreen
                  value={a.value}
                  unit={a.unit}
                  visual={a.visual}
                />
                {a.note ? (
                  <span className="text-[12.5px] font-medium leading-relaxed text-lilac">
                    {a.note}
                  </span>
                ) : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {plot ? (
        <section aria-labelledby="plan" className="mt-16">
          <SectionTitle id="plan" title={plot.title} lede={plot.caption} />
          <div className="mt-5 rounded-xl bg-surface p-3 md:p-4">
            <Reveal
              className="theme-dark rounded-[14px] bg-stage p-3 md:p-5"
              style={SCREEN_DOTS}
            >
              {plot.node}
            </Reveal>
          </div>
        </section>
      ) : null}

      {body ? <section className="mt-16">{body}</section> : null}

      <section
        aria-labelledby="faq"
        className="mt-16 grid gap-6 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)]"
      >
        <SectionTitle
          id="faq"
          title="Questions people ask"
          lede="Short, checked answers. The numbers come from the same engine as the calculators."
        />
        <div className="space-y-2">
          {faq.map(({ q, a }) => (
            <details key={q} className="group rounded-xl bg-surface open:pb-1">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl px-4 py-4 [&::-webkit-details-marker]:hidden">
                <span className="text-[14.5px] font-bold leading-snug text-milk">
                  {q}
                </span>
                <span
                  aria-hidden
                  className="key grid h-7 w-7 shrink-0 place-items-center rounded-md bg-control text-lilac group-open:bg-lilac-fill group-open:text-on-accent"
                >
                  <svg
                    viewBox="0 0 10 10"
                    className="h-2.5 w-2.5 transition-transform group-open:rotate-45"
                  >
                    <path
                      d="M5 1v8M1 5h8"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </summary>
              <p className="px-4 pb-4 text-[14px] font-medium leading-relaxed text-lilac">
                {a}
              </p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="next" className="mt-16">
        <SectionTitle id="next" title="Keep going" />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {seeAlso.map((x) => (
            <Link
              key={x.href}
              href={x.href}
              className="group flex items-center justify-between gap-4 rounded-xl bg-surface p-4"
            >
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-[15px] font-bold text-milk">
                  {x.label}
                </span>
                <span className="text-[12px] font-medium text-lilac-text">
                  {x.hint}
                </span>
              </span>
              <span className="key grid h-8 w-8 shrink-0 place-items-center rounded-md bg-control text-lilac group-hover:bg-lime group-hover:text-on-accent">
                <ArrowGlyph />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

function SectionTitle({
  id,
  title,
  lede,
}: {
  id: string;
  title: string;
  lede?: string;
}) {
  return (
    <div className="max-w-2xl">
      <h2
        id={id}
        className="text-[24px] md:text-[28px] font-bold leading-tight text-milk"
      >
        {title}
      </h2>
      {lede ? (
        <p className="mt-2 text-[14px] font-medium leading-relaxed text-lilac">
          {lede}
        </p>
      ) : null}
    </div>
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
