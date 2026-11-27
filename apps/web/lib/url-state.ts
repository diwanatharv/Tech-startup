import { CONTAINER_TYPES, type ContainerType } from "@packing-app/types";
import {
  createParser,
  parseAsFloat,
  parseAsInteger,
  parseAsStringLiteral,
} from "nuqs/server";

const parseAsContainerType = parseAsStringLiteral(CONTAINER_TYPES as readonly ContainerType[]);
const parseAsUnits = parseAsStringLiteral(["cm", "in"] as const);

// URL carries cm always. Units toggle is display-only.
export const urlParsers = {
  l: parseAsFloat.withDefault(40),
  w: parseAsFloat.withDefault(30),
  h: parseAsFloat.withDefault(25),
  qty: parseAsInteger.withDefault(500),
  container: parseAsContainerType.withDefault("20ft_standard"),
  u: parseAsUnits.withDefault("cm"),
} as const;

export type UrlState = {
  l: number;
  w: number;
  h: number;
  qty: number;
  container: ContainerType;
  u: "cm" | "in";
};

// Server-side parser from URLSearchParams (Next.js server component).
// Clamp to valid ranges so a bad shared link (?l=0, ?qty=99999, ...) falls back to defaults instead of poisoning the form.
export function parseUrlState(searchParams: Record<string, string | string[] | undefined>): UrlState {
  const read = (key: keyof typeof urlParsers): string => {
    const v = searchParams[key];
    if (Array.isArray(v)) return v[0] ?? "";
    return v ?? "";
  };
  const dim = (raw: number | null, fallback: number): number =>
    raw !== null && raw > 0 && raw < 10000 ? raw : fallback;
  const qty = urlParsers.qty.parse(read("qty"));
  return {
    l: dim(urlParsers.l.parse(read("l")), 40),
    w: dim(urlParsers.w.parse(read("w")), 30),
    h: dim(urlParsers.h.parse(read("h")), 25),
    qty: qty !== null && qty >= 1 && qty <= 100000 ? qty : 500,
    container: urlParsers.container.parse(read("container")) ?? "20ft_standard",
    u: urlParsers.u.parse(read("u")) ?? "cm",
  };
}

// Keep the import live even if createParser isn't referenced directly — nuqs re-exports via this module.
export const _createParser = createParser;
