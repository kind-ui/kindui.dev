import type { CatalogEntry } from "@/lib/catalog";

/** One row under a wall: every component it doesn't show, scrolling sideways and fading out at its end, and their count. */
export function MoreComponents({
  entries,
  docs,
  library,
}: {
  entries: CatalogEntry[];
  docs: string;
  library: string;
}) {
  return (
    <div className="mt-4 flex items-center gap-2">
      <ul className="-m-1 flex min-w-0 flex-1 gap-2 overflow-x-auto p-1 [mask-image:linear-gradient(to_right,#000_85%,transparent)] [scrollbar-width:none]">
        {entries.map((entry) => (
          <li key={entry.slug} className="shrink-0">
            <a
              href={entry.href}
              className="inline-block rounded-full bg-tile px-3 py-1.5 text-[13px] transition-colors hover:bg-muted"
            >
              {entry.title}
            </a>
          </li>
        ))}
      </ul>
      <a
        href={docs}
        aria-label={`${entries.length} more ${library} components`}
        className="shrink-0 rounded-full bg-foreground px-3.5 py-1.5 text-[13px] text-background transition-opacity hover:opacity-85"
      >
        {entries.length} more →
      </a>
    </div>
  );
}
