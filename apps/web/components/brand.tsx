import { cn } from "@/lib/utils";

interface BrandProps {
  variant?: "mark" | "lockup";
  /** Mark size in px: 30 in the header, 26 in compact spots. */
  size?: number;
  className?: string;
}

/*
 * The mark is a lime carton drawn like a keycap: flat faces separated by
 * tone (skirt in lime-dark, lit top face with a rim hairline), no outlines.
 * Never recolour it or place it on lime.
 */
const FACES = {
  top: "M12 2.6 L20.6 7.3 L12 12 L3.4 7.3 Z",
  left: "M3.4 7.3 L12 12 L12 21.4 L3.4 16.7 Z",
  right: "M20.6 7.3 L12 12 L12 21.4 L20.6 16.7 Z",
  rim: "M12 4.1 L18.1 7.3 L12 10.5 L5.9 7.3 Z",
};

const COLOURS = {
  face: "#DAF85E",
  rim: "#EEFF9C",
  left: "#85992E",
  right: "#ADC83D",
  ground: "#1C1231",
};

// Same stroke as fill rounds the corners, like the keycap's continuous radius.
const SOFT = { strokeWidth: 1.4, strokeLinejoin: "round" as const };

export function Brand({ variant = "lockup", size = 30, className }: BrandProps) {
  return (
    <span className={cn("inline-flex items-center gap-[9px]", className)}>
      <LoadplotMark size={size} />
      {variant === "lockup" ? (
        <span className="font-display text-[21px] font-extrabold leading-none tracking-[-0.02em] text-milk [font-stretch:88%]">
          Loadplot
        </span>
      ) : null}
    </span>
  );
}

function LoadplotMark({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden className="shrink-0">
      <path d={FACES.left} fill={COLOURS.left} stroke={COLOURS.left} {...SOFT} />
      <path d={FACES.right} fill={COLOURS.right} stroke={COLOURS.right} {...SOFT} />
      <path d={FACES.top} fill={COLOURS.face} stroke={COLOURS.face} {...SOFT} />
      <path d={FACES.rim} fill="none" stroke={COLOURS.rim} strokeWidth={0.7} strokeLinejoin="round" />
    </svg>
  );
}

function markMarkup(): string {
  const face = (d: string, c: string) =>
    `<path d="${d}" fill="${c}" stroke="${c}" stroke-width="1.4" stroke-linejoin="round"/>`;
  return [
    face(FACES.left, COLOURS.left),
    face(FACES.right, COLOURS.right),
    face(FACES.top, COLOURS.face),
    `<path d="${FACES.rim}" fill="none" stroke="${COLOURS.rim}" stroke-width="0.7" stroke-linejoin="round"/>`,
  ].join("");
}

/* App icon: the mark on a plum squircle. Used where an app icon is expected. */
export const APP_ICON_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect width="24" height="24" rx="5.4" fill="${COLOURS.ground}"/><g transform="translate(2.4 2.4) scale(0.8)">${markMarkup()}</g></svg>`;

export const FAVICON_DATA_URI =
  "data:image/svg+xml;utf8," + encodeURIComponent(APP_ICON_SVG);
