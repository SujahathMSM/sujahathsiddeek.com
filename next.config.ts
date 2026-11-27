import type { NextConfig } from "next";

// Static export: `npm run build` writes the whole site to ./out, which Cloudflare serves (see wrangler.jsonc)
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default nextConfig;
