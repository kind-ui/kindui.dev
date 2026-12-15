import { readFileSync } from "node:fs";
import path from "node:path";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import libraries from "@/libraries.json";
import { docsRoute } from "./shared";

export type Library = keyof typeof libraries;
export type CatalogEntry = { slug: string; title: string; description: string; href: string };

/** A library's components, in its docs' order, with the title and description of each docs page. */
export function catalog(library: Library): CatalogEntry[] {
  const folder = path.join(
    process.cwd(),
    ".libraries",
    library,
    "source",
    libraries[library].docs,
    "content/docs/components",
  );
  const { pages }: { pages: string[] } = JSON.parse(readFileSync(path.join(folder, "meta.json"), "utf8"));
  return pages.map((slug) => {
    const { data } = frontmatter(readFileSync(path.join(folder, `${slug}.mdx`), "utf8"));
    const { title, description } = data as { title: string; description: string };
    return { slug, title, description, href: `${docsRoute}/${library}/components/${slug}/` };
  });
}
