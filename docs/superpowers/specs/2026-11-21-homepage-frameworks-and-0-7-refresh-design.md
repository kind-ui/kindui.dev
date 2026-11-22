# Homepage: frameworks and the 0.7 refresh

## Goal

Agent UI 0.7.0 ships every component in React, Web Components, Vue, Svelte and Solid, and 0.4–0.6 added developer output, composer controls, the thread shell and a shared design system. The homepage still reads as React-first and shows mostly 0.1–0.3 components. This change adds to the homepage so it shows the frameworks and the newer components. It doesn't redesign anything.

Success:

- The hero says it in one line: agent interfaces, in your framework, that your agent can operate.
- A visitor picks their framework once, and every command, snippet and prompt on the page follows it. The docs open on the same framework.
- The live stage and the grid show components from 0.4–0.7.
- A visitor can watch an agent use the stage's real components through UI SDK's agent bridge, the feature that sets Agent UI apart.

## What stays

The hero's layout, stickers, buttons and install switcher, the Agent UI live stage and grid layout, Charts, "Use them together", Features and the FAQ stay as they are, in the same visual language and motion. Every addition reuses existing pieces: the radio-pill fieldsets and `install-tab-active` from `components/install.tsx`, the chip style of `MoreRow`, `Reveal`, `ease`, and the `--home-*` tokens. There are no sparkle icons. Focus outlines show only on keyboard focus (`has-focus-visible:` and `focus-visible:`, as the existing controls do).

## What we take from other sites, without copying them

- **One source, every framework.** Some component libraries run one site per framework, each with that framework's syntax in its hero. We show the opposite: one page, one registry and one set of components, and a single framework choice switches the commands, the snippet and the prompt. The point of the page is that one primitive serves all five frameworks.
- **Say what to try.** UI SDK's site gives each component tile a one-line instruction. Our grid tiles get the same kind of line (phase 2), taken from the caption under the same example in the Agent UI docs, so the homepage and the docs say the same thing.
- **Show the agent, not only the UI.** No other component site lets an agent drive its own demo. Phase 3 does.

The spec, code and copy never name those other sites.

## Verified facts (Agent UI 0.7.0, Charts 0.5.1, UI SDK 0.1.0-beta.1)

Checked against `.libraries/` (from `libraries.json`) and `node_modules`:

- **Components:** 56, listed in agent-ui `apps/docs/content/docs/components/meta.json` at `v0.7.0`. The registry's `react` layer has the same 56 public items, plus `internal-*` items.
- **Registry items:** `<name>` for React, plus `<name>-web`, `<name>-vue`, `<name>-svelte` and `<name>-solid`. Every public component ships in every layer. The only gap is `internal-slider` in Svelte, which isn't public. Each item depends on `@kind-ui/agent-ui@0.7.0`, `@ui-sdk/core@0.1.0-beta.1` and the layer's package: `@ui-sdk/react`, `@ui-sdk/web`, `@ui-sdk/vue`, `@ui-sdk/svelte` or `@ui-sdk/solid`.
- **Install with npm** (agent-ui docs, "Install with npm"): `npm install @kind-ui/agent-ui @ui-sdk/core`, plus the layer's UI SDK package (Quick Start prompt, step 1).
- **Framework idioms** (agent-ui docs, "Choose a Framework"): `v-model:open` in Vue, `bind:open` in Svelte, and `open` with `onOpenChange` in React and Solid. Solid means Solid 2.
- **The docs' framework choice** is Fumadocs `Tabs` with `groupId: "framework"` and `persist: true` (`components/example-code.tsx`). Fumadocs reads `sessionStorage`, then `localStorage`, under the key `framework`, and writes both (`fumadocs-ui/dist/components/ui/tabs.js`). The values are the tab labels: `React`, `Web Components`, `Vue`, `Svelte` and `Solid` (`layerLabels` in agent-ui `apps/docs/lib/frameworks.ts`).
- **Charts is React only.** `@kind-ui/charts` has peer dependencies on `react` and `react-dom` ^19.3.0, its docs say "Build React charts" and "needs React 19", and its registry has 14 `registry:component` items with no framework variants.
- **UI SDK agent bridge** (`node_modules/@ui-sdk/react/docs/agents.md`, "Reference"): `createAgent({ allow?, timeout? })` from `@ui-sdk/react/agent` returns `snapshot()`, `act({ steps })`, `query()` and `subscribe()`. A step is `{ ref, action, args? }`, and `ref` is a snapshot ref, a label, row text or a kind. A name that matches more than one component fails the step. `allow(step, { signal })` gets `step.confirm` from a `data-agent-confirm` mark and may return a `Promise<boolean>`. Without `allow`, a step with `confirm` fails with "Needs a person". The bridge finds components already on the page when it's created and registers new ones after that. It has no `destroy`.
- **Agent actions** (each component page, "Agent"; primitive names in `packages/agent-ui/src/core`):
  - `kind-terminal`: `expand`, `collapse`, `copy`. It's named by its command unless it gets a `label`.
  - `kind-test-results`: `setFilter("all" | "fail" | "pass" | "skip")`, and `expand` or `collapse` a suite by its value or name. It's named by `label`, "Tests" by default.
  - `kind-sources`: `expand`, `collapse`. It's named by its trigger text, "Used N sources" by default.
  - `kind-approval-mode`: `open`, `close`, `setValue(value)`. It's named "`label`, mode", with `label` "Approvals" by default. With `agentConfirm` (on by default) its root carries `data-agent-confirm="Changes what the agent may do without asking"`.
  - `kind-composer` confirms every action by default ("Writes and sends a message as you"). Phase 3 doesn't use it.
- **Markdown has no inline citations.** Inline Citation is its own component, so the stage cites with Sources only.

## Shared framework choice

The new `lib/framework.ts` holds the choice for the whole homepage:

- The frameworks, in this order and spelled like the docs' tab labels: `React`, `Web Components`, `Vue`, `Svelte`, `Solid`. Each has a registry suffix (`""`, `-web`, `-vue`, `-svelte`, `-solid`), a UI SDK package (`@ui-sdk/react`, `@ui-sdk/web`, `@ui-sdk/vue`, `@ui-sdk/svelte`, `@ui-sdk/solid`) and a `simple-icons` logo (`siReact`, `siWebcomponentsdotorg`, `siVuedotjs`, `siSvelte`, `siSolid`, all present in the installed `simple-icons`).
- `useFramework()` uses `useSyncExternalStore`. The server snapshot is `React`, so the static HTML always renders React. After hydration it reads `sessionStorage`, then `localStorage`, under the key `framework`, and ignores any value that isn't one of the five. `setFramework` writes both stores and notifies every subscriber on the page. Using the docs' key and values means a choice made on the homepage opens the docs on that tab, and a choice made in the docs carries back.
- The docs keep their own copy of the key in `frameworkGroup`. Both import one exported constant, `frameworkStorageKey = "framework"`, from `lib/framework.ts`. `lib/` is outside both route groups, so neither layout imports the other's code.

## Phase 1: Frameworks

### 1a. Hero title (`components/hero.tsx`, `app/(home)/globals.css`)

The title becomes **"Ship [agent interfaces] in [Solid ↻] that [Gemini ↻] can operate."** It uses the existing pill pattern (`.hero-sentence`, `.pill-slot`, `.pill`, `RotatingPill`):

- **[agent interfaces]** is a `LibraryPill` with `ChatGlyph` linking to `#agent-ui`, as "AI interfaces" does today.
- **[Solid ↻]** is a new `RotatingPill` over the frameworks from `lib/framework.ts`, in their order, starting at React. Its face is the framework's colored `simple-icons` logo and name, sized like `BrandIcon`. `label` is "your framework" and `hint` is "Shows the next framework". It rotates on its own, like the agent pill, and isn't tied to the visitor's framework choice, so it never changes the page's commands.
- **[Gemini ↻]** is the existing `AgentPill`, unchanged.
- A screen reader reads "Ship agent interfaces in your framework that your agents can operate."
- The title no longer mentions Charts. Charts keeps its chapter. `ChartsGlyph` loses its only use and is deleted. The page metadata, the footer and the FAQ don't change.

**Subline.** One new sentence goes under the title and above the buttons, in the chapter body style (`mt-5 mx-auto max-w-[640px] text-lg leading-snug tracking-[-0.01em] text-muted-foreground`): "Components for every part of an agent's interface, from the chat to its steps, approvals and output, built on UI SDK behaviors." "UI SDK" links to `links.uiSdk`. The hero mentions UI SDK only here.

**Reflow, verified.** Each line holds at most one rotating pill and doesn't wrap, so a pill changing width only re-centers its own line, as "ready for [agent]." does today. Widths were measured from Geist Medium at the title's letter-spacing and the `.pill` sizing, with the widest faces "Web Components" and "your agents". The same model puts today's "ready for [your agents]." line at 330px at 32px.

| Line | At 32px | At 58px |
| --- | --- | --- |
| Ship [agent interfaces] | 318px | 577px |
| in [Web Components ↻] | 303px | 549px |
| that [your agents ↻] can operate. | 428px | 777px |
| that [your agents ↻] | 259px | 470px |
| can operate. | 163px | 296px |
| Ship [agent interfaces] in [Web Components ↻] | 627px | 1137px |

- **768px and wider:** three `.hero-sentence` lines: "Ship [agent interfaces]", "in [framework ↻]" and "that [agent ↻] can operate." The widest is 13.4em, 777px at 58px, inside the 1100px title. Two lines don't fit, because "Ship [agent interfaces] in [Web Components]" is 1137px at 58px.
- **Below 768px** (32px): the first line wraps normally, as the first sentence does today, since its pill doesn't rotate. "in [framework ↻]" stays on one line (303px). The third line puts "can operate." on its own block line, so it never jumps lines when the agent pill grows. That makes four lines, and the widest no-wrap line (303px) is narrower than today's (330px), so it fits wherever today's does.
- On desktop the title is one line taller than today (about 87px at 58px). The hero's `xl:min-h` and centering stay, so the install switcher may sit lower on short screens. Check it at 1440×900.

### 1b. Hero install switcher (`components/install.tsx`)

- A framework fieldset goes between the library pill and the panel: five radio chips, each a 28px circle with its colored logo. The checked chip widens to show its name beside the logo, using the existing `layoutId` spring, or no animation with reduced motion. Each radio has its name as its label, visually hidden while unchecked. The legend is "Framework" (`sr-only`). It follows `useFramework()`.
- With **Agent UI**:
  - npm, pnpm, yarn and bun show `<verb> @kind-ui/agent-ui @ui-sdk/core <layer package>`, like `pnpm add @kind-ui/agent-ui @ui-sdk/core @ui-sdk/vue`. The React command gains `@ui-sdk/core @ui-sdk/react` too, so it matches the docs.
  - shadcn shows `npx shadcn@latest add @kind-ui/` + picker + suffix, like `…/composer-vue`. The suffix is plain text after `ComponentSelect`, so the picker keeps listing base names. The copied text and the `onCopy` text include the suffix.
- With **Charts**, every radio except React is `disabled`, and React shows as checked. The stored choice doesn't change, so switching back to Agent UI restores it. A muted line under the fieldset says "Charts is for React." and is linked by `aria-describedby`. The commands stay as they are today.
- The command keys on library, manager, framework and item, so the existing blur and slide plays on every change.

### 1c. Chapter install command (`components/chapter.tsx`, `components/add-command.tsx`)

- `AddCommand` takes a new prop, `frameworks?: boolean`. When it's set, the command appends the chosen suffix after the picker, and the copy button and `onCopy` include it. The suffix is visually part of the command, not a control.
- `Chapter` passes `frameworks` through. `AgentSection` sets it and `ChartsSection` doesn't, so the Charts command stays React.
- `ComponentSelect` doesn't change.

### 1d. Framework pills and snippet in the Agent UI chapter

- The chapter `body` drops its last sentence, "Works in React, Vue, Svelte, Solid and Web Components." The sentence comes back as a row under the intro: "Works in" followed by five pills, each a logo and a name, in the `MoreRow` chip style (`rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs`).
- The pills are the tab list of a UI SDK `Tabs` (`@ui-sdk/react/tabs`) that is bound to `useFramework()`. A tab's panel is a compact code snippet, so the pills and the code are one control with arrow-key navigation and no second picker. The selected pill uses the `install-tab-active` surface.
- **The snippet is Approval Mode.** It's small, it's controlled, and it shows each framework's binding: `value`/`onValueChange` in React, `v-model:value` in Vue, `bind:value` in Svelte, and `value={value()}` with `onValueChange={setValue}` in Solid.
  - React, Vue, Svelte and Solid come from agent-ui's own `examples/approval-mode/basic.{tsx,vue,svelte,solid.tsx}` at the pinned tag. They're read at build time with `exampleFiles("approval-mode/basic")` from `libraries/agent-ui.frameworks.ts`, the same helper the docs use, so the snippet can't drift from the library. The React file's `"use client";` line is removed for display.
  - Web Components has no example file upstream. Its snippet lives in `components/agent/frameworks.ts` and uses only the documented API: the `defineApprovalMode()` export of the `-web` item (target `@/components/ui/web/approval-mode`), `modes` and `value` as properties, `learn-more-href` as an attribute, and a `modechange` listener reading `event.detail.value`:

    ```html
    <kind-approval-mode learn-more-href="#agent"></kind-approval-mode>

    <script type="module">
      import { defineApprovalMode } from "@/components/ui/web/approval-mode";

      defineApprovalMode();
      const approvals = document.querySelector("kind-approval-mode");
      approvals.modes = [
        { value: "ask", label: "Ask every time", description: "Approve each tool call" },
        { value: "edits", label: "Allow edits", description: "Edit files without asking" },
        { value: "full", label: "Full access", description: "Run anything without asking", danger: true },
      ];
      approvals.value = "ask";
      approvals.addEventListener("modechange", (event) => (approvals.value = event.detail.value));
    </script>
    ```

- The code renders with Agent UI's own `CodeBlock` (`components/ui/code-block.tsx`) and the stage's `highlight` from `components/agent/stage/highlight.ts`, which already loads `vue` and `svelte`. Add `@shikijs/langs/html` for the Web Components tab. The block's copy and wrap buttons come with `CodeBlock`. The block keeps a fixed max height (`max-h-[320px]`) and scrolls, so switching tabs doesn't move the page.
- Above the code, the panel shows the item's install command as one plain mono line: `npx shadcn@latest add @kind-ui/approval-mode-vue`.
- `AgentSection` is a server component. It reads the four files and passes plain strings to a client `FrameworkSnippet` (`components/agent/framework-snippet.tsx`).

### 1e. Copy prompt follows the framework (`components/copy-prompt.tsx`)

The Agent UI prompt becomes a function of the framework:

```text
Set up Kind UI's Agent UI in this {project}.

1. {componentsJson}
2. Add the @kind-ui registry to components.json:
   "registries": { "@kind-ui": "https://kindui.dev/r/{name}.json" }
3. Add a component with: npx shadcn@latest add @kind-ui/conversation{suffix}
4. The CLI writes an AGENTS.md next to the components. Follow it, and read https://kindui.dev/docs/agent-ui/llms.txt before using a component.
```

- `{project}`: "React project", "Vue project", "Svelte project", "Solid 2 project", or "project, using Web Components".
- `{componentsJson}`: for React, "If the project has no components.json, run npx shadcn@latest init." For the others, "If the project has no components.json, write it by hand as https://kindui.dev/docs/agent-ui/#install-with-the-shadcn-cli shows." The docs say `init` sets up React only.
- The dialog's description reads "Pick a library, then paste this prompt into your coding agent. It's written for {Framework}." With Charts and a framework other than React, it adds "Charts is for React." The Charts prompt doesn't change.
- The dialog has no framework picker of its own. It uses the page's choice, so there's only one place to change it.

## Phase 2: Fresher Agent UI examples

### 2a. The stage script (`components/agent/stage/*`)

It's the same story (the nightly billing export fails) with the same timing model (`frameAt(t)` and `scriptEnd`), the same 600px frame and the same callouts. It now shows 0.4–0.7 components in the 0.6 design system:

1. The user's message with `export-log.txt`, as today.
2. A Thinking Indicator, then a Step List: "Read export-log.txt", "Find the slow call" and "Add a retry with backoff", as today.
3. **New, Terminal:** `command="npm test -- export"` with `output` growing in chunks as `t` advances. It uses ANSI color for PASS lines and gets `exitCode={0}` and `durationSeconds` at the end, so it closes to its header as documented.
4. **New, Test Results:** `label="Export tests"`, one suite `export.test.ts` with five passing tests, `status="running"` while rows arrive, then `complete`.
5. The Markdown answer streams as today, with the same code block and table.
6. **New, Sources** after the answer: two sources, the reports service runbook and the pull request, with the default "Used 2 sources" trigger.
7. **New, Composer controls:** the composer gains an Approval Mode (`label="Access"`, starting at `ask`, with the same three modes as the docs example) and a Model Control (one model, three effort levels). Both are laid out as in `examples/composer/full.tsx`.

`Frame` gains `terminal: { output: string; done: boolean } | null`, `tests: TestSuite[] | null` and `sources: boolean`. Reduced motion still jumps to `scriptEnd`. The conversation keeps following the end, as `Conversation` does today.

Callouts (`callouts.tsx`) gain Terminal (`[data-slot="kind-terminal"]`), Test Results (`[data-slot="kind-test-results"]`), Sources (`[data-slot="kind-sources"]`), Approval Mode (`[data-slot="kind-approval-mode"]`) and Model Control (`[data-slot="kind-model-control"]`). Code Block and Markdown Table are dropped so the gutters don't crowd. The implementer confirms each selector in the rendered DOM. Labels still stack with `gap`.

### 2b. Grid tiles (`components/agent/components-grid.tsx`)

The grid keeps 19 tiles with the same wide and narrow pattern. Three swaps take the same width, and the components they move out of the grid now live on the stage:

| Out | In | Width | Added in |
| --- | --- | --- | --- |
| Terminal | Stack Trace (`stack-trace/basic`) | wide | 0.4 |
| Test Results | Document (`document/basic`) | wide | 0.4 |
| Loader | Connection Status (`connection-status/basic`) | narrow | 0.6 |

New example files are copied from the pinned tag into `examples/<slug>/basic.tsx` with `"use client";` added, as the existing ones are. `examples/terminal`, `examples/test-results` and `examples/loader` are deleted once nothing imports them. None of the three new examples loads an image or calls the network.

**What to try.** Each tile gets a `hint`, one muted line (`text-xs text-[var(--home-muted-fg)]`) under its example. It's a shortened version of the caption under the same example in the Agent UI docs:

| Tile | Hint |
| --- | --- |
| Conversation | Scroll up, then press Jump to latest. |
| Plan | Press Accept plan. |
| Thread List | Press a chat's More button, or focus one and press F2. |
| Sidebar | Open a chat, or press Search chats. |
| Message | Press Edit on the question, or Regenerate on the reply. |
| Streaming Text | Words fade in as the reply streams. |
| Connection Status | Press Offline, then Retry. |
| Reasoning | Press Thought for 4 s. |
| Checkpoint | Press Restore checkpoint, then Restore. |
| Markdown | Press copy or wrap above the code or the table. |
| Code Block | Press wrap, or copy. |
| Composer | Try the model, approval and dictation controls. |
| Attachments | Tab to the chips, then press Delete. |
| Tool | Press search_docs, or approve delete_branch. |
| Question | Answer, then press Submit. |
| Stack Trace | Press 2 library frames. |
| Inline Citation | Rest the pointer on 1 or 2. |
| File Tree | Press a folder, or use the arrow keys. |
| Document | Press Show more, or Copy. |

### 2c. "And more" chips (`components/hero.tsx`, `MoreRow`)

The Agent UI chips list 12 released components that the stage and the grid don't show: Chain of Thought, Task, Subagent, Queue, Confirmation, Suggestion, Feedback, Generated Image, Transcript, Dictation, Thread Search and Share Dialog. Each chip becomes a link to its docs page (`docsHref(slug)`) in the same style, with a hover color like the tile titles. The `more.agent` entries become `{ name, slug }`. The Charts chips don't change.

## Phase 3: Let the agent drive

### Control

A "Let the agent drive" button sits next to Replay in the same style, with lucide's `Bot` icon. It's enabled once the script has reached `scriptEnd`, and it's disabled while the script plays. While the agent drives, it reads "Stop". Replay is disabled while the agent drives. Stop ends the run, and Replay remounts the stage (keyed by a run counter), so every component's state resets.

### Bridge

- On the first press, the button runs `const { createAgent } = await import("@ui-sdk/react/agent")` and creates one bridge for the page, kept in a module-level variable. It's never created at load, so it adds nothing to the first load.
- `allow: ({ confirm }) => (confirm ? askVisitor(confirm) : true)`. `askVisitor` shows the confirm text with **Allow** and **Deny** buttons in the action caption and resolves with the visitor's answer, or `false` on Stop.

### Script

Every step is fixed: no model and no network. The driver runs them one at a time, 900ms apart.

1. `agent.snapshot()`. Caption: "Reads the page: {n} components and their actions."
2. Resolve each target to a snapshot `ref`. A target matches one entry by `component` and by `label`, compared exactly or by prefix:
   - `kind-terminal` with label "npm test -- export"
   - `kind-test-results` with label "Export tests"
   - `kind-sources` with label "Used 2 sources"
   - `kind-approval-mode` with a label starting "Access,"

   If a target matches no entry or several, the run stops and the caption says which one. This guards against the grid's Composer tile, whose Approval Mode is named "Approvals, …".
3. `act({ steps: [{ ref: terminal, action: "expand" }] })`. Caption: "Opens the test run."
4. `act({ steps: [{ ref: tests, action: "expand" }, { ref: tests, action: "expand", args: ["export.test.ts"] }] })`, which opens the closed run and then its suite. Caption: "Opens the export.test.ts suite."
5. `act({ steps: [{ ref: sources, action: "expand" }] })`. Caption: "Shows the sources."
6. `act({ steps: [{ ref: approvals, action: "setValue", args: ["edits"] }] })`. The mark makes the bridge call `allow` with its confirm text, and the caption asks: "Changes what the agent may do without asking. Allow?" On **Allow**, the button reads "Access, Allow edits". On **Deny**, it doesn't change, and the caption says so.
7. Caption: "Done. Every step went through the components' own APIs, and the risky one waited for you."

After each `act`, the driver checks `result.ok`. On `false`, the run stops and the caption shows `result.error.message`.

### Caption and accessibility

- The caption is one line above the stage frame. On the left it shows the call in mono, like `act({ ref: "c7", action: "expand" })`, and on the right its plain sentence, along with **Allow** and **Deny** at step 6. The plain sentence is in an `aria-live="polite"` region. The call is `aria-hidden` because it repeats the sentence.
- The driver doesn't move focus. Allow and Deny are the next stops in the tab order after the button, and step 6 announces "The agent asks: … Allow or Deny."
- With reduced motion, the steps keep their pacing, because pacing isn't motion. Every transition the driver adds is off, and the components keep their own reduced-motion behavior.
- The caption, its buttons and the drive button follow the focus rule above.

## Files

| File | Change |
| --- | --- |
| `lib/framework.ts` | New: frameworks, storage key and `useFramework` |
| `components/install.tsx` | Framework fieldset, commands per framework, Charts note |
| `components/add-command.tsx`, `components/chapter.tsx` | `frameworks` prop and suffix |
| `components/sections.tsx` | Pills and snippet row, body sentence dropped, `frameworks` on Agent UI |
| `components/agent/framework-snippet.tsx`, `components/agent/frameworks.ts` | New: tabbed snippet and the Web Components code |
| `components/agent/stage/highlight.ts`, `package.json` | `@shikijs/langs/html` |
| `components/copy-prompt.tsx` | Prompt per framework |
| `components/example-code.tsx` | Imports `frameworkStorageKey` |
| `components/agent/stage/{script.ts,react-stage.tsx,callouts.tsx,stage.tsx}` | New script content, drive button and caption |
| `components/agent/stage/drive.ts` | New: the bridge, the steps and the driver |
| `components/agent/components-grid.tsx`, `examples/*` | Three swaps and hints |
| `components/hero.tsx` | New title and subline, framework `RotatingPill`, `ChartsGlyph` removed, `MoreRow` entries become links |
| `app/(home)/globals.css` | Below 768px, the third title line breaks before "can operate." |

## Testing

- Each phase passes `npm run lint`, `npm run typecheck` and `npm run build` with exit code 0.
- In the browser, with light and dark themes, a 375px and a 1440px width, and reduced motion on and off:
  - Phase 1: at 360px, 375px, 768px, 1280px and 1440px, each title line stays on one line while both pills rotate through every face, including "Web Components" and "your agents", and nothing below the title moves. Picking each framework updates the hero command, the chapter command, the snippet tab and the copy prompt. The choice survives a reload, and `/docs/agent-ui/components/approval-mode/` opens on the same tab. Charts disables every option but React and shows its note, and switching back restores the choice. Copying gives the full command with its suffix. The tabs work with the arrow keys.
  - Phase 2: the script plays from start to end, the new callouts point at their components, every grid tile renders, and every chip links to a live docs page.
  - Phase 3: a run with Allow and a run with Deny each end with the right caption, Stop mid-run ends cleanly, and Replay resets every component. With VoiceOver, every caption is announced once.
- Expert review runs before each push, as `AGENTS.md` requires.

## Out of scope

- Framework variants of Charts. Charts is React only.
- Live Vue, Svelte, Solid or Web Components renders on the homepage. The live examples stay React, as in the docs.
- A real model behind "Let the agent drive", and WebMCP registration.
- Any change to the hero beyond its title and subline, or to Charts, "Use them together", Features or the FAQ. The page metadata and the footer's tagline also stay.
