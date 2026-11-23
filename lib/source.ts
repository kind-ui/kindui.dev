import * as AgentUi from "collections/agent-ui/server";
import * as Charts from "collections/charts/server";
import { docs } from "collections/server";
import { llms, loader } from "fumadocs-core/source";
import { origin } from "./shared";
import { mountLibrary, sourceOptions } from "./source-options";

// Every docs root, for search, `llms.txt` and the Open Graph images. Pages and layouts use their root's own source,
// so a route's client bundle holds only that root's examples.
export const source = loader(
  {
    root: docs.toFumadocsSource(),
    "agent-ui": mountLibrary("agent-ui", AgentUi.docs),
    charts: mountLibrary("charts", Charts.docs),
  },
  sourceOptions,
);

export const docsLlms = llms(source, {
  // Each library gets its own `llms.txt`; the overview root shares `/docs` with the site's.
  section: (folder) => (folder.root && folder.index?.url !== "/docs" ? { collapse: true } : false),
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText("processed")}`,
  // Absolute, because llms.txt is read outside the site; Markdown lives under `/llms.mdx`.
  renderUrl: (item) => `${origin}${/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url}`,
});
