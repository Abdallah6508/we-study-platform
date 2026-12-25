import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "1";
const repoBasePath = isGithubPages ? "/we-study-platform" : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  webpack: (config) => {
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      canvas: false,
    };
    return config;
  },
  ...(isGithubPages
    ? {
        output: "export",
        basePath: repoBasePath,
        assetPrefix: repoBasePath,
        trailingSlash: true,
        images: { unoptimized: true },
      }
    : {}),
  env: {
    NEXT_PUBLIC_BASE_PATH: repoBasePath,
    NEXT_PUBLIC_STATIC_EXPORT: isGithubPages ? "1" : "0",
  },
};

export default nextConfig;
