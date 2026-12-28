import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { frontmatter } from "fumadocs-core/content/md/frontmatter";
import libraries from "@/libraries.json";
import { docsRoute } from "./shared";

export type Library = keyof typeof libraries;
export type CatalogEntry = { slug: string; title: string; description: string; href: string };

const pagesIn = (folder: string): string[] =>
  JSON.parse(readFileSync(path.join(folder, "meta.json"), "utf8")).pages;

// A `(group)` folder is a Fumadocs folder group: it orders pages in the sidebar but adds nothing to their URLs.
const isFolderGroup = (page: string) => page.startsWith("(") && page.endsWith(")");

/** A library's components, in its docs' order, with the title and description of each docs page. */
export function catalog(library: Library): CatalogEntry[] {
  const components = path.join(
    process.cwd(),
    ".libraries",
    library,
    "source",
    libraries[library].docs,
    "content/docs/components",
  );
  const pages = pagesIn(components).flatMap((page) =>
    isFolderGroup(page)
      ? pagesIn(path.join(components, page)).map((slug) => ({ slug, folder: path.join(components, page) }))
      : [{ slug: page, folder: components }],
  );
  return pages.map(({ slug, folder }) => {
    const { data } = frontmatter(readFileSync(path.join(folder, `${slug}.mdx`), "utf8"));
    const { title, description } = data as { title: string; description: string };
    return { slug, title, description, href: `${docsRoute}/${library}/components/${slug}/` };
  });
}

/** A registry item documented by the guide of the same name rather than a component page, like `ai-sdk-chat`. */
export function guideItem(library: Library, name: string): CatalogEntry {
  const guide = path.join(
    process.cwd(),
    ".libraries",
    library,
    "source",
    libraries[library].docs,
    "content/docs/guides",
    `${name}.mdx`,
  );
  if (!existsSync(guide)) throw new Error(`No guide for the registry item "${name}" at ${guide}`);
  const item = JSON.parse(
    readFileSync(path.join(process.cwd(), ".libraries", library, "r", `${name}.json`), "utf8"),
  );
  return {
    slug: name,
    title: item.title,
    description: item.description,
    href: `${docsRoute}/${library}/guides/${name}/`,
  };
}
