import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Static HTML export. Output in apps/web/out — uploaded as-is to Workers
  // static assets. headers() is not supported in export mode; put security
  // headers in public/_headers (Cloudflare convention).
  output: "export",
  // Treat trailing slash consistently so Workers assets routing matches Next's.
  trailingSlash: true,
  transpilePackages: ["@packing-app/types", "@loadplot/engine"],
  images: { unoptimized: true },
};

export default nextConfig;
