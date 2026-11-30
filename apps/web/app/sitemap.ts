import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://loadplot.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const main = (path: string, priority: number): MetadataRoute.Sitemap[number] => ({
    url: `${SITE}${path}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority,
  });
  return [
    main("/", 1),
    main("/container-load-calculator/", 0.95),
    main("/truck-load-calculator/", 0.95),
    main("/pallet-calculator/", 0.95),
    main("/pallet-configuration-calculator/", 0.85),
    main("/pallet-loading-calculator/", 0.85),
    main("/how-many-pallets-fit-in-a-53-ft-trailer/", 0.8),
    main("/how-many-pallets-fit-in-a-40ft-container/", 0.8),
  ];
}
