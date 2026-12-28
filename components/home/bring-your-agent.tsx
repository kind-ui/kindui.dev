import { MODEL_MARKS, svgIconBody } from "@kind-ui/agent-ui/core";
import { Fragment } from "react";
import { siClaude, siCursor, siOpencode } from "simple-icons";
import { links } from "@/lib/links";
import { BrandIcon } from "./brand-icon";
import { RawToRendered } from "./raw-to-rendered";

const markClass = "mx-[0.12em] inline size-[0.8em] align-[-0.08em]";

const harnesses = [
  { name: "Claude Code", mark: <BrandIcon icon={siClaude} className={markClass} /> },
  {
    name: "Codex",
    mark: (
      <svg
        viewBox={`0 0 ${MODEL_MARKS.gpt.width} ${MODEL_MARKS.gpt.height}`}
        className={markClass}
        fill="currentColor"
        aria-hidden
        // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is Agent UI's own constant mark.
        dangerouslySetInnerHTML={{ __html: svgIconBody(MODEL_MARKS.gpt, "codex") }}
      />
    ),
  },
  { name: "Cursor", mark: <BrandIcon icon={siCursor} className={markClass} /> },
  { name: "OpenCode", mark: <BrandIcon icon={siOpencode} className={markClass} /> },
];

export function BringYourAgent() {
  return (
    <section aria-labelledby="harness-title" className="mx-auto max-w-[1392px] px-3 pt-32 sm:px-6">
      <div className="mx-auto max-w-[980px] px-2 text-center">
        <h2
          id="harness-title"
          className="text-[clamp(32px,4.6vw,60px)] leading-[1.1] font-medium tracking-[-0.05em] text-balance"
        >
          {harnesses.map(({ name, mark }, index) => (
            <Fragment key={name}>
              <span className="whitespace-nowrap">
                {mark}
                {name}
              </span>
              {index < harnesses.length - 2 ? ", " : index === harnesses.length - 2 ? " or " : ". "}
            </Fragment>
          ))}
          <span className="text-muted-foreground">See what it did.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[600px] text-[17px] leading-relaxed text-muted-foreground">
          Run them through the AI SDK's harnesses and spread{" "}
          <code className="font-mono text-[0.9em] text-foreground">harnessTools()</code> onto the chat. Their
          todo lists, commands and edits show as Plans, Terminals and Diffs.{" "}
          <a href={links.agentUiCodingAgents} className="text-foreground underline underline-offset-4">
            Show a coding agent's work
          </a>
        </p>
      </div>
      <div className="mt-12">
        <RawToRendered />
      </div>
    </section>
  );
}
