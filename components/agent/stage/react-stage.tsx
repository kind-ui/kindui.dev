"use client";
import type { ComposerDraft } from "@kind-ui/agent-ui/core";
import { useState } from "react";
import { ApprovalMode } from "@/components/ui/approval-mode";
import { Attachments } from "@/components/ui/attachments";
import {
  Composer,
  ComposerAttach,
  ComposerAttachments,
  ComposerInput,
  ComposerSubmit,
} from "@/components/ui/composer";
import {
  Conversation,
  ConversationContent,
  ConversationRow,
  ConversationViewport,
} from "@/components/ui/conversation";
import { Feedback } from "@/components/ui/feedback";
import { KindToolbar, KindToolbarButton } from "@/components/ui/internal/toolbar";
import { Markdown } from "@/components/ui/markdown";
import { Message, MessageContent, MessageCopy, MessageToolbar } from "@/components/ui/message";
import { ModelControl } from "@/components/ui/model-control";
import { Sources } from "@/components/ui/sources";
import {
  Step,
  StepContent,
  StepIcon,
  StepList,
  StepListItem,
  StepMeta,
  StepTitle,
  StepTrigger,
} from "@/components/ui/step";
import { Suggestion } from "@/components/ui/suggestion";
import { ThinkingIndicator } from "@/components/ui/thinking-indicator";
import { attachment, type Frame, question, sources, suggestions } from "./script";

const models = [{ id: "claude-sonnet-5.5", name: "Claude Sonnet 5.5" }];

const levels = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
];

const modes = [
  { value: "ask", label: "Ask every time", description: "Check with me before each step" },
  { value: "browse", label: "Browse freely", description: "Search and read without asking" },
  { value: "book", label: "Book for me", description: "Book and pay without asking", danger: true },
];

const emptyDraft: ComposerDraft = { text: "", tokens: [], attachments: [] };

export function ReactStage({ frame }: { frame: Frame }) {
  const [draft, setDraft] = useState(emptyDraft);
  const [model, setModel] = useState<string | null>("claude-sonnet-5.5");
  const [effort, setEffort] = useState("medium");
  const [mode, setMode] = useState("ask");

  return (
    <div className="flex h-full flex-col">
      <Conversation aria-label="Conversation" messageCount={2} className="min-h-0 flex-1">
        <ConversationViewport>
          <ConversationContent className="px-4 py-5 sm:px-6">
            <ConversationRow value="question" index={0}>
              <Message aria-label="User message" messageRole="user" text={question}>
                <Attachments aria-label="Attachments" items={[attachment]} className="ms-auto mb-2 w-fit" />
                <MessageContent>{question}</MessageContent>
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
                            {step.meta && <StepMeta>{step.meta}</StepMeta>}
                          </StepListItem>
                          <StepContent>
                            <p>{step.body}</p>
                          </StepContent>
                        </Step>
                      ))}
                    </StepList>
                  )}
                  {frame.text && <Markdown source={frame.text} streaming={frame.streaming} />}
                  {frame.sources && <Sources sources={sources} className="mt-3" />}
                </MessageContent>
                {frame.followUps && (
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
              {frame.followUps && (
                <Suggestion
                  suggestions={suggestions}
                  onPick={(id) =>
                    setDraft({ ...emptyDraft, text: suggestions.find((item) => item.id === id)?.label ?? "" })
                  }
                  className="mt-3"
                />
              )}
            </ConversationRow>
          </ConversationContent>
        </ConversationViewport>
      </Conversation>
      <div className="px-3 pb-3 sm:px-4 sm:pb-4">
        <Composer aria-label="Follow-up message" value={draft} onValueChange={setDraft} onSubmit={() => {}}>
          <ComposerAttachments />
          <ComposerInput aria-label="Prompt" placeholder="Ask a follow-up" />
          <div className="flex min-w-0 flex-wrap items-center gap-1.5" style={{ gridArea: "attach" }}>
            <ComposerAttach />
            <ModelControl
              models={models}
              model={model}
              onModelChange={setModel}
              levels={levels}
              effort={effort}
              onEffortChange={setEffort}
            />
            <ApprovalMode label="Access" modes={modes} value={mode} onValueChange={setMode} />
          </div>
          <ComposerSubmit />
        </Composer>
      </div>
    </div>
  );
}
