"use client";
import type { Approval } from "@kind-ui/agent-ui";
import { Wordmark } from "@/components/brand/wordmark";
import { LeadsDonutChart, OrdersBarChart, RingsTile } from "@/components/charts";
import { FrameworkLogo } from "@/components/framework-logo";
import { ChatGlyph, Tile } from "@/components/hero";
import { Confirmation } from "@/components/ui/confirmation";
import { Markdown } from "@/components/ui/markdown";
import { Message, MessageContent } from "@/components/ui/message";
import {
  Step,
  StepIcon,
  StepList,
  StepListItem,
  StepMeta,
  StepTitle,
  StepTrigger,
} from "@/components/ui/step";
import { frameworks } from "@/lib/framework";
import type { LinkPreview } from "@/lib/link-previews";

/** One share image: a 1200×630 frame drawn with the site's own type, colors and components. */
export function Frame({ entry, onTitle }: { entry: LinkPreview; onTitle?: (title: string) => void }) {
  return (
    <div
      data-og-frame={entry.id}
      data-theme={entry.theme}
      className="relative h-[630px] w-[1200px] shrink-0 overflow-hidden bg-background font-sans text-foreground"
    >
      <div className="absolute inset-y-0 left-0 flex w-[640px] flex-col justify-between p-14">
        <Brand />
        {entry.template === "home" ? <Headline /> : <LibraryTitle entry={entry} onTitle={onTitle} />}
      </div>
      <Panel>
        {entry.template === "home" && <AgentTurn />}
        {entry.template === "agent-ui" && <Conversation />}
        {entry.template === "charts" && <Charts />}
      </Panel>
    </div>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3 text-[40px] leading-none">
      {/* biome-ignore lint/performance/noImgElement: the capture needs the plain file, not an optimized copy. */}
      <img src="/cherry-blossom.png" alt="" width={40} height={40} />
      <Wordmark />
    </div>
  );
}

function Headline() {
  return (
    <p className="text-[54px] leading-[1.42] font-medium tracking-[-0.055em]">
      <span className="block whitespace-nowrap">
        Ship{" "}
        <span className="pill">
          <span className="pill-face">
            <ChatGlyph />
            agent interfaces
          </span>
        </span>
      </span>
      <span className="block whitespace-nowrap">
        in{" "}
        <span className="pill">
          <span className="pill-face">
            <FrameworkLogo name="React" />
            React
          </span>
        </span>{" "}
        that
      </span>
      <span className="block whitespace-nowrap">your agents can operate.</span>
    </p>
  );
}

function LibraryTitle({ entry, onTitle }: { entry: LinkPreview; onTitle?: (title: string) => void }) {
  const agent = entry.template === "agent-ui";
  return (
    <div>
      <h1
        contentEditable={!!onTitle}
        suppressContentEditableWarning
        spellCheck={false}
        onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
        onBlur={(event) => onTitle?.(event.currentTarget.textContent.trim())}
        className="text-[104px] leading-none font-medium tracking-[-0.06em] whitespace-pre-wrap outline-none"
      >
        {entry.title}
      </h1>
      <p className="mt-6 text-[30px] leading-[1.25] tracking-[-0.02em] text-muted-foreground">
        {agent ? "Chat UI your agents can operate." : "Interactive React charts."}
      </p>
      <div className="mt-8 flex items-center gap-4">
        {frameworks
          .filter(({ name }) => agent || name === "React")
          .map(({ name }) => (
            <FrameworkLogo key={name} name={name} className="size-9" />
          ))}
      </div>
    </div>
  );
}

/** The homepage's stage: a rounded tray bleeding off the bottom edge. */
function Panel({ children }: { children: React.ReactNode }) {
  return (
    <div className="absolute top-14 right-14 left-[624px] h-[640px] rounded-[36px] border border-border bg-stage p-3">
      <div className="h-full rounded-[26px] border border-border bg-background p-6 [zoom:1.35]">
        {children}
      </div>
    </div>
  );
}

const approval: Approval = { approvalId: "test", generation: 1, state: "requested" };
const noop = () => {};

function AgentTurn() {
  return (
    <div className="flex flex-col gap-4">
      <Message messageRole="user" text="The checkout test is flaky. Fix it and open a PR.">
        <MessageContent>The checkout test is flaky. Fix it and open a PR.</MessageContent>
      </Message>
      <Steps
        steps={[
          { id: "read", title: "Read checkout.test.ts", meta: "1s" },
          { id: "race", title: "Fix a race in the retry timer", meta: "2s" },
        ]}
      />
      <Confirmation label="Run npm test?" approval={approval} onApprove={noop} onDeny={noop} />
    </div>
  );
}

function Conversation() {
  return (
    <div className="flex flex-col gap-4">
      <Message messageRole="user" text="Plan a quiet weekend in Lisbon for two in May, under €800.">
        <MessageContent>Plan a quiet weekend in Lisbon for two in May, under €800.</MessageContent>
      </Message>
      <Message messageRole="assistant" text="" status="complete">
        <MessageContent>
          <Steps
            steps={[
              { id: "flights", title: "Search flights for May 16–18", meta: "1s" },
              { id: "hotels", title: "Compare hotels in Alfama", meta: "1s" },
              { id: "forecast", title: "Check the forecast", meta: "1s" },
            ]}
          />
          <Markdown source="A quiet weekend in Alfama fits your budget, with about €46 to spare. May is sunny, so most of the plan is outdoors." />
        </MessageContent>
      </Message>
    </div>
  );
}

function Steps({ steps }: { steps: { id: string; title: string; meta: string }[] }) {
  return (
    <StepList aria-label="Agent steps" className="mb-3">
      {steps.map((step) => (
        <Step key={step.id} status="complete" kind="tool">
          <StepListItem value={step.id} render={<StepTrigger />}>
            <StepIcon />
            <StepTitle>{step.title}</StepTitle>
            <StepMeta>{step.meta}</StepMeta>
          </StepListItem>
        </Step>
      ))}
    </StepList>
  );
}

function Charts() {
  return (
    <div className="grid grid-cols-2 gap-3 [zoom:0.68]">
      <Tile title="Orders this week" stat="665" wide>
        <OrdersBarChart />
      </Tile>
      <Tile title="Daily activity">
        <RingsTile />
      </Tile>
      <Tile title="Leads by channel" stat="351">
        <LeadsDonutChart />
      </Tile>
    </div>
  );
}
