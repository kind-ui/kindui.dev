# Homepage: frameworks and the 0.7 refresh

## Goal

Agent UI 0.7.0 ships every component in React, Web Components, Vue, Svelte and Solid, and 0.4–0.6 added developer output, composer controls, the thread shell and a shared design system. The homepage still reads as React-first and shows mostly 0.1–0.3 components. This change adds to the homepage so it shows the frameworks and the newer components. It doesn't redesign anything.

Success:

- The hero says it in one line: agent interfaces, in your framework, that your agent can operate.
- A visitor picks their framework once, and every command and prompt on the page follows it. The docs open on the same framework.
- The live stage and the grid show components from 0.4–0.7.
- A visitor can watch an agent use the stage's real components through UI SDK's agent bridge, the feature that sets Agent UI apart.

## What stays

The hero's layout, stickers, buttons and install switcher, the Agent UI live stage and grid layout, Charts, "Use them together", Features and the FAQ stay as they are, in the same visual language and motion. Every addition reuses existing pieces: the radio-pill fieldsets and `install-tab-active` from `components/install.tsx`, the chip style of `MoreRow`, `Reveal`, `ease`, and the `--home-*` tokens. There are no sparkle icons. Focus outlines show only on keyboard focus (`has-focus-visible:` and `focus-visible:`, as the existing controls do).

## What we take from other sites, without copying them

- **One source, every framework.** Some component libraries run one site per framework, each with that framework's syntax in its hero. We show the opposite: one page, one registry and one set of components, and a single framework choice switches the commands and the prompt. The point of the page is that one primitive serves all five frameworks.
- **Say what to try.** UI SDK's site gives each component tile a one-line instruction. Our grid tiles get the same kind of line (phase 2), taken from the caption under the same example in the Agent UI docs, so the homepage and the docs say the same thing.
- **Show the agent, not only the UI.** No other component site lets an agent drive its own demo. Phase 3 does.
- **Speak to people who use chat apps.** The stage and the grid show what someone who uses an AI chat app recognizes: chats, sources, images, documents, suggestions, feedback, dictation, the model picker and approvals. Developer output (Terminal, Test Results and File Tree) moves to the "and more" chips.

The spec, code and copy never name those other sites.

## Verified facts (Agent UI 0.7.0, Charts 0.5.1, UI SDK 0.1.0-beta.1)

Checked against `.libraries/` (from `libraries.json`) and `node_modules`:

- **Components:** 56, listed in agent-ui `apps/docs/content/docs/components/meta.json` at `v0.7.0`. The registry's `react` layer has the same 56 public items, plus `internal-*` items.
- **Registry items:** `<name>` for React, plus `<name>-web`, `<name>-vue`, `<name>-svelte` and `<name>-solid`. Every public component ships in every layer. The only gap is `internal-slider` in Svelte, which isn't public. Each item depends on `@kind-ui/agent-ui@0.7.0`, `@ui-sdk/core@0.1.0-beta.1` and the layer's package: `@ui-sdk/react`, `@ui-sdk/web`, `@ui-sdk/vue`, `@ui-sdk/svelte` or `@ui-sdk/solid`.
- **The docs' framework choice** is Fumadocs `Tabs` with `groupId: "framework"` and `persist: true` (`components/example-code.tsx`). Fumadocs reads `sessionStorage`, then `localStorage`, under the key `framework`, and writes both (`fumadocs-ui/dist/components/ui/tabs.js`). The values are the tab labels: `React`, `Web Components`, `Vue`, `Svelte` and `Solid` (`layerLabels` in agent-ui `apps/docs/lib/frameworks.ts`).
- **Charts is React only.** `@kind-ui/charts` has peer dependencies on `react` and `react-dom` ^19.3.0, its docs say "Build React charts" and "needs React 19", and its registry has 14 `registry:component` items with no framework variants.
- **UI SDK agent bridge** (`node_modules/@ui-sdk/react/docs/agents.md`, "Reference"): `createAgent({ allow?, timeout? })` from `@ui-sdk/react/agent` returns `snapshot()`, `act({ steps })`, `query()` and `subscribe()`. A step is `{ ref, action, args? }`, and `ref` is a snapshot ref, a label, row text or a kind. A name that matches more than one component fails the step. `allow(step, { signal })` gets `step.confirm` from a `data-agent-confirm` mark and may return a `Promise<boolean>`. Without `allow`, a step with `confirm` fails with "Needs a person". The bridge finds components already on the page when it's created and registers new ones after that. It has no `destroy`.
- **Agent actions** (each component page, "Agent"; primitive names in `packages/agent-ui/src/core`):
  - `kind-feedback`: `rate("up" | "down" | null)`, and `submitComment(text)` while **Add a comment** shows. Neither needs a person. It's named by `label`, "Feedback" by default.
  - `kind-suggestion`: `pick(id or label)`, offered only while `onPick` is set. It's named by its label.
  - `kind-model-control`: `setModel`, `setEffort`, `setValue`, `toggle`, `run`, `open`, `close`. None needs a person. It's named "`label`, model, effort", with `label` "Model" by default.
  - `kind-sources`: `expand`, `collapse`. It's named by its trigger text, "Used N sources" by default.
  - `kind-approval-mode`: `open`, `close`, `setValue(value)`. It's named "`label`, mode", with `label` "Approvals" by default. With `agentConfirm` (on by default) its root carries `data-agent-confirm="Changes what the agent may do without asking"`.
  - `kind-composer` confirms every action by default ("Writes and sends a message as you"). Phase 3 doesn't use it.
- **Markdown has no inline citations.** Inline Citation is its own component, so the stage cites with Sources, and Inline Citation keeps its grid tile.

## Shared framework choice

The new `lib/framework.ts` holds the choice for the whole homepage:

- The frameworks, in this order and spelled like the docs' tab labels: `React`, `Web Components`, `Vue`, `Svelte`, `Solid`. Each has a registry suffix (`""`, `-web`, `-vue`, `-svelte`, `-solid`) and a `simple-icons` logo (`siReact`, `siWebcomponentsdotorg`, `siVuedotjs`, `siSvelte`, `siSolid`, all present in the installed `simple-icons`).
- `useFramework()` uses `useSyncExternalStore`. The server snapshot is `React`, so the static HTML always renders React. After hydration it reads `sessionStorage`, then `localStorage`, under the key `framework`, and ignores any value that isn't one of the five. `setFramework` writes both stores and notifies every subscriber on the page. Using the docs' key and values means a choice made on the homepage opens the docs on that tab, and a choice made in the docs carries back.
- The docs keep their own copy of the key in `frameworkGroup`. Both import one exported constant, `frameworkStorageKey = "framework"`, from `lib/framework.ts`. `lib/` is outside both route groups, so neither layout imports the other's code.

## Phase 1: Frameworks

> **Changed after review (user's request):** the homepage has no framework switcher. The shared choice (`useFramework`, the `framework` storage key), the command suffixes (1b, 1c) and the per-framework prompt (1e) were dropped. What shipped: the 1a hero title and subline, and a static "Works in" row (1d) with no highlight.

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
  - npm, pnpm, yarn and bun keep today's commands, like `npm install @kind-ui/agent-ui`. The package is the same for every framework, and the registry items add the framework's UI SDK package.
  - shadcn shows `npx shadcn@latest add @kind-ui/` + picker + suffix, like `…/composer-vue`. The suffix is plain text after `ComponentSelect`, so the picker keeps listing base names. The copied text and the `onCopy` text include the suffix.
- With **Charts**, every radio except React is `disabled`, and React shows as checked. The stored choice doesn't change, so switching back to Agent UI restores it. A muted line under the fieldset says "Charts is for React." and is linked by `aria-describedby`. The commands stay as they are today.
- The command keys on its full text, so the existing blur and slide plays whenever the text changes.

### 1c. Chapter install command (`components/chapter.tsx`, `components/add-command.tsx`)

- `AddCommand` takes a new prop, `frameworks?: boolean`. When it's set, the command appends the chosen suffix after the picker, and the copy button and `onCopy` include it. The suffix is visually part of the command, not a control.
- `Chapter` passes `frameworks` through. `AgentSection` sets it and `ChartsSection` doesn't, so the Charts command stays React.
- `ComponentSelect` doesn't change.

### 1d. "Works in" row in the Agent UI chapter (`components/sections.tsx`)

- The chapter `body` drops its last sentence, "Works in React, Vue, Svelte, Solid and Web Components." The sentence comes back as a row under the intro: "Works in" followed by five pills, each a logo and a name, in the `MoreRow` chip style (`rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs`).
- The row is plain text, not a control. The pill for the chosen framework uses the `install-tab-active` surface, which explains the suffix on the chapter's command. The choice itself is made in the hero switcher.
- The homepage shows no framework-specific code. The live examples stay React, and the docs have a code tab for every framework.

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

The stage keeps its timing model (`frameAt(t)` and `scriptEnd`), its 600px frame and its callouts. The story changes from a failing billing export to something anyone who uses a chat app does: planning a weekend away. It shows the newer components in the 0.6 design system.

1. **Message and Attachments:** the user asks, "Plan a quiet weekend in Lisbon for two in May, under €800." It's sent with `saved-places.pdf` (`application/pdf`).
2. **Thinking Indicator**, then a **Step List**, each step completing in turn:
   - "Search flights for May 16–18": "Return flights from about €140 each."
   - "Compare hotels in Alfama": "Read 6 listings. 2 fit the budget."
   - "Check the forecast": "Sunny, around 22°C both days."
3. **Markdown** streams the answer: one short paragraph, a **Markdown Table** of the costs (flights for two, two nights in Alfama, food and trams, and the total, €754), and a two-line plan for Saturday and Sunday. It has no code block. Every price is an illustration, written as "about".
4. **New, Sources** after the answer, once streaming ends, with the default "Used 3 sources" trigger. Each source is a real public page that supports a claim in the answer, and none is a booking site: the official Lisbon tourism site (`visitlisboa.com`), Portugal's weather service (`ipma.pt`), and the city's tram operator (`carris.pt`). The implementer checks that each URL loads.
5. **New, Feedback** in the answer's message toolbar, as in `examples/feedback/basic.tsx`, with `label="Rate this answer"`.
6. **New, Suggestion** under the answer: "Book the Alfama hotel", "Find cheaper flights" and "Add a day in Sintra". `onPick` puts the suggestion in the composer's prompt.
7. **New, composer controls:** the composer gains an **Approval Mode** and a **Model Control**, laid out as in `examples/composer/full.tsx`.
   - Approval Mode has `label="Access"`, starts at `ask`, and has modes a traveller understands: `ask` ("Ask every time", "Check with me before each step"), `browse` ("Browse freely", "Search and read without asking") and `book` ("Book for me", "Book and pay without asking", `danger: true`).
   - Model Control has one model and three effort levels.

`Frame` gains `sources: boolean` and `followUps: boolean`, which is true once the answer has finished and turns on Feedback and Suggestion. Reduced motion still jumps to `scriptEnd`. The conversation keeps following the end, as `Conversation` does today.

**Callouts** (`callouts.tsx`):

- Left: Conversation, Thinking Indicator, Step, Markdown, Composer and Model Control (`[data-slot="kind-model-control"]`).
- Right: Attachments, Message, Markdown Table, Sources (`[data-slot="kind-sources"]`), Suggestion (`[data-slot="kind-suggestion"]`), Feedback (`[data-slot="kind-feedback"]`) and Approval Mode (`[data-slot="kind-approval-mode"]`).
- Code Block is dropped.
- The implementer confirms each new selector in the rendered DOM. Only components in view get a label, and labels still stack with `gap`.

### 2b. Grid tiles (`components/agent/components-grid.tsx`)

The grid keeps 19 tiles with the same wide and narrow pattern. Six developer-flavored tiles swap for ones a chat-app user recognizes, each taking the same width. None of the new tiles repeats a component on the stage.

| Out | In | Width |
| --- | --- | --- |
| Checkpoint | Connection Status (`connection-status/basic`) | narrow |
| Code Block | Guardrail Notice (`guardrail-notice/basic`) | narrow |
| Tool | Share Dialog (`share-dialog/basic`) | wide |
| Terminal | Generated Image (`generated-image/basic`) | wide |
| File Tree | Dictation (`dictation/basic`) | narrow |
| Test Results | Document (`document/basic`) | wide |

- New example files are copied from the pinned tag into `examples/<slug>/basic.tsx` with `"use client";` added, as the existing ones are.
- Generated Image also copies `lighthouse.png` and `lighthouse-preview.png` beside its example, which imports them as static images.
- None of the six new examples calls the network. Dictation plays back a recording and never opens the microphone.
- The six replaced examples are deleted from `examples/` once nothing imports them.

**What to try.** Each tile gets a `hint`, one muted line (`text-xs text-[var(--home-muted-fg)]`) under its example. It's a shortened version of the caption under the same example in the Agent UI docs:

| Tile | Hint |
| --- | --- |
| Conversation | Scroll up, then press Jump to latest. |
| Plan | Press Accept plan. |
| Thread List | Press a chat's More button to rename, pin or delete it. |
| Sidebar | Open a chat, or press Search chats. |
| Message | Press Edit on the question, or Regenerate on the reply. |
| Streaming Text | Words fade in as the reply streams. |
| Loader | The dots flow while the conversation loads. |
| Reasoning | Press Thought for 4 s. |
| Connection Status | Press Offline, then Retry. |
| Markdown | Press copy or wrap above the code or the table. |
| Guardrail Notice | Press Why? to read the policy. |
| Composer | Try the model, approval and dictation controls. |
| Attachments | Tab to the chips, then press Delete. |
| Share Dialog | Press Share, then Create link. |
| Question | Answer, then press Submit. |
| Generated Image | Watch it sharpen, then press it to view it full size. |
| Inline Citation | Rest the pointer on 1 or 2. |
| Dictation | Press the mic, then Stop. |
| Document | Press Show more, or Copy. |

### 2c. "And more" chips (`components/hero.tsx`, `MoreRow`)

The Agent UI chips list 12 released components that the stage and the grid don't show. Chat-app ones come first, and developer ones after: Thread Search, Conversation Search, Typing Indicator, Confirmation, Chain of Thought, Subagent, Tool, Checkpoint, Code Block, Terminal, Test Results and File Tree.

Each chip becomes a link to its docs page (`docsHref(slug)`) in the same style, with a hover color like the tile titles. The `more.agent` entries become `{ name, slug }`. The Charts chips don't change.

## Phase 3: Let the agent drive

> **Dropped (user's request):** Phase 3 was not built. The stage has no agent driver, drive button, caption or approval prompt.

### Control

A "Let the agent drive" button sits next to Replay in the same style, with lucide's `Bot` icon.

- It's enabled once the script has reached `scriptEnd`, and it's disabled while the script plays.
- While the agent drives, it reads "Stop", and Replay is disabled.
- Stop ends the run. Replay remounts the stage (keyed by a run counter), so every component's state resets.

### Bridge

- On the first press, the button runs `const { createAgent } = await import("@ui-sdk/react/agent")` and creates one bridge for the page, kept in a module-level variable. It's never created at load, so it adds nothing to the first load.
- `allow: ({ confirm }) => (confirm ? askVisitor(confirm) : true)`. `askVisitor` shows the approval prompt (below) and resolves with the visitor's answer, or `false` on Stop.

### Script

Every step is fixed: no model and no network. The driver runs them one at a time, 900ms apart.

1. `agent.snapshot()`. Caption: "Reads the page: {n} components and their actions."
2. Resolve each target to a snapshot `ref`. A target matches one entry by `component` and by `label`, compared exactly or by prefix:
   - `kind-sources` with label "Used 3 sources"
   - `kind-feedback` with label "Rate this answer"
   - `kind-approval-mode` with a label starting "Access,"

   If a target matches no entry or several, the run stops and the caption says which one. This guards against the grid's Composer tile, whose Approval Mode is named "Approvals, …".
3. `act({ steps: [{ ref: sources, action: "expand" }] })`. Caption: "Shows where the answer came from."
4. `act({ steps: [{ ref: feedback, action: "rate", args: ["up"] }] })`. Caption: "Rates the answer."
5. `act({ steps: [{ ref: approvals, action: "setValue", args: ["browse"] }] })`. Approval Mode's `data-agent-confirm` makes the bridge call `allow` with "Changes what the agent may do without asking". The run waits for the visitor (see **Approval prompt**). On **Allow**, the button reads "Access, Browse freely". On **Deny**, it doesn't change, and the caption says so.
6. Caption: "Done. Every step went through the components' own APIs, and the one that changes what the agent may do waited for you."

After each `act`, the driver checks `result.ok`. On `false`, the run stops and the caption shows `result.error.message`.

### Caption

One line above the stage frame. On the left it shows the call in mono, like `act({ ref: "c7", action: "expand" })`, and on the right its plain sentence. The plain sentence is in an `aria-live="polite"` region. The call is `aria-hidden` because it repeats the sentence.

### Approval prompt

The approval step has to be obvious, so it reuses the stage's hairline callouts.

- While `allow` waits, the caption's right side becomes a prompt group (`data-drive-prompt`): the confirm text, "Changes what the agent may do without asking.", then **Allow** and **Deny** buttons. The group has `role="group"` and an accessible name, "The agent asks".
- `Callouts` gets a `prompt` prop. While it's true, `measure` also finds `[data-drive-prompt]` in the container (the caption sits outside the frame, so this one target is measured against the container) and adds a callout in the right gutter. Its pill reads "Your turn: allow or deny" and uses the "and more" chip style (`bg-foreground text-background`), so it stands out from the muted labels. Its dashed hairline points at the group. It's a `span`, not a link, and stays `aria-hidden` with the other callouts.
- The existing Approval Mode callout already points at the control that changes, so the visitor sees both what's asked and where.
- The prompt callout fades and slides in (opacity and 6px of `y`, 0.2s, `ease`), and leaves the same way once the visitor answers or presses Stop. With reduced motion, it appears and leaves without a transition. The hairline follows the layout as the other callouts do.
- Callouts show only at `lg` and up. Below `lg`, the prompt group itself carries the cue: it gets the `bg-foreground text-background` treatment and starts with "Your turn:".
- **Keyboard and screen readers:**
  - The driver never moves focus. Allow and Deny are the next stops in the tab order after the drive button.
  - When the prompt appears, the live region says "The agent asks: changes what the agent may do without asking. Allow or Deny."
  - Each answer is announced once: "Allowed. Access is now Browse freely." or "Denied. Access stays Ask every time."
  - Allow and Deny follow the page's focus rule (outlines only for keyboard focus).
- With reduced motion, the steps keep their 900ms pacing, because pacing isn't motion. Every transition the driver adds is off, and the components keep their own reduced-motion behavior.

## Files

| File | Change |
| --- | --- |
| `lib/framework.ts` | New: frameworks, storage key and `useFramework` |
| `components/install.tsx` | Framework fieldset, shadcn suffix, Charts note |
| `components/add-command.tsx`, `components/chapter.tsx` | `frameworks` prop and suffix |
| `components/sections.tsx` | "Works in" row, body sentence dropped, `frameworks` on Agent UI |
| `components/copy-prompt.tsx` | Prompt per framework |
| `components/example-code.tsx` | Imports `frameworkStorageKey` |
| `components/agent/stage/{script.ts,react-stage.tsx,callouts.tsx,stage.tsx}` | Trip story, new callouts, the approval prompt callout, drive button and caption |
| `components/agent/stage/drive.ts` | New: the bridge, the steps and the driver |
| `components/agent/components-grid.tsx`, `examples/*` | Six swaps, hints, and Generated Image's two images |
| `components/hero.tsx` | New title and subline, framework `RotatingPill`, `ChartsGlyph` removed, `MoreRow` entries become links |
| `app/(home)/globals.css` | Below 768px, the third title line breaks before "can operate." |

## Testing

- Each phase passes `npm run lint`, `npm run typecheck` and `npm run build` with exit code 0.
- In the browser, with light and dark themes, a 375px and a 1440px width, and reduced motion on and off:
  - Phase 1: at 360px, 375px, 768px, 1280px and 1440px, each title line stays on one line while both pills rotate through every face, including "Web Components" and "your agents", and nothing below the title moves. Picking each framework updates the hero command, the chapter command, the highlighted "Works in" pill and the copy prompt. The choice survives a reload, and `/docs/agent-ui/components/approval-mode/` opens on the same tab. Charts disables every option but React and shows its note, and switching back restores the choice. Copying gives the full command with its suffix. The framework radios work with the arrow keys.
  - Phase 2: the script plays from start to end, the new callouts point at their components, every grid tile renders, and every chip links to a live docs page.
  - Phase 3: a run with Allow and a run with Deny each end with the right caption. The "Your turn: allow or deny" callout points at Allow and Deny while the run waits and leaves on answer or Stop, and below `lg` the prompt carries the cue itself. Stop mid-run ends cleanly, and Replay resets every component. Allow and Deny can be reached with Tab without focus moving on its own. With VoiceOver, every caption is announced once.
- Expert review runs before each push, as `AGENTS.md` requires.

## Out of scope

- Framework variants of Charts. Charts is React only.
- Framework-specific code or examples on the homepage. The live examples stay React, and the docs show every framework's code.
- A real model behind "Let the agent drive", and WebMCP registration.
- Any change to the hero beyond its title and subline, or to Charts, "Use them together", Features or the FAQ. The page metadata and the footer's tagline also stay.
