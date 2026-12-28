"use client";
import { MODEL_MARKS, type SvgIcon, svgIconBody } from "@kind-ui/agent-ui/core";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { siClaude, siOpencode } from "simple-icons";
import { BrandIcon } from "./brand-icon";

function Mark({ icon, id }: { icon: SvgIcon; id: string }) {
  return (
    <svg
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      className="size-4"
      fill="currentColor"
      aria-hidden
      // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is Agent UI's own constant marks.
      dangerouslySetInnerHTML={{ __html: svgIconBody(icon, id) }}
    />
  );
}

const updates = [
  {
    agent: "Claude Code",
    mark: <BrandIcon icon={siClaude} />,
    did: (
      <>
        ran <code>npm test</code>
      </>
    ),
    result: "12 passed",
    tone: "text-[#22a06b]",
  },
  {
    agent: "Codex",
    mark: <Mark icon={MODEL_MARKS.gpt} id="ticker-codex" />,
    did: <>edited 3 files</>,
    result: "+17 −1",
    tone: "text-muted-foreground",
  },
  {
    agent: "Grok Build",
    mark: <Mark icon={MODEL_MARKS.grok} id="ticker-grok" />,
    did: (
      <>
        wants to run <code>git push</code>
      </>
    ),
    result: "Approve?",
    tone: "text-[#d97706]",
  },
  {
    agent: "OpenCode",
    mark: <BrandIcon icon={siOpencode} />,
    did: <>is working through its plan</>,
    result: "2 of 4",
    tone: "text-muted-foreground",
  },
  {
    agent: "Gemini",
    mark: <Mark icon={MODEL_MARKS.gemini} id="ticker-gemini" />,
    did: <>answered</>,
    result: "3.2K tokens · $0.01",
    tone: "text-muted-foreground",
  },
];

/** A pill over the headline that cycles through what agents are doing, one update every few seconds. */
export function AgentTicker() {
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = setInterval(() => setIndex((current) => (current + 1) % updates.length), 2600);
    return () => clearInterval(timer);
  }, [reducedMotion]);

  const update = updates[index];
  return (
    <div className="mx-auto mb-8 flex h-10 w-fit items-center overflow-hidden rounded-full border border-border bg-background px-4 text-[14px] shadow-[0_1px_3px_#0000000d] [&_code]:font-mono [&_code]:text-[0.92em]">
      <span aria-hidden className="mr-3 size-1.5 animate-pulse rounded-full bg-[#22a06b]" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={update.agent}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="flex items-center gap-2 whitespace-nowrap"
        >
          {update.mark}
          <span className="font-medium">{update.agent}</span>
          <span className="text-muted-foreground">{update.did}</span>
          <span className={update.tone}>· {update.result}</span>
        </motion.span>
      </AnimatePresence>
    </div>
  );
}
