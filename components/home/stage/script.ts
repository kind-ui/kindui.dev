import type { DiffFile, StepStatus } from "@kind-ui/agent-ui";

export const question = "Checkout times out on mobile when a coupon is applied. Find out why and fix it.";

const ESC = "\x1b";
const failing = [
  `${ESC}[1m> shop@2.4.0 test checkout${ESC}[0m`,
  `${ESC}[31m✗${ESC}[0m applies a coupon on mobile ${ESC}[90m(timed out after 10000 ms)${ESC}[0m`,
  `${ESC}[32m✓${ESC}[0m pays by card ${ESC}[90m(48 ms)${ESC}[0m`,
  "",
  `${ESC}[1;31mTests: 1 failed${ESC}[0m, ${ESC}[1;32m11 passed${ESC}[0m, 12 total`,
].join("\n");
const passing = [
  `${ESC}[1m> shop@2.4.0 test checkout${ESC}[0m`,
  `${ESC}[32m✓${ESC}[0m applies a coupon on mobile ${ESC}[90m(212 ms)${ESC}[0m`,
  `${ESC}[32m✓${ESC}[0m pays by card ${ESC}[90m(46 ms)${ESC}[0m`,
  "",
  `${ESC}[1;32mTests: 12 passed${ESC}[0m, 12 total`,
].join("\n");

export const fix: DiffFile = {
  path: "src/checkout/coupons.ts",
  before: `export async function applyCoupon(cart: Cart, code: string) {
  for (const item of cart.items) {
    const coupon = await db.coupons.find({ code });
    item.price = discount(item.price, coupon);
  }
}
`,
  after: `export async function applyCoupon(cart: Cart, code: string) {
  const coupon = await db.coupons.find({ code });
  for (const item of cart.items) {
    item.price = discount(item.price, coupon);
  }
}
`,
};

export const answer = `Fixed. \`applyCoupon\` looked the coupon up once **per cart item**, so a 40-item mobile cart made 40 database calls and hit the 10 second limit. It now looks it up once, and the coupon test passes in 212 ms.

| | Before | After |
| :--- | ---: | ---: |
| Coupon lookups, 40 items | 40 | 1 |
| Coupon test | timed out | 212 ms |
`;

type Step = { id: string; title: string; done: string; start: number; end: number };
const steps: Step[] = [
  { id: "read", title: "Reading src/checkout", done: "Read 6 files in src/checkout", start: 1000, end: 2000 },
  {
    id: "test1",
    title: "Running the checkout tests",
    done: "Ran the checkout tests",
    start: 2000,
    end: 3600,
  },
  { id: "edit", title: "Editing coupons.ts", done: "Edited coupons.ts", start: 3800, end: 5000 },
  {
    id: "test2",
    title: "Running the checkout tests",
    done: "Ran the checkout tests again",
    start: 5200,
    end: 6800,
  },
];

const thinkingFrom = 300;
const streamFrom = 7100;
const charsPerMs = 0.16;
const streamEnd = streamFrom + Math.ceil(answer.length / charsPerMs);
const approvalFrom = streamEnd + 500;

export const scriptEnd = approvalFrom + 300;

export type StageStep = {
  id: string;
  title: string;
  status: StepStatus;
  terminal?: { output: string; exitCode?: number };
  diff?: boolean;
};

export type Frame = {
  thinking: boolean;
  steps: StageStep[];
  text: string;
  streaming: boolean;
  approval: boolean;
  contextUsed: number;
};

/** What the stage shows `t` milliseconds into the script. */
export function frameAt(t: number): Frame {
  const chars = Math.max(0, Math.floor((t - streamFrom) * charsPerMs));
  return {
    thinking: t >= thinkingFrom && t < steps[0].start,
    steps: steps
      .filter((step) => t >= step.start)
      .map(({ id, title, done, end }) => {
        const finished = t >= end;
        const step: StageStep = {
          id,
          title: finished ? done : title,
          status: finished ? "complete" : "running",
        };
        if (id === "test1") step.terminal = finished ? { output: failing, exitCode: 1 } : { output: "" };
        if (id === "test2") step.terminal = finished ? { output: passing, exitCode: 0 } : { output: "" };
        if (id === "edit") step.diff = finished;
        return step;
      }),
    text: answer.slice(0, chars),
    streaming: t >= streamFrom && chars < answer.length,
    approval: t >= approvalFrom,
    contextUsed: Math.round(18_000 + Math.min(t, scriptEnd) * 6.2),
  };
}
