"use client";
import { ArrowUpRight } from "lucide-react";
import { useInView } from "motion/react";
import dynamic from "next/dynamic";
import { type ComponentType, useRef } from "react";
import { Reveal } from "@/components/reveal";
import { docsHref } from "./data";

const tiles: { name: string; slug: string; Example: ComponentType; wide?: boolean; hint: string }[] = [
  {
    name: "Conversation",
    slug: "conversation",
    Example: dynamic(() => import("@/examples/conversation/basic")),
    wide: true,
    hint: "Scroll up, then press Jump to latest.",
  },
  {
    name: "Plan",
    slug: "plan",
    Example: dynamic(() => import("@/examples/plan/basic")),
    hint: "Press Accept plan.",
  },
  {
    name: "Thread List",
    slug: "thread-list",
    Example: dynamic(() => import("@/examples/thread-list/basic")),
    hint: "Press a chat's More button to rename, pin or delete it.",
  },
  {
    name: "Sidebar",
    slug: "sidebar",
    Example: dynamic(() => import("@/examples/sidebar/basic")),
    wide: true,
    hint: "Open a chat, or press Hide Chats.",
  },
  {
    name: "Message",
    slug: "message",
    Example: dynamic(() => import("@/examples/message/basic")),
    wide: true,
    hint: "Press Edit on the question, or Regenerate on the reply.",
  },
  {
    name: "Streaming Text",
    slug: "streaming-text",
    Example: dynamic(() => import("@/examples/streaming-text/basic")),
    hint: "Words fade in as the reply streams.",
  },
  {
    name: "Loader",
    slug: "loader",
    Example: dynamic(() => import("@/examples/loader/basic")),
    hint: "The dots flow while the conversation loads.",
  },
  {
    name: "Reasoning",
    slug: "reasoning",
    Example: dynamic(() => import("@/examples/reasoning/basic")),
    hint: "Press Thought for 4 s.",
  },
  {
    name: "Connection Status",
    slug: "connection-status",
    Example: dynamic(() => import("@/examples/connection-status/basic")),
    hint: "Press Offline, then Retry.",
  },
  {
    name: "Markdown",
    slug: "markdown",
    Example: dynamic(() => import("@/examples/markdown/basic")),
    wide: true,
    hint: "Press copy or wrap above the code or the table.",
  },
  {
    name: "Guardrail Notice",
    slug: "guardrail-notice",
    Example: dynamic(() => import("@/examples/guardrail-notice/basic")),
    hint: "Press Why? to read the policy.",
  },
  {
    name: "Composer",
    slug: "composer",
    Example: dynamic(() => import("@/examples/composer/full")),
    wide: true,
    hint: "Try the model, approval and dictation controls.",
  },
  {
    name: "Attachments",
    slug: "attachments",
    Example: dynamic(() => import("@/examples/attachments/basic")),
    hint: "Tab to the chips, then press Delete.",
  },
  {
    name: "Share Dialog",
    slug: "share-dialog",
    Example: dynamic(() => import("@/examples/share-dialog/basic")),
    wide: true,
    hint: "Press Share, pick Anyone with the link, then Create link.",
  },
  {
    name: "Question",
    slug: "question",
    Example: dynamic(() => import("@/examples/question/basic")),
    hint: "Answer, then press Submit.",
  },
  {
    name: "Generated Image",
    slug: "generated-image",
    Example: dynamic(() => import("@/examples/generated-image/basic")),
    wide: true,
    hint: "Watch it sharpen, then press it to view it full size.",
  },
  {
    name: "Inline Citation",
    slug: "inline-citation",
    Example: dynamic(() => import("@/examples/inline-citation/basic")),
    hint: "Rest the pointer on 1 or 2.",
  },
  {
    name: "Dictation",
    slug: "dictation",
    Example: dynamic(() => import("@/examples/dictation/basic")),
    hint: "Press the mic, then Stop.",
  },
  {
    name: "Document",
    slug: "document",
    Example: dynamic(() => import("@/examples/document/basic")),
    wide: true,
    hint: "Press Show more, or Copy.",
  },
];

export function ComponentsGrid() {
  return (
    <div>
      <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-3 sm:gap-4 md:grid-cols-3">
        {tiles.map(({ name, slug, Example, wide, hint }, index) => (
          <Reveal
            key={slug}
            delay={(index % 3) * 0.06}
            className={wide ? "min-w-0 md:col-span-2" : "min-w-0"}
          >
            <article className="flex h-full min-w-0 flex-col rounded-[22px] border border-[var(--home-border)] bg-[var(--home-bg)] p-5 shadow-[var(--home-tile-shadow)]">
              <h3 className="text-[13px] text-[var(--home-muted-fg)]">
                <a
                  href={docsHref(slug)}
                  className="group inline-flex items-center gap-1 transition-colors hover:text-[var(--home-fg)]"
                >
                  {name}
                  <ArrowUpRight
                    size={12}
                    className="transition-transform group-hover:-translate-y-px group-hover:translate-x-px"
                  />
                </a>
              </h3>
              <LazyExample Example={Example} />
              <p className="text-xs text-[var(--home-muted-fg)]">{hint}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </div>
  );
}

// Each example's code loads once its tile nears the viewport, so the grid doesn't weigh on the first load.
function LazyExample({ Example }: { Example: ComponentType }) {
  const ref = useRef<HTMLDivElement>(null);
  const isNear = useInView(ref, { once: true, margin: "600px 0px" });
  return (
    <div ref={ref} className="flex min-h-40 flex-1 items-center justify-center py-6 [&>*]:w-full">
      {isNear && <Example />}
    </div>
  );
}
