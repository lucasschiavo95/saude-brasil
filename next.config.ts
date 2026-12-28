import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: process.env.PAGES_BASE_PATH ?? "",
  trailingSlash: true,
  env: {
    NEXT_PUBLIC_PAGES_BASE_PATH: process.env.PAGES_BASE_PATH ?? "",
  },
  agentRules: false,
  cacheComponents: false,
  partialPrefetching: false,
  experimental: {
    agentUpgrade: false,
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
