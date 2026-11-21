import type * as AgentUi from "collections/agent-ui/server";
import { update } from "fumadocs-core/source";
import { lucideIconsPlugin } from "fumadocs-core/source/plugins/lucide-icons";
import type { Section } from "./sections";
import { docsRoute } from "./shared";

export const sourceOptions = { baseUrl: docsRoute, plugins: [lucideIconsPlugin()] };

/** This site's sidebar description and Lucide icon for each library. */
export const libraryRoots: Record<Section, { description: string; icon: string }> = {
  "agent-ui": { description: "AI interface components", icon: "MessagesSquare" },
  charts: { description: "Interactive charts", icon: "ChartColumn" },
};

// A library's docs mount under `/docs/<library>/` as a root folder with its description and icon.
export function mountLibrary(name: Section, collection: typeof AgentUi.docs) {
  return update(collection.toFumadocsSource({ baseDir: name }))
    .meta((file) =>
      file.path === `${name}/meta.json`
        ? { ...file, data: { ...file.data, ...libraryRoots[name], root: true } }
        : file,
    )
    .build();
}
