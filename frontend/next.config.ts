import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // No Next.js dev badge: it overlaps the sidebar's profile button.
  devIndicators: false,
  // Teammates open the dev server through its LAN address.
  allowedDevOrigins: ["127.0.0.1", "*.local", "10.*.*.*", "172.*.*.*", "192.168.*.*"],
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
