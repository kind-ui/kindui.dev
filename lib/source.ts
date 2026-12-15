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

// The root's description opens `/llms.txt`: its first paragraph is the `>` summary, the rest plain Markdown.
const llmsIntro = `Open-source, accessible UI components: Agent UI, agent interface components for React, Vue, Svelte, Solid and Web Components, built on UI SDK, and Charts for React.

Agent UI has the parts of an agent interface, like the conversation, messages, composer, tool calls, approvals, plans and reasoning steps. Charts are interactive, accessible React charts. Both publish to the \`@kind-ui\` shadcn registry: add \`"@kind-ui": "${origin}/r/{name}.json"\` to \`registries\` in \`components.json\`, then run \`npx shadcn@latest add @kind-ui/conversation\` (Agent UI; add \`-web\`, \`-vue\`, \`-svelte\` or \`-solid\` for the other frameworks, like \`@kind-ui/conversation-vue\`) or \`npx shadcn@latest add @kind-ui/line-chart\` (Charts). The npm packages are \`@kind-ui/agent-ui\` and \`@kind-ui/charts\`. Each library's \`llms.txt\` below lists its pages.

## Docs`;

export const docsLlms = llms(source, {
  // Each library gets its own `llms.txt`; the overview root shares `/docs` with the site's.
  section: (folder) => (folder.root && folder.index?.url !== "/docs" ? { collapse: true } : false),
  renderDescription: (node) => {
    if (node.type === "root") return llmsIntro;
    // Fumadocs' default, less its i18n and `node.description` fallback, which this site doesn't use.
    const data = node.type === "page" ? source.getNodePage(node)?.data : source.getNodeMeta(node)?.data;
    return data?.description ?? "";
  },
  renderPage: async (page) => `# ${page.data.title} (${page.url})

${await page.data.getText("processed")}`,
  // Absolute, because llms.txt is read outside the site; Markdown lives under `/llms.mdx`.
  renderUrl: (item) => `${origin}${/^\/.*\.(md|txt)$/.test(item.url) ? `/llms.mdx${item.url}` : item.url}`,
});
