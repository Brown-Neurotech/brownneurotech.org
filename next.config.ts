import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    // File sync tools can corrupt the on-disk cache, which then serves stale CSS.
    turbopackFileSystemCacheForBuild: false,
    turbopackFileSystemCacheForDev: false,
  },
  cacheComponents: true,
  // Event pages read the YAML at runtime when their daily cache refreshes.
  outputFileTracingIncludes: {
    "/programs/reading-group": ["./content/**/*.yaml"],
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
