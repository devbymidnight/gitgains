import type { NextConfig } from "next";

const basePath = process.env.GITGAINS_BASE_PATH ?? "";
if (basePath && !/^\/[a-zA-Z0-9_-]+$/.test(basePath)) {
  throw new Error("GITGAINS_BASE_PATH must be empty or one safe path segment.");
}

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default config;
