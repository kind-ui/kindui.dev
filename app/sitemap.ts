import type { MetadataRoute } from "next";
import { origin } from "@/lib/shared";
import { source } from "@/lib/source";

export const dynamic = "force-static";

// Trailing slashes match the canonical URLs that `trailingSlash: true` renders.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${origin}/` }, ...source.getPages().map((page) => ({ url: `${origin}${page.url}/` }))];
}
