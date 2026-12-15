# CI

## What runs when

`ci.yml` runs on pull requests into `main` (not drafts) and by hand. Pushes to `main` run nothing. Its one job, Check, is the only status:

1. `npm ci` with the npm in `packageManager` (`.github/actions/setup`)
2. `npm run lint`
3. `npx audit-ci --config audit-ci.jsonc`: fails on high and critical advisories
4. `npm run typecheck`
5. `npm run build`

Typecheck and build fetch each pinned library's site asset from its release (`scripts/fetch-libraries.mjs`). Until every release in `libraries.json` has one, the job skips both with a warning; run them locally with `KINDUI_LIBRARY_<NAME>` (see the README). The job fails if `package.json` and `libraries.json` pin different library versions, so a Dependabot bump of `@kind-ui/*` needs `libraries.json` bumped on the same PR.

The unit tests and the browser checks (`npm run test:e2e`) run locally, not in CI. Dependabot's `security` group opens fixes for advisories.

Deploys are manual: run wrangler from your machine (see the README). `deploy.yml` runs only by hand (`workflow_dispatch`), never on push.

`uvx zizmor@1.33.1 --offline .github && uvx --from actionlint-py==1.7.12.25 actionlint` checks the workflows; it needs [uv](https://docs.astral.sh/uv/).

## Rules

- No `schedule` triggers, and no bots but Dependabot: no Renovate or auto-merge.
- Dependabot (`dependabot.yml`) runs weekly on Friday with grouped updates and a 3-day cooldown, and never auto-merges; its pull requests go through CI and a review.
- No AI or LLM in Actions, and no polling of third-party APIs.
- Every job sets `timeout-minutes`, at most 15.
- Actions are pinned by SHA, checkouts set `persist-credentials: false`, and workflows grant `contents: read` at the top.
- Add no workflows. Change these ones only in small pull requests, after zizmor and actionlint pass.
