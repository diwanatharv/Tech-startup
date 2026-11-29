/**
 * Item colours are data, not chrome: each SKU name hashes to one colour so it
 * reads the same in the manifest, the 3D plan and every plot. Colour-blind
 * safe palette (Okabe–Ito plus extensions).
 */
const ITEM_COLORS = [
  "#56B4E9",
  "#009E73",
  "#F0E442",
  "#0072B2",
  "#D55E00",
  "#CC79A7",
  "#E69F00",
  "#8CD17D",
  "#B6992D",
  "#499894",
  "#A0CBE8",
  "#FF9D9A",
];

export function nameToColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return ITEM_COLORS[Math.abs(hash) % ITEM_COLORS.length];
}

/** Multiply each channel by `k` (0–1): the keycap skirt is the colour at 62%. */
export function darken(hex: string, k: number): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = (s: number) =>
    Math.round(((v >> s) & 255) * k)
      .toString(16)
      .padStart(2, "0");
  return `#${ch(16)}${ch(8)}${ch(0)}`;
}

/** Dark or light ink for a label drawn on an item colour. */
export function inkOn(hex: string): string {
  const v = parseInt(hex.slice(1), 16);
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const lum = 0.2126 * lin((v >> 16) & 255) + 0.7152 * lin((v >> 8) & 255) + 0.0722 * lin(v & 255);
  return lum > 0.3 ? "#1C1231" : "#FFFFFF";
}
