import { createMDX } from "fumadocs-mdx/next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

const withMDX = createMDX();

/** @type {import("next").NextConfig} */
const config = {
  output: "export",
  // Writes `docs/index.html`, so a static host serves each page at the path it was rendered for.
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  // Two root layouts (home and docs) leave no single layout for a 404, so the whole site shares app/global-not-found.tsx.
  experimental: { globalNotFound: true },
  // Agent UI's render files import `./name.js` for `name.tsx`, which Turbopack doesn't map, so build with webpack.
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = { ".js": [".ts", ".tsx", ".js"] };
    return webpackConfig;
  },
};

// `*.dev.tsx` and `*.dev.ts` files (the link preview tool) exist only on the dev server, never in a build.
export default function nextConfig(phase) {
  const dev = phase === PHASE_DEVELOPMENT_SERVER;
  return withMDX({
    ...config,
    pageExtensions: dev ? ["dev.tsx", "dev.ts", "tsx", "ts", "jsx", "js"] : ["tsx", "ts", "jsx", "js"],
  });
}
