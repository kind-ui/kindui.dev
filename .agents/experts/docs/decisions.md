# Docs expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `d54c1f6c8e5bbf1c4faff92fe4893239450ec1c9` (SEO metadata on the per-library docs routes)

## Settled

- The wordmark lives in `components/brand/` and both layouts import it, so the docs logo matches the homepage's exactly (user's request). Neither imports anything else of the other's.
- Everything in the spec's "Decisions" section.
- `/llms.txt` follows llmstxt.org: `# Kind UI`, a `>` summary and install guidance (from `llmsIntro` in `lib/source.ts`), then a `## Docs` list of each section's `llms.txt`.
- **Agent UI previews sit at a message's width** (`components/example.tsx`), so a narrow control like a Picker button starts at that box's left edge rather than the preview's centre.
- **`inWorkspace` wraps every Agent UI remark plugin, not just the one that reads `process.cwd()`** (`libraries/agent-ui.source.config.ts`). Matching a plugin by name or position is more fragile than the swap, which only lasts a transformer's synchronous part, and the whole wrapper goes once kind-ui/agent-ui#177 ships.
- **Agent prompts link Agent UI's Get Started page as HTML with an anchor**, like the prompts' other `https://kindui.dev` links.

## Known and open (don't report again, check whether fixed)

- **`libraries/from-directory.ts` swaps `process.cwd()` for Agent UI 0.7.0**, which reads its examples from it. Once a release has kind-ui/agent-ui#177, pass the docs app to `exampleFiles` and delete the shim and `inWorkspace`.

- **Agent UI's frameworks and both package names are written out** in `hubTitle` (`libraries.json`) and `llmsIntro` (`lib/source.ts`); check both on a library bump.
- **The overview's `/llms.mdx/docs/llms.txt` exists only because `(overview)/meta.json` lists `index`**, so the `section` check `folder.index?.url !== "/docs"` never matches; its comment says the opposite. The overview pages' `describedby` links to that file.
- **Relative `.mdx` links in the `/llms.mdx/**.md` output don't resolve there.** Library pages link `./components/line.mdx`; the processed Markdown keeps it. Affects Agent UI and Charts alike.

## Resolved

- **Every docs page loaded the Charts examples and their chart library.** Each root has its own route, layout and loader (`lib/<root>-source.ts`); the tabs are listed in `components/docs-layout.tsx`.
- **"Edit on GitHub" pointed at this repo.** `sourceUrl` (`lib/shared.ts`) links library pages to the library's repo at its pinned tag.

## Revisit

Nothing yet.
