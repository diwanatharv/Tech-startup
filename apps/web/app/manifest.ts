import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Loadplot",
    short_name: "Loadplot",
    description: "Free 3D load planner for containers, trucks and pallets.",
    start_url: "/container-load-calculator",
    display: "standalone",
    background_color: "#F4F2EE",
    theme_color: "#F4F2EE",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
