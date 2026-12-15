"use client";
import type { Answers, Approval, DiffFile, Question as QuestionData, Thread } from "@kind-ui/agent-ui";
import type { DiffTarget } from "@kind-ui/agent-ui/core";
import { useState } from "react";
import { siFigma, siLinear, siNotion } from "simple-icons";
import { Attachments } from "@/components/ui/attachments";
import { Composer, ComposerInput, ComposerSubmit } from "@/components/ui/composer";
import { Confirmation } from "@/components/ui/confirmation";
import { ContextBar } from "@/components/ui/context-bar";
import { Diff } from "@/components/ui/diff";
import { Feedback } from "@/components/ui/feedback";
import { KindToolbar, KindToolbarButton } from "@/components/ui/internal/toolbar";
import { Message, MessageContent, MessageCopy, MessageToolbar } from "@/components/ui/message";
import { ModelSelector } from "@/components/ui/model-selector";
import { Plan } from "@/components/ui/plan";
import { Question } from "@/components/ui/question";
import { Suggestion } from "@/components/ui/suggestion";
import { ThreadList } from "@/components/ui/thread-list";
import { BrandIcon } from "./brand-icon";
import { models, moreModels, moreModelsAction } from "./models";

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
            actions={allModels ? undefined : moreModelsAction}
            onAction={allModels ? undefined : () => setAllModels(true)}
          />
        </div>
        <ComposerSubmit />
      </Composer>
    </div>
  );
}

const requested: Approval = { approvalId: "refund", generation: 1, state: "requested" };

export function RefundConfirmation() {
  const [approval, setApproval] = useState(requested);
  const decide = (approved: boolean, reason?: string) =>
    setApproval({ ...approval, state: "responded", decision: { approved, ...(reason && { reason }) } });
  return (
    <div className="flex w-full flex-col items-start gap-3">
      <Confirmation
        className="w-full"
        label="Refund €129.00 to Ana Ruiz?"
        riskText="Order #48213 was delivered 41 days ago, past the 30-day window."
        approveLabel="Refund"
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

const flights: QuestionData[] = [
  {
    id: "outbound",
    prompt: "Two flights to Lisbon on May 14 fit your budget. Which one?",
    kind: "single",
    required: true,
    options: [
      { value: "early", label: "08:10 to 11:05, nonstop", description: "€182, carry-on included" },
      { value: "late", label: "13:40 to 19:15, one stop in Madrid", description: "€139, carry-on included" },
    ],
  },
  {
    id: "seat",
    prompt: "Where would you like to sit?",
    kind: "single",
    options: [
      { value: "window", label: "Window" },
      { value: "aisle", label: "Aisle" },
    ],
  },
];

export function TripQuestion() {
  const [submitted, setSubmitted] = useState<Answers>();
  return (
    <Question
      className="w-full"
      label="Flight options"
      questions={flights}
      submitted={submitted}
      onSubmit={setSubmitted}
      onSkip={() => setSubmitted({})}
    />
  );
}

const roundingFix: DiffFile[] = [
  {
    path: "src/cart/total.ts",
    before: `export function total(items: Item[]) {
  const cents = sum(items);
  return cents * (1 + TAX_RATE);
}
`,
    after: `export function total(items: Item[]) {
  const cents = sum(items);
  return Math.round(cents * (1 + TAX_RATE));
}
`,
  },
];

export function RoundingDiff() {
  const [files, setFiles] = useState(roundingFix);
  const decide =
    (decision: "kept" | "undone") =>
    ({ path, change }: DiffTarget) =>
      setFiles((all) =>
        all.map((file) => {
          if ((path !== undefined && file.path !== path) || file.decision) return file;
          if (change === undefined) return { ...file, decision };
          const changes = [...(file.changes ?? [])];
          changes[change] = { decision };
          return { ...file, changes };
        }),
      );
  return (
    <Diff
      className="w-full"
      files={files}
      defaultOpen={roundingFix.map((file) => file.path)}
      onKeep={decide("kept")}
      onUndo={decide("undone")}
    />
  );
}

export function WebinarPlan() {
  const [accepted, setAccepted] = useState(false);
  return (
    <Plan
      className="w-full"
      label="Invite trial users to the spring webinar"
      status={accepted ? "running" : "awaiting-input"}
      items={[
        {
          id: "segment",
          status: "complete",
          title: "Find this month's trial users",
          description: "1,284 people, 37 already registered.",
        },
        { id: "draft", status: accepted ? "running" : "pending", title: "Write the invite email" },
        { id: "test", status: "pending", title: "Send a test to the marketing team" },
        { id: "schedule", status: "pending", title: "Schedule it for Tuesday at 9:00" },
      ]}
      accepted={accepted}
      onAccept={() => setAccepted(true)}
    />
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
        onDelete={(id) => setThreads((all) => all.filter((thread) => thread.id !== id))}
      />
    </div>
  );
}

const files = [
  { id: "contract", name: "acme-renewal-2027.pdf", size: 1_240_000, mediaType: "application/pdf" },
  { id: "usage", name: "seat-usage.csv", size: 38_000, mediaType: "text/csv" },
  { id: "logo", name: "acme-logo.png", size: 210_000, mediaType: "image/png" },
];

export function RenewalAttachments() {
  const [items, setItems] = useState(files);
  return (
    <Attachments
      aria-label="Attachments"
      items={items}
      onRemove={(id) => setItems((all) => all.filter((item) => item.id !== id))}
    />
  );
}

const nextSteps = [
  { id: "email", label: "Draft the reply to Acme" },
  { id: "discount", label: "Compare last year's discount" },
  { id: "call", label: "Book a call with their CFO" },
];

export function RenewalSuggestions() {
  const [picked, setPicked] = useState<string>();
  return (
    <div className="flex w-full flex-col gap-3">
      <Suggestion suggestions={nextSteps} onPick={setPicked} />
      <p className="text-sm text-muted-foreground" aria-live="polite">
        {picked ? `Sent: ${nextSteps.find((step) => step.id === picked)?.label}` : "Pick one to send it."}
      </p>
    </div>
  );
}

const reply = "Your Q3 churn rose to 4.1%, mostly from teams under 5 seats that never invited a teammate.";

export function ChurnFeedback() {
  const [commentSent, setCommentSent] = useState(false);
  return (
    <Message aria-label="Assistant message" messageRole="assistant" text={reply} className="w-full">
      <MessageContent>{reply}</MessageContent>
      <MessageToolbar>
        <KindToolbar aria-label="Message actions">
          <MessageCopy>
            <KindToolbarButton aria-label="Copy" />
          </MessageCopy>
        </KindToolbar>
        <Feedback commentSent={commentSent} onComment={() => setCommentSent(true)} />
      </MessageToolbar>
    </Message>
  );
}
