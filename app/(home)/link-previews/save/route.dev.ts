import { createHash } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { type LinkPreview, manifestFile } from "@/lib/link-previews";

const imageFolder = path.join(process.cwd(), "public/og");
const localHost = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

function refuse(error: string, status = 403) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

/** Captures share images with the dev server's real fonts and components, then writes the PNG and the manifest. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development") return refuse("Development only.");
  const host = request.headers.get("host") ?? "";
  const forwardedHost = request.headers.get("x-forwarded-host");
  if (!localHost.test(host) || request.headers.has("forwarded") || (forwardedHost && forwardedHost !== host))
    return refuse("Local requests only.");
  if (request.headers.get("origin") !== `http://${host}` || request.headers.get("x-link-previews") !== "1")
    return refuse("Use the Link previews tool.");

  const sent = (await request.json()) as Partial<LinkPreview>[];
  const manifest = JSON.parse(await readFile(manifestFile, "utf8")) as { entries: LinkPreview[] };
  const drafts: LinkPreview[] = [];
  for (const item of sent) {
    const saved = manifest.entries.find((entry) => entry.id === item.id);
    if (!saved) return refuse(`${item.id} isn't in og-images.json.`, 400);
    const title = item.title?.trim();
    if (!title || title.length > 200)
      return refuse(`Give ${saved.path} a title of at most 200 characters.`, 400);
    if (item.theme !== "light" && item.theme !== "dark") return refuse("Choose light or dark.", 400);
    drafts.push({ ...saved, title, theme: item.theme });
  }

  try {
    // Capture every page before writing anything: a write into public/ refreshes the dev server's pages.
    const pngs = await capture(`http://${host}`, drafts);
    const saved = drafts.map((draft, i) => ({
      ...draft,
      version: createHash("sha256").update(pngs[i]).digest("hex").slice(0, 12),
    }));
    for (const [i, entry] of saved.entries())
      await writeAtomic(path.join(imageFolder, `${entry.id}.png`), pngs[i]);
    const entries = manifest.entries.map((item) => saved.find((entry) => entry.id === item.id) ?? item);
    await writeAtomic(manifestFile, `${JSON.stringify({ ...manifest, entries }, null, 2)}\n`);
    return Response.json({ entries: saved }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error(error);
    return refuse("The images could not be saved. Your drafts are still here; try again.", 500);
  }
}

async function capture(origin: string, entries: LinkPreview[]) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch();
  try {
    const pngs: Buffer[] = [];
    for (const entry of entries) {
      const page = await browser.newPage({
        viewport: { width: 1200, height: 630 },
        deviceScaleFactor: 2,
        colorScheme: entry.theme as "light" | "dark",
        reducedMotion: "reduce",
      });
      page.setDefaultTimeout(120_000);
      const frame = Buffer.from(JSON.stringify(entry)).toString("base64url");
      await page.goto(`${origin}/link-previews/?frame=${frame}`, { waitUntil: "domcontentloaded" });
      const element = page.locator(`[data-og-frame="${entry.id}"]`);
      await element.waitFor();
      await page.addStyleTag({ content: "nextjs-portal { display: none !important; }" });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => image.decode()));
      });
      await page.waitForTimeout(500);
      pngs.push(await element.screenshot({ type: "png" }));
      await page.close();
    }
    return pngs;
  } finally {
    await browser.close();
  }
}

async function writeAtomic(file: string, data: Buffer | string) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(`${file}.tmp`, data);
  await rename(`${file}.tmp`, file);
}
