import { Bricolage_Grotesque, Hanken_Grotesk } from "next/font/google";

/* Display: Bricolage Grotesque, run condensed and heavy for headlines. */
export const display = Bricolage_Grotesque({
  subsets: ["latin"],
  axes: ["wdth", "opsz"],
  variable: "--font-display",
  display: "swap",
});

/* Body and UI: Hanken Grotesk, with tabular figures where numbers count. */
export const body = Hanken_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});
