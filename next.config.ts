import type { NextConfig } from "next";

const isPagesExport = process.env.CF_PAGES_EXPORT === "1";

const nextConfig: NextConfig = {
  ...(isPagesExport ? { output: "export" } : {}),
  images: {
    unoptimized: true,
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
