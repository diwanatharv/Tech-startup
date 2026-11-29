import type { FaqItem } from "@/components/landing/landing-shell";

/**
 * Questions as ruled rows: a full rule above each, the question in the
 * display face, a + key that turns into × when the answer is open.
 */
export function FaqRules({ items }: { items: FaqItem[] }) {
  return (
    <div className="border-b border-plum3">
      {items.map(({ q, a }) => (
        <details key={q} className="group border-t border-plum3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-[20px] font-extrabold leading-tight tracking-[-0.015em] text-milk [font-stretch:88%] md:text-[24px]">
              {q}
            </span>
            <span
              aria-hidden
              className="key grid h-8 w-8 shrink-0 place-items-center rounded-[10px] bg-surface text-on-accent group-open:bg-lilac-fill"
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
          <p className="max-w-2xl pb-6 text-[15px] font-medium leading-relaxed text-lilac">
            {a}
          </p>
        </details>
      ))}
    </div>
  );
}
