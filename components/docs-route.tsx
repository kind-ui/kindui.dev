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
import type { overviewSource } from "@/lib/overview-source";
import type { Section } from "@/lib/sections";
import { getPageImageUrl, libraryTitle, sourceUrl } from "@/lib/shared";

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

      return (
        <DocsPage toc={page.data.toc} full={page.data.full}>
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
      return {
        // The overview's title is the site name, so it skips the root layout's `%s | Kind UI` template;
        // a library's pages name the library, since each has its own "Get Started".
        title:
          page.slugs.length === 0
            ? { absolute: page.data.title }
            : { absolute: `${page.data.title} | ${libraryTitle(page.type) ?? "Kind UI"}` },
        description: page.data.description,
        alternates: {
          canonical: page.url,
          types: { "text/markdown": `/llms.mdx${page.url}.md` },
        },
        openGraph: {
          url: page.url,
          images: getPageImageUrl(page).url,
        },
      };
    },
  };
}

// A file like `/llms.txt` isn't a route, so the client router would 404 on it; load it with a plain link.
function FileLink(props: ComponentProps<typeof Link>) {
  if (/\.(txt|md|json)$/.test(props.href ?? "")) return <a {...props} />;
  return <Link {...props} />;
}
