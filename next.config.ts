import type { NextConfig } from "next";

const mediaHost = process.env.STRAPI_MEDIA_HOST ?? "172.16.4.53";
const allowedDevOrigins = (process.env.NEXT_DEV_ALLOWED_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  allowedDevOrigins,
  images: {
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
    formats: ["image/avif", "image/webp"],
    qualities: [70, 75, 80],
    minimumCacheTTL: 60 * 60 * 24,
    remotePatterns: [
      {
        protocol: "http",
        hostname: mediaHost,
        port: process.env.STRAPI_MEDIA_PORT ?? "1337",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: mediaHost,
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
