import { cn } from "@/lib/utils";

interface BrandProps {
  variant?: "mark" | "lockup";
  tone?: "ink" | "white";
  className?: string;
}

/**
 * Loadplot brand lockup.
 *
 * - `mark`: isometric box inside an L-shaped dimension bracket with ticks.
 *   Orange top face stays orange on both backgrounds (brief §2).
 * - `lockup`: mark + "Loadplot" wordmark in Archivo 800, width 112%.
 */
export function Brand({ variant = "lockup", tone = "ink", className }: BrandProps) {
  const textColor = tone === "white" ? "text-stage-text" : "text-ink";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LoadplotMark tone={tone} />
      {variant === "lockup" ? (
        <span
          className={cn(
            "font-display font-extrabold text-20 tracking-tight",
            textColor,
          )}
          style={{ fontStretch: "112%" }}
        >
          Loadplot
        </span>
      ) : null}
    </span>
  );
}

function LoadplotMark({ tone }: { tone: "ink" | "white" }) {
  const ink = tone === "white" ? "#E6EAF0" : "#0E1116";
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      aria-hidden
      className="shrink-0"
    >
      {/* L bracket with end ticks */}
      <path
        d="M2 4 V22 H22"
        stroke={ink}
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M1 4 H3 M22 21 V23" stroke={ink} strokeWidth="1.5" strokeLinecap="round" />
      {/* Isometric box */}
      <g stroke={ink} strokeWidth="1.5" strokeLinejoin="round" fill="none">
        {/* top face (orange fill) */}
        <path d="M7 9 L12 7 L17 9 L12 11 Z" fill="var(--orange-600)" stroke={ink} />
        {/* left face */}
        <path d="M7 9 V15 L12 17 V11 Z" />
        {/* right face */}
        <path d="M17 9 V15 L12 17 V11 Z" />
      </g>
    </svg>
  );
}

export function Favicon() {
  /* Keep in sync with Brand mark. Shipped as inline SVG via metadata.icons. */
  return null;
}

export const FAVICON_DATA_URI =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
      <path d="M7 9 L12 7 L17 9 L12 11 Z" fill="#E8590C" stroke="#0E1116" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M7 9 V15 L12 17 V11 Z" fill="none" stroke="#0E1116" stroke-width="1.5" stroke-linejoin="round"/>
      <path d="M17 9 V15 L12 17 V11 Z" fill="none" stroke="#0E1116" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`,
  );
