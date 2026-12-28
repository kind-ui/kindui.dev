# Home expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `e1bdd9b4fd3b9d887a1280069f026d1d9ab5fa2d` (Agent UI 0.12.0; the Agent UI story: harness section, three showcases, framework tabs)

## Settled

- **The footer pattern loads at idle on every visit, not on scroll** (user's request): it must already be running when someone reaches the footer. Its iframe stays hidden (not rendered) while the footer is far off-screen. Hover is on the cloud and wisp layers only; hover on every layer cost about twice as much per frame.

- The wordmark lives in `components/brand/` and both layouts import it, so the docs logo matches the homepage's exactly (user's request). Neither imports anything else of the other's.
- Everything in the spec's "Decisions" section.
- **The header GitHub icon (homepage and docs nav) links to `kind-ui/agent-ui`; the footer's links to the org** (user's request). The footer lists the org on purpose.
- **No framework switcher on the homepage** (user's request). The facts table names the five frameworks, the commands are React's, and the docs' code tabs carry the choice.
- **The homepage tells the Agent UI story, and doesn't sell Charts or lead with the AI SDK** (user's request, 27 December 2026). H1 "The interface for agents that do work.", the count (the Agent UI catalog plus the `ai-sdk-chat` item, so experimental pages aren't counted) and the frameworks under it, "Source in your repo with the shadcn CLI.", and `npx shadcn@latest add @kind-ui/conversation`. Then the scripted coding-agent stage (`components/home/stage/`); the harnesses (Claude Code, Codex, Cursor, OpenCode) with their marks inline in the headline, over raw tool parts typing out beside the same run rendered; three numbered showcases (See the work, Stay in charge, Plug in what you use), each a sticky headline with points beside a glowing panel of live, branded examples, alternating sides; one chip row of the components not shown; a "Your framework" block with the same chat in five code tabs (UI SDK Tabs, highlighted at build time); the coding-agent hand-off; and a FAQ that leads with "What is Agent UI?". Charts stays in the nav, the footer links and the docs only. The agent bridge is credited to UI SDK; generative UI isn't mentioned. In "Plug in what you use", MCP, Model Control and the chat are equals; the AI SDK is named only as what the chat works with.
- **Each pillar example is written for the homepage, set in a real context with brand icons, people and data, not taken from the docs showcases** (user's request). One component per tile, except the AI SDK Chat tile, whose composer holds Model Control and Connectors as the chat guide's does; its chips name all three. No whole-app showcases. Brand marks come from `simple-icons` (`components/home/brand-icon.tsx`).
- **Counts, names and descriptions come from the libraries' docs pages** (`lib/catalog.ts`), so Charts counts 13 (its docs pages), not its 14 registry items (Activity Rings shares the Radial Chart page).
- **The FAQ is native `<details>`**, so every answer is in the server HTML.
- **The model pickers show Agent UI's model-family marks** (`MODEL_MARKS`, from 0.10.0) in place of company logos, as Agent UI's docs do; the Grok and Gemini marks differ from the old logos on purpose. Picker row height comes from Agent UI's CSS.

## Known and open (don't report again, check whether fixed)

- **The homepage's guide links aren't checked against the pinned docs.** `guideItem` throws when its guide is missing, but `links.agentUiChatGuide`, `links.agentUiCodingAgents` and the `#ask-before-a-tool-runs` anchor are written by hand; a library release that renames them would 404 without failing the build.
- **The "Your framework" snippets are trimmed copies of agent-ui's `examples/guides/chat.*`** (`components/home/framework-code.tsx`). A library release that changes `ChatConversation`, `ChatComposer` or their import paths leaves them stale; reading the files at build time, or checking their imports, would catch it.

- **A `(group)` folder with no `meta.json` or no `pages` breaks `catalog()`,** and so the homepage build. Fumadocs allows both and sorts such pages alphabetically.
- **The ⌘K search in `components/search.tsx` is a hand-written list,** not the Fumadocs static index: it misses most docs pages and some Charts results 404. The error pages don't advertise it for that reason.
- **Agent UI's stylesheet covers all 58 components** (the homepage's CSS is about 50 KB gzip at 0.6.0, up from about 44 KB at 0.5.0) though the homepage shows about 25. `@kind-ui/agent-ui` exports one `styles.css`; per-component entries would have to come from agent-ui.
- **The share images (`public/og/*.png`) are 300–480 KB.** WhatsApp reportedly drops `og:image` files over about 300 KB (undocumented). A 1× capture or `oxipng` would bring them under it.
- **The webpack build may no longer be needed.** It was for `components/ui`'s `./name.js` imports, which Agent UI 0.7.2 dropped; a Turbopack build of 0.7.2 rendered the homepage and docs. Before switching (`--webpack` in `package.json`, the `next.config.mjs` webpack block, `AGENTS.md`, the spec), run the e2e suites on it and compare bundle sizes.
- **The pillars' live examples load up front** (about 840 KB gzip first-load JavaScript on `/` with Agent UI 0.11.0, up from 636 KB when the old grid loaded tiles with `next/dynamic`). The trade is live components in the server HTML, for search engines and agents reading the page. Loading each tile with `next/dynamic` near the viewport would win most of it back.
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
