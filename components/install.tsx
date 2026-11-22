"use client";
import { Check, Copy } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { frameworkSuffix, frameworks } from "@/lib/framework";
import type { InstallItems } from "@/lib/registry-items";
import { useCopy } from "@/lib/use-copy";
import { useFramework } from "@/lib/use-framework";
import { addCommandPrefix, ComponentSelect } from "./component-select";
import { FrameworkLogo } from "./framework-logo";
import { ease } from "./reveal";

type Library = "agent" | "charts";
const managers = ["npm", "pnpm", "yarn", "bun", "shadcn"] as const;
type Manager = (typeof managers)[number];

const libraries: { key: Library; label: string; pkg: string }[] = [
  { key: "agent", label: "Agent UI", pkg: "@kind-ui/agent-ui" },
  { key: "charts", label: "Charts", pkg: "@kind-ui/charts" },
];

const verbs: Record<Exclude<Manager, "shadcn">, string> = {
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add",
  bun: "bun add",
};

function command(lib: (typeof libraries)[number], manager: Manager, item: string, suffix: string) {
  return manager === "shadcn" ? `${addCommandPrefix}${item}${suffix}` : `${verbs[manager]} ${lib.pkg}`;
}

const spring = { type: "spring", stiffness: 420, damping: 34 } as const;

export function Install({ items }: { items: InstallItems }) {
  const reduced = useReducedMotion();
  const id = useId();
  const [library, setLibrary] = useState<Library>("agent");
  const [storedFramework, setFramework] = useFramework();
  const [manager, setManager] = useState<Manager>("npm");
  const { copied, copy, reset } = useCopy(1800);
  const [itemIndex, setItemIndex] = useState(0);
  const [pickedItem, setPickedItem] = useState<string | null>(null);
  const lib = libraries.find((l) => l.key === library) ?? libraries[0];
  const libraryItems = items[library];
  const item = pickedItem ?? libraryItems[itemIndex % libraryItems.length];
  const isCharts = library === "charts";
  const framework = isCharts ? "React" : storedFramework;
  const suffix = frameworkSuffix(framework);
  const text = command(lib, manager, item, suffix);
  const isShadcn = manager === "shadcn";
  const cycling = isShadcn && pickedItem === null;

  const panel = useRef<HTMLDivElement>(null);
  const commandRow = useRef<HTMLDivElement>(null);
  const pickedFramework = useRef(false);

  // Long item names overflow the row, so keep its end, and the picker, in view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the item and the suffix change the row's width.
  useEffect(() => {
    if (isShadcn) commandRow.current?.scrollTo({ left: commandRow.current.scrollWidth });
  }, [isShadcn, item, suffix]);

  // Pauses while the panel is hovered, keyboard-focused or its list is open, so the command doesn't change under
  // the reader.
  useEffect(() => {
    if (!cycling || reduced) return;
    const t = window.setInterval(() => {
      if (
        !document.hidden &&
        !panel.current?.matches(":hover, :has(:focus-visible), :has([aria-expanded=true])")
      )
        setItemIndex((i) => i + 1);
    }, 1800);
    return () => window.clearInterval(t);
  }, [cycling, reduced]);

  return (
    <div className="mx-auto mt-10 w-full max-w-[460px] text-left">
      <fieldset className="mx-auto mb-3 flex w-fit gap-1 rounded-full bg-[#141414] p-1 text-[13px] text-white shadow-[0_8px_24px_#00000026] dark:border dark:border-border">
        <legend className="sr-only">Library</legend>
        {libraries.map((l) => (
          <label
            key={l.key}
            className="relative cursor-pointer rounded-full px-4 py-1.5 text-white/60 transition-colors has-checked:text-white has-focus-visible:outline has-focus-visible:outline-white"
          >
            <input
              type="radio"
              name={`${id}-library`}
              value={l.key}
              checked={library === l.key}
              onChange={() => {
                setLibrary(l.key);
                setItemIndex(0);
                setPickedItem(null);
                reset();
              }}
              className="sr-only"
            />
            {library === l.key && (
              <motion.span
                layoutId={`${id}-library`}
                className="absolute inset-0 rounded-full bg-white/15"
                transition={reduced ? { duration: 0 } : spring}
              />
            )}
            <span className="relative">{l.label}</span>
          </label>
        ))}
      </fieldset>

      <fieldset
        aria-describedby={isCharts ? `${id}-framework-note` : undefined}
        className="mx-auto mb-3 flex w-fit gap-1 rounded-full border border-border bg-background/70 p-1 text-[13px]"
      >
        <legend className="sr-only">Framework</legend>
        {frameworks.map(({ name }) => (
          <label
            key={name}
            className="relative flex h-7 min-w-7 cursor-pointer items-center justify-center gap-1.5 rounded-full text-muted-foreground transition-colors has-checked:px-2.5 has-checked:text-foreground has-disabled:cursor-not-allowed has-disabled:opacity-40 has-focus-visible:outline has-focus-visible:outline-foreground"
          >
            <input
              type="radio"
              name={`${id}-framework`}
              value={name}
              checked={framework === name}
              disabled={isCharts && name !== "React"}
              onChange={() => {
                pickedFramework.current = true;
                setFramework(name);
                reset();
              }}
              className="sr-only"
            />
            {framework === name && (
              <motion.span
                layoutId={`${id}-framework`}
                className="install-tab-active absolute inset-0 rounded-full border border-border"
                transition={reduced || !pickedFramework.current ? { duration: 0 } : spring}
              />
            )}
            <FrameworkLogo name={name} className="relative size-3.5 shrink-0" />
            <span className={framework === name ? "relative whitespace-nowrap" : "sr-only"}>{name}</span>
          </label>
        ))}
      </fieldset>
      {isCharts && (
        <p id={`${id}-framework-note`} className="-mt-1 mb-3 text-center text-xs text-muted-foreground">
          Charts is for React.
        </p>
      )}

      <div ref={panel} className="install-panel rounded-[18px] border border-border px-4 pt-2.5 pb-4">
        <div className="flex items-center justify-between">
          <fieldset className="flex gap-0.5">
            <legend className="sr-only">Installation option</legend>
            {managers.map((m) => (
              <label
                key={m}
                className="relative flex h-[30px] cursor-pointer items-center rounded-full px-[9px] text-[13px] text-muted-foreground transition-colors has-checked:text-foreground has-focus-visible:outline has-focus-visible:outline-foreground"
              >
                <input
                  type="radio"
                  name={`${id}-manager`}
                  value={m}
                  checked={manager === m}
                  onChange={() => {
                    setManager(m);
                    reset();
                  }}
                  className="sr-only"
                />
                {manager === m && (
                  <motion.span
                    layoutId={`${id}-manager`}
                    className="install-tab-active absolute inset-0 rounded-full border border-border"
                    transition={reduced ? { duration: 0 } : spring}
                  />
                )}
                <span className="relative">{m}</span>
              </label>
            ))}
          </fieldset>
          <button
            type="button"
            onClick={() => copy(text)}
            aria-label={copied ? "Install command copied" : "Copy install command"}
            className="grid size-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {copied ? <Check className="size-[13px]" /> : <Copy className="size-[13px]" />}
          </button>
        </div>
        <div
          ref={commandRow}
          // The picker's hidden label and value would land in a selection's text.
          onCopy={(event) => {
            event.preventDefault();
            event.clipboardData.setData("text/plain", text);
          }}
          className="mt-2 overflow-x-auto px-1.5 [scrollbar-width:none]"
        >
          <span className="sr-only">{isShadcn ? addCommandPrefix : text}</span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.code
              key={isShadcn ? `${library}-shadcn${suffix}` : text}
              initial={reduced ? false : { opacity: 0, y: 6, filter: "blur(3px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={reduced ? undefined : { opacity: 0, y: -6, filter: "blur(3px)" }}
              transition={{ duration: 0.22, ease }}
              className="flex items-center font-mono text-sm whitespace-nowrap"
            >
              <span className="text-muted-foreground" aria-hidden>
                $&nbsp;
              </span>
              <span aria-hidden>{isShadcn ? addCommandPrefix : text}</span>
              {isShadcn && (
                <ComponentSelect
                  items={libraryItems}
                  value={item}
                  onValueChange={(value) => {
                    setPickedItem(value);
                    reset();
                  }}
                />
              )}
              {isShadcn && suffix && <span>{suffix}</span>}
            </motion.code>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
