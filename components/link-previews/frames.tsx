"use client";
import type { Approval } from "@kind-ui/agent-ui";
import { Wordmark } from "@/components/brand/wordmark";
import { LeadsDonutChart, OrdersBarChart, RingsTile } from "@/components/charts";
import { Tile } from "@/components/hero";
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
import { StreamingText } from "@/components/ui/streaming-text";
import { Terminal } from "@/components/ui/terminal";
import type { LinkPreview } from "@/lib/link-previews";

const purple = "#9a63f6";
const grain = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")`;

const pages = {
  home: { label: undefined, footer: "React · Vue · Svelte · Solid · Web Components", Window: AgentWindow },
  "agent-ui": {
    label: "Agent UI",
    footer: "React · Vue · Svelte · Solid · Web Components",
    Window: ChatWindow,
  },
  charts: { label: "Charts", footer: "React · Built on Recharts and Motion", Window: ChartsWindow },
};

/**
 * One share image: a 1200×630 frame on a dark dot field, the page's title on the left (its last line in purple)
 * and the page's own components in an app window on the right.
 */
export function Frame({ entry }: { entry: LinkPreview }) {
  const { label, footer, Window } = pages[entry.template as keyof typeof pages];
  const lines = entry.title.split("\n");
  return (
    <div
      data-og-frame={entry.id}
      data-theme="dark"
      className="relative h-[630px] w-[1200px] shrink-0 overflow-hidden bg-[#050506] font-sans text-foreground"
    >
      <DotField />
      <div className="absolute inset-0 opacity-[0.07] mix-blend-overlay" style={{ backgroundImage: grain }} />
      <div className="absolute inset-y-14 left-14 flex w-[560px] flex-col justify-between">
        <div className="flex items-center gap-3 text-[34px] leading-none">
          {/* biome-ignore lint/performance/noImgElement: the capture needs the plain file, not an optimized copy. */}
          <img src="/cherry-blossom.png" alt="" width={36} height={36} />
          <Wordmark />
          {label && <span className="tracking-[-0.03em] text-muted-foreground">/ {label}</span>}
        </div>
        <p className="text-[64px] leading-[1.02] font-semibold tracking-[-0.055em]">
          {lines.map((line, i) => (
            <span
              key={line}
              className="block whitespace-nowrap"
              style={i === lines.length - 1 ? { color: "#c29aff" } : {}}
            >
              {line}
            </span>
          ))}
        </p>
        <p className="text-[22px] tracking-[-0.01em] text-muted-foreground">{footer}</p>
      </div>
      <div className="absolute top-12 right-12 w-[540px] overflow-hidden rounded-[22px] border border-white/10 bg-[#0b0b0c] shadow-[0_50px_100px_-20px_#000,0_0_0_1px_#000]">
        <Window />
      </div>
    </div>
  );
}

/** A dot matrix fading out from behind the window, with a low pool of brand light. */
function DotField() {
  return (
    <>
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(#ffffff4d 1.3px, transparent 1.8px)",
          backgroundSize: "22px 22px",
          maskImage: "radial-gradient(ellipse 70% 90% at 78% 55%, #000 10%, transparent 75%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 45% 55% at 80% 100%, ${purple}4d, transparent 70%), radial-gradient(ellipse 30% 40% at 95% 20%, #ff659e26, transparent 70%)`,
        }}
      />
    </>
  );
}

function TitleBar({ name, status }: { name: string; status: string }) {
  return (
    <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-3 text-[12px] text-muted-foreground">
      <span className="size-2.5 rounded-full bg-white/15" />
      <span className="size-2.5 rounded-full bg-white/15" />
      <span className="size-2.5 rounded-full bg-white/15" />
      <span className="ml-3 font-mono">{name}</span>
      <span className="ml-auto flex items-center gap-1.5">
        <span className="size-1.5 rounded-full bg-[#a4e936]" />
        {status}
      </span>
    </div>
  );
}

function Steps({ steps }: { steps: [id: string, title: string, meta: string][] }) {
  return (
    <StepList aria-label="Agent steps">
      {steps.map(([id, title, meta]) => (
        <Step key={id} status="complete" kind="tool">
          <StepListItem value={id} render={<StepTrigger />}>
            <StepIcon />
            <StepTitle>{title}</StepTitle>
            <StepMeta>{meta}</StepMeta>
          </StepListItem>
        </Step>
      ))}
    </StepList>
  );
}

function Ask({ text }: { text: string }) {
  return (
    <Message messageRole="user" text={text}>
      <MessageContent>{text}</MessageContent>
    </Message>
  );
}

const approval: Approval = { approvalId: "push", generation: 1, state: "requested" };
const noop = () => {};
const ESC = "\x1b";
const testOutput = [
  `${ESC}[32m✓${ESC}[0m checkout.test.ts ${ESC}[90m(14 tests)${ESC}[0m`,
  `${ESC}[1;32mTests: 23 passed${ESC}[0m, 23 total`,
].join("\n");

function AgentWindow() {
  return (
    <>
      <TitleBar name="fix-flaky-checkout" status="Working · 42s" />
      <div className="flex flex-col gap-3 p-5 pb-9 text-[14px]">
        <Ask text="The checkout test is flaky. Fix it and open a PR." />
        <Steps
          steps={[
            ["read", "Read checkout.test.ts", "1s"],
            ["find", "Found a race in the retry timer", "4s"],
            ["edit", "Edited src/cart/retry.ts", "2s"],
          ]}
        />
        <Terminal command="npm test" output={testOutput} exitCode={0} durationSeconds={3.1} defaultOpen />
        <p>
          <StreamingText text="All 23 tests pass. The timer now waits for the cart to" caret />
        </p>
        <div className="relative">
          <Confirmation
            label="Push and open a pull request?"
            approval={approval}
            onApprove={noop}
            onDeny={noop}
          />
          <AgentCursor />
        </div>
      </div>
    </>
  );
}

/** The agent's pointer, labelled, resting on Approve: the agent works the same controls a person does. */
function AgentCursor() {
  return (
    <div className="pointer-events-none absolute flex flex-col items-start" style={{ left: 46, bottom: -28 }}>
      <svg width="22" height="24" viewBox="0 0 22 24" aria-hidden className="drop-shadow-[0_2px_4px_#0008]">
        <path
          d="M2 2l17 8.5-7.4 2-3.6 7.2z"
          fill={purple}
          stroke="#fff"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      <span
        className="-mt-1 ml-3 rounded-full px-2.5 py-1 text-[12px] font-medium text-white"
        style={{ background: purple }}
      >
        Your agent
      </span>
    </div>
  );
}

const plan = `A quiet weekend in Alfama fits your budget, with about €46 to spare.

| Item | Cost |
| :--- | ---: |
| Flights for two | €280 |
| Two nights in Alfama | €300 |
| Food and trams | €174 |`;

function ChatWindow() {
  return (
    <>
      <TitleBar name="weekend-in-lisbon" status="Done · 9s" />
      <div className="flex flex-col gap-3 p-5 text-[14px]">
        <Ask text="Plan a quiet weekend in Lisbon for two in May, under €800." />
        <Steps
          steps={[
            ["flights", "Searched flights for May 16–18", "1s"],
            ["hotels", "Compared 6 hotels in Alfama", "3s"],
            ["forecast", "Checked the forecast", "1s"],
          ]}
        />
        <Markdown source={plan} />
      </div>
    </>
  );
}

function ChartsWindow() {
  return (
    <>
      <TitleBar name="store-dashboard" status="Live" />
      <div className="grid grid-cols-2 gap-3 p-4 [zoom:0.72]">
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
    </>
  );
}
