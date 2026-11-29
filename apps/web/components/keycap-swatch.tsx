import type { CSSProperties } from "react";

interface KeycapSwatchProps {
  /** Any CSS colour: the item's identity colour. */
  colour: string;
  size?: number;
}

/**
 * The brand's signature shape: an item colour drawn as a keycap. A skirt in
 * the colour darkened to 62% with radius 0.26 of its size, and a top face
 * inset 9% at the sides, 7% at the top and 20% at the bottom with a rim
 * hairline.
 */
export function KeycapSwatch({ colour, size = 20 }: KeycapSwatchProps) {
  const skirt: CSSProperties = {
    width: size,
    height: size,
    borderRadius: size * 0.26,
    background: `color-mix(in srgb, ${colour} 62%, black)`,
  };
  const face: CSSProperties = {
    top: size * 0.07,
    right: size * 0.09,
    bottom: size * 0.2,
    left: size * 0.09,
    borderRadius: size * 0.208,
    background: colour,
    boxShadow: `inset 0 0 0 ${Math.max(0.5, size / 40)}px rgb(255 255 255 / 0.28)`,
  };
  return (
    <span aria-hidden className="relative block shrink-0" style={skirt}>
      <span className="absolute" style={face} />
    </span>
  );
}
