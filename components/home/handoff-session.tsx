"use client";
import type { StepStatus } from "@kind-ui/agent-ui";
import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { siClaude } from "simple-icons";
import { Message, MessageContent } from "@/components/ui/message";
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
import { BrandIcon } from "./brand-icon";

const ESC = "\x1b";
const output = [
  `${ESC}[32m✔${ESC}[0m Checking registry.`,
  `${ESC}[32m✔${ESC}[0m Installing dependencies.`,
  `${ESC}[32m✔${ESC}[0m Created 4 files:`,
  `  ${ESC}[90m-${ESC}[0m components/ui/conversation.tsx`,
  `  ${ESC}[90m-${ESC}[0m components/ui/composer.tsx`,
  `  ${ESC}[90m-${ESC}[0m components/ui/tool.tsx`,
  `  ${ESC}[90m-${ESC}[0m components/ui/confirmation.tsx`,
];
const command =
  "npx shadcn@latest add @kind-ui/conversation @kind-ui/composer @kind-ui/tool @kind-ui/confirmation";
const prompt = "Add a support chat at /support. Ask me before it issues a refund.";

const promptEnd = prompt.length * 28;
const steps = [
  {
    id: "skill",
    running: "Reading the agent-ui skill",
    done: "Read the agent-ui skill",
    start: promptEnd + 900,
    end: promptEnd + 2000,
  },
  {
    id: "install",
    running: "Installing 4 components",
    done: "Installed 4 components",
    start: promptEnd + 2000,
    end: promptEnd + 2000 + output.length * 450 + 300,
  },
];
const installStart = steps[1].start;
steps.push(
  {
    id: "wire",
    running: "Connecting them with the AI SDK adapter",
    done: "Connected them with the AI SDK adapter in app/support/page.tsx",
    start: steps[1].end,
    end: steps[1].end + 1300,
  },
  {
    id: "approve",
    running: "Putting refunds behind a Confirmation",
    done: "Put refunds behind a Confirmation",
    start: steps[1].end + 1300,
    end: steps[1].end + 2400,
  },
);
const end = steps[3].end;

/** A coding agent using the skill and the CLI, played once it scrolls into view. Reduced motion shows the end. */
export function HandoffSession() {
  const frame = useRef<HTMLDivElement>(null);
  const inView = useInView(frame, { once: true, amount: 0.5 });
  const [t, setT] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setT(end);
      return;
    }
    const startedAt = performance.now();
    let request = 0;
    const tick = () => {
      const now = performance.now() - startedAt;
      setT(Math.min(now, end));
      if (now < end) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [inView]);

  const typed = prompt.slice(0, Math.floor(t / 28));
  const lines = Math.max(0, Math.floor((t - installStart) / 450));
  const shown = steps.filter((step) => t >= step.start);

  return (
    <div
      ref={frame}
      className="flex min-h-[488px] flex-col overflow-hidden rounded-2xl border border-border bg-background"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm">
        <BrandIcon icon={siClaude} className="size-4" />
        <span className="font-medium">Claude Code</span>
        <span className="truncate font-mono text-xs text-muted-foreground">~/acme/support-app</span>
      </div>
      <div className="flex flex-col gap-4 p-4 sm:p-5">
        {typed && (
          <Message aria-label="Your request" messageRole="user" text={prompt}>
            <MessageContent>{typed}</MessageContent>
          </Message>
        )}
        {t >= promptEnd && shown.length === 0 && <ThinkingIndicator />}
        {shown.length > 0 && (
          <StepList aria-label="What the agent did">
            {shown.map((step) => {
              const status: StepStatus = t >= step.end ? "complete" : "running";
              return (
                <Step
                  key={step.id}
                  status={status}
                  kind="tool"
                  {...(step.id === "install" && { defaultOpen: true, autoOpen: "never" as const })}
                >
                  <StepListItem value={step.id} render={<StepTrigger />}>
                    <StepIcon />
                    <StepTitle>{status === "complete" ? step.done : step.running}</StepTitle>
                  </StepListItem>
                  {step.id === "install" && (
                    <StepContent>
                      <Terminal
                        command={command}
                        output={output.slice(0, lines).join("\n")}
                        status={lines >= output.length ? "complete" : "running"}
                        exitCode={lines >= output.length ? 0 : undefined}
                        durationSeconds={lines >= output.length ? 7.2 : undefined}
                        defaultOpen
                        autoOpen="never"
                      />
                    </StepContent>
                  )}
                </Step>
              );
            })}
          </StepList>
        )}
      </div>
    </div>
  );
}
