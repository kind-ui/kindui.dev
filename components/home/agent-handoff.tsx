import { links } from "@/lib/links";
import { CopyCommand } from "./copy-command";
import { HandoffSession } from "./handoff-session";

const stepsFor = (agentCount: number) => [
  {
    number: "1",
    title: "Add the skill",
    body: `Your coding agent learns all ${agentCount} components, the shadcn registry, the AI SDK adapter, and how to ask a person before a risky action.`,
    command: "npx skills add kind-ui/agent-ui --skill agent-ui",
  },
  {
    number: "2",
    title: "Ask for the screen you need",
    body: "Describe it in your own words. The agent picks the components and the framework layer that fit.",
  },
  {
    number: "3",
    title: "It installs and wires them up",
    body: "Each component copies into components/ui with the shadcn CLI, as source you own, then the agent connects it to your chat.",
    command: "npx shadcn@latest add @kind-ui/conversation",
  },
];

export function AgentHandoff({ agentCount }: { agentCount: number }) {
  const steps = stepsFor(agentCount);
  return (
    <section
      aria-labelledby="handoff-title"
      className="mx-auto grid max-w-[1392px] grid-cols-[minmax(0,1fr)] items-center gap-10 px-3 pt-32 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16"
    >
      <div className="px-2 lg:pl-8">
        <h2
          id="handoff-title"
          className="max-w-[520px] text-[clamp(32px,3.8vw,48px)] leading-[1.08] font-medium tracking-[-0.045em] text-balance"
        >
          Hand it to your coding agent.
        </h2>
        <p className="mt-4 max-w-[520px] text-[17px] leading-relaxed text-muted-foreground">
          Agent UI comes with a skill for coding agents like Claude Code, Codex and Copilot, so they build
          with it the way its docs do.
        </p>
        <ol className="mt-10 flex max-w-[520px] flex-col gap-7">
          {steps.map((step) => (
            <li key={step.number} className="grid grid-cols-[28px_minmax(0,1fr)] gap-x-4">
              <span
                aria-hidden
                className="grid size-7 place-items-center rounded-full bg-muted font-mono text-[13px] text-muted-foreground"
              >
                {step.number}
              </span>
              <div>
                <h3 className="text-[17px] font-medium tracking-[-0.01em]">{step.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{step.body}</p>
                {step.command && <CopyCommand command={step.command} className="mt-3" />}
              </div>
            </li>
          ))}
        </ol>
        <a
          href={links.agents}
          className="mt-8 ml-11 inline-block text-[15px] underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
        >
          Using Kind UI with coding agents
        </a>
      </div>
      <div className="rounded-[28px] bg-tile p-4 sm:p-8">
        <HandoffSession />
      </div>
    </section>
  );
}
