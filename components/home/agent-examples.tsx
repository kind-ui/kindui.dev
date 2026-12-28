"use client";
import type { Answers, Approval, Question as QuestionData, Thread, ToolCall } from "@kind-ui/agent-ui";
import {
  createConversationController,
  createSpeechSynthesis,
  type SubagentPanelItem,
} from "@kind-ui/agent-ui/core";
import { memo, useState } from "react";
import { siFigma, siLinear, siNotion } from "simple-icons";
import { Composer, ComposerInput, ComposerSubmit } from "@/components/ui/composer";
import { Confirmation } from "@/components/ui/confirmation";
import { ContextBar } from "@/components/ui/context-bar";
import {
  ContextMeter,
  ContextMeterBar,
  ContextMeterDescription,
  ContextMeterRows,
  ContextMeterTitle,
} from "@/components/ui/context-meter";
import {
  Conversation,
  ConversationContent,
  ConversationMarks,
  ConversationRow,
  ConversationViewport,
} from "@/components/ui/conversation";
import {
  ConversationSearch,
  ConversationSearchInput,
  ConversationSearchNext,
  ConversationSearchPrevious,
} from "@/components/ui/conversation-search";
import { Feedback } from "@/components/ui/feedback";
import { KindToolbar, KindToolbarButton } from "@/components/ui/internal/toolbar";
import { Markdown } from "@/components/ui/markdown";
import {
  Message,
  MessageContent,
  MessageCopy,
  MessageReadAloud,
  MessageRegenerate,
  MessageToolbar,
} from "@/components/ui/message";
import { ModelSelector } from "@/components/ui/model-selector";
import { Plan } from "@/components/ui/plan";
import { Question } from "@/components/ui/question";
import { Queue } from "@/components/ui/queue";
import { Reasoning } from "@/components/ui/reasoning";
import { StreamingText } from "@/components/ui/streaming-text";
import { SubagentPanel } from "@/components/ui/subagent";
import { Suggestion } from "@/components/ui/suggestion";
import { ThreadList } from "@/components/ui/thread-list";
import { Toaster, toast } from "@/components/ui/toaster";
import { Tool } from "@/components/ui/tool";
import { BrandIcon } from "./brand-icon";
import { models, moreModels, moreModelsAction } from "./models";
import { usePlayback } from "./use-playback";

const handoff = [
  { id: "issue", label: "ENG-412", kind: "issue", icon: <BrandIcon icon={siLinear} /> },
  { id: "frame", label: "Checkout", kind: "design", icon: <BrandIcon icon={siFigma} /> },
  { id: "spec", label: "Retry spec", kind: "doc", icon: <BrandIcon icon={siNotion} /> },
];

export function IssueComposer() {
  const [chips, setChips] = useState(handoff);
  const [model, setModel] = useState<string | null>("claude-sonnet-5.5");
  const [allModels, setAllModels] = useState(false);
  return (
    <div className="flex w-full flex-col gap-2">
      <ContextBar chips={chips} onRemove={(id) => setChips((all) => all.filter((chip) => chip.id !== id))} />
      <Composer aria-label="Message" onSubmit={() => undefined}>
        <ComposerInput aria-label="Prompt" placeholder="Fix the timeout and match the design" />
        <div className="flex items-center gap-2" style={{ gridArea: "attach" }}>
          <ModelSelector
            models={allModels ? [...models, ...moreModels] : models}
            value={model}
            onValueChange={setModel}
            defaultFavorites={["claude-sonnet-5.5", "gpt-6.2-sol"]}
            defaultRecents={["gemini-4-argon"]}
            actions={allModels ? undefined : moreModelsAction}
            onAction={allModels ? undefined : () => setAllModels(true)}
          />
        </div>
        <ComposerSubmit />
      </Composer>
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

const subagentTasks = [
  {
    id: "flaky",
    title: "Find the flaky checkout test",
    progress: "Rerunning it 20 times",
    durationSeconds: 42,
    result: "total.test.ts",
  },
  {
    id: "rounding",
    title: "Check the tax rounding rules",
    progress: "Reading the EU VAT guide",
    durationSeconds: 31,
    result: "Round to the cent",
  },
  {
    id: "changelog",
    title: "Write the changelog entry",
    progress: "Drafting",
    durationSeconds: 12,
    result: "Fixed totals off by a cent",
  },
];

// In frame n, the tasks before n are done and task n is running.
const subagentsAt = (frame: number): SubagentPanelItem[] =>
  subagentTasks.map(({ progress, durationSeconds, result, ...task }, index) => {
    if (index < frame) return { ...task, status: "complete", durationSeconds, result };
    if (index === frame) return { ...task, status: "running", progress };
    return { ...task, status: "pending" };
  });

export function ResearchAgents() {
  const { ref, frame } = usePlayback(subagentTasks.length + 1, 1600);
  return (
    <div ref={ref} className="w-full">
      <SubagentPanel className="w-full" label="Subagents" items={subagentsAt(frame)} />
    </div>
  );
}

const question = "Why did churn rise in October?";
const answer =
  "Churn rose to 4.1%, up from 2.9% in September. Most of it came from teams under 5 seats that never invited a teammate.";
const words = answer.split(/(?<= )/);
const followUps = [
  { id: "segment", label: "Break it down by plan" },
  { id: "email", label: "Draft a win-back email" },
  { id: "chart", label: "Chart the last 6 months" },
];
const speech = createSpeechSynthesis();

// Frames 0 to 13 think, 14 to 27 run the query, then the reply streams in a word a frame.
const queryStart = 14;
const replyStart = 28;

function churnQuery(done: boolean): ToolCall {
  return {
    toolCallId: "churn",
    name: "query_database",
    title: done ? "Queried `subscriptions`" : "Querying `subscriptions`",
    dynamic: false,
    input: { state: "ready", value: { table: "subscriptions", month: "2026-10" } },
    ...(done && { output: { state: "available", value: "412 cancellations, 318 on teams under 5 seats" } }),
  };
}

// Every part stays mounted, hidden until its frame, so the tile keeps its final height while it plays.
const shownFrom = (frame: number, from: number) => (frame >= from ? undefined : "invisible");

export function ChurnChat() {
  const { ref, frame, done, replay } = usePlayback(replyStart + words.length + 1, 100);
  const [followUp, setFollowUp] = useState<string>();
  const [commentSent, setCommentSent] = useState(false);
  const queried = frame >= replyStart;
  // Regenerate and a picked suggestion remove the focused control, so focus moves to the tile.
  const keepFocus = () => ref.current?.focus();
  return (
    <div ref={ref} tabIndex={-1} className="flex w-full flex-col gap-4 outline-none">
      <Message aria-label="User message" messageRole="user" text={question}>
        <MessageContent>{question}</MessageContent>
      </Message>
      <div className="flex flex-col gap-1">
        <Reasoning
          status={frame < queryStart ? "running" : "complete"}
          durationSeconds={2}
          text="Compare October's cancellations with September's, then look for a segment that moved."
        />
        <div className={shownFrom(frame, queryStart)}>
          <Tool call={churnQuery(queried)} status={queried ? "complete" : "running"} autoOpen="never" />
        </div>
      </div>
      <div className={shownFrom(frame, replyStart)}>
        <Message
          aria-label="Assistant message"
          messageRole="assistant"
          text={answer}
          speech={speech}
          onRegenerate={() => {
            keepFocus();
            setFollowUp(undefined);
            replay();
          }}
        >
          <MessageContent>
            <p className="grid">
              <span aria-hidden className="invisible col-start-1 row-start-1">
                {answer}
              </span>
              <span className="col-start-1 row-start-1">
                <StreamingText
                  text={words.slice(0, Math.max(0, frame - replyStart)).join("")}
                  caret={!done}
                />
              </span>
            </p>
          </MessageContent>
          <MessageToolbar className={done ? undefined : "invisible"}>
            <KindToolbar aria-label="Message actions">
              <MessageCopy>
                <KindToolbarButton aria-label="Copy" />
              </MessageCopy>
              <MessageReadAloud />
              <MessageRegenerate>
                <KindToolbarButton aria-label="Regenerate" />
              </MessageRegenerate>
            </KindToolbar>
            <Feedback commentSent={commentSent} onComment={() => setCommentSent(true)} />
          </MessageToolbar>
        </Message>
      </div>
      <div className={done ? undefined : "invisible"}>
        {followUp ? (
          <Message aria-label="User message" messageRole="user" text={followUp}>
            <MessageContent>{followUp}</MessageContent>
          </Message>
        ) : (
          <Suggestion
            suggestions={followUps}
            onPick={(id) => {
              keepFocus();
              setFollowUp(followUps.find((each) => each.id === id)?.label);
            }}
          />
        )}
      </div>
    </div>
  );
}

const requested: Approval = { approvalId: "send", generation: 1, state: "requested" };

export function SendConfirmation() {
  const [approval, setApproval] = useState(requested);
  const decide = (approved: boolean, reason?: string) =>
    setApproval({ ...approval, state: "responded", decision: { approved, ...(reason && { reason }) } });
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Confirmation
        className="w-full"
        label="Email 318 customers?"
        riskText="It goes out now and can't be unsent."
        approveLabel="Send"
        approval={approval}
        reason
        onApprove={() => decide(true)}
        onDeny={({ reason }) => decide(false, reason)}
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

const now = "2026-12-09T12:00:00Z";
const recentChats: Thread[] = (
  [
    { id: "q3", title: "Q3 board deck numbers", updatedAt: "2026-11-30T09:00:00Z", pinned: true },
    { id: "churn", title: "Why churn rose in October", updatedAt: "2026-12-09T10:30:00Z", status: "running" },
    { id: "renewal", title: "Draft the Acme renewal email", updatedAt: "2026-12-09T08:00:00Z", unread: true },
    { id: "pricing", title: "Compare pricing tiers", updatedAt: "2026-12-08T16:00:00Z" },
    { id: "hiring", title: "Summarize the hiring pipeline", updatedAt: "2026-12-08T09:20:00Z" },
    { id: "offsite", title: "Plan the team offsite", updatedAt: "2026-12-04T12:00:00Z" },
  ] satisfies Thread[]
).map((thread) => ({ ...thread, href: `#${thread.id}` }));

export function RecentChats() {
  const [threads, setThreads] = useState<Thread[]>(recentChats);
  const [current, setCurrent] = useState("churn");
  const update = (id: string, change: Partial<Thread>) =>
    setThreads((all) => all.map((thread) => (thread.id === id ? { ...thread, ...change } : thread)));
  return (
    <div className="h-[330px] w-full max-w-[300px]">
      <ThreadList
        threads={threads}
        value={current}
        now={now}
        onSelect={(id, details) => {
          details.cancel();
          setCurrent(id);
          update(id, { unread: false });
        }}
        onRename={(id, { title }) => update(id, { title })}
        onPinChange={(id, { pinned }) => update(id, { pinned })}
        onArchive={(id) => {
          update(id, { archived: true });
          toast("Chat archived", {
            action: { label: "Undo", onAction: () => update(id, { archived: false }) },
          });
        }}
        onDelete={(id) => setThreads((all) => all.filter((thread) => thread.id !== id))}
      />
      <Toaster />
    </div>
  );
}

const winBack: QuestionData[] = [
  {
    id: "offer",
    prompt: "Which offer should the win-back email lead with?",
    kind: "single",
    required: true,
    options: [
      {
        value: "discount",
        label: "20% off for 3 months",
        description: "Fastest to win back price-sensitive teams",
      },
      {
        value: "onboarding",
        label: "A free onboarding call",
        description: "Helps teams that never invited anyone",
      },
    ],
  },
  {
    id: "tone",
    prompt: "How should it sound?",
    kind: "single",
    options: [
      { value: "friendly", label: "Friendly" },
      { value: "brief", label: "Brief" },
    ],
  },
];

export function WinBackQuestion() {
  const [submitted, setSubmitted] = useState<Answers>();
  return (
    <Question
      className="w-full"
      label="Win-back email"
      questions={winBack}
      submitted={submitted}
      onSubmit={setSubmitted}
      onSkip={() => setSubmitted({})}
    />
  );
}

const campaignSteps = [
  { id: "segment", title: "Find teams under 5 seats", description: "318 teams cancelled in October." },
  { id: "draft", title: "Draft the win-back email" },
  { id: "offer", title: "Add the onboarding offer" },
  { id: "schedule", title: "Schedule it for Tuesday at 9:00" },
];

export function WinBackPlan() {
  const { ref, frame, done } = usePlayback(campaignSteps.length + 1, 1400);
  return (
    <div ref={ref} className="w-full">
      <Plan
        className="w-full"
        label="Win back October's churned teams"
        status={done ? "complete" : "running"}
        defaultOpen
        autoOpen="never"
        items={campaignSteps.map((step, index) => ({
          ...step,
          status: index < frame ? "complete" : index === frame ? "running" : "pending",
        }))}
      />
    </div>
  );
}

const pricingChat = [
  { id: "m1", role: "user", text: "What did we decide on **pricing** for small teams?" },
  {
    id: "m2",
    role: "assistant",
    text: "Keep the free tier at 3 seats and move the **pricing** page's Team plan to $8.",
  },
  { id: "m3", role: "user", text: "And annual billing?" },
  { id: "m4", role: "assistant", text: "Two months free, shown as a toggle on the **pricing** page." },
  { id: "m5", role: "user", text: "Ship it on Monday." },
];

const SearchRow = memo(function SearchRow({
  message,
  index,
}: {
  message: (typeof pricingChat)[number];
  index: number;
}) {
  return (
    <ConversationRow value={message.id} index={index}>
      <div
        className={
          message.role === "user"
            ? "ms-auto w-fit max-w-[85%] rounded-2xl bg-[var(--kind-color-hover)] px-3.5 py-2"
            : undefined
        }
      >
        <Markdown source={message.text} />
      </div>
    </ConversationRow>
  );
});

export function PricingSearch() {
  const [controller] = useState(createConversationController);
  const [marks, setMarks] = useState<readonly number[]>([]);
  return (
    <div className="relative h-[340px] w-full">
      <ConversationSearch
        messages={pricingChat}
        conversation={controller}
        defaultOpen
        defaultQuery="pricing"
        onMarksChange={setMarks}
      >
        {/* No Close, which nothing on the page could reopen. */}
        <ConversationSearchInput />
        <ConversationSearchPrevious />
        <ConversationSearchNext />
      </ConversationSearch>
      <Conversation
        aria-label="Conversation"
        messageCount={pricingChat.length}
        controller={controller}
        marks={marks}
        className="h-full rounded-xl border border-[var(--kind-color-border)] bg-background"
      >
        <ConversationViewport>
          <ConversationContent>
            {pricingChat.map((message, index) => (
              <SearchRow key={message.id} message={message} index={index} />
            ))}
          </ConversationContent>
        </ConversationViewport>
        <ConversationMarks />
      </Conversation>
    </div>
  );
}

const followUpQueue = [
  { id: "plans", status: "pending" as const, title: "Split it by plan too" },
  { id: "chart", status: "pending" as const, title: "Chart the last 6 months" },
  { id: "email", status: "pending" as const, title: "Then draft the win-back email" },
];

export function FollowUpQueue() {
  const [items, setItems] = useState(followUpQueue);
  return (
    <Queue
      className="w-full"
      label="Queued messages"
      items={items}
      onReorder={(id, { index }) =>
        setItems((current) => {
          const moved = current.find((item) => item.id === id);
          if (!moved) return current;
          const rest = current.filter((item) => item !== moved);
          return [...rest.slice(0, index), moved, ...rest.slice(index)];
        })
      }
      onRemove={(id) => setItems((current) => current.filter((item) => item.id !== id))}
    />
  );
}
