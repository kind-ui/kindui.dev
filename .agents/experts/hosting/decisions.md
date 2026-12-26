# Hosting expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `073ff130eaabfd4843554d9956e407cd1af10d27` (Agent UI 0.12.0, `@a2ui/web_core` and the zod allowlist)

## Settled

- Everything in the spec's "Decisions" section.
- `/404` serves `404.html` with status 200: a direct request for Next's 404 export, not a missing page. Not worth a rule.
- **Charts' old `/charts/**` URLs get a 301 each** in `public/_redirects` (pages, Markdown copies, llms files), replacing the spec's "stop existing": browsers and stale links still send people there. They're exact rules above every splat or placeholder rule, since Wrangler deploys later ones as dynamic and production let `/charts/*` override them; `e2e/redirects.test.mjs` checks the order. Anything else under `/charts` goes to `/docs/charts/`. A slug without its trailing slash takes a second hop (a 307 from `auto-trailing-slash`); the old site only published slashed URLs. `/agent-ui/**` was never served on kindui.dev, so it gets none.
- **Write the lockfile with the npm in `packageManager` (11.9.0),** e.g. `npx npm@11.9.0 install --package-lock-only`; other npm versions flip unrelated `dev` and bundled entries.

## Known and open (don't report again, check whether fixed)

- **`audit-ci.jsonc` allows GHSA-mrhx-c7xc-m3w5 (zod 3) on `@kind-ui/agent-ui>@a2ui/web_core>zod` until 2027-02-21.** Agent UI 0.12's experimental generative UI docs need `@a2ui/web_core` 0.18.0, whose zod 3 has no fix; 0.19 (zod 4) breaks A2UI's examples, and Agent UI allows the same advisory. Remove the entry on the next `@a2ui` release.
- **`zod` is pinned exactly (`4.6.7`) for `docs.collection.ts` and Dependabot groups it under `production`, not `framework` with Fumadocs.** A Fumadocs bump that needs a newer zod would install a second copy; `^4.6.7` or moving it to the `framework` group would keep one.
- **The registry hash comes from the same release as the archive,** and the docs are cloned by tag. That catches a corrupt download, not a replaced asset or a moved tag; immutable releases on agent-ui cover both (`v0.5.0` and `v0.6.0` are immutable). Charts' releases must be immutable too; `@kind-ui/charts@0.5.0` isn't. Pinning a hash and commit in `libraries.json` would mean bumping it by hand alongside Dependabot's `@kind-ui/*` bumps.
- **Dependabot may write the lockfile with its own npm,** not 11.9.0, so its PRs could flip unrelated `dev` and bundled entries. Check the first one.
- **The spec's Renovate section (library bumps) is replaced by Dependabot plus a hand bump of `libraries.json`;** the spec still describes Renovate and deploys on push.
- **`@ai-sdk/workflow` (for the durable guide's `@ai-sdk/workflow/client`) brings its required `workflow` peer,** about 180 packages the site never loads, two with install scripts (`@swc/core`, `cbor-extract`). `legacy-peer-deps` would drop them but changes peer installs repo-wide (`react-is` for recharts); revisit if the guide stops importing it or the peer turns optional.
- **`mermaid` (Agent UI 0.11's optional peer, for the docs' Markdown example) ships `elkjs` (EPL-2.0 OR GPL-3.0-or-later) in on-demand docs chunks,** with no license header in the bundle. Whether that needs a notice is unchecked.
- **`npx shadcn@4.23.0` pins shadcn but not its dependencies,** so the components check could drift if one of them changes.
- **`serveSite` in `e2e/site.mjs` has no startup deadline.** It fails fast when Wrangler exits, but a Wrangler that stays up without serving would poll until CI's 30-minute timeout. A ~60 s deadline that kills the process group would fix it.

## Resolved

- **Agent UI 0.9.0's release had no site asset,** so CI skipped typecheck and build. 0.10.0 has one, and CI runs both again on every pull request.
- **The Renovate regex only matched `v{version}` tags.** It now matches any `repo` … `version` entry whatever fields sit between (checked by `scripts/renovate.test.mjs`), and each library's `extractVersion` rule strips its tag prefix (phase 2b).

## Revisit

Nothing yet.
