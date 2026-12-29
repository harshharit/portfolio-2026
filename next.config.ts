import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* The build writes the whole site as plain files into out/, which Cloudflare serves. */
  output: "export",
  /* No server there to resize pictures: they are served as they are in public/. */
  images: { unoptimized: true },
  /* Shown in the footer: the month the site was last built. */
  env: {
    NEXT_PUBLIC_UPDATED: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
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
