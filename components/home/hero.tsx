import { Fragment } from "react";
import { frameworks } from "@/lib/framework";
import { links } from "@/lib/links";
import { FlipCommand } from "./flip-command";
import { UiSdkLogo } from "./ui-sdk-logo";

export function Hero({ agentCount }: { agentCount: number }) {
  return (
    <section aria-labelledby="hero-title" className="px-5 pt-12 pb-14 text-center sm:pt-20 sm:pb-16">
      <h1
        id="hero-title"
        className="mx-auto max-w-[900px] text-[clamp(36px,6vw,76px)] leading-[1.04] text-balance font-medium tracking-[-0.055em]"
      >
        Agent interface components for every framework.
      </h1>
      <p className="mx-auto mt-6 max-w-[640px] text-[17px] leading-relaxed text-balance text-muted-foreground">
        {agentCount} open-source components for chat, tool calls, approvals and plans, in{" "}
        {frameworks.map(({ name, icon }, index) => (
          <Fragment key={name}>
            <span className="whitespace-nowrap text-foreground">
              <svg
                viewBox="0 0 24 24"
                className="mr-1 inline size-[1em] align-[-0.15em]"
                fill={`#${icon.hex}`}
                aria-hidden
              >
                <path d={icon.path} />
              </svg>
              {name}
            </span>
            {index < frameworks.length - 2 ? ", " : index === frameworks.length - 2 ? " and " : ""}
          </Fragment>
        ))}
        . Built on{" "}
        <a href={links.uiSdk} className="text-foreground transition-opacity hover:opacity-70">
          <UiSdkLogo className="align-[-0.06em]" />
        </a>
        .
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-2 text-[15px]">
        <a
          href="#components"
          className="rounded-full bg-foreground px-5 py-2.5 font-medium text-background transition-opacity hover:opacity-85"
        >
          Browse components
        </a>
        <a
          href={links.docs}
          className="rounded-full bg-muted px-5 py-2.5 font-medium transition-colors hover:bg-accent"
        >
          Read the docs
        </a>
      </div>
      <FlipCommand
        names={["conversation", "composer", "confirmation", "plan", "diff", "terminal", "tool", "reasoning"]}
        className="mx-auto mt-6 max-w-[440px] text-left"
      />
    </section>
  );
}
