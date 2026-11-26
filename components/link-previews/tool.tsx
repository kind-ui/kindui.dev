"use client";
import { useEffect, useState } from "react";
import type { LinkPreview } from "@/lib/link-previews";
import { Frame } from "./frames";

/**
 * The dev-only link preview tool at /link-previews: edit each page's title and theme, then save its PNG.
 * `?frame=<entry>` draws one bare frame for the save endpoint to capture.
 */
export function LinkPreviewsTool({ entries }: { entries: LinkPreview[] }) {
  const [frame, setFrame] = useState<LinkPreview | null>();
  useEffect(() => {
    const sent = new URLSearchParams(location.search).get("frame");
    setFrame(sent ? JSON.parse(decodeBase64Url(sent)) : null);
  }, []);

  if (frame === undefined) return null;
  if (frame) return <Frame entry={frame} />;
  return <Editor entries={entries} />;
}

function decodeBase64Url(text: string) {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return new TextDecoder().decode(Uint8Array.from(binary, (char) => char.charCodeAt(0)));
}

const isDraft = (draft: LinkPreview, saved: LinkPreview) =>
  !saved.version || draft.title !== saved.title || draft.theme !== saved.theme;

function Editor({ entries }: { entries: LinkPreview[] }) {
  const [saved, setSaved] = useState(entries);
  const [drafts, setDrafts] = useState(entries);
  const [view, setView] = useState("all");
  const [note, setNote] = useState("");

  const update = (id: string, change: Partial<LinkPreview>) =>
    setDrafts((list) => list.map((item) => (item.id === id ? { ...item, ...change } : item)));
  const pending = drafts.filter((draft, i) => isDraft(draft, saved[i]));
  const current = drafts.find((item) => item.id === view);

  async function save(list: LinkPreview[]) {
    setNote(list.length > 1 ? `Saving ${list.length} images…` : "Saving…");
    const response = await fetch("/link-previews/save/", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-link-previews": "1" },
      body: JSON.stringify(list),
    });
    const body = await response.json();
    if (!response.ok) return setNote(body.error);
    const adopt = (items: LinkPreview[]) =>
      items.map((item) => body.entries.find((entry: LinkPreview) => entry.id === item.id) ?? item);
    setSaved(adopt);
    setDrafts(adopt);
    setNote("Saved.");
  }

  return (
    <div className="fixed inset-0 grid grid-cols-[220px_1fr] bg-muted text-sm">
      <nav className="flex flex-col gap-0.5 p-3">
        <SidebarButton active={view === "all"} onClick={() => setView("all")}>
          All
        </SidebarButton>
        {[...new Set(drafts.map((item) => item.group))].map((group) => (
          <div key={group} className="mt-3 flex flex-col gap-0.5">
            <p className="px-2 py-1 text-xs text-muted-foreground">{group}</p>
            {drafts
              .filter((item) => item.group === group)
              .map((item) => (
                <SidebarButton key={item.id} active={view === item.id} onClick={() => setView(item.id)}>
                  {item.path}
                  {pending.includes(item) && (
                    <span className="size-1.5 rounded-full bg-amber-500" title="Draft" />
                  )}
                </SidebarButton>
              ))}
          </div>
        ))}
      </nav>
      <main className="m-2 ml-0 flex min-w-0 flex-col overflow-auto rounded-2xl bg-background p-6">
        <header className="mb-6 flex items-center gap-3">
          <h1 className="font-medium">{current ? current.path : "All pages"}</h1>
          <span className="text-muted-foreground">{note}</span>
          <div className="ml-auto flex gap-2">
            {current && (
              <div className="flex rounded-full border border-border p-0.5">
                {(["light", "dark"] as const).map((theme) => (
                  <button
                    key={theme}
                    type="button"
                    aria-pressed={current.theme === theme}
                    onClick={() => update(current.id, { theme })}
                    className="rounded-full px-3 py-1 capitalize aria-pressed:bg-accent"
                  >
                    {theme}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              disabled={!pending.length}
              onClick={() => save(current ? [current] : pending)}
              className="rounded-full bg-foreground px-4 py-1.5 font-medium text-background disabled:opacity-40"
            >
              {current ? "Save" : `Save all (${pending.length})`}
            </button>
          </div>
        </header>
        {current ? (
          <>
            <Scaled scale={0.75}>
              <Frame entry={current} onTitle={(title) => update(current.id, { title })} />
            </Scaled>
            <p className="mt-3 text-muted-foreground">
              Click the title to edit it. Saves public/og/{current.id}.png.
            </p>
          </>
        ) : (
          <div className="flex flex-wrap gap-6">
            {drafts.map((item) => (
              <div key={item.id} className="relative">
                <Scaled scale={0.4} inert>
                  <Frame entry={item} />
                </Scaled>
                <button
                  type="button"
                  onClick={() => setView(item.id)}
                  className="mt-2 text-muted-foreground after:absolute after:inset-0"
                >
                  {item.path}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

function SidebarButton({ active, ...props }: { active: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className={`flex items-center justify-between rounded-lg px-2 py-1.5 text-left ${active ? "bg-background" : ""}`}
      {...props}
    />
  );
}

function Scaled({ scale, inert, children }: { scale: number; inert?: boolean; children: React.ReactNode }) {
  return (
    <div
      inert={inert}
      className="overflow-hidden rounded-xl border border-border"
      style={{ width: 1200 * scale, height: 630 * scale }}
    >
      <div style={{ transform: `scale(${scale})`, transformOrigin: "0 0" }}>{children}</div>
    </div>
  );
}
