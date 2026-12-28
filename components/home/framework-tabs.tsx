"use client";
import { Tabs, TabsList, TabsPanel, TabsTab } from "@ui-sdk/react/tabs";
import type { SimpleIcon } from "simple-icons";
import { BrandIcon } from "./brand-icon";

export function FrameworkTabs({
  tabs,
}: {
  tabs: { name: string; icon: SimpleIcon; file: string; code: React.ReactNode }[];
}) {
  return (
    <Tabs defaultValue={tabs[0].name} className="rounded-[28px] bg-tile p-2 sm:p-3">
      <TabsList
        aria-label="Framework"
        className="flex gap-1 overflow-x-auto p-1 [mask-image:linear-gradient(to_right,#000_85%,transparent)] [scrollbar-width:none] sm:[mask-image:none]"
      >
        {tabs.map(({ name, icon }) => (
          <TabsTab
            key={name}
            value={name}
            className="inline-flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-[14px] text-muted-foreground transition-colors hover:text-foreground aria-selected:bg-background aria-selected:text-foreground aria-selected:shadow-[0_1px_3px_#0000000f]"
          >
            <BrandIcon icon={icon} className="size-3.5" />
            {name}
          </TabsTab>
        ))}
      </TabsList>
      {tabs.map(({ name, file, code }) => (
        <TabsPanel
          key={name}
          value={name}
          keepMounted
          className="mt-2 overflow-hidden rounded-[20px] bg-background"
        >
          <p className="border-b border-border px-5 py-3 font-mono text-[13px] text-muted-foreground">
            {file}
          </p>
          <div className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed [&_pre]:bg-transparent!">
            {code}
          </div>
        </TabsPanel>
      ))}
    </Tabs>
  );
}
