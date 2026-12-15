"use client";
import { Check, Copy } from "lucide-react";
import { Fragment } from "react";
import { useCopy } from "@/lib/use-copy";

export function CopyCommand({ command, className = "" }: { command: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <div
      className={`flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background py-1.5 pr-1.5 pl-3.5 font-mono text-[13px] ${className}`}
    >
      <span aria-hidden className="select-none self-start py-1.5 text-muted-foreground">
        $
      </span>
      <code className="min-w-0 flex-1 py-1.5">
        {command.split(" ").map((word, index) => (
          // Wraps only between words: `@kind-ui/name` would otherwise break after its hyphen.
          // biome-ignore lint/suspicious/noArrayIndexKey: the words never move.
          <Fragment key={index}>
            {index > 0 && " "}
            <span className="whitespace-nowrap">{word}</span>
          </Fragment>
        ))}
      </code>
      <button
        type="button"
        onClick={() => copy(command)}
        aria-label={copied ? "Copied" : `Copy ${command}`}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      </button>
    </div>
  );
}
