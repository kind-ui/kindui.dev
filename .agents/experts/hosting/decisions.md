# Hosting expert: decisions

What is already decided, and what is known and open. The expert never re-raises a **Settled** item as a finding.

Last reviewed: `6e945e4` (share images)

## Settled

- Everything in the spec's "Decisions" section.
- `/404` serves `404.html` with status 200: a direct request for Next's 404 export, not a missing page. Not worth a rule.
- **Charts' old `/charts/**` URLs get a 301 each** in `public/_redirects` (pages, Markdown copies, llms files), replacing the spec's "stop existing": browsers and stale links still send people there. They're exact rules above every splat or placeholder rule, since Wrangler deploys later ones as dynamic and production let `/charts/*` override them; `e2e/redirects.test.mjs` checks the order. Anything else under `/charts` goes to `/docs/charts/`. A slug without its trailing slash takes a second hop (a 307 from `auto-trailing-slash`); the old site only published slashed URLs. `/agent-ui/**` was never served on kindui.dev, so it gets none.
- **Write the lockfile with the npm in `packageManager` (11.9.0),** e.g. `npx npm@11.9.0 install --package-lock-only`; other npm versions flip unrelated `dev` and bundled entries.

## Known and open (don't report again, check whether fixed)

- **The registry hash comes from the same release as the archive,** and the docs are cloned by tag. That catches a corrupt download, not a replaced asset or a moved tag; immutable releases on agent-ui cover both (`v0.5.0` and `v0.6.0` are immutable). Charts' releases must be immutable too; `@kind-ui/charts@0.5.0` isn't. Pinning a hash and commit in `libraries.json` would stop Renovate from bumping it.
- **`npx shadcn@4.23.0` pins shadcn but not its dependencies,** so the components check could drift if one of them changes.
- **`serveSite` in `e2e/site.mjs` has no startup deadline.** It fails fast when Wrangler exits, but a Wrangler that stays up without serving would poll until CI's 30-minute timeout. A ~60 s deadline that kills the process group would fix it.
- **`app/og/docs/` reads Geist's TTFs from `node_modules/geist/dist/fonts/`,** an internal path on a caret range. A move would fail the build loudly; pin `geist` or vendor the three files if it does.

## Resolved

- **The Renovate regex only matched `v{version}` tags.** It now matches any `repo` … `version` entry whatever fields sit between (checked by `scripts/renovate.test.mjs`), and each library's `extractVersion` rule strips its tag prefix (phase 2b).

## Revisit

Nothing yet.
