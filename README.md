# kindui.dev

The Kind UI site: the homepage at [kindui.dev](https://kindui.dev) and the docs at [kindui.dev/docs](https://kindui.dev/docs). It's a Next.js static export with Fumadocs, served by Cloudflare Workers static assets.

Each library keeps its own docs and registry in its repo ([agent-ui](https://github.com/kind-ui/agent-ui), [charts](https://github.com/kind-ui/charts)). This repo owns the homepage, the `/docs` overview, the docs shell and hosting. See the [design spec](docs/superpowers/specs/2026-11-16-kindui-dev-site-design.md).

## Develop

Requires Node 22.22 or newer and npm 11.9.

```bash
npm ci
npm run dev        # http://localhost:3000
npm run lint
npm run typecheck
npm run build      # static export to out/
```

`npx wrangler dev` serves `out/` the way production does.

## Library docs and registries

`libraries.json` pins each library's release. Before `dev`, `build` and `typecheck`, `npm run libraries` checks out the library's docs at that tag into `.libraries/`, downloads the release's registry, and assembles `public/r/`. `components/ui/` holds the pinned registry's React components, installed with `npm run components`; run it and commit the result after a library bump. Dependabot's `framework` group bumps the `@kind-ui/*` packages; on that PR, set the same versions in `libraries.json` and run `npm run components`.

The library sidebar marks pages **New** when their `added` frontmatter matches the pinned major and minor version. Pages without `added` get a badge if Git finds them added, rather than renamed, since the previous stable tag.

To preview a library's unreleased docs, build its registry in its checkout and point at it: `KINDUI_LIBRARY_AGENT_UI=../agent-ui npm run dev`. In that preview, badges come from `added` only.

## Deploy

Deploys are manual for now: from `main`, run `npm run build && npx wrangler deploy`. The build needs every pinned release in `libraries.json` to have its site asset, so deploys wait until each one does; never deploy with `KINDUI_LIBRARY_<NAME>` set, which ships unreleased docs. To roll back, run `npx wrangler rollback`. [`.github/CI.md`](.github/CI.md) lists what CI runs.

## Contribute

Read [AGENTS.md](AGENTS.md) for the workflow and the agent skills this repo uses.
