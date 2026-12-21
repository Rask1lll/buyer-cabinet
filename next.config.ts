import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Корень ведёт на сценарий, соответствующий учебным данным (DEFAULT_STAGE в lib/status.ts).
  async redirects() {
    return [{ source: "/", destination: "/scenarios/invoiced", permanent: false }];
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
