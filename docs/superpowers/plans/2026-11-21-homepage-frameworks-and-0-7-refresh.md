# Homepage: frameworks and the 0.7 refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The homepage shows Agent UI's five frameworks behind one shared choice, shows 0.4–0.7 components on the stage and in the grid, and lets a visitor watch an agent drive the stage through UI SDK's agent bridge.

**Architecture:** Three phases, each its own PR. Phase 1 adds a framework store (`lib/framework.ts` data, `lib/use-framework.ts` hook) that the hero, both install commands, a "Works in" row and the copy prompt read. Phase 2 rewrites the stage script and swaps grid tiles and chips. Phase 3 adds `components/agent/stage/drive.ts`, a fixed script that runs the stage's components through `@ui-sdk/react/agent`, and the stage controls, caption and approval prompt around it.

**Tech Stack:** Next.js 16.4.6 static export (webpack), React 19, motion 13, Tailwind 4, Biome, `simple-icons`, `@kind-ui/agent-ui` 0.7.0 components in `components/ui/`, `@ui-sdk/react` 0.1.0-beta.1.

**Spec:** `docs/superpowers/specs/2026-11-21-homepage-frameworks-and-0-7-refresh-design.md`. Read it with this plan; its copy, tables and values are the source of truth, and this plan doesn't repeat them where a task can point at a spec section.

## Global Constraints

- Add to the homepage; don't redesign. Reuse the radio-pill fieldsets and `install-tab-active` (`components/install.tsx`), the `MoreRow` chip style, `Reveal`, `ease` and the `--home-*` tokens.
- No sparkle or star-burst icons anywhere.
- Focus outlines only on keyboard focus: `has-focus-visible:` / `focus-visible:`, as the existing controls do. Never on mouse or touch.
- Framework names, order and spelling: `React`, `Web Components`, `Vue`, `Svelte`, `Solid`. Registry suffixes `""`, `-web`, `-vue`, `-svelte`, `-solid`. Logos `siReact`, `siWebcomponentsdotorg`, `siVuedotjs`, `siSvelte`, `siSolid`.
- Storage key `framework` in `sessionStorage` then `localStorage`, shared with the docs' Fumadocs tabs. Server snapshot is `React`.
- Charts is React only. Its commands, prompt and chips don't change.
- Never name design or reference sites in code, copy, commits or PRs (`AGENTS.md`).
- Static only; links inside the site are root-relative.
- `components/ui/` is generated; never edit it.
- No new test runner. `npm test` covers `scripts/` only and this change adds no script. Each task verifies with targeted `npx biome check <files>` and `npm run typecheck`; each phase runs `npm run lint`, `npm run typecheck`, `npm run build` and `npm test` once before push, then its browser checklist. Hand slow checks to a `task` subagent and keep building.
- Lean code: no comment unless a reader would get the code wrong without it, no one-caller helpers, no defensive code for cases the types rule out. Run `unslop`, then `expert-review`, before each push.

## Review Focus

1. **Storage that throws or holds junk.** Blocked storage (Safari private mode, disabled site data) throws on access, and an old or foreign value like `"Angular"` may sit under `framework`. The page must render React and picking must still work in memory. Owned by Task 1 (read and write inside `try`, validate against the five names) and checked in Task 6.
2. **Remembered and truncated snapshot entries.** After Replay remounts the stage, the bridge keeps the old components as `offPage: true` entries with the same labels, and `snapshot()` stops at 100 entries while the grid adds dozens. Target resolution must use `agent.query({ kind })`, skip `offPage`, and still stop with a named error on zero or several matches. Owned by Task 11, checked in Task 14.
3. **Stop, Replay or leaving mid-approval.** Pressing Stop while `allow` waits, or unmounting the stage, must resolve the pending ask with `false`, end the run without a late caption or state update, and remove the prompt and its callout. Owned by Tasks 11 and 13, checked in Task 14.
4. **A visitor who already touched the stage.** Sources already open, the answer already rated, or Access already changed before "Let the agent drive". Steps must still succeed, and the answer caption must name the mode Access actually holds, read from the bridge, not a hard-coded "Ask every time". Owned by Task 11, checked in Task 14.
5. **Framework faces at their widest, in both themes.** "Web Components" in the hero pill, the checked install chip and the "Works in" row at 360px, and the dark-blue Solid and dark Svelte/React logos on the dark theme. Lines must not wrap and logos must stay visible. Owned by Tasks 2–4, checked in Task 6.

---

## Phase 1: Frameworks (PR 1)

> **Changed after review (user's request):** the homepage has no framework switcher. The shared choice (`useFramework`, the `framework` storage key), the command suffixes (1b, 1c) and the per-framework prompt (1e) were dropped. What shipped: the 1a hero title and subline, and a static "Works in" row (1d) with no highlight.

**Order:** Task 1 first. Then Tasks 2, 3, 4 and 5 are **independent** (each owns different files and only consumes Task 1) and can run as parallel subagents. Task 6 runs last.

### Task 1: Framework store and logo

**Files:**
- Create: `lib/framework.ts`, `lib/use-framework.ts`, `components/framework-logo.tsx`
- Modify: `components/example-code.tsx:12-13`

The spec puts the hook in `lib/framework.ts`. It goes in its own file because `example-code.tsx` is a server component that imports the storage key, and a module that imports `useSyncExternalStore` can't be imported there. `lib/use-copy.ts` is the twin.

**Interfaces:**
- Produces, in `lib/framework.ts` (no React import):
  - `export const frameworks: readonly { name: Framework; suffix: string; icon: SimpleIcon }[]` in the order above.
  - `export type Framework = "React" | "Web Components" | "Vue" | "Svelte" | "Solid"`
  - `export const frameworkNames: readonly Framework[]`
  - `export const frameworkStorageKey = "framework"`
  - `export const frameworkSuffix: (name: Framework) => string`
- Produces, in `lib/use-framework.ts`: `export function useFramework(): [Framework, (name: Framework) => void]`
- Produces, in `components/framework-logo.tsx`: `export function FrameworkLogo({ name, className }: { name: Framework; className?: string })`, an `aria-hidden` 24×24 `svg` filled with the icon's `#hex`.

- [ ] **Step 1: Write `lib/framework.ts`** with the exports above and the values from Global Constraints.
- [ ] **Step 2: Write `useFramework` in `lib/use-framework.ts`** with `useSyncExternalStore(subscribe, read, () => "React")`. `read` returns the first of `sessionStorage`, `localStorage` under `frameworkStorageKey` that is one of `frameworkNames`, else `"React"`. `set` writes both stores and notifies a module-level `Set` of listeners. Every storage access sits inside `try`, so blocked storage falls back to an in-memory value that `read` returns before `"React"`.
- [ ] **Step 3: Write `FrameworkLogo`.**
- [ ] **Step 4: In `components/example-code.tsx`, import `frameworkStorageKey` and use it as `groupId`.**
- [ ] **Step 5: Verify.** Run `npx biome check lib/framework.ts lib/use-framework.ts components/framework-logo.tsx components/example-code.tsx && npm run typecheck`. Expected: exit 0.
- [ ] **Step 6: Commit** `feat(home): add the shared framework choice`.

### Task 2: Hero title and subline — independent

**Files:**
- Modify: `components/hero.tsx:15-105`, `app/(home)/globals.css:78-96`

**Interfaces:**
- Consumes: `frameworkNames`, `FrameworkLogo`. Not `useFramework`: the pill rotates on its own.

- [ ] **Step 1: Rewrite the `h1`** as three `.hero-sentence` lines per spec 1a: "Ship [`LibraryPill` agent interfaces, `ChatGlyph`, `#agent-ui`]", "in [`FrameworkPill`]", "that [`AgentPill`] <span className="hero-tail">can operate.</span>". Keep the punctuation inside `.pill-slot` as today.
- [ ] **Step 2: Add `FrameworkPill`** beside `AgentPill`: `RotatingPill` with `items={frameworkNames}`, `label="your framework"`, `hint="Shows the next framework"`, face = `FrameworkLogo` + name.
- [ ] **Step 3: Delete `ChartsGlyph`.**
- [ ] **Step 4: Add the subline** `p` from spec 1a between the `h1` and the buttons, with "UI SDK" linking to `links.uiSdk`.
- [ ] **Step 5: CSS.** Inside the existing `@media (max-width: 767px)` block add `.hero-tail { display: block; }`. Update the comment above `.hero-sentence` only if it stops being true.
- [ ] **Step 6: Verify.** `npx biome check components/hero.tsx app/\(home\)/globals.css && npm run typecheck`, exit 0. In `npm run dev`, at 360px and 1440px, let both pills cycle through "Web Components" and "your agents": no line wraps and the buttons don't move. VoiceOver reads "Ship agent interfaces in your framework that your agents can operate."
- [ ] **Step 7: Commit** `feat(home): hero title for frameworks and agents`.

### Task 3: Hero install switcher — independent

**Files:**
- Modify: `components/install.tsx`

**Interfaces:**
- Consumes: `useFramework`, `frameworks`, `frameworkSuffix`, `FrameworkLogo`.

- [ ] **Step 1: Add the framework fieldset** between the library fieldset and the panel, per spec 1b: legend "Framework" (`sr-only`), five radios named `${id}-framework`, each label a 28px circle with `FrameworkLogo`; the checked one shows its name and gets a `motion.span` with `layoutId={`${id}-framework`}` and the `install-tab-active` surface, `transition={reduced ? { duration: 0 } : spring}`. The name is `sr-only` while unchecked. Focus outline via `has-focus-visible:` only.
- [ ] **Step 2: Charts state.** With `library === "charts"`: every radio but React is `disabled`, the shown checked value is `"React"`, and the stored choice is untouched. Render "Charts is for React." in a muted `p` with an id the fieldset references through `aria-describedby`.
- [ ] **Step 3: shadcn suffix.** `command()` appends `frameworkSuffix(framework)` for shadcn with Agent UI only. Render the suffix as plain text after `ComponentSelect`, not `aria-hidden`. Copy button and `onCopy` use the full text.
- [ ] **Step 4: Motion key.** Key the `motion.code` on `isShadcn ? `${library}-shadcn${suffix}` : text`, so a framework change plays the blur and slide while the cycling picker doesn't remount every 1.8s.
- [ ] **Step 5: Verify.** `npx biome check components/install.tsx && npm run typecheck`, exit 0. In dev: arrow keys move between framework radios; shadcn + Vue copies `npx shadcn@latest add @kind-ui/<item>-vue`; Charts disables four radios and shows its note; back to Agent UI restores Vue.
- [ ] **Step 6: Commit** `feat(home): framework choice in the install switcher`.

### Task 4: Chapter command and "Works in" row — independent

**Files:**
- Modify: `components/add-command.tsx`, `components/chapter.tsx`, `components/sections.tsx`
- Create: `components/works-in.tsx` (client; `sections.tsx` stays a server component)

**Interfaces:**
- Consumes: `useFramework`, `frameworks`, `frameworkSuffix`, `FrameworkLogo`.
- Produces: `AddCommand({ items, initial, label, frameworks }: { …; frameworks?: boolean })`; `Chapter` gains `frameworks?: boolean` and `belowBody?: React.ReactNode` (rendered right under the body `p`); `WorksIn()`.

- [ ] **Step 1: `AddCommand`.** When `frameworks`, `command` is prefix + item + `frameworkSuffix(framework)`, and the suffix renders as plain text after `ComponentSelect`. Copy and `onCopy` use `command`.
- [ ] **Step 2: `Chapter`** passes `frameworks` to `AddCommand` and renders `belowBody`.
- [ ] **Step 3: `WorksIn`.** "Works in" then one pill per framework: `FrameworkLogo` + name in `rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs`; the chosen one adds `install-tab-active`. Plain text, no controls, no link.
- [ ] **Step 4: `AgentSection`** drops "Works in React, Vue, Svelte, Solid and Web Components." from `body`, sets `frameworks` and `belowBody={<WorksIn />}`. `ChartsSection` is untouched.
- [ ] **Step 5: Verify.** `npx biome check components/add-command.tsx components/chapter.tsx components/sections.tsx components/works-in.tsx && npm run typecheck`, exit 0. In dev, picking Svelte in the hero changes the chapter command to `…-svelte` and highlights the Svelte pill; the Charts chapter command has no suffix.
- [ ] **Step 6: Commit** `feat(home): framework suffix on the chapter command and a Works in row`.

### Task 5: Copy prompt per framework — independent

**Files:**
- Modify: `components/copy-prompt.tsx`

**Interfaces:**
- Consumes: `useFramework`, `frameworkSuffix`, `Framework`.

- [ ] **Step 1: Replace `agentPrompt`** with `agentPrompt(framework: Framework): string`, the spec 1e template with `{project}`, `{componentsJson}` and `{suffix}` filled from a `Record<Framework, string>` for `{project}`; keep the "When you're done, ask me what I'd like to build." ending. `prompts` becomes a function of the framework. The Charts prompt doesn't change.
- [ ] **Step 2: Description** reads "Pick a library, then paste this prompt into your coding agent. It's written for {Framework}." plus " Charts is for React." when `choice === "charts"` and the framework isn't React. The `motion.pre` key includes the framework. No framework picker in the dialog.
- [ ] **Step 3: Verify.** `npx biome check components/copy-prompt.tsx && npm run typecheck`, exit 0. In dev, with Web Components chosen, the copied prompt starts "Set up Kind UI's Agent UI in this project, using Web Components." and step 3 ends `conversation-web`.
- [ ] **Step 4: Commit** `feat(home): copy prompt follows the framework`.

### Task 6: Phase 1 check and PR

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm run build && npm test`, each exit 0 (hand to a `task` subagent).
- [ ] **Step 2: Browser checklist** (spec "Testing", Phase 1) in light and dark, reduced motion on and off, at 360, 375, 768, 1280 and 1440px, plus 1440×900 for the install switcher's position. Add Review Focus 1: run `localStorage.setItem("framework","Angular")`, reload, expect React; and Review Focus 5. Confirm `/docs/agent-ui/components/approval-mode/` opens on the tab picked on the homepage, and a tab picked in the docs carries back.
- [ ] **Step 3:** Run `unslop`, then `expert-review` (home, docs: `example-code.tsx` is a docs file). Fix findings.
- [ ] **Step 4:** Push and open PR 1, "Homepage: framework choice".

---

## Phase 2: Fresher Agent UI examples (PR 2)

**Order:** Tasks 7, 8 and 9 are **independent** (stage files, grid and examples, `MoreRow`) and can run as parallel subagents. Task 10 runs last. Upstream files come from agent-ui at `v0.7.0`:

```bash
gh api "repos/kind-ui/agent-ui/contents/apps/docs/examples/<path>?ref=v0.7.0" -H "Accept: application/vnd.github.raw"
```

### Task 7: The Lisbon stage — independent

**Files:**
- Modify: `components/agent/stage/script.ts`, `components/agent/stage/react-stage.tsx`, `components/agent/stage/callouts.tsx:5-35`

**Interfaces:**
- Produces: `Frame` = today's fields + `sources: boolean` + `followUps: boolean`. `question`, `attachment`, `answer`, `frameAt`, `scriptEnd` keep their names. Phase 3 relies on these rendered names: Sources trigger "Used 3 sources", Feedback `label="Rate this answer"`, Approval Mode `label="Access"` with values `ask`, `browse`, `book`.

- [ ] **Step 1: `script.ts`.** Replace `question`, `attachment` (`saved-places.pdf`, `application/pdf`), `answer` (paragraph, Markdown table ending in the €754 total, two-line Saturday/Sunday plan, no code block, every price "about") and `steps` with spec 2a items 1–3. Add exported `sources` (three `{ title, url }` for `visitlisboa.com`, `ipma.pt`, `carris.pt` pages) and `suggestions` (the three labels). `frameAt` sets `sources` and `followUps` true once `t >= scriptEnd - 300` (streaming ended). Load each source URL and confirm it supports its claim.
- [ ] **Step 2: `react-stage.tsx`.** Drop `highlight` (no code block left; delete `highlight.ts` and the `@shikijs/*` imports only if nothing else uses them — `grep -rn "stage/highlight\|@shikijs" components examples app`). Add, after the Markdown: Sources (when `frame.sources`), Feedback with `label="Rate this answer"` in the message toolbar as in upstream `feedback/basic.tsx`, and Suggestion under the answer (when `frame.followUps`) whose `onPick` sets the composer prompt (controlled `ComposerInput` value via `useState`). Add Approval Mode and Model Control to the composer as in `examples/composer/full.tsx`, with the modes and labels from spec 2a item 7.
- [ ] **Step 3: `callouts.tsx`.** Replace `targets` with the spec 2a "Callouts" lists, in that order; drop Code Block. Confirm every selector in the rendered DOM (`document.querySelectorAll(sel).length` inside the frame is 1).
- [ ] **Step 4: Verify.** `npx biome check components/agent/stage && npm run typecheck`, exit 0. In dev at 1440px the script plays to the end, each new callout points at its component, labels don't overlap, reduced motion jumps to the end with Sources, Feedback and Suggestion shown. Picking a suggestion fills the prompt.
- [ ] **Step 5: Commit** `feat(home): plan a weekend in Lisbon on the stage`.

### Task 8: Grid swaps and hints — independent

**Files:**
- Modify: `components/agent/components-grid.tsx`
- Create: `examples/{connection-status,guardrail-notice,share-dialog,generated-image,dictation,document}/basic.tsx`, `examples/generated-image/lighthouse.png`, `examples/generated-image/lighthouse-preview.png`
- Delete: `examples/{checkpoint,code-block,tool,terminal,file-tree,test-results}/`

**Interfaces:**
- Produces: tile type `{ name; slug; Example; wide?; hint: string }`.

- [ ] **Step 1: Copy the six examples and two images** with the `gh api` command above; add `"use client";` as line 1 of each `.tsx`, as the existing examples have. Read each: none may call the network, and Dictation must not open the microphone.
- [ ] **Step 2: Swap the tiles** in place per the spec 2b table, keeping each slot's `wide`.
- [ ] **Step 3: Add `hint`** to every tile from the spec 2b hint table, rendered under `LazyExample` as `<p className="text-xs text-[var(--home-muted-fg)]">`.
- [ ] **Step 4: Delete the six old example folders** after `grep -rn "examples/\(checkpoint\|code-block\|tool\|terminal\|file-tree\|test-results\)" app components content` returns nothing.
- [ ] **Step 5: Verify.** `npx biome check components/agent/components-grid.tsx examples && npm run typecheck`, exit 0. In dev every tile renders and its hint works as written; DevTools Network shows no request from the six new tiles beyond their chunks and the two images.
- [ ] **Step 6: Commit** `feat(home): chat-app tiles in the grid, each with what to try`.

### Task 9: "And more" chips as links — independent

**Files:**
- Modify: `components/hero.tsx:155-220`

**Interfaces:**
- Consumes: `docsHref(slug)` from `components/agent/data.ts`.

- [ ] **Step 1:** `more.agent` becomes `{ name, slug }[]` with the 12 components from spec 2c in that order; Charts stays `names: string[]`. Agent chips render as `motion.a` to `docsHref(slug)` in the same chip style plus `transition-colors hover:text-[var(--home-fg)]`; Charts chips stay `motion.span`.
- [ ] **Step 2: Verify.** `npx biome check components/hero.tsx && npm run typecheck`, exit 0. Each of the 12 links opens a live docs page (`npm run build` then check `out/docs/agent-ui/components/<slug>/index.html` exists for each).
- [ ] **Step 3: Commit** `feat(home): link the Agent UI chips to their docs`.

### Task 10: Phase 2 check and PR

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm run build && npm test`, each exit 0.
- [ ] **Step 2:** Browser checklist (spec "Testing", Phase 2) in both themes, 375 and 1440px, reduced motion on and off.
- [ ] **Step 3:** `unslop`, then `expert-review`. Fix findings.
- [ ] **Step 4:** Push and open PR 2, "Homepage: 0.4–0.7 components on the stage and grid", stacked on PR 1 if it hasn't merged.

---

## Phase 3: Let the agent drive (PR 3)

> **Dropped (user's request):** Phase 3 was not built. The stage has no agent driver, drive button, caption or approval prompt.

**Order:** Tasks 11 and 12 are **independent** (the driver and the callout share only the `data-drive-prompt` attribute) and can run as parallel subagents. Task 13 needs both. Task 14 runs last.

### Task 11: The driver — independent

**Files:**
- Create: `components/agent/stage/drive.ts`

**Interfaces:**
- Consumes: the rendered names from Task 7; `createAgent`, `AgentComponent`, `AgentAction` from `@ui-sdk/react/agent`.
- Produces:
  - `export type DriveCaption = { call?: string; sentence: string }`
  - `export async function drive(run: { signal: AbortSignal; show: (caption: DriveCaption) => void; ask: (confirm: string) => Promise<boolean> }): Promise<void>`
  - `drive` resolves when the run ends, by finishing, failing or `signal` aborting. It never calls `show` after `signal` aborts.

- [ ] **Step 1: Bridge.** A module-level `let agent` created on first `drive` call via `await import("@ui-sdk/react/agent")`, with `allow: ({ confirm }) => (confirm ? currentAsk(confirm) : true)`. `currentAsk` is a module-level variable `drive` sets to `run.ask` for the run and resets to `async () => false` when it ends.
- [ ] **Step 2: Steps**, in spec Phase 3 "Script" order, 900ms apart via an abortable wait:
  1. `snapshot()`; `show({ call: "snapshot()", sentence: "Reads the page: {n} components and their actions." })`, `n` = entries that aren't `offPage` and aren't the `more` entry, plus that entry's `more`.
  2. Resolve each target with `await agent.query({ kind })` filtered to `!offPage`, then by `label` exact (`Used 3 sources`, `Rate this answer`) or prefix (`Access,`). Zero or several matches: `show({ sentence: "Couldn't find {target} on the stage." })` and end. (`query` instead of `snapshot` because the snapshot stops at 100 entries; see Review Focus 2.)
  3. `act` expand on Sources, `call` written as `act({ ref: "c7", action: "expand" })` with the real ref.
  4. `act` `rate` `["up"]` on Feedback.
  5. `act` `setValue` `["browse"]` on Access. `allow` routes to `ask`. If `ask` returned `true` and `result.ok`: "Allowed. Access is now {mode}." If it returned `false`: "Denied. Access stays {mode}." `{mode}` is the current mode's label read from a fresh `query({ kind: "kind-approval-mode" })` entry for that ref (Review Focus 4).
  6. "Done. Every step went through the components' own APIs, and the one that changes what the agent may do waited for you."
  - After any `act` except a denied step 5, `result.ok === false` shows `result.error.message` and ends.
- [ ] **Step 3: Verify.** `npx biome check components/agent/stage/drive.ts && npm run typecheck`, exit 0. Behavior is checked through Task 13's UI in Task 14.
- [ ] **Step 4: Commit** `feat(home): a fixed agent run over the stage's components`.

### Task 12: The prompt callout — independent

**Files:**
- Modify: `components/agent/stage/callouts.tsx`

**Interfaces:**
- Produces: `Callouts({ container, frame, tick, prompt }: { …; prompt: boolean })`. While `prompt`, `measure` also finds `[data-drive-prompt]` in `container` (not `frame`) and adds a right-gutter callout.

- [ ] **Step 1:** Extend `measure` and the render per spec Phase 3 "Approval prompt": pill text "Your turn: allow or deny", `bg-foreground text-background`, a `span` not a link, dashed hairline to the group. Wrap it in `AnimatePresence` with opacity and `y: 6`, 0.2s, `ease`; no transition with reduced motion.
- [ ] **Step 2: Verify.** `npx biome check components/agent/stage/callouts.tsx && npm run typecheck`, exit 0.
- [ ] **Step 3: Commit** `feat(home): a callout for the visitor's turn`.

### Task 13: Stage controls, caption and approval prompt

**Files:**
- Modify: `components/agent/stage/stage.tsx`

**Interfaces:**
- Consumes: `drive`, `DriveCaption` (Task 11); `Callouts` `prompt` (Task 12); `scriptEnd`.

- [ ] **Step 1: Run state.** A `run` counter keys `ReactStage`'s wrapper, so Replay remounts every component. `driving: boolean`, an `AbortController` ref, `caption: DriveCaption | null`, and `pending: { confirm: string; resolve: (allowed: boolean) => void } | null`. `ask` sets `pending` and returns its promise; Stop and unmount abort the controller and resolve `pending` with `false` (Review Focus 3).
- [ ] **Step 2: Buttons.** "Let the agent drive" with lucide `Bot`, next to Replay in its style; enabled when `t >= scriptEnd` and not driving; reads "Stop" while driving. Replay is disabled while driving.
- [ ] **Step 3: Caption row** above the frame: left `call` in mono, `aria-hidden`; right `sentence` in an `aria-live="polite"` region. While `pending`, the right side is `<div role="group" aria-label="The agent asks" data-drive-prompt>` with "Changes what the agent may do without asking." and Allow/Deny buttons (keyboard-only focus outlines). Below `lg` the group has `bg-foreground text-background` and starts with "Your turn:". The live region says "The agent asks: changes what the agent may do without asking. Allow or Deny." when it appears. Focus never moves.
- [ ] **Step 4:** Pass `prompt={pending !== null}` to `Callouts`.
- [ ] **Step 5: Verify.** `npx biome check components/agent/stage/stage.tsx && npm run typecheck`, exit 0. In dev: a run with Allow ends with Access "Browse freely"; a run with Deny leaves "Ask every time".
- [ ] **Step 6: Commit** `feat(home): let the agent drive the stage`.

### Task 14: Phase 3 check and PR

- [ ] **Step 1:** `npm run lint && npm run typecheck && npm run build && npm test`, each exit 0. Confirm `@ui-sdk/react/agent` is in its own chunk, not the first-load JS of `/`.
- [ ] **Step 2:** Browser checklist (spec "Testing", Phase 3) plus Review Focus 2–4: Replay then drive (no "several matches" error from remembered entries); Stop while the prompt waits (prompt and callout leave, no later caption); rate down and set Access to "Book for me" yourself, then drive (captions stay true). VoiceOver announces each caption once.
- [ ] **Step 3:** `unslop`, then `expert-review`. Fix findings.
- [ ] **Step 4:** Push and open PR 3, "Homepage: let the agent drive", stacked on PR 2 if it hasn't merged.
