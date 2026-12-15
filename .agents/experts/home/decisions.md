# Home expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `541baa2bafe9a8ef6fbf6e1a3ec1eaa501761130` (Agent UI 0.9.0; footer clouds at `78948cb6836089e00541d27060d77b4cb990d30c`)

## Settled

- **The footer pattern loads at idle on every visit, not on scroll** (user's request): it must already be running when someone reaches the footer. Its iframe stays hidden (not rendered) while the footer is far off-screen. Hover is on the cloud and wisp layers only; hover on every layer cost about twice as much per frame.

- The wordmark lives in `components/brand/` and both layouts import it, so the docs logo matches the homepage's exactly (user's request). Neither imports anything else of the other's.
- Everything in the spec's "Decisions" section.
- **The header GitHub icon (homepage and docs nav) links to `kind-ui/agent-ui`; the footer's links to the org** (user's request). The footer lists the org on purpose.
- **No framework switcher on the homepage** (user's request). The facts table names the five frameworks, the commands are React's, and the docs' code tabs carry the choice.
- **The homepage was rebuilt in December 2026** (user's request, after several rounds): a plain one-sentence H1 with the frameworks named under it, a flipping install command, the scripted coding-agent stage (`components/home/stage/`), a wall of live Agent UI components in three columns that end square, a smaller Charts section, a coding-agent hand-off section that plays on scroll, and a FAQ. Copy says "agent interface components", never "AI" except in "AI SDK". No framework pills or stickers in the H1, no list of every component, no third-party component library.
- **Each wall example is written for the homepage, set in a real context with brand icons, people and data, not taken from the docs showcases** (user's request). One component per tile; no whole-app showcases. Brand marks come from `simple-icons` (`components/home/brand-icon.tsx`).
- **Counts, names and descriptions come from the libraries' docs pages** (`lib/catalog.ts`), so Charts counts 13 (its docs pages), not its 14 registry items (Activity Rings shares the Radial Chart page).
- **The FAQ is native `<details>`**, so every answer is in the server HTML.

## Known and open (don't report again, check whether fixed)

- **The ⌘K search in `components/search.tsx` is a hand-written list,** not the Fumadocs static index: it misses most docs pages and some Charts results 404. The error pages don't advertise it for that reason.
- **Agent UI's stylesheet covers all 58 components** (the homepage's CSS is about 50 KB gzip at 0.6.0, up from about 44 KB at 0.5.0) though the homepage shows 6. `@kind-ui/agent-ui` exports one `styles.css`; per-component entries would have to come from agent-ui.
- **The share images (`public/og/*.png`) are 300–480 KB.** WhatsApp reportedly drops `og:image` files over about 300 KB (undocumented). A 1× capture or `oxipng` would bring them under it.
- **The webpack build may no longer be needed.** It was for `components/ui`'s `./name.js` imports, which Agent UI 0.7.2 dropped; a Turbopack build of 0.7.2 rendered the homepage and docs. Before switching (`--webpack` in `package.json`, the `next.config.mjs` webpack block, `AGENTS.md`, the spec), run the e2e suites on it and compare bundle sizes.
- **Recharts (about 200 KB gzip) loads up front for the charts far down `/`.** Loading `components/home/chart-examples.tsx` with `next/dynamic` near the viewport would cut first-load JavaScript.
- **No FAQPage JSON-LD.** It needs plain-text copies of the FAQ's JSX answers kept in sync; worth adding if AI answer engines matter more.
- **The copy button's "Copied" only changes its `aria-label`**, with no live region, so screen readers may not announce it.
- **Each FAQ `<h3>` sits inside its `<summary>`.** Valid HTML, but some screen readers may skip headings inside it in heading navigation; untested with a real one.

## Resolved

- **The homepage OG image used Fumadocs' default template.** `/` and all docs pages (one Docs card) now have hand-made share images from the dev-only `/link-previews` tool, and alt text is built from each title so it can't go stale.
- **The favicon was 211 KB.** `oxipng -o max --strip safe` cut it to 150 KB with identical pixels; it's still 512×512.
- **The homepage tagline was written three times.** `homeTagline` and `homeDescription` (`lib/shared.ts`) now feed the description, OG text, OG image and JSON-LD.
- **Every grid tile's example loaded up front.** Each tile now loads its example with `next/dynamic` once it nears the viewport (`components/agent/components-grid.tsx`), so the grid's examples aren't in `/`'s HTML or first-load JavaScript: about 669 KB gzip at 0.6.0 with 19 tiles, down from about 721 KB at 0.4.0 with 17.
- **The stage loaded up front.** `ReactStage` now loads with `next/dynamic` once the stage nears the viewport (`components/agent/stage/stage.tsx`), so first-load JavaScript on `/` is about 636 KB gzip at 0.7.0, down from about 705 KB.

## Revisit

Nothing yet.
- **The footer pattern loaded up front.** The cloud pattern now loads with `next/dynamic` once the page is idle (`components/footer-pattern.tsx`), so its srcdoc isn't in `/`'s first-load JavaScript.
