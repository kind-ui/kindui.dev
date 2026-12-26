# Docs expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `da533f7ff745483fda8ca60c1e30b0bb53707e84` (Agent UI 0.11.0; grouped docs, New badge, open sidebar)

## Settled

- The wordmark lives in `components/brand/` and both layouts import it, so the docs logo matches the homepage's exactly (user's request). Neither imports anything else of the other's.
- Everything in the spec's "Decisions" section.
- `/llms.txt` follows llmstxt.org: `# Kind UI`, a `>` summary and install guidance (from `llmsIntro` in `lib/source.ts`), then a `## Docs` list of each section's `llms.txt`.
- **Agent UI previews sit at a message's width** (`components/example.tsx`), so a narrow control like a Picker button starts at that box's left edge rather than the preview's centre.
- **Agent prompts link Agent UI's Get Started page as HTML with an anchor**, like the prompts' other `https://kindui.dev` links.

## Known and open (don't report again, check whether fixed)

- **`lib/catalog.ts` reads one level of `meta.json` by hand:** a top-level `(group)` works, but a `---Separator---`, `...rest`, nested group or plain subfolder in `pages` would be read as a slug and fail the build. Agent UI uses none today.
- **Agent UI's frameworks and both package names are written out** in `hubTitle` (`libraries.json`) and `llmsIntro` (`lib/source.ts`); check both on a library bump.
- **The overview's `/llms.mdx/docs/llms.txt` exists only because `(overview)/meta.json` lists `index`**, so the `section` check `folder.index?.url !== "/docs"` never matches; its comment says the opposite. The overview pages' `describedby` links to that file.
- **Relative `.mdx` links in the `/llms.mdx/**.md` output don't resolve there.** Library pages link `./components/line.mdx`; the processed Markdown keeps it. Affects Agent UI and Charts alike.
- **Every Agent UI page loads the guides' AI SDK code** (0.9.0): a shared chunk of about 166 KB gzipped, used only by the two guide previews. Split it so only the guide pages load it.
- **Agent UI 0.9.0 dropped its `reasoning-and-steps` and `web-components-chat` guides** with no redirect, so their old URLs 404. 0.10.0's dropped `tool-approvals` guide 301s to `ai-sdk-chat` (`public/_redirects`); these two need a target picked.

## Resolved

- **Per-page docs share images.** Every docs page now uses one static Docs card (`public/og/docs.png`); the generated `app/og/docs/` route is gone.
- **Every docs page loaded the Charts examples and their chart library.** Each root has its own route, layout and loader (`lib/<root>-source.ts`); the tabs are listed in `components/docs-layout.tsx`.
- **"Edit on GitHub" pointed at this repo.** `sourceUrl` (`lib/shared.ts`) links library pages to the library's repo at its pinned tag.
- **Agent UI 0.7.0 read its examples from `process.cwd()`.** 0.7.1 takes the docs app: `libraries/agent-ui.frameworks.ts` passes it to `exampleFiles`, and the remark plugin uses `file.cwd`, so the `process.cwd()` shim is gone.

## Revisit

Nothing yet.
