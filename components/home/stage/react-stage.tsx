"use client";
import type { Approval, Thread } from "@kind-ui/agent-ui";
import type { ComposerDraft } from "@kind-ui/agent-ui/core";
import { PanelLeft, SquarePen } from "lucide-react";
import { useState } from "react";
import { siGithub, siSentry } from "simple-icons";
import { ApprovalMode } from "@/components/ui/approval-mode";
import { Composer, ComposerAttach, ComposerInput, ComposerSubmit } from "@/components/ui/composer";
import { Confirmation } from "@/components/ui/confirmation";
import { ContextMeter } from "@/components/ui/context-meter";
import {
  Conversation,
  ConversationContent,
  ConversationRow,
  ConversationViewport,
} from "@/components/ui/conversation";
import { Diff } from "@/components/ui/diff";
import { Feedback } from "@/components/ui/feedback";
import { KindToolbar, KindToolbarButton } from "@/components/ui/internal/toolbar";
import { Markdown } from "@/components/ui/markdown";
import { Message, MessageContent, MessageCopy, MessageToolbar } from "@/components/ui/message";
import { ModelSelector } from "@/components/ui/model-selector";
import {
  Step,
  StepContent,
  StepIcon,
  StepList,
  StepListItem,
  StepTitle,
  StepTrigger,
} from "@/components/ui/step";
import { Terminal } from "@/components/ui/terminal";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { ThreadList } from "@/components/ui/thread-list";
import { BrandIcon } from "../brand-icon";
import { models, moreModels, moreModelsAction } from "../models";
import { answer, type Frame, fix, question } from "./script";

const modes = [
  { value: "ask", label: "Ask first", description: "Check with me before each change" },
  { value: "edit", label: "Edit files", description: "Edit and run tests without asking" },
  { value: "full", label: "Full access", description: "Push and open pull requests too", danger: true },
];

const now = "2026-12-12T12:00:00Z";
const threads: Thread[] = [
  { id: "coupon", title: "Checkout times out on mobile", updatedAt: now, status: "running" },
  { id: "search", title: "Speed up product search", updatedAt: "2026-12-12T09:10:00Z" },
  { id: "emails", title: "Order emails render blank", updatedAt: "2026-12-11T16:00:00Z", unread: true },
  { id: "i18n", title: "Add French translations", updatedAt: "2026-12-10T11:00:00Z" },
  { id: "deps", title: "Upgrade to Next.js 16", updatedAt: "2026-12-08T15:00:00Z" },
];

const requested: Approval = { approvalId: "pr", generation: 1, state: "requested" };
const emptyDraft: ComposerDraft = { text: "", tokens: [], attachments: [] };

/** A coding agent's window, every part of it an Agent UI component, playing `frame`. */
export function ReactStage({ frame }: { frame: Frame }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [model, setModel] = useState<string | null>("claude-sonnet-5.5");
  const [allModels, setAllModels] = useState(false);
  const [mode, setMode] = useState("edit");
  const [approval, setApproval] = useState(requested);
  const decide = (approved: boolean, reason?: string) =>
    setApproval({ ...approval, state: "responded", decision: { approved, ...(reason && { reason }) } });
  const done = !frame.streaming && frame.text.length === answer.length;

  return (
    <div className="flex h-full">
      <aside className="hidden w-[250px] shrink-0 flex-col border-r border-border bg-muted/50 md:flex">
        <div className="flex items-center justify-between px-4 py-3.5 text-sm">
          <span className="flex items-center gap-2 font-medium">
            <span className="grid size-6 place-items-center rounded-md bg-foreground text-[11px] text-background">
              S
            </span>
            shop
          </span>
          <span className="flex gap-1 text-muted-foreground">
            <SquarePen className="size-4" aria-hidden />
          </span>
        </div>
        <div className="min-h-0 flex-1 px-2">
          <ThreadList
            threads={threads}
            value="coupon"
            now={now}
            onSelect={(_, details) => details.cancel()}
          />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border px-4 py-2.5 text-sm">
          <PanelLeft className="size-4 text-muted-foreground md:hidden" aria-hidden />
          <span className="truncate font-medium">Checkout times out on mobile</span>
          <span className="hidden items-center gap-1.5 truncate font-mono text-xs text-muted-foreground sm:flex">
            <BrandIcon icon={siGithub} className="size-3.5" />
            acme/shop · fix/coupon-lookup
          </span>
          <div className="ml-auto">
            <ContextMeter used={frame.contextUsed} total={200_000} />
          </div>
        </header>
        <Conversation aria-label="Conversation" messageCount={2} className="min-h-0 flex-1">
          <ConversationViewport>
            <ConversationContent className="px-4 py-5 sm:px-6">
              <ConversationRow value="question" index={0}>
                <Message aria-label="User message" messageRole="user" text={question}>
                  <MessageContent>
                    <span className="mb-2 flex w-fit items-center gap-2 rounded-lg border border-border bg-background px-2.5 py-1.5 text-[13px] text-foreground no-underline">
                      <BrandIcon icon={siSentry} className="size-3.5" />
                      SHOP-2291 TimeoutError in applyCoupon
                      <span className="text-muted-foreground">1.2k events</span>
                    </span>
                    {question}
                  </MessageContent>
                </Message>
              </ConversationRow>
              <ConversationRow value="answer" index={1}>
                <Message
                  aria-label="Assistant message"
                  messageRole="assistant"
                  text={frame.text}
                  status={frame.streaming ? "streaming" : "complete"}
                >
                  <MessageContent>
                    {frame.thinking && <ThinkingIndicator />}
                    {frame.steps.length > 0 && (
                      <StepList aria-label="Agent steps" className="mb-3">
                        {frame.steps.map((step) => (
                          <Step key={step.id} status={step.status} kind="tool">
                            <StepListItem value={step.id} render={<StepTrigger />}>
                              <StepIcon />
                              <StepTitle>{step.title}</StepTitle>
                            </StepListItem>
                            {(step.terminal || step.diff) && (
                              <StepContent>
                                {step.terminal && (
                                  <Terminal
                                    command="npm test checkout"
                                    output={step.terminal.output}
                                    exitCode={step.terminal.exitCode}
                                    status={step.status}
                                    defaultOpen
                                  />
                                )}
                                {step.diff && <Diff files={[fix]} defaultOpen={[fix.path]} />}
                              </StepContent>
                            )}
                          </Step>
                        ))}
                      </StepList>
                    )}
                    {frame.text && <Markdown source={frame.text} streaming={frame.streaming} />}
                  </MessageContent>
                  {done && (
                    <MessageToolbar>
                      <KindToolbar aria-label="Message actions">
                        <MessageCopy>
                          <KindToolbarButton aria-label="Copy" />
                        </MessageCopy>
                      </KindToolbar>
                      <Feedback label="Rate this answer" />
                    </MessageToolbar>
                  )}
                </Message>
                {frame.approval && (
                  <Confirmation
                    className="stage-approval mt-4"
                    label="Push `fix/coupon-lookup` to GitHub and open a pull request?"
                    approveLabel="Open pull request"
                    approval={approval}
                    reason
                    onApprove={() => decide(true)}
                    onDeny={({ reason }) => decide(false, reason)}
                  />
                )}
              </ConversationRow>
            </ConversationContent>
          </ConversationViewport>
        </Conversation>
        <div className="px-3 pb-3 sm:px-4 sm:pb-4">
          <Composer aria-label="Follow-up message" value={draft} onValueChange={setDraft} onSubmit={() => {}}>
            <ComposerInput aria-label="Prompt" placeholder="Ask the agent to change something" />
            <div className="flex min-w-0 flex-wrap items-center gap-1.5" style={{ gridArea: "attach" }}>
              <ComposerAttach />
              <ModelSelector
                models={allModels ? [...models, ...moreModels] : models}
                value={model}
                onValueChange={setModel}
                actions={allModels ? undefined : moreModelsAction}
                onAction={allModels ? undefined : () => setAllModels(true)}
              />
              <ApprovalMode label="Access" modes={modes} value={mode} onValueChange={setMode} />
            </div>
            <ComposerSubmit />
          </Composer>
        </div>
      </div>
    </div>
  );
}
