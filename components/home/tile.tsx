import type { CatalogEntry } from "@/lib/catalog";

/**
 * A live component on a soft panel, named by a chip that links to its docs. On the wall, a `wide` tile spans two
 * columns.
 */
export function Tile({
  entry,
  wide,
  children,
}: {
  entry: CatalogEntry;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <figure
      className={`relative flex flex-col justify-center rounded-[28px] bg-tile px-4 pt-8 pb-16 sm:px-7 sm:pt-10 ${wide ? "lg:col-span-2" : ""}`}
    >
      <div className={`mx-auto flex w-full justify-center ${wide ? "max-w-[720px]" : "max-w-[440px]"}`}>
        {children}
      </div>
      <figcaption className="absolute bottom-3 left-3">
        <a
          href={entry.href}
          className="inline-block rounded-full bg-background px-3 py-1.5 text-[13px] shadow-[0_1px_3px_#0000000f] transition-colors hover:bg-muted"
        >
          {entry.title}
        </a>
      </figcaption>
    </figure>
  );
}
