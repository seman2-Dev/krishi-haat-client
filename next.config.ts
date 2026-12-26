import type { NextConfig } from "next";

const rewriteTarget = process.env.API_REWRITE_TARGET ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";
const parsedRewriteTarget = new URL(rewriteTarget);
if (!["http:", "https:"].includes(parsedRewriteTarget.protocol)) {
  throw new Error("API_REWRITE_TARGET must use http or https.");
}

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  async rewrites() {
    return [{
      source: "/api/auth/:path*",
      destination: `${parsedRewriteTarget.origin}/api/auth/:path*`,
    }];
  },
};

export default nextConfig;
