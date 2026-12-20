import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

// eslint-disable-next-line @typescript-eslint/no-require-imports
const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  buildExcludes: [/middleware-manifest\.json$/],
});

const nextConfig: NextConfig = {
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      // All subdomains of scdn.co (i.scdn.co, mosaic.scdn.co, lineup-images.scdn.co, etc.)
      {
        protocol: "https",
        hostname: "**.scdn.co",
      },
      // All subdomains of spotifycdn.com (image-cdn-fa, image-cdn-ak, etc.)
      {
        protocol: "https",
        hostname: "**.spotifycdn.com",
      },
    ],
  },
};

export default withNextIntl(withPWA(nextConfig));
