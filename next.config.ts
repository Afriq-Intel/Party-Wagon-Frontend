import type { NextConfig } from "next";

/** Service category routes retired when the client-approved list shipped. */
const LEGACY_SERVICE_CATEGORY_SLUGS = [
  "dj",
  "mixtologists",
  "catering",
  "mobile-bar",
];

const nextConfig: NextConfig = {
  // Temporary (307) while the client confirms where DJ / catering belong.
  async redirects() {
    return LEGACY_SERVICE_CATEGORY_SLUGS.map((slug) => ({
      source: `/services/${slug}`,
      destination: "/services",
      permanent: false,
    }));
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Next.js 16 defaults qualities to [75] only — allow sharper product imagery.
  images: {
    qualities: [75, 90, 92, 100],
  },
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
