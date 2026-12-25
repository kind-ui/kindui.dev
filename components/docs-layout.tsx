import type { LoaderConfig, LoaderOutput } from "fumadocs-core/source";
import type { LayoutTab } from "fumadocs-ui/layouts/shared";
import { DocsLayout } from "fumadocs-ui/layouts/spacious";
import { icons, type LucideIcon } from "lucide-react";
import { type CSSProperties, createElement, type ReactNode } from "react";
import overview from "@/content/docs/(overview)/meta.json";
import { baseOptions } from "@/lib/layout.shared";
import { sections } from "@/lib/sections";
import { docsRoute } from "@/lib/shared";
import { libraryRoots } from "@/lib/source-options";
import libraries from "@/libraries.json";

const lucideIcons: Record<string, LucideIcon> = icons;

// Each root's tree holds only its own pages, so the tabs for every root are listed here.
const tabs: LayoutTab[] = [
  {
    title: overview.title,
    description: overview.description,
    url: docsRoute,
    icon: createElement(lucideIcons[overview.icon]),
  },
  ...sections.map((section) => ({
    title: libraries[section].title,
    description: libraryRoots[section].description,
    url: `${docsRoute}/${section}`,
    icon: (
      <div
        className="text-(--tab-color)"
        style={{ "--tab-color": `var(--${section}-color)` } as CSSProperties}
      >
        {createElement(lucideIcons[libraryRoots[section].icon])}
      </div>
    ),
  })),
];

/** The docs shell for one root: its own sidebar, with tabs to switch roots. */
export function RootDocsLayout({
  source,
  children,
}: {
  source: LoaderOutput<LoaderConfig>;
  children: ReactNode;
}) {
  const urls = new Set(source.getPages().map((page) => page.url));
  // A tab is active on its own root's pages; `/docs` would otherwise match every page.
  const rootTabs = tabs.map((tab) => ({ ...tab, urls: urls.has(tab.url) ? urls : new Set<string>() }));

  return (
    // Level 2 opens every folder: Components and its groups.
    <DocsLayout
      {...baseOptions()}
      tree={source.getPageTree()}
      tabs={rootTabs}
      sidebar={{ defaultOpenLevel: 2 }}
    >
      {children}
    </DocsLayout>
  );
}
