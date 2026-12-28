"use client";
import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { useCopy } from "@/lib/use-copy";

const prefix = "npx shadcn@latest add @kind-ui/";
const letters = "abcdefghijklmnopqrstuvwxyz-";
const holdMs = 2600;
const stepMs = 32;

/**
 * The install command, with its component name flipping through `names` like a departure board. Copy takes the name
 * on show. Hovering or focusing it holds the name; reduced motion keeps the first.
 */
export function FlipCommand({ names, className = "" }: { names: string[]; className?: string }) {
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(names[0]);
  const [held, setHeld] = useState(false);
  const { copied, copy } = useCopy();
  const name = names[index];

  // Restarts after each flip, so every name holds for the same time.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `index` restarts the timer.
  useEffect(() => {
    if (held || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % names.length), holdMs);
    return () => window.clearTimeout(timer);
  }, [held, index, names.length]);

  // Each letter spins through random ones and locks a step after the one before it.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(name);
      return;
    }
    let step = 0;
    const timer = window.setInterval(() => {
      step += 1;
      setShown(
        [...name]
          .map((char, at) => (step >= at + 3 ? char : letters[Math.floor(Math.random() * letters.length)]))
          .join(""),
      );
      if (step >= name.length + 3) window.clearInterval(timer);
    }, stepMs);
    return () => window.clearInterval(timer);
  }, [name]);

  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: hover only pauses the flipping; nothing depends on it.
    <div
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
      className={`flex min-w-0 items-center gap-2 rounded-xl border border-border bg-background py-1.5 pr-1.5 pl-3.5 font-mono text-[13px] ${className}`}
    >
      <span aria-hidden className="select-none text-muted-foreground">
        $
      </span>
      <code className="min-w-0 flex-1 py-1.5">
        {prefix}
        <span aria-hidden className="flip-name whitespace-nowrap">
          {shown}
        </span>
        <span className="sr-only">{name}</span>
      </code>
      <button
        type="button"
        onClick={() => copy(`${prefix}${name}`)}
        aria-label={copied ? "Copied" : `Copy the ${name} install command`}
        className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        {copied ? <Check className="size-3.5" aria-hidden /> : <Copy className="size-3.5" aria-hidden />}
      </button>
    </div>
  );
}
