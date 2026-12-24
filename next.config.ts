import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Let other devices on the local Wi-Fi use the dev server (HMR, dev assets).
  // Add your LAN IP here if it changes. Dev-only; ignored in production.
  allowedDevOrigins: ["192.168.1.81", "192.168.0.21"],
  // 90 keeps the writing on homepage banners sharp
  images: { qualities: [75, 90] },
  cacheComponents: true,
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
