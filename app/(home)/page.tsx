import {
  ChurnFeedback,
  IssueComposer,
  RecentChats,
  RefundConfirmation,
  RenewalAttachments,
  RenewalSuggestions,
  RoundingDiff,
  TripQuestion,
  WebinarPlan,
} from "@/components/home/agent-examples";
import { AgentHandoff } from "@/components/home/agent-handoff";
import {
  CheckoutTests,
  DatabaseSources,
  PolicyAnswer,
  ResearchSubagent,
  SessionUsage,
} from "@/components/home/agent-static-examples";
import { ActivityChart, RequestsChart, SpendingChart } from "@/components/home/chart-examples";
import { Faq } from "@/components/home/faq";
import { Hero } from "@/components/home/hero";
import { SectionHeading } from "@/components/home/section-heading";
import { Stage } from "@/components/home/stage/stage";
import { Tile } from "@/components/home/tile";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { type CatalogEntry, catalog } from "@/lib/catalog";
import { JsonLd } from "@/lib/json-ld";
import { links } from "@/lib/links";
import { homeDescription, origin } from "@/lib/shared";
import libraries from "@/libraries.json";

// The live Agent UI examples in three columns whose heights add up within a few pixels, so the wall ends square.
const agentWall: { slug: string; example: React.ReactNode }[][] = [
  [
    { slug: "composer", example: <IssueComposer /> },
    { slug: "sources", example: <DatabaseSources /> },
    { slug: "plan", example: <WebinarPlan /> },
    { slug: "subagent", example: <ResearchSubagent /> },
    { slug: "attachments", example: <RenewalAttachments /> },
  ],
  [
    { slug: "question", example: <TripQuestion /> },
    { slug: "diff", example: <RoundingDiff /> },
    { slug: "test-results", example: <CheckoutTests /> },
    { slug: "feedback", example: <ChurnFeedback /> },
  ],
  [
    { slug: "confirmation", example: <RefundConfirmation /> },
    { slug: "context-meter", example: <SessionUsage /> },
    { slug: "inline-citation", example: <PolicyAnswer /> },
    { slug: "thread-list", example: <RecentChats /> },
    { slug: "suggestion", example: <RenewalSuggestions /> },
  ],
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

const chartRow: { slug: string; example: React.ReactNode }[] = [
  { slug: "area", example: <SpendingChart /> },
  { slug: "radial", example: <ActivityChart /> },
  { slug: "bar", example: <RequestsChart /> },
];

// A library release can rename or drop a docs page; fail the build rather than render an empty example.
function bySlug(entries: CatalogEntry[], slug: string) {
  const entry = entries.find((each) => each.slug === slug);
  if (!entry) throw new Error(`No docs page for the homepage example "${slug}"`);
  return entry;
}

const libraryLinks = {
  "agent-ui": { repo: links.agentUiRepo, docs: links.agentUiDocs },
  charts: { repo: links.chartsRepo, docs: links.chartsDocs },
};

const sourceCode = (library: keyof typeof libraries, description: string) => ({
  "@type": "SoftwareSourceCode",
  name: `Kind UI ${libraries[library].title}`,
  description,
  codeRepository: libraryLinks[library].repo,
  url: `${origin}${libraryLinks[library].docs}`,
  programmingLanguage: "TypeScript",
  license: links.mitLicense,
  version: libraries[library].version,
  publisher: { "@id": `${origin}/#organization` },
});

export default function Home() {
  const agent = catalog("agent-ui");
  const charts = catalog("charts");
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
      sourceCode(
        "agent-ui",
        `${agent.length} agent interface components for React, Vue, Svelte, Solid and Web Components, built on UI SDK.`,
      ),
      sourceCode("charts", `${charts.length} React chart components, built on Recharts and Motion.`),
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
        <Hero agentCount={agent.length} flipNames={flipNames.map((slug) => bySlug(agent, slug).slug)} />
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
          </SectionHeading>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-3">
            {agentWall.map((column) => (
              <div key={column[0].slug} className="flex flex-col justify-between gap-3">
                {column.map(({ slug, example }) => (
                  <Tile key={slug} entry={bySlug(agent, slug)}>
                    {example}
                  </Tile>
                ))}
              </div>
            ))}
          </div>
        </section>
        <section aria-labelledby="charts-title" className="mx-auto max-w-[1392px] px-3 pt-32 sm:px-6">
          <SectionHeading
            id="charts-title"
            title="Charts, in the same look."
            docs={{ label: "Read the Charts docs", href: links.chartsDocs }}
          >
            {charts.length} accessible React charts, from lines and bars to Sankey flows and activity rings.
            Built on Recharts and Motion, with keyboard inspection and reduced motion built in.
          </SectionHeading>
          <div className="grid gap-3 md:grid-cols-3">
            {chartRow.map(({ slug, example }) => (
              <Tile key={slug} entry={bySlug(charts, slug)}>
                {example}
              </Tile>
            ))}
          </div>
        </section>
        <AgentHandoff agentCount={agent.length} />
        <Faq agentCount={agent.length} chartCount={charts.length} />
      </main>
      <SiteFooter />
    </>
  );
}
