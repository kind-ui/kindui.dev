import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { Hero } from "@/components/hero";
import { AgentSection, ChartsSection } from "@/components/sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteNav } from "@/components/site-nav";
import { Together } from "@/components/together";
import { JsonLd } from "@/lib/json-ld";
import { links } from "@/lib/links";
import { installItems } from "@/lib/registry-items";
import { homeDescription, origin } from "@/lib/shared";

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
  ],
};

export default function Home() {
  const items = installItems();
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
        <Hero installItems={items} />
        <AgentSection items={items.agent} />
        <ChartsSection items={items.charts} />
        <Together />
        <Features />
        <Faq />
      </main>
      <SiteFooter />
    </>
  );
}
