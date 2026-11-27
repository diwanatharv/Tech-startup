/**
 * Parse free-form dimension text (brief §5: forgiving input).
 *
 * Accepts: "40x30x20", "40 × 30 × 20 cm", "40, 30, 20", "40*30*20",
 * decimal comma "12,5x7,5x3", first row of a TSV/CSV paste.
 *
 * Returns { l, w, h, qty? } in the unit the user is typing (no conversion).
 */
export interface Parsed {
  l?: number;
  w?: number;
  h?: number;
  qty?: number;
}

export function parseDimensions(raw: string): Parsed | null {
  if (!raw) return null;
  // Take first non-empty line.
  const line = raw.split(/\r?\n/).find((s) => s.trim().length > 0) ?? "";
  // Split on any mix of x, ×, *, comma, tab, semicolon, or whitespace runs.
  const tokens = line
    .replace(/,(\d)/g, ".$1") // treat "12,5" as decimal if followed by a digit
    .split(/\s*[x×*,;\t]\s*|\s{2,}/)
    .map((t) => t.replace(/[^\d.-]+$/, "").trim())
    .filter(Boolean);
  const nums = tokens
    .map((t) => Number(t))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (nums.length < 3) return null;
  const [l, w, h, qty] = nums;
  return { l, w, h, qty: Number.isInteger(qty) ? qty : undefined };
}
