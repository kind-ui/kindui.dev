import type { CatalogEntry } from "@/lib/catalog";

/** A live example on a card, with a chip linking to the docs of each component it shows. */
export function Tile({ entries, children }: { entries: CatalogEntry[]; children: React.ReactNode }) {
  return (
    <figure className="relative flex flex-col rounded-[24px] bg-background/85 px-4 pt-6 pb-16 shadow-[0_1px_2px_#0000000a,0_12px_32px_#0000000d] ring-1 ring-border backdrop-blur-sm sm:px-7 sm:pt-8">
      <div className="mx-auto flex w-full max-w-[680px] justify-center">{children}</div>
      <figcaption className="absolute bottom-3 left-3 flex flex-wrap gap-1.5">
        {entries.map((entry) => (
          <a
            key={entry.slug}
            href={entry.href}
            className="inline-block rounded-full bg-muted px-3 py-1.5 text-[13px] transition-colors hover:bg-accent"
          >
            {entry.title}
          </a>
        ))}
      </figcaption>
    </figure>
  );
}
