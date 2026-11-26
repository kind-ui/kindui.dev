import { getBreadcrumbItems } from "fumadocs-core/breadcrumb";
import Link from "fumadocs-core/link";
import type { LoaderConfig } from "fumadocs-core/source";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/spacious/page";
import { createRelativeLink } from "fumadocs-ui/mdx";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ComponentProps } from "react";
import { getMDXComponents } from "@/components/mdx";
import type { agentUiSource } from "@/lib/agent-ui-source";
import type { chartsSource } from "@/lib/charts-source";
import { JsonLd } from "@/lib/json-ld";
import { shareImage } from "@/lib/link-previews";
import type { overviewSource } from "@/lib/overview-source";
import type { Section } from "@/lib/sections";
import { appName, docsRoute, getPageImageUrl, hubTitle, libraryTitle, origin, sourceUrl } from "@/lib/shared";

type DocsSource = typeof overviewSource | typeof agentUiSource | typeof chartsSource;

type Props = { params: Promise<{ slug?: string[] }> };

/** The page, metadata and static params of one docs root's route; a library's route sits under `/docs/<library>/`. */
export function createDocsRoute(source: DocsSource, section?: Section) {
  async function getPage(props: Props) {
    const { slug = [] } = await props.params;
    const page = source.getPage(section ? [section, ...slug] : slug);
    if (!page) notFound();
    return page;
  }

  return {
    async Page(props: Props) {
      const page = await getPage(props);
      const MDX = page.data.body;
      const markdownUrl = `/llms.mdx${page.url}.md`;
      const hubUrl = section ? `${docsRoute}/${section}` : docsRoute;
      // The tab names the library, and the visible breadcrumb holds only the folders between it and the page.
      const breadcrumbs = [
        { name: libraryTitle(page.type) ?? appName, url: hubUrl },
        ...getBreadcrumbItems(page.url, source.getPageTree(), { includePage: true }),
      ].filter((item) => item.url);
      // The llms.txt that lists this page: its library's, or the overview section's.
      const llmsUrl = section ? `${hubUrl}/llms.txt` : `/llms.mdx${docsRoute}/llms.txt`;

      return (
        <DocsPage toc={page.data.toc} full={page.data.full}>
          <link rel="describedby" type="text/plain" href={llmsUrl} />
          {page.url !== hubUrl && (
            <JsonLd
              data={{
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: breadcrumbs.map((item, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: item.name,
                  item: `${origin}${item.url}/`,
                })),
              }}
            />
          )}
          <DocsTitle>{page.data.title}</DocsTitle>
          <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
          <div className="flex flex-row gap-2 items-center border-b pb-6">
            <MarkdownCopyButton markdownUrl={markdownUrl} />
            <ViewOptionsPopover
              markdownUrl={markdownUrl}
              githubUrl={encodeURI(sourceUrl(page.type, page.path))}
            />
          </div>
          <DocsBody>
            <MDX
              components={getMDXComponents({
                // this allows you to link to other pages with relative file paths
                a: createRelativeLink<LoaderConfig>(source, page, FileLink),
              })}
            />
          </DocsBody>
        </DocsPage>
      );
    },

    generateStaticParams() {
      return source.generateParams().map(({ slug }) => ({ slug: section ? slug.slice(1) : slug }));
    },

    async generateMetadata(props: Props): Promise<Metadata> {
      const page = await getPage(props);
      const images = shareImage(page.url) ?? {
        url: getPageImageUrl(page).url,
        width: 1200,
        height: 630,
        alt: page.data.title,
      };
      return {
        // A library's pages name the library rather than the site, since each has its own "Get Started".
        title: {
          absolute: hubTitle(page.url) ?? `${page.data.title} | ${libraryTitle(page.type) ?? appName}`,
        },
        description: page.data.description,
        alternates: {
          canonical: page.url,
          types: { "text/markdown": `/llms.mdx${page.url}.md` },
        },
        openGraph: { url: page.url, siteName: appName, images },
        twitter: { card: "summary_large_image", images },
      };
    },
  };
}

// A file like `/llms.txt` isn't a route, so the client router would 404 on it; load it with a plain link.
function FileLink(props: ComponentProps<typeof Link>) {
  if (/\.(txt|md|json)$/.test(props.href ?? "")) return <a {...props} />;
  return <Link {...props} />;
}
