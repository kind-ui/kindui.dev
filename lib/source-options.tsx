import type * as AgentUi from "collections/agent-ui/server";
import { update } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/plugins/lucide-icons";
import { statusBadgesPlugin } from "fumadocs-core/source/plugins/status-badges";
import agentUiAddedPages from "@/.libraries/agent-ui/added-pages.json";
import chartsAddedPages from "@/.libraries/charts/added-pages.json";
import libraries from "@/libraries.json";
import type { Section } from "./sections";
import { docsRoute } from "./shared";

export const sourceOptions = {
  baseUrl: docsRoute,
  plugins: [
    lucideIconsPlugin(),
    statusBadgesPlugin({
      // Fumadocs adds the badge to the page's name everywhere it's shown; only the sidebars show it.
      renderBadge: (status) => (
        <span className="ms-auto hidden shrink-0 in-[#nd-sidebar]:inline in-[#nd-sidebar-mobile]:inline rounded-full bg-sky-100 px-1.5 text-[0.6875rem] leading-[1.125rem] font-medium text-sky-800 dark:bg-sky-400/15 dark:text-sky-300">
          <span className="sr-only">, </span>
          {status}
        </span>
      ),
    }),
  ],
};

/** This site's sidebar description and Lucide icon for each library. */
export const libraryRoots: Record<Section, { description: string; icon: string }> = {
  "agent-ui": { description: "AI interface components", icon: "MessagesSquare" },
  charts: { description: "Interactive charts", icon: "ChartColumn" },
};

const minor = (version: string) => version.split(".").slice(0, 2).join(".");
const addedPages: Record<Section, string[]> = { "agent-ui": agentUiAddedPages, charts: chartsAddedPages };

// A library's docs mount under `/docs/<library>/` as a root folder with its description and icon.
// The loader adds `baseDir` to each file's path, so the library's own `meta.json` is its root.
export function mountLibrary(name: Section, collection: typeof AgentUi.docs) {
  const pinnedMinor = minor(libraries[name].version);
  return update(collection.toFumadocsSource({ baseDir: name }))
    .meta((file) =>
      file.path === "meta.json"
        ? { ...file, data: { ...file.data, ...libraryRoots[name], root: true } }
        : file,
    )
    .page((file) => {
      const isNew =
        file.data.added === undefined
          ? addedPages[name].includes(file.path)
          : minor(file.data.added) === pinnedMinor;
      return isNew ? { ...file, data: { ...file.data, status: "New" } } : file;
    })
    .build();
}
