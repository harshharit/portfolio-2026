import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Shown in the footer: the month the site was last built. */
  env: {
    NEXT_PUBLIC_UPDATED: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
  },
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
