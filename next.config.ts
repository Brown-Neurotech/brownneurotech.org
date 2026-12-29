import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  redirects() {
    return [
      {
        source: "/events/speaker-series",
        destination: "/events",
        permanent: false,
      },
      { source: "/programs", destination: "/#programs", permanent: false },
      {
        source: "/programs/workshops",
        destination: "/#workshops",
        permanent: false,
      },
      {
        source: "/programs/projects",
        destination: "/#projects",
        permanent: false,
      },
      {
        source: "/programs/reading-group",
        destination: "/resources",
        permanent: false,
      },
    ];
  },
  images: {
    remotePatterns: [
      new URL(
        "https://raw.githubusercontent.com/heewonseo7/neurotech-jobs/main/data/logos/**",
      ),
      new URL(
        "https://raw.githubusercontent.com/heewonseo7/neurotech-jobs/main/docs/logos/kaon.svg",
      ),
    ],
  },
  experimental: {
    agentFeedback: true,
    // File sync tools can corrupt the on-disk cache, which then serves stale CSS.
    turbopackFileSystemCacheForBuild: false,
    turbopackFileSystemCacheForDev: false,
  },
  cacheComponents: true,
  // Event pages read the YAML at runtime when their daily cache refreshes.
  outputFileTracingIncludes: {
    "/events": ["./content/**/*.yaml"],
  },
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
