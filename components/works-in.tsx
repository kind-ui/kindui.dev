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
          className={`inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-3 py-1.5 text-xs ${name === framework ? "install-tab-active text-foreground" : ""}`}
        >
          <FrameworkLogo
            name={name}
            className={`size-3.5 shrink-0 ${name === "Solid" ? "dark:fill-[#6c9bd2]" : ""}`}
          />
          {name}
        </span>
      ))}
    </div>
  );
}
