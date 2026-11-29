import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Loadplot",
    short_name: "Loadplot",
    description: "Free 3D load planner for containers, trucks and pallets.",
    start_url: "/container-load-calculator",
    display: "standalone",
    background_color: "#1C1231",
    theme_color: "#1C1231",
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
