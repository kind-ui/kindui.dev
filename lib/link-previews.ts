import { readFileSync } from "node:fs";
import path from "node:path";
import { origin } from "./shared";

type Manifest = typeof import("@/og-images.json");
export type LinkPreview = Manifest["entries"][number];

// Read from disk, not imported, so a save in the dev tool doesn't hot-reload the pages around it.
export const manifestFile = path.join(process.cwd(), "og-images.json");

const labels: Record<string, string> = {
  home: "Kind UI",
  "agent-ui": "Kind UI Agent UI",
  charts: "Kind UI Charts",
};

/** A page's saved share image (`og-images.json`, made in the dev-only /link-previews tool), if it has one. */
export function shareImage(pagePath: string) {
  const manifest: Manifest = JSON.parse(readFileSync(manifestFile, "utf8"));
  const entry = manifest.entries.find((item) => item.path === pagePath);
  if (!entry?.version) return undefined;
  return {
    url: `${origin}/og/${entry.id}.png?v=${entry.version}`,
    width: 2400,
    height: 1260,
    type: "image/png",
    alt: `${labels[entry.template]}: ${entry.title.replaceAll("\n", " ")} ${entry.scene}`,
  };
}
