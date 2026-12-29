import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Let other devices on the local Wi-Fi use the dev server (HMR, dev assets).
  // Add your LAN IP here if it changes. Dev-only; ignored in production.
  allowedDevOrigins: ["192.168.1.81", "192.168.0.21"],
  // 90 keeps the writing on homepage banners sharp
  images: { qualities: [75, 90] },
  cacheComponents: true,
  // Each server copy would keep its own catalogue in memory and miss changes saved
  // through another copy, so a new photo could show late. Finished pages stay cached.
  cacheMaxMemorySize: 0,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
