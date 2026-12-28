import {
  ChatPreview,
  DeployFrame,
  IssueApproval,
  SessionUsage,
  SteerComposer,
  WebhookChanges,
  WebhookTests,
} from "@/components/home/agent-examples";
import { AgentHandoff } from "@/components/home/agent-handoff";
import { BringYourAgent } from "@/components/home/bring-your-agent";
import { Faq } from "@/components/home/faq";
import { FrameworkCode } from "@/components/home/framework-code";
import { Hero } from "@/components/home/hero";
import { MoreComponents } from "@/components/home/more-components";
import { Showcase } from "@/components/home/showcase";
import { Stage } from "@/components/home/stage/stage";
import { Tile } from "@/components/home/tile";
import { UiSdkLogo } from "@/components/home/ui-sdk-logo";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { type CatalogEntry, catalog, guideItem } from "@/lib/catalog";
import { JsonLd } from "@/lib/json-ld";
import { links } from "@/lib/links";
import { homeDescription, origin } from "@/lib/shared";
import libraries from "@/libraries.json";

type Example = { slugs: string[]; example: React.ReactNode };

const seeTheWork: Example[] = [
  { slugs: ["change-review"], example: <WebhookChanges /> },
  { slugs: ["terminal"], example: <WebhookTests /> },
  { slugs: ["context-meter"], example: <SessionUsage /> },
];
const stayInCharge: Example[] = [
  { slugs: ["confirmation"], example: <IssueApproval /> },
  { slugs: ["queue", "composer", "context-bar"], example: <SteerComposer /> },
];
const plugIn: Example[] = [
  { slugs: ["tool-frame"], example: <DeployFrame /> },
  { slugs: ["connectors", "model-control", "ai-sdk-chat"], example: <ChatPreview /> },
];

// A library release can rename or drop a docs page; fail the build rather than render an empty example.
function bySlug(entries: CatalogEntry[], slug: string) {
  const entry = entries.find((each) => each.slug === slug);
  if (!entry) throw new Error(`No docs page for the homepage example "${slug}"`);
  return entry;
}

export default function Home() {
  const components = [guideItem("agent-ui", "ai-sdk-chat"), ...catalog("agent-ui")];
  const tiles = (examples: Example[]) =>
    examples.map(({ slugs, example }) => (
      <Tile key={slugs[0]} entries={slugs.map((slug) => bySlug(components, slug))}>
        {example}
      </Tile>
    ));
  const shown = new Set([...seeTheWork, ...stayInCharge, ...plugIn].flatMap(({ slugs }) => slugs));
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${origin}/#organization`,
        name: "Kind UI",
        description: homeDescription,
        url: `${origin}/`,
        logo: `${origin}/cherry-blossom.png`,
        sameAs: [links.org, links.npmOrg],
        founder: { "@type": "Person", name: "Bhavesh Chowdhury", url: links.creator },
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: "Kind UI",
        description: homeDescription,
        url: `${origin}/`,
        publisher: { "@id": `${origin}/#organization` },
      },
      {
        "@type": "SoftwareSourceCode",
        name: `Kind UI ${libraries["agent-ui"].title}`,
        description: `${components.length} open-source components for AI chat and agents, in React, Vue, Svelte, Solid and Web Components, built on UI SDK.`,
        codeRepository: links.agentUiRepo,
        url: `${origin}${links.agentUiDocs}`,
        programmingLanguage: "TypeScript",
        license: links.mitLicense,
        version: libraries["agent-ui"].version,
        publisher: { "@id": `${origin}/#organization` },
      },
    ],
  };

  return (
    <>
      <JsonLd data={structuredData} />
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-background focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <SiteNav />
      <main id="main">
        <Hero agentCount={components.length} />
        <div className="mx-auto max-w-[1240px] px-3 sm:px-6">
          <Stage />
        </div>
        <BringYourAgent />
        <div id="components" className="scroll-mt-6">
          <Showcase
            id="see-the-work"
            number="01"
            kicker="See the work"
            title="Every file it touched, every command it ran."
            points={[
              {
                title: "Review before it ships",
                body: "Change Review lists every file a turn changed beside its diff, with Keep and Undo for each.",
              },
              {
                title: "Commands with their output",
                body: "A Terminal per command, with its exit code and how long it took.",
              },
              {
                title: "What it cost",
                body: "Each answer can show its tokens and cost, and the Context Meter fills from real usage.",
              },
            ]}
            docs={{ label: "Show a coding agent's work", href: links.agentUiCodingAgents }}
          >
            {tiles(seeTheWork)}
          </Showcase>
          <Showcase
            id="stay-in-charge"
            number="02"
            kicker="Stay in charge"
            title="It asks first. You can step in."
            points={[
              {
                title: "Approve once, or always",
                body: (
                  <>
                    Approvals come from the AI SDK's{" "}
                    <code className="font-mono text-[0.9em]">toolApproval</code>, with Always allow for one
                    chat or the whole session.
                  </>
                ),
              },
              {
                title: "Steer it mid-turn",
                body: "Type while it works: steer the running turn, or queue the next message.",
              },
              {
                title: "Agents can use it too",
                body: (
                  <>
                    Built on{" "}
                    <a href={links.uiSdk} className="text-foreground transition-opacity hover:opacity-70">
                      <UiSdkLogo className="align-[-0.06em]" />
                    </a>
                    , so an agent can work the same components, and you choose what waits for a person.
                  </>
                ),
              },
            ]}
            docs={{
              label: "Ask before a tool runs",
              href: `${links.agentUiChatGuide}#ask-before-a-tool-runs`,
            }}
            reverse
          >
            {tiles(stayInCharge)}
          </Showcase>
          <Showcase
            id="plug-in"
            number="03"
            kicker="Plug in what you use"
            title="Your servers, your models, your chat."
            points={[
              {
                title: "MCP Apps, sandboxed",
                body: "Tool Frame shows a server's own view and asks before it calls a tool or opens a link.",
              },
              {
                title: "Every MCP tool, one switch",
                body: "Connectors lists your servers and turns each tool on or off.",
              },
              {
                title: "Any model, any effort",
                body: "Model Control picks the model and how hard it thinks, beside the prompt.",
              },
              {
                title: "A whole chat in two components",
                body: (
                  <>
                    Conversation and Composer, wired to Send, Stop and Retry. It works with the AI SDK's{" "}
                    <code className="font-mono text-[0.9em]">useChat()</code>.
                  </>
                ),
              },
            ]}
            docs={{ label: "Read the Agent UI docs", href: links.agentUiDocs }}
          >
            {tiles(plugIn)}
          </Showcase>
          <div className="mx-auto max-w-[1392px] px-3 pt-10 sm:px-6">
            <MoreComponents
              entries={components.filter((entry) => !shown.has(entry.slug))}
              docs={links.agentUiDocs}
              library={libraries["agent-ui"].title}
            />
          </div>
        </div>
        <FrameworkCode />
        <AgentHandoff agentCount={components.length} />
        <Faq agentCount={components.length} />
      </main>
      <SiteFooter />
    </>
  );
}
