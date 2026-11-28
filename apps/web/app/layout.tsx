import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Toaster } from "sonner";
import { FAVICON_DATA_URI } from "@/components/brand";
import { ServiceWorker } from "@/components/service-worker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { archivo, plexMono, plexSans } from "./fonts";
import "./globals.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "Loadplot — Free Container, Truck & Pallet Load Calculator",
    template: "%s | Loadplot",
  },
  description:
    "Free online load calculator for shipping containers, trucks and pallets. Enter box sizes, see live 3D fit, Ti × Hi, LDM and pallet count. No sign-up, no upload — results in seconds.",
  keywords: [
    "container load calculator",
    "pallet calculator",
    "truck load calculator",
    "Ti Hi calculator",
    "LDM calculator",
    "pallet configuration",
    "40ft container pallets",
    "53 ft trailer pallets",
    "box per pallet",
    "freight load planner",
  ],
  authors: [{ name: "Loadplot" }],
  creator: "Loadplot",
  publisher: "Loadplot",
  applicationName: "Loadplot",
  referrer: "origin-when-cross-origin",
  formatDetection: { email: false, address: false, telephone: false },
  icons: { icon: [{ url: FAVICON_DATA_URI, type: "image/svg+xml" }] },
  openGraph: {
    type: "website",
    url: SITE,
    siteName: "Loadplot",
    locale: "en_US",
    title: "Loadplot — Free Container, Truck & Pallet Load Calculator",
    description:
      "Plan loads in seconds. Live 3D fit, Ti × Hi, LDM and pallet counts. 20 ft / 40 ft containers, US & EU trucks, EUR & US pallets.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Loadplot — Free Load Calculator",
    description:
      "Container, truck and pallet load planning in 3D. Free, no sign-up.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

// Runs before first paint: reads the stored choice (or system preference)
// and sets `data-theme` on <html> so the correct palette is live from the
// first frame. No FOUC. Safe for the static export.
const NO_FOUC_SCRIPT = `
(function () {
  try {
    // Default light; dark only when the user explicitly picked it.
    var dark = localStorage.getItem("loadplot.theme") === "dark";
    if (dark) document.documentElement.setAttribute("data-theme", "dark");
    var m = document.querySelector('meta[name="theme-color"]');
    if (m) m.setAttribute("content", dark ? "#0D1015" : "#F4F2EE");
  } catch (e) {}
})();
`.trim();

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable}`}
    >
      <head>
        <meta name="theme-color" content="#F4F2EE" />
        <script dangerouslySetInnerHTML={{ __html: NO_FOUC_SCRIPT }} />
      </head>
      <body className="flex flex-col min-h-screen font-sans antialiased bg-paper text-ink">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Toaster
          theme="system"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--surface)",
              color: "var(--ink)",
              border: "1px solid var(--steel-200)",
            },
          }}
        />
        {PLAUSIBLE_DOMAIN ? (
          <Script
            src="https://plausible.io/js/script.js"
            data-domain={PLAUSIBLE_DOMAIN}
            strategy="afterInteractive"
          />
        ) : null}
        <ServiceWorker />
      </body>
    </html>
  );
}
