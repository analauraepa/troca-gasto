import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath: isGithubPages ? "/troca-gasto" : undefined,
  assetPrefix: isGithubPages ? "/troca-gasto" : undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: isGithubPages ? "/troca-gasto" : "",
  },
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
