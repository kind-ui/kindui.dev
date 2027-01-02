import {
  ChurnChat,
  FollowUpQueue,
  IssueComposer,
  PricingSearch,
  RecentChats,
  ResearchAgents,
  SendConfirmation,
  SessionUsage,
  WinBackPlan,
  WinBackQuestion,
} from "@/components/home/agent-examples";
import { AgentHandoff } from "@/components/home/agent-handoff";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { InlineMarks } from "@/components/home/inline-marks";
import { frameworkMarks } from "@/components/home/marks";
import { MoreComponents } from "@/components/home/more-components";
import { SectionHeading } from "@/components/home/section-heading";
import { Stage } from "@/components/home/stage/stage";
import { Tile } from "@/components/home/tile";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { type CatalogEntry, catalog, guideItem } from "@/lib/catalog";
import { JsonLd } from "@/lib/json-ld";
import { links } from "@/lib/links";
import { homeDescription, origin } from "@/lib/shared";
import libraries from "@/libraries.json";

// The live Agent UI examples, in reading order on a three-column grid. Every row is full, so the wall ends square.
const agentWall: { slug: string; example: React.ReactNode; wide?: boolean }[] = [
  { slug: "message", example: <ChurnChat />, wide: true },
  { slug: "composer", example: <IssueComposer /> },
  { slug: "context-meter", example: <SessionUsage /> },
  { slug: "subagent", example: <ResearchAgents /> },
  { slug: "confirmation", example: <SendConfirmation /> },
  { slug: "thread-list", example: <RecentChats /> },
  { slug: "conversation-search", example: <PricingSearch /> },
  { slug: "plan", example: <WinBackPlan /> },
  { slug: "question", example: <WinBackQuestion />, wide: true },
  { slug: "queue", example: <FollowUpQueue /> },
];

// The install command flips through these; each must still be an Agent UI docs page.
const flipNames = [
  "conversation",
  "composer",
  "confirmation",
  "plan",
  "diff",
  "terminal",
  "tool",
  "reasoning",
];

// A library release can rename or drop a docs page; fail the build rather than render an empty example.
function bySlug(entries: CatalogEntry[], slug: string) {
  const entry = entries.find((each) => each.slug === slug);
  if (!entry) throw new Error(`No docs page for the homepage example "${slug}"`);
  return entry;
}

export default function Home() {
  const agent = catalog("agent-ui");
  // The count includes the AI SDK Chat item, which a guide documents rather than a component page.
  const componentCount = [guideItem("agent-ui", "ai-sdk-chat"), ...agent].length;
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
        description: `${componentCount} open-source components for AI chat and agents, in React, Vue, Svelte, Solid and Web Components, built on UI SDK.`,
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
        <Hero agentCount={componentCount} flipNames={flipNames.map((slug) => bySlug(agent, slug).slug)} />
        <div className="mx-auto max-w-[1240px] px-3 sm:px-6">
          <Stage />
        </div>
        <section
          id="components"
          aria-labelledby="wall-title"
          className="mx-auto max-w-[1392px] scroll-mt-6 px-3 pt-32 sm:px-6"
        >
          <SectionHeading
            id="wall-title"
            title="Every part of an agent's screen."
            docs={{ label: "Read the Agent UI docs", href: links.agentUiDocs }}
          >
            Built from UI SDK's behaviors, so an agent can read every component on the page and work its
            controls directly, without screenshots. You choose which actions wait for a person to approve.
            Every one ships for <InlineMarks items={frameworkMarks} />.
          </SectionHeading>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-3">
            {agentWall.map(({ slug, example, wide }) => (
              <Tile key={slug} entry={bySlug(agent, slug)} wide={wide}>
                {example}
              </Tile>
            ))}
          </div>
          <MoreComponents
            entries={agent.filter((entry) => !agentWall.some(({ slug }) => slug === entry.slug))}
            docs={links.agentUiDocs}
            library={libraries["agent-ui"].title}
          />
        </section>
        <AgentHandoff agentCount={agent.length} />
        <Faq agentCount={componentCount} />
      </main>
      <SiteFooter />
    </>
  );
}
