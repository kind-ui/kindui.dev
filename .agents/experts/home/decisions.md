# Home expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `541baa2bafe9a8ef6fbf6e1a3ec1eaa501761130` (Agent UI 0.9.0; footer clouds at `78948cb6836089e00541d27060d77b4cb990d30c`)

## Settled

- **The footer pattern loads at idle on every visit, not on scroll** (user's request): it must already be running when someone reaches the footer. Its iframe stays hidden (not rendered) while the footer is far off-screen. Hover is on the cloud and wisp layers only; hover on every layer cost about twice as much per frame.

- The wordmark lives in `components/brand/` and both layouts import it, so the docs logo matches the homepage's exactly (user's request). Neither imports anything else of the other's.
- Everything in the spec's "Decisions" section.
- **The install picker lists items in registry order**, which is the library's docs sidebar order, so the first command shown is `step`. It follows the source rather than a hand-picked order.
- **The Agent UI prompt sends Web Components apps through `shadcn init`**, as before 0.7.0; the library's docs only name React for `init`.
- **The header GitHub icon (homepage and docs nav) links to `kind-ui/agent-ui`; the footer's links to the org** (user's request). The footer lists the org on purpose.
- **No framework switcher on the homepage** (user's request). Commands and the copy prompt stay as before; the hero pill and the "Works in" row only show the five frameworks, and the docs' code tabs carry the choice.
- **No Conversation Search tile.** Its upstream example opens the bar with `defaultOpen` and no `shortcut`, so once closed it can't reopen. Revisit when the example can reopen its bar.
- **The stage's three source URLs live in `components/agent/stage/script.ts`**, not `components/agent/data.ts`. They are part of the scripted answer, as spec 2a places them, not site links.
- **No Sidebar tile** (user's request): it repeated Thread List, and its example carries its own instructions.
- **No Document or Terminal tile** (user's request). The 16 tiles put common components first and alternate wide tiles left and right, filling every row.
- **Uploader, Transcript and Chain of Thought replace Share Dialog, Generated Image and Inline Citation in the grid** (user's request), each in the same width. Share Dialog moves to the "and more" chips in Chain of Thought's place.
- **No "what to try" line under the grid tiles** (user's request), though spec 2b adds one. The examples carry their own cues.
- **The Sources and Suggestion callouts sit on the left**, not the right as spec 2a lists: the Sources trigger sits at the content's left edge, and Suggestion points at the first chip, which the carousel never clips. Model Control and Approval Mode leaders come from beneath the composer so they don't cross Attach or Send.

## Known and open (don't report again, check whether fixed)

- **Charts inside Kind messages (the Together section) have no keyboard ring.** The site never rings anything inside `[data-slot^="kind-"]` (user's request: the library owns focus there), and `@kind-ui/charts` draws none of its own. Fixed when the charts library rings its focusable parts.
- **The install picker reads both libraries' items from their pinned registries** (`lib/registry-items.ts`): Agent UI's `react` layer and Charts' `registry:component` items.
- **The ⌘K search in `components/search.tsx` is a hand-written list,** not the Fumadocs static index: it misses most docs pages and some Charts results 404. The error pages don't advertise it for that reason.
- **Agent UI's stylesheet covers all 56 components** (the homepage's CSS is about 50 KB gzip at 0.6.0, up from about 44 KB at 0.5.0) though the homepage shows 19. `@kind-ui/agent-ui` exports one `styles.css`; per-component entries would have to come from agent-ui.
- **Reveal ships a 12px offset in the server HTML,** so reduced-motion users see each section jump 12px once on hydration. Moving the offset into CSS under `prefers-reduced-motion: no-preference` would remove it.
- **The library sections' "more" pills (`MoreRow` in `hero.tsx`), the stage and the stickers still ship `opacity:0` in the server HTML.** None is the LCP element; recheck if one becomes it. Headings and the hero (`rise`, Reveal) animate only transform.
- **The share images (`public/og/*.png`) are 300–480 KB.** WhatsApp reportedly drops `og:image` files over about 300 KB (undocumented). A 1× capture or `oxipng` would bring them under it.
- **Replay does nothing visible under reduced motion**, the same as the stage's Replay, since both already show the finished state.
- **The webpack build may no longer be needed.** It was for `components/ui`'s `./name.js` imports, which Agent UI 0.7.2 dropped; a Turbopack build of 0.7.2 rendered the homepage and docs. Before switching (`--webpack` in `package.json`, the `next.config.mjs` webpack block, `AGENTS.md`, the spec), run the e2e suites on it and compare bundle sizes.

## Resolved

- **The homepage OG image used Fumadocs' default template.** `/` and all docs pages (one Docs card) now have hand-made share images from the dev-only `/link-previews` tool, and alt text is built from each title so it can't go stale.
- **The favicon was 211 KB.** `oxipng -o max --strip safe` cut it to 150 KB with identical pixels; it's still 512×512.
- **The homepage tagline was written three times.** `homeTagline` and `homeDescription` (`lib/shared.ts`) now feed the description, OG text, OG image and JSON-LD.
- **Every grid tile's example loaded up front.** Each tile now loads its example with `next/dynamic` once it nears the viewport (`components/agent/components-grid.tsx`), so the grid's examples aren't in `/`'s HTML or first-load JavaScript: about 669 KB gzip at 0.6.0 with 19 tiles, down from about 721 KB at 0.4.0 with 17.
- **The stage loaded up front.** `ReactStage` now loads with `next/dynamic` once the stage nears the viewport (`components/agent/stage/stage.tsx`), so first-load JavaScript on `/` is about 636 KB gzip at 0.7.0, down from about 705 KB.

## Revisit

Nothing yet.
- **The footer pattern loaded up front.** The cloud pattern now loads with `next/dynamic` once the page is idle (`components/footer-pattern.tsx`), so its srcdoc isn't in `/`'s first-load JavaScript.
