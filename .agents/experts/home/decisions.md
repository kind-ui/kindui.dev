# Home expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `073ff130eaabfd4843554d9956e407cd1af10d27` (Agent UI 0.12.0; chat wall and chip rows)

## Settled

- **The footer pattern loads at idle on every visit, not on scroll** (user's request): it must already be running when someone reaches the footer. Its iframe stays hidden (not rendered) while the footer is far off-screen. Hover is on the cloud and wisp layers only; hover on every layer cost about twice as much per frame.

- The wordmark lives in `components/brand/` and both layouts import it, so the docs logo matches the homepage's exactly (user's request). Neither imports anything else of the other's.
- Everything in the spec's "Decisions" section.
- **The header GitHub icon (homepage and docs nav) links to `kind-ui/agent-ui`; the footer's links to the org** (user's request). The footer lists the org on purpose.
- **No framework switcher on the homepage** (user's request). The facts table names the five frameworks, the commands are React's, and the docs' code tabs carry the choice.
- **The homepage's words tell the Agent UI story, and it doesn't sell Charts** (user's request, 27 December 2026; the design stays as below). H1 "The interface for agents that do work.", "{N} open-source components for AI chat and agents, in … Source in your repo with the shadcn CLI." N is the Agent UI catalog plus the `ai-sdk-chat` item. Charts is in the nav, footer links and docs only. The FAQ leads with "What is Agent UI?"; harnesses are named Claude Code, Codex, Grok Build and OpenCode.
- **The homepage was rebuilt in December 2026** (user's request, after several rounds): a plain one-sentence H1 with the frameworks named under it, a flipping install command, the scripted coding-agent stage (`components/home/stage/`), a wall of live Agent UI components in three columns that end square, a coding-agent hand-off section that plays on scroll, and a FAQ. Under the wall, one chip row names the components not shown. No framework pills or stickers in the H1, no third-party component library.
- **Each wall example is written for the homepage, set in a real context with brand icons, people and data, not taken from the docs showcases** (user's request). One component per tile; no whole-app showcases. Brand marks come from `simple-icons` (`components/home/brand-icon.tsx`).
- **Counts, names and descriptions come from the libraries' docs pages** (`lib/catalog.ts`), so Charts counts 13 (its docs pages), not its 14 registry items (Activity Rings shares the Radial Chart page).
- **The FAQ is native `<details>`**, so every answer is in the server HTML.
- **The model pickers show Agent UI's model-family marks** (`MODEL_MARKS`, from 0.10.0) in place of company logos, as Agent UI's docs do; the Grok and Gemini marks differ from the old logos on purpose. Picker row height comes from Agent UI's CSS.

## Known and open (don't report again, check whether fixed)

- **A `(group)` folder with no `meta.json` or no `pages` breaks `catalog()`,** and so the homepage build. Fumadocs allows both and sorts such pages alphabetically.
- **The ⌘K search in `components/search.tsx` is a hand-written list,** not the Fumadocs static index: it misses most docs pages and some Charts results 404. The error pages don't advertise it for that reason.
- **Agent UI's stylesheet covers all 58 components** (the homepage's CSS is about 50 KB gzip at 0.6.0, up from about 44 KB at 0.5.0) though the homepage shows about 25. `@kind-ui/agent-ui` exports one `styles.css`; per-component entries would have to come from agent-ui.
- **The share images (`public/og/*.png`) are 300–480 KB.** WhatsApp reportedly drops `og:image` files over about 300 KB (undocumented). A 1× capture or `oxipng` would bring them under it.
- **The webpack build may no longer be needed.** It was for `components/ui`'s `./name.js` imports, which Agent UI 0.7.2 dropped; a Turbopack build of 0.7.2 rendered the homepage and docs. Before switching (`--webpack` in `package.json`, the `next.config.mjs` webpack block, `AGENTS.md`, the spec), run the e2e suites on it and compare bundle sizes.
- **The wall's live examples load up front** (about 840 KB gzip first-load JavaScript on `/` with Agent UI 0.11.0, up from 636 KB when the old grid loaded tiles with `next/dynamic`). The trade is live components in the server HTML, for search engines and agents reading the page. Loading each tile with `next/dynamic` near the viewport would win most of it back.
- **No FAQPage JSON-LD.** It needs plain-text copies of the FAQ's JSX answers kept in sync; worth adding if AI answer engines matter more.
- **The copy button's "Copied" only changes its `aria-label`**, with no live region, so screen readers may not announce it.
- **Each FAQ `<h3>` sits inside its `<summary>`.** Valid HTML, but some screen readers may skip headings inside it in heading navigation; untested with a real one.

## Resolved

- **The homepage OG image used Fumadocs' default template.** `/` and all docs pages (one Docs card) now have hand-made share images from the dev-only `/link-previews` tool, and alt text is built from each title so it can't go stale.
- **The favicon was 211 KB.** `oxipng -o max --strip safe` cut it to 150 KB with identical pixels; it's still 512×512.
- **The homepage tagline was written three times.** `homeTitle` and `homeDescription` (`lib/shared.ts`) now feed the title, description, OG text and JSON-LD.
- **The stage loaded up front.** `ReactStage` loads with `next/dynamic` once the stage nears the viewport (`components/home/stage/stage.tsx`).
- **The footer pattern loaded up front.** The cloud pattern now loads with `next/dynamic` once the page is idle (`components/footer-pattern.tsx`), so its srcdoc isn't in `/`'s first-load JavaScript.

## Revisit

Nothing yet.
