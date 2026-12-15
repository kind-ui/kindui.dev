import type { TestSuite, ToolCall } from "@kind-ui/agent-ui";
import { siPostgresql, siSupabase } from "simple-icons";
import {
  ContextMeter,
  ContextMeterBar,
  ContextMeterDescription,
  ContextMeterRows,
  ContextMeterTitle,
} from "@/components/ui/context-meter";
import { InlineCitation } from "@/components/ui/inline-citation";
import { Message, MessageContent } from "@/components/ui/message";
import { Sources } from "@/components/ui/sources";
import { Subagent } from "@/components/ui/subagent";
import { TestResults } from "@/components/ui/test-results";
import { Tool } from "@/components/ui/tool";
import { brandImage } from "./brand-icon";

const rowSecurity = [
  {
    id: "postgres",
    title: "Row security policies",
    url: "https://www.postgresql.org/docs/current/ddl-rowsecurity.html",
    favicon: brandImage(siPostgresql),
    snippet: "Policies restrict, per user, which rows normal queries return or change.",
  },
  {
    id: "supabase",
    title: "Row Level Security",
    url: "https://supabase.com/docs/guides/database/postgres/row-level-security",
    favicon: brandImage(siSupabase),
    snippet: "Enable it on every table in an exposed schema.",
  },
];

export function DatabaseSources() {
  return <Sources sources={rowSecurity} defaultOpen className="w-full" />;
}

const carryOver = [
  {
    id: "handbook",
    title: "Employee handbook, 4.2 Time off",
    url: "https://handbook.example.com/time-off#carry-over",
    snippet: "Up to five unused days move to the next year and expire on March 31.",
  },
];
const payout = [
  {
    id: "leaving",
    title: "Leaving the company",
    url: "https://handbook.example.com/leaving#final-pay",
    snippet: "Unused days are paid out in your final paycheck.",
  },
];

export function PolicyAnswer() {
  return (
    <Message aria-label="Assistant message" messageRole="assistant" className="w-full">
      <MessageContent>
        <p>
          Up to five unused vacation days carry over, and they expire on March 31{" "}
          <InlineCitation sources={carryOver} label="1" />. If you leave before then, they're paid out in your
          final{" "}
          <span className="whitespace-nowrap">
            paycheck <InlineCitation sources={payout} label="2" />.
          </span>
        </p>
      </MessageContent>
    </Message>
  );
}

const research: ToolCall[] = [
  {
    toolCallId: "search",
    name: "web_search",
    title: "Searched for “EU e-bike subsidies 2026”",
    dynamic: false,
    input: { state: "ready", value: { query: "EU e-bike subsidies 2026" } },
    output: { state: "available", value: { results: 8 } },
  },
  {
    toolCallId: "read",
    name: "read_page",
    title: "Read 4 government pages",
    dynamic: false,
    input: { state: "ready", value: { pages: 4 } },
    output: { state: "available", value: "ok" },
  },
];

export function ResearchSubagent() {
  return (
    <Subagent
      className="w-full"
      agentName="Market researcher"
      status="complete"
      durationSeconds={38}
      defaultOpen
      result="France, Germany and Italy offer **€300 to €500** per e-bike in 2026; Italy's scheme ends in June."
    >
      {research.map((call) => (
        <Tool key={call.toolCallId} call={call} />
      ))}
    </Subagent>
  );
}

const checks: TestSuite[] = [
  {
    id: "checkout",
    name: "checkout.test.ts",
    tests: [
      { id: "card", name: "pays by card", status: "pass", durationMs: 48 },
      {
        id: "coupon",
        name: "applies a coupon after tax",
        status: "fail",
        durationMs: 21,
        error: {
          message: "AssertionError: expected 1799, got 1800",
          stack: `AssertionError: expected 1799, got 1800
    at Context.<anonymous> (/app/test/checkout.test.ts:84:27)`,
        },
      },
      { id: "wallet", name: "pays with a saved wallet", status: "skip" },
    ],
  },
  {
    id: "cart",
    name: "cart.test.ts",
    tests: [{ id: "total", name: "rounds the total to the cent", status: "pass", durationMs: 4 }],
  },
];

export function CheckoutTests() {
  return <TestResults suites={checks} defaultOpen className="w-full" />;
}

export function SessionUsage() {
  return (
    <ContextMeter
      layout="inline"
      used={84_200}
      total={200_000}
      usage={{ input: 61_000, output: 14_600, reasoning: 8_600, cached: 32_000 }}
      cost={0.61}
    >
      {/* The tile isn't a page section, so its title is text, not the default h2. */}
      <ContextMeterTitle render={<p />} />
      <ContextMeterDescription />
      <ContextMeterBar />
      <ContextMeterRows />
    </ContextMeter>
  );
}
