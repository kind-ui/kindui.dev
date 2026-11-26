import { readFile } from "node:fs/promises";
import type { Metadata } from "next";
import { LinkPreviewsTool } from "@/components/link-previews/tool";
import { type LinkPreview, manifestFile } from "@/lib/link-previews";

export const metadata: Metadata = { title: "Link previews", robots: { index: false, follow: false } };

export default async function LinkPreviewsPage() {
  const manifest = JSON.parse(await readFile(manifestFile, "utf8"));
  return <LinkPreviewsTool entries={manifest.entries as LinkPreview[]} />;
}
