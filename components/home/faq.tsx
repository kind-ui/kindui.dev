import { links } from "@/lib/links";

const code = "rounded bg-muted px-1 py-0.5 font-mono text-[0.9em] text-foreground";

export function Faq({ agentCount, chartCount }: { agentCount: number; chartCount: number }) {
  const questions: { question: string; answer: React.ReactNode }[] = [
    {
      question: "What is Kind UI?",
      answer: `Two open-source component libraries. Agent UI has ${agentCount} agent interface components, like conversations, tool calls, approvals, plans and diffs, built on UI SDK. Charts has ${chartCount} React charts, built on Recharts and Motion.`,
    },
    {
      question: "Is it free?",
      answer: "Yes. Both libraries are MIT-licensed, for personal and commercial work.",
    },
    {
      question: "Which frameworks does it support?",
      answer:
        "Every Agent UI component ships for React 19, Vue 3.5 and later, Svelte 5.33 and later, Solid 2, and Web Components. Charts is for React.",
    },
    {
      question: "How do I install a component?",
      answer: (
        <>
          Run <code className={code}>npx shadcn@latest add @kind-ui/conversation</code> to copy its source
          into your project, where it's yours to edit. Add <code className={code}>-vue</code>,{" "}
          <code className={code}>-svelte</code>, <code className={code}>-solid</code> or{" "}
          <code className={code}>-web</code> to the name for the other frameworks. Or install the npm package,{" "}
          <code className={code}>@kind-ui/agent-ui</code> or <code className={code}>@kind-ui/charts</code>.
        </>
      ),
    },
    {
      question: "Does it work with the AI SDK?",
      answer: (
        <>
          Yes. The adapter in <code className={code}>@kind-ui/agent-ui/adapters/ai-sdk</code> turns the AI
          SDK's messages, tool calls and chat status into what the components take, and sends approval
          decisions back. Your backend and model stay your own.
        </>
      ),
    },
    {
      question: "Can my coding agent use it?",
      answer: (
        <>
          Yes. Point it at the{" "}
          <a href={links.agentUiLlms} className="text-foreground underline underline-offset-4">
            Agent UI llms.txt
          </a>{" "}
          or the{" "}
          <a href={links.llms} className="text-foreground underline underline-offset-4">
            Charts llms.txt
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
