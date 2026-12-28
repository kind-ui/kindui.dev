"use client";
import { useChat } from "@ai-sdk/react";
import type { Approval, Connector, DiffFile, EffortLevel, ModelOption, QueueItem } from "@kind-ui/agent-ui";
import type { DiffTarget } from "@kind-ui/agent-ui/core";
import type { ChatTransport, UIMessage, UIMessageChunk } from "ai";
import { useTheme } from "next-themes";
import { type ReactElement, useState } from "react";
import { siFigma, siGithub, siLinear, siNotion, siSentry } from "simple-icons";
import { ChatComposer, ChatConversation } from "@/components/ui/ai-sdk-chat";
import { ChangeReview } from "@/components/ui/change-review";
import {
  Composer,
  ComposerInput,
  ComposerSendMenu,
  ComposerStop,
  ComposerSubmit,
} from "@/components/ui/composer";
import { Confirmation } from "@/components/ui/confirmation";
import { Connectors } from "@/components/ui/connectors";
import { ContextBar } from "@/components/ui/context-bar";
import {
  ContextMeter,
  ContextMeterBar,
  ContextMeterDescription,
  ContextMeterRows,
  ContextMeterTitle,
} from "@/components/ui/context-meter";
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

const contextWindow = 200_000;
const contextSlices = [
  { id: "messages", label: "Messages", value: 82_000 },
  { id: "files", label: "Files", value: 52_000 },
  { id: "tools", label: "Tools", value: 18_000 },
  { id: "system", label: "System", value: 12_000 },
];

export function SessionUsage() {
  const { ref, frame } = usePlayback(10, 350);
  const share = (frame + 1) / 10;
  return (
    <div ref={ref} className="w-full">
      <ContextMeter
        layout="inline"
        used={Math.round(contextWindow * 0.82 * share)}
        total={contextWindow}
        usage={{
          input: Math.round(118_000 * share),
          output: Math.round(28_000 * share),
          reasoning: Math.round(18_000 * share),
          cached: Math.round(64_000 * share),
        }}
        cost={Number((1.24 * share).toFixed(2))}
        breakdown={contextSlices.map((slice) => ({ ...slice, value: Math.round(slice.value * share) }))}
      >
        {/* The tile isn't a page section, so its title is text, not the default h2. */}
        <ContextMeterTitle render={<p />} />
        <ContextMeterBar />
        <ContextMeterDescription className="mt-2" />
        <ContextMeterRows />
      </ContextMeter>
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

const words = (text: string) => text.match(/\S+\s*/g) ?? [];

function scriptedReply(prompt: string): UIMessageChunk[] {
  const thought = "Look it up first, then answer from what comes back.";
  const answer =
    "This preview answers from a script in your browser. In your app, `useChat()` streams the answer from your route, and `ChatConversation` renders its reasoning, tool calls and **Markdown** as they arrive.";
  return [
    { type: "start" },
    { type: "reasoning-start", id: "thought" },
    ...words(thought).map((delta): UIMessageChunk => ({ type: "reasoning-delta", id: "thought", delta })),
    { type: "reasoning-end", id: "thought" },
    {
      type: "tool-input-available",
      toolCallId: "search",
      toolName: "search_issues",
      input: { query: prompt },
    },
    { type: "tool-output-available", toolCallId: "search", output: { issues: 3 } },
    { type: "text-start", id: "answer" },
    ...words(answer).map((delta): UIMessageChunk => ({ type: "text-delta", id: "answer", delta })),
    { type: "text-end", id: "answer" },
    { type: "finish" },
  ];
}

// Stands in for `/api/chat`: streams the chunks a route's `toUIMessageStreamResponse()` would, until Stop aborts it.
const scriptedTransport: ChatTransport<UIMessage> = {
  sendMessages: async ({ messages, abortSignal }) => {
    const prompt = messages
      .at(-1)
      ?.parts.map((part) => (part.type === "text" ? part.text : ""))
      .join("");
    const chunks = scriptedReply(prompt ?? "");
    return new ReadableStream({
      async pull(controller) {
        await new Promise((resolve) => setTimeout(resolve, 40));
        const chunk = chunks.shift();
        if (!chunk || abortSignal?.aborted) controller.close();
        else controller.enqueue(chunk);
      },
    });
  },
  reconnectToStream: async () => null,
};

const chatModels: ModelOption[] = [
  { id: "claude-sonnet-5.5", name: "Claude Sonnet 5.5" },
  { id: "claude-opus-5.5", name: "Claude Opus 5.5" },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol" },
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

export function ChatPreview() {
  const chat = useChat({ transport: scriptedTransport });
  const [servers, setServers] = useState(mcpServers);
  return (
    <div className="flex h-[440px] w-full flex-col gap-3">
      <ChatConversation
        chat={chat}
        aria-label="Chat"
        starters={["Why is checkout slow on mobile?", "Summarize ENG-412 from Linear"]}
        search={false}
        positionKey={false}
        className="min-h-0 flex-1"
      />
      <ChatComposer
        chat={chat}
        aria-label="Message"
        placeholder="Ask anything"
        draftKey={false}
        focusOnOpen={false}
        focusOnPaste={false}
        controls={
          <>
            <ModelControl
              models={chatModels}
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
                          tools: [{ id: "list_issues", name: "List issues", enabled: true }],
                        }
                      : server,
                  ),
                )
              }
            />
          </>
        }
      />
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
