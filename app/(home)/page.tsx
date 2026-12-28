import {
  DeployFrame,
  IssueApproval,
  SteerComposer,
  ToolsComposer,
  WebhookChanges,
  WebhookTests,
} from "@/components/home/agent-examples";
import { AgentHandoff } from "@/components/home/agent-handoff";
import { Chapter, Float } from "@/components/home/chapter";
import { Faq } from "@/components/home/faq";
import { FrameworkCode } from "@/components/home/framework-code";
import { Hero } from "@/components/home/hero";
import { MoreComponents } from "@/components/home/more-components";
import { Stage } from "@/components/home/stage/stage";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { type CatalogEntry, catalog, guideItem } from "@/lib/catalog";
import { JsonLd } from "@/lib/json-ld";
import { links } from "@/lib/links";
import { homeDescription, origin } from "@/lib/shared";
import libraries from "@/libraries.json";

// A library release can rename or drop a docs page; fail the build rather than render an empty example.
function bySlug(entries: CatalogEntry[], slug: string) {
  const entry = entries.find((each) => each.slug === slug);
  if (!entry) throw new Error(`No docs page for the homepage example "${slug}"`);
  return entry;
}

export default function Home() {
  const components = [guideItem("agent-ui", "ai-sdk-chat"), ...catalog("agent-ui")];
  const shown = new Set<string>();
  const float = (slugs: string[], example: React.ReactNode) => {
    for (const slug of slugs) shown.add(slug);
    return (
      <Float key={slugs[0]} entries={slugs.map((slug) => bySlug(components, slug))}>
        {example}
      </Float>
    );
  };
  const chapters = [
    {
      id: "see-the-work",
      title: "See the work.",
      line: "Every file it changed and every command it ran, as it happens.",
      docs: { label: "Show a coding agent's work", href: links.agentUiCodingAgents },
      crop: "left",
      floats: [float(["change-review"], <WebhookChanges />), float(["terminal"], <WebhookTests />)],
    },
    {
      id: "stay-in-charge",
      title: "Stay in charge.",
      line: "It asks before it acts, and you can steer it mid-turn.",
      docs: { label: "Ask before a tool runs", href: `${links.agentUiChatGuide}#ask-before-a-tool-runs` },
      crop: "center",
      floats: [float(["confirmation"], <IssueApproval />), float(["composer", "queue"], <SteerComposer />)],
    },
    {
      id: "plug-in",
      title: "Plug in what you use.",
      line: "MCP servers and their views, and any model you run.",
      docs: { label: "Read the Agent UI docs", href: links.agentUiDocs },
      crop: "right",
      floats: [
        float(["tool-frame"], <DeployFrame />),
        float(["connectors", "model-control"], <ToolsComposer />),
      ],
    },
  ] as const;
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
        <div id="components" className="scroll-mt-6">
          {chapters.map(({ floats, ...chapter }, index) => (
            <Chapter key={chapter.id} number={`0${index + 1}`} {...chapter}>
              {floats}
            </Chapter>
          ))}
          <div className="mx-auto max-w-[1392px] px-3 sm:px-6">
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
