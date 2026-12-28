import { links } from "@/lib/links";

const code = "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground";

export function Faq({ agentCount }: { agentCount: number }) {
  const questions: { question: string; answer: React.ReactNode }[] = [
    {
      question: "What is Agent UI?",
      answer: `${agentCount} open-source components for AI chat and agents: conversations, tool calls, plans, terminals, diffs, approvals, questions and costs, in React, Vue, Svelte, Solid and Web Components. The source goes in your repo with the shadcn CLI, and it works with the AI SDK. Built on UI SDK, MIT-licensed.`,
    },
    {
      question: "Is it free?",
      answer: "Yes. Agent UI is MIT-licensed, for personal and commercial work.",
    },
    {
      question: "Which frameworks does it support?",
      answer:
        "Every component ships for React 19, Vue 3.5 and later, Svelte 5.33 and later, Solid 2, and Web Components, with the same options and keys in each.",
    },
    {
      question: "How do I install it?",
      answer: (
        <>
          Run <code className={code}>npx shadcn@latest add @kind-ui/ai-sdk-chat</code> to copy the chat and
          the components it uses into your project, where they're yours to edit. Add{" "}
          <code className={code}>-vue</code>, <code className={code}>-svelte</code>,{" "}
          <code className={code}>-solid</code> or <code className={code}>-web</code> to the name for the other
          frameworks. Or install the npm package, <code className={code}>@kind-ui/agent-ui</code>.
        </>
      ),
    },
    {
      question: "Does it work with the AI SDK?",
      answer: (
        <>
          Yes. Pass the AI SDK's chat to <code className={code}>ChatConversation</code> and{" "}
          <code className={code}>ChatComposer</code> and they render its messages, reasoning and tool calls,
          and wire Send, Stop, Retry and approvals to it. Your route and model stay your own.
        </>
      ),
    },
    {
      question: "Does it work with Claude Code or Codex?",
      answer: (
        <>
          Yes, through the AI SDK's harnesses for Claude Code, Codex, Grok Build and OpenCode. Spread{" "}
          <code className={code}>harnessTools()</code> onto <code className={code}>ChatConversation</code> and
          the agent's todo lists show as a Plan, its edits as a Diff and its commands as a Terminal.{" "}
          <code className={code}>HarnessAgent</code> is experimental in the AI SDK.{" "}
          <a href={links.agentUiCodingAgents} className="text-foreground underline underline-offset-4">
            Show a coding agent's work
          </a>
          .
        </>
      ),
    },
    {
      question: "Does it support MCP?",
      answer:
        "Yes. Tool Frame shows an MCP Apps view in a sandboxed frame and asks a person before the view calls a tool, sends a message or opens a link. Question renders MCP elicitation requests as forms, and Connectors lists your MCP servers with a switch for each tool.",
    },
    {
      question: "Can my coding agent build with it?",
      answer: (
        <>
          Yes. Point it at the{" "}
          <a href={links.agentUiLlms} className="text-foreground underline underline-offset-4">
            Agent UI llms.txt
          </a>
          , or add the Agent UI skill with{" "}
          <code className={code}>npx skills add kind-ui/agent-ui --skill agent-ui</code>.
        </>
      ),
    },
    {
      question: "How do I theme it?",
      answer: (
        <>
          Set CSS variables like <code className={code}>--kind-color-accent</code> and{" "}
          <code className={code}>--kind-radius</code> in your stylesheet. Colors are light and dark pairs, so
          dark mode follows your page's <code className={code}>color-scheme</code>.
        </>
      ),
    },
  ];

  return (
    <section aria-labelledby="faq-title" className="mx-auto max-w-[760px] px-5 pt-32 sm:px-9">
      <h2
        id="faq-title"
        className="text-center text-[clamp(32px,3.8vw,48px)] font-medium tracking-[-0.045em]"
      >
        Questions
      </h2>
      <div className="mt-12 border-t border-border">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group border-b border-border">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] tracking-[-0.01em] [&::-webkit-details-marker]:hidden">
              <h3>{question}</h3>
              <span
                aria-hidden
                className="text-xl leading-none text-muted-foreground transition-transform group-open:rotate-45"
              >
                +
              </span>
            </summary>
            <p className="max-w-[640px] pb-6 text-[15px] leading-relaxed text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
