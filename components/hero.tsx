"use client";
import { ArrowRight } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { frameworkNames } from "@/lib/framework";
import { links } from "@/lib/links";
import type { InstallItems } from "@/lib/registry-items";
import { docsHref } from "./agent/data";
import { agentNames, BrandIcon } from "./brand-icon";
import { LeadsDonutChart, OrdersBarChart, RingsTile, TrialsLineChart } from "./charts";
import { CopyPrompt } from "./copy-prompt";
import { FrameworkLogo } from "./framework-logo";
import { Install } from "./install";
import { ease } from "./reveal";
import { RotatingPill } from "./rotating-pill";
import { Stickers } from "./stickers";

type Library = "charts" | "agent";

export function Hero({ installItems }: { installItems: InstallItems }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="relative mx-auto max-w-[1360px] px-5 pt-16 pb-12 text-center sm:pt-[70px] xl:flex xl:min-h-[calc(100svh-84px-150px)] xl:items-center xl:justify-center xl:py-10"
    >
      <Stickers />
      <div className="hero-rise relative">
        <h1
          id="hero-title"
          className="mx-auto max-w-[1100px] text-[clamp(32px,4.2vw,58px)] leading-[1.5] font-medium tracking-[-0.055em]"
        >
          {/* Each sentence lays out on its own, so a rotating pill changing width never reflows another line.
              The spaces between them keep the text readable to crawlers; blocks drop them. */}
          <span className="hero-sentence">
            Ship <LibraryPill label="agent interfaces" icon={<ChatGlyph />} href="#agent-ui" />
          </span>{" "}
          <span className="hero-sentence">
            in <FrameworkPill />
          </span>{" "}
          <span className="hero-sentence">
            that{" "}
            <span className="pill-slot">
              <AgentPill />
            </span>{" "}
            <span className="hero-tail">can operate.</span>
          </span>
        </h1>
        <p className="mx-auto mt-5 max-w-[640px] text-lg leading-snug tracking-[-0.01em] text-muted-foreground">
          Components for every part of an agent's interface, from the chat to its steps, approvals and output,
          built on{" "}
          <a href={links.uiSdk} className="underline underline-offset-4 hover:text-foreground">
            UI SDK
          </a>{" "}
          behaviors.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-2 text-sm">
          <a
            href="#agent-ui"
            className="group inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2.5 font-medium text-background transition-opacity hover:opacity-85"
          >
            Browse components
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </a>
          <CopyPrompt />
        </div>
        <Install items={installItems} />
      </div>
    </section>
  );
}

function LibraryPill({ label, icon, href }: { label: string; icon: React.ReactNode; href: string }) {
  return (
    <a href={href} className="pill">
      <span className="pill-face">
        {icon}
        {label}
      </span>
    </a>
  );
}

function AgentPill() {
  return (
    <RotatingPill
      items={agentNames}
      label="your agents"
      hint="Shows the next agent"
      offset={1300}
      face={(name) => (
        <>
          <BrandIcon name={name} />
          {name}
        </>
      )}
    />
  );
}

function FrameworkPill() {
  return (
    <RotatingPill
      items={frameworkNames}
      label="your framework"
      hint="Shows the next framework"
      face={(name) => (
        <>
          <FrameworkLogo name={name} />
          {name}
        </>
      )}
    />
  );
}

function ChatGlyph() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="pill-icon">
      <path
        d="M4 3.5h16a2.5 2.5 0 0 1 2.5 2.5v9a2.5 2.5 0 0 1-2.5 2.5h-8.2l-4.6 3.6c-.6.5-1.5 0-1.5-.8v-2.8H4A2.5 2.5 0 0 1 1.5 15V6A2.5 2.5 0 0 1 4 3.5Z"
        fill="#9a63f6"
      />
      <circle cx="7.5" cy="10.5" r="1.6" fill="#fff" />
      <circle cx="12" cy="10.5" r="1.6" fill="#fff" />
      <circle cx="16.5" cy="10.5" r="1.6" fill="#fff" />
    </svg>
  );
}

export function Tile({
  title,
  stat,
  note,
  wide,
  children,
}: {
  title: string;
  stat?: string;
  note?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col rounded-[22px] border border-border bg-background/80 p-6 shadow-[inset_0_1px_0_#fff,0_4px_18px_#00000003] backdrop-blur-xl dark:shadow-none ${
        wide ? "md:col-span-2" : ""
      }`}
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[13px] text-muted-foreground">{title}</h3>
        {note && <span className="text-[11px] text-muted-foreground">{note}</span>}
      </div>
      {stat && <p className="mt-1 mb-2 text-[28px] leading-tight font-medium tracking-[-0.04em]">{stat}</p>}
      <div className="flex flex-1 flex-col justify-center">{children}</div>
    </div>
  );
}

export function ChartsGrid() {
  return (
    <>
      <Tile title="Orders this week" stat="665" wide>
        <OrdersBarChart />
      </Tile>
      <Tile title="Daily activity">
        <RingsTile />
      </Tile>
      <Tile title="Leads by channel" stat="351">
        <LeadsDonutChart />
      </Tile>
      <Tile title="Trials and paid plans" stat="260" note="Paid in June" wide>
        <TrialsLineChart />
      </Tile>
    </>
  );
}

const more = {
  charts: {
    names: [
      "Area",
      "Combo",
      "Radar",
      "Radial",
      "Scatter",
      "Heatmap",
      "Waterfall",
      "Sankey",
      "Histogram",
      "Box plot",
    ],
    href: links.chartsDocs,
  },
  agent: {
    items: [
      { name: "Thread Search", slug: "thread-search" },
      { name: "Conversation Search", slug: "conversation-search" },
      { name: "Typing Indicator", slug: "typing-indicator" },
      { name: "Confirmation", slug: "confirmation" },
      { name: "Share Dialog", slug: "share-dialog" },
      { name: "Subagent", slug: "subagent" },
      { name: "Tool", slug: "tool" },
      { name: "Checkpoint", slug: "checkpoint" },
      { name: "Code Block", slug: "code-block" },
      { name: "Message", slug: "message" },
      { name: "Test Results", slug: "test-results" },
      { name: "File Tree", slug: "file-tree" },
    ],
    href: links.agentUiDocs,
  },
};

export function MoreRow({ library }: { library: Library }) {
  const reduced = useReducedMotion();
  const { href } = more[library];
  const count = library === "agent" ? more.agent.items.length : more.charts.names.length;
  return (
    <div className="flex items-center justify-center gap-2 p-2 text-xs">
      <div className="flex min-w-0 gap-2 overflow-x-auto [scrollbar-width:none] *:shrink-0 *:whitespace-nowrap">
        {library === "agent"
          ? more.agent.items.map(({ name, slug }, i) => (
              <motion.a
                key={slug}
                href={docsHref(slug)}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease, delay: 0.1 + i * 0.03 }}
                className="rounded-full border border-border bg-background/70 px-3 py-1.5 text-muted-foreground transition-colors hover:text-[var(--home-fg)]"
              >
                {name}
              </motion.a>
            ))
          : more.charts.names.map((n, i) => (
              <motion.span
                key={n}
                initial={reduced ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease, delay: 0.1 + i * 0.03 }}
                className="rounded-full border border-border bg-background/70 px-3 py-1.5 text-muted-foreground"
              >
                {n}
              </motion.span>
            ))}
      </div>
      <motion.a
        href={href}
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease, delay: 0.1 + count * 0.03 }}
        className="group inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-foreground px-3 py-1.5 font-medium text-background"
      >
        and more
        <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
      </motion.a>
    </div>
  );
}
