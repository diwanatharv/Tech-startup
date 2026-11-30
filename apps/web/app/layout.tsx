import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Toaster } from "sonner";
import { FAVICON_DATA_URI } from "@/components/brand";
import { ServiceWorker } from "@/components/service-worker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { body, display } from "./fonts";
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
    images: [
      {
        url: "/og.png",
        width: 1200,
        height: 630,
        alt: "Loadplot — free load calculator for containers, trucks and pallets",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Loadplot — Free Load Calculator",
    description:
      "Container, truck and pallet load planning in 3D. Free, no sign-up.",
    images: ["/og.png"],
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
  themeColor: "#F4F1FA",
  colorScheme: "light",
};

const PLAUSIBLE_DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="flex flex-col min-h-screen font-sans antialiased bg-paper text-ink">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <SiteFooter />
        <Toaster
          theme="light"
          position="bottom-right"
          toastOptions={{
            style: {
              background: "var(--plum2)",
              color: "var(--milk)",
              border: "none",
              borderRadius: "16px",
              boxShadow: "0 10px 32px rgb(28 18 49 / 0.16)",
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
