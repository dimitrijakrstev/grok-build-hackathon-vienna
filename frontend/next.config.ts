import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No Next.js dev badge: it overlaps the sidebar's profile button.
  devIndicators: false,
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
