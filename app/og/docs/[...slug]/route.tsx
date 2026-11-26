import { readFile } from "node:fs/promises";
import path from "node:path";
import { notFound } from "next/navigation";
import { ImageResponse } from "next/og";
import { getPageImageUrl, libraryTitle } from "@/lib/shared";
import { source } from "@/lib/source";

export const revalidate = false;

const fonts = path.join(process.cwd(), "node_modules/geist/dist/fonts/geist-sans");

/** A docs page's share image: the share images' type-only layout, in the site's own font and colors. */
export async function GET(_req: Request, { params }: RouteContext<"/og/docs/[...slug]">) {
  const { slug } = await params;
  const page = source.getPage(slug.slice(0, -1));
  if (!page) notFound();

  const [regular, medium, blossom] = await Promise.all([
    readFile(path.join(fonts, "Geist-Regular.ttf")),
    readFile(path.join(fonts, "Geist-Medium.ttf")),
    readFile(path.join(process.cwd(), "public/cherry-blossom.png")),
  ]);
  const library = libraryTitle(page.type);

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: 56,
        background: "#fff",
        color: "#242424",
        fontFamily: "Geist",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 40, letterSpacing: -2.6 }}>
        {/* biome-ignore lint/performance/noImgElement: drawn by the image renderer, not the browser. */}
        <img src={`data:image/png;base64,${blossom.toString("base64")}`} alt="" width={40} height={40} />
        <span style={{ display: "flex" }}>
          <span style={{ fontWeight: 500 }}>kind</span>
          <span style={{ opacity: 0.55 }}>ui</span>
        </span>
        {library && <span style={{ color: "#767676", letterSpacing: -1 }}>/ {library}</span>}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 96, fontWeight: 500, lineHeight: 1, letterSpacing: -5.3 }}>
          {page.data.title}
        </div>
        {page.data.description && (
          <div
            style={{
              display: "block",
              maxWidth: 1000,
              fontSize: 32,
              lineHeight: 1.3,
              letterSpacing: -0.6,
              color: "#767676",
              lineClamp: 2,
            }}
          >
            {page.data.description}
          </div>
        )}
      </div>
    </div>,
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Geist", data: regular, weight: 400 },
        { name: "Geist", data: medium, weight: 500 },
      ],
    },
  );
}

export function generateStaticParams() {
  return source.getPages().map((page) => ({
    lang: page.locale,
    slug: getPageImageUrl(page).segments,
  }));
}
