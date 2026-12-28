"use client";
import { ArrowRight } from "lucide-react";
import { Plan } from "@/components/ui/plan";
import { Terminal } from "@/components/ui/terminal";
import { usePlayback } from "./use-playback";

// One harness run as the AI SDK streams it: a todo list, then a command and its result.
const rawParts = `{
  "type": "tool-TodoWrite",
  "state": "output-available",
  "input": { "todos": [
    { "content": "Find the slow coupon lookup", "status": "completed" },
    { "content": "Look the coupon up once", "status": "completed" },
    { "content": "Run the checkout tests", "status": "in_progress" }
  ] }
},
{
  "type": "tool-bash",
  "state": "output-available",
  "input": { "command": "npm test checkout" },
  "output": { "stdout": "✓ applies a coupon on mobile (212 ms)\\n✓ pays by card (46 ms)\\n\\nTests: 12 passed, 12 total", "exitCode": 0 }
}`;

const lines = rawParts.split("\n");

const todos = [
  { id: "find", title: "Find the slow coupon lookup" },
  { id: "fix", title: "Look the coupon up once" },
  { id: "test", title: "Run the checkout tests" },
];

const ESC = "\x1b";
const output = [
  `${ESC}[32m✓${ESC}[0m applies a coupon on mobile ${ESC}[90m(212 ms)${ESC}[0m`,
  `${ESC}[32m✓${ESC}[0m pays by card ${ESC}[90m(46 ms)${ESC}[0m`,
  "",
  `${ESC}[1;32mTests: 12 passed${ESC}[0m, 12 total`,
].join("\n");

/** The raw tool parts typing out on the left, and the same run rendered on the right once they've arrived. */
export function RawToRendered() {
  const { ref, frame, done } = usePlayback(lines.length + 1, 70);
  const planShown = frame >= 10;
  return (
    <div
      ref={ref}
      className="grid grid-cols-[minmax(0,1fr)] items-stretch gap-3 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
    >
      <figure className="flex min-h-[420px] flex-col overflow-hidden rounded-[24px] bg-[#0b0b0c] text-[#d4d4d4] ring-1 ring-white/10">
        <figcaption className="border-b border-white/10 px-5 py-3 font-mono text-[12px] text-white/50">
          What the AI SDK streams
        </figcaption>
        <pre className="flex-1 overflow-hidden px-5 py-4 font-mono text-[12px] leading-[1.7] whitespace-pre-wrap opacity-80">
          {lines.slice(0, frame).join("\n")}
          {!done && (
            <span className="ml-0.5 inline-block h-3.5 w-1.5 animate-pulse bg-white/60 align-middle" />
          )}
        </pre>
      </figure>
      <div aria-hidden className="grid place-items-center">
        <span className="flex items-center gap-2 rounded-full bg-foreground px-3.5 py-1.5 text-[13px] font-medium text-background lg:flex-col lg:px-2 lg:py-3">
          Agent UI
          <ArrowRight className="size-4 rotate-90 lg:rotate-0" />
        </span>
      </div>
      <figure className="flex min-h-[420px] flex-col overflow-hidden rounded-[24px] bg-background ring-1 ring-border">
        <figcaption className="border-b border-border px-5 py-3 font-mono text-[12px] text-muted-foreground">
          What your users see
        </figcaption>
        <div className="flex flex-1 flex-col gap-3 px-5 py-4">
          <div className={planShown ? undefined : "invisible"}>
            <Plan
              label="Fix the checkout timeout"
              status={done ? "complete" : "running"}
              defaultOpen
              autoOpen="never"
              items={todos.map((todo, index) => ({
                ...todo,
                status: index < 2 || done ? "complete" : "running",
              }))}
            />
          </div>
          <div className={done ? undefined : "invisible"}>
            <Terminal
              command="npm test checkout"
              output={output}
              exitCode={0}
              durationSeconds={3}
              defaultOpen
              autoOpen="never"
            />
          </div>
        </div>
      </figure>
    </div>
  );
}
