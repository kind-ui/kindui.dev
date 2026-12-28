"use client";
import type { Approval, Connector, DiffFile, EffortLevel, ModelOption, QueueItem } from "@kind-ui/agent-ui";
import type { DiffTarget } from "@kind-ui/agent-ui/core";
import { useTheme } from "next-themes";
import { type ReactElement, useState } from "react";
import { siFigma, siGithub, siLinear, siNotion, siSentry } from "simple-icons";
import { ChangeReview } from "@/components/ui/change-review";
import {
  Composer,
  ComposerControls,
  ComposerInput,
  ComposerSendMenu,
  ComposerStop,
  ComposerSubmit,
} from "@/components/ui/composer";
import { Confirmation } from "@/components/ui/confirmation";
import { Connectors } from "@/components/ui/connectors";
import { ContextBar } from "@/components/ui/context-bar";
import { ModelControl } from "@/components/ui/model-control";
import { Queue } from "@/components/ui/queue";
import { Terminal } from "@/components/ui/terminal";
import { ToolFrame } from "@/components/ui/tool-frame";
import { BrandIcon } from "./brand-icon";
import { deployCall, deployView, redeploy } from "./deploy-view";
import { usePlayback } from "./use-playback";

const ESC = "\x1b";
const testLines = [
  `${ESC}[1m> shop@2.4.0 test webhooks${ESC}[0m\n`,
  `${ESC}[32m✓${ESC}[0m delivers a payment event ${ESC}[90m(31 ms)${ESC}[0m\n`,
  `${ESC}[32m✓${ESC}[0m retries a failed delivery ${ESC}[90m(412 ms)${ESC}[0m\n`,
  `${ESC}[32m✓${ESC}[0m gives up after 5 attempts ${ESC}[90m(1.2 s)${ESC}[0m\n`,
  `\n${ESC}[1;32mTests: 9 passed${ESC}[0m, 9 total`,
];

export function WebhookTests() {
  const { ref, frame, done } = usePlayback(testLines.length + 1, 600);
  return (
    <div ref={ref} className="w-full">
      <Terminal
        command="npm test webhooks"
        defaultOpen
        autoOpen="never"
        output={testLines.slice(0, frame).join("")}
        {...(done && { exitCode: 0, durationSeconds: 3 })}
      />
    </div>
  );
}

const webhookChanges: DiffFile[] = [
  {
    path: "send.ts",
    before: `export async function deliver(event: PaymentEvent) {
  await post(event.endpoint, event.payload);
}
`,
    after: `export async function deliver(event: PaymentEvent) {
  await withRetry(() => post(event.endpoint, event.payload), { attempts: 5 });
}
`,
  },
  {
    path: "retry.ts",
    status: "added",
    before: "",
    after: `export async function withRetry<T>(run: () => Promise<T>, { attempts }: { attempts: number }) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await run();
    } catch (error) {
      if (attempt === attempts) throw error;
      await sleep(2 ** attempt * 100);
    }
  }
}
`,
  },
  {
    path: "send.test.ts",
    before: `test("delivers a payment event", async () => {
  await deliver(event);
});
`,
    after: `test("delivers a payment event", async () => {
  await deliver(event);
});

test("retries a failed delivery", async () => {
  failNext(2);
  await deliver(event);
  expect(posts).toHaveLength(3);
});
`,
  },
];

export function WebhookChanges() {
  const [files, setFiles] = useState(webhookChanges);
  // The edits are already applied: Keep leaves them, Undo reverts them.
  const decide =
    (decision: "kept" | "undone") =>
    ({ path, change }: DiffTarget) =>
      setFiles((all) =>
        all.map((file) => {
          if ((path !== undefined && file.path !== path) || file.decision) return file;
          if (change === undefined) return { ...file, decision };
          const decided = [...(file.changes ?? [])];
          decided[change] = { decision };
          return { ...file, changes: decided };
        }),
      );
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <ChangeReview className="w-full" files={files} onKeep={decide("kept")} onUndo={decide("undone")} />
      {files !== webhookChanges && (
        <button
          type="button"
          onClick={() => setFiles(webhookChanges)}
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Start again
        </button>
      )}
    </div>
  );
}

const requested: Approval = { approvalId: "create-issue", generation: 1, state: "requested" };

export function IssueApproval() {
  const [approval, setApproval] = useState(requested);
  const record = (decision: Approval["decision"]) =>
    setApproval({ ...approval, state: "responded", decision });
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Confirmation
        className="w-full"
        label="Allow Linear to `create_issue`?"
        approval={approval}
        alwaysTarget="create_issue"
        alwaysScope="in this chat"
        alwaysDetail="Covers new Linear issues in this chat. Closing one still asks."
        reason
        onDeny={({ reason }) => record({ approved: false, ...(reason && { reason }) })}
        onAlwaysAllow={({ scope }) => record({ approved: true, always: true, ...(scope && { scope }) })}
        onApprove={() => record({ approved: true })}
      />
      {approval.state === "responded" && (
        <button
          type="button"
          onClick={() => setApproval(requested)}
          className="text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Ask again
        </button>
      )}
    </div>
  );
}

let nextQueued = 1;

const handoff = [
  { id: "issue", label: "ENG-412", kind: "issue", icon: <BrandIcon icon={siLinear} /> },
  { id: "frame", label: "Checkout", kind: "design", icon: <BrandIcon icon={siFigma} /> },
  { id: "spec", label: "Retry spec", kind: "doc", icon: <BrandIcon icon={siNotion} /> },
];

export function SteerComposer() {
  const [chips, setChips] = useState(handoff);
  const [running, setRunning] = useState(true);
  const [steered, setSteered] = useState<string>();
  const [queued, setQueued] = useState<QueueItem[]>([
    { id: "0", status: "pending", title: "Then match the Figma frame for the error state" },
  ]);
  const drop = (id: string) => setQueued((items) => items.filter((item) => item.id !== id));
  return (
    <div className="flex w-full flex-col gap-2">
      <ContextBar chips={chips} onRemove={(id) => setChips((all) => all.filter((chip) => chip.id !== id))} />
      <Composer
        aria-label="Message"
        running={running}
        onSubmit={() => setRunning(true)}
        onStop={() => setRunning(false)}
        onSteer={(draft, { mode }) => {
          if (mode === "steer") setSteered(draft.text);
          if (mode === "queue")
            setQueued((items) => [
              ...items,
              { id: String(nextQueued++), status: "pending", title: draft.text },
            ]);
        }}
      >
        <Queue label="Queued messages" items={queued} onSend={drop} onEdit={drop} onRemove={drop} />
        <ComposerInput aria-label="Prompt" placeholder="Use the retry spec, not exponential backoff" />
        <ComposerSubmit />
        <ComposerStop />
        <ComposerSendMenu />
      </Composer>
      {steered && (
        <p className="px-1 text-sm text-muted-foreground">
          Steered: the agent reads “{steered}” at its next step.
        </p>
      )}
    </div>
  );
}

export function DeployFrame() {
  const { resolvedTheme } = useTheme();
  return (
    <ToolFrame
      label="Deploys"
      resource={deployView}
      call={deployCall}
      onToolCall={redeploy}
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      className="w-full"
    />
  );
}

const models: ModelOption[] = [
  { id: "claude-sonnet-5.5", name: "Claude Sonnet 5.5" },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol" },
  { id: "gemini-4-argon", name: "Gemini 4 Argon" },
  { id: "grok-4.7", name: "Grok 4.7", efforts: [] },
];

const effortLevels: EffortLevel[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const mcpServers: Connector<ReactElement>[] = [
  {
    id: "github",
    name: "GitHub",
    icon: <BrandIcon icon={siGithub} />,
    status: "connected",
    tools: [
      { id: "search_issues", name: "Search issues", enabled: true },
      { id: "create_pr", name: "Create pull request", enabled: true },
      { id: "merge_pr", name: "Merge pull request", enabled: false },
    ],
  },
  {
    id: "sentry",
    name: "Sentry",
    icon: <BrandIcon icon={siSentry} />,
    status: "connected",
    tools: [{ id: "get_issue", name: "Get issue", enabled: true }],
  },
  {
    id: "linear",
    name: "Linear",
    icon: <BrandIcon icon={siLinear} />,
    status: "connected",
    tools: [
      { id: "create_issue", name: "Create issue", enabled: true },
      { id: "close_issue", name: "Close issue", enabled: false },
    ],
  },
  { id: "notion", name: "Notion", icon: <BrandIcon icon={siNotion} />, status: "needs-auth" },
];

export function ToolsComposer() {
  const [servers, setServers] = useState(mcpServers);
  return (
    <Composer aria-label="Message" onSubmit={() => undefined}>
      <ComposerInput aria-label="Prompt" placeholder="Triage the new Sentry errors into Linear" />
      <ComposerControls>
        <ModelControl
          models={models}
          levels={effortLevels}
          defaultModel="claude-sonnet-5.5"
          defaultEffort="medium"
        />
        <Connectors
          connectors={servers}
          onToolsChange={({ connector, tools, enabled }) =>
            setServers((current) =>
              current.map((server) =>
                server.id !== connector
                  ? server
                  : {
                      ...server,
                      tools: server.tools?.map((tool) =>
                        tools.includes(tool.id) ? { ...tool, enabled } : tool,
                      ),
                    },
              ),
            )
          }
          onSignIn={(connector) =>
            setServers((current) =>
              current.map((server) =>
                server.id === connector
                  ? {
                      ...server,
                      status: "connected",
                      tools: [{ id: "search_pages", name: "Search pages", enabled: true }],
                    }
                  : server,
              ),
            )
          }
        />
      </ComposerControls>
      <ComposerSubmit />
    </Composer>
  );
}
