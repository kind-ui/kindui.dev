"use client";
import { frameworks } from "@/lib/framework";
import { useFramework } from "@/lib/use-framework";
import { FrameworkLogo } from "./framework-logo";

export function WorksIn() {
  const [framework] = useFramework();
  return (
    <div className="mt-5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
      <span className="mr-1">Works in</span>
      {frameworks.map(({ name }) => (
        <span
          key={name}
          className={`inline-flex items-center whitespace-nowrap gap-1.5 rounded-full border px-3 py-1.5 text-xs ${name === framework ? "border-foreground/22 bg-accent text-foreground" : "border-border bg-background/70"}`}
        >
          <FrameworkLogo name={name} className="size-3.5 shrink-0" />
          {name}
        </span>
      ))}
    </div>
  );
}
