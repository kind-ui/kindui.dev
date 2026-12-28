import { ArrowRight } from "lucide-react";
import type { CatalogEntry } from "@/lib/catalog";

/** A live example on the sky, with a chip linking to the docs of each component it shows. */
export function Float({
  entries,
  className = "",
  children,
}: {
  entries: CatalogEntry[];
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <figure className={`flex w-full max-w-[580px] flex-col gap-2 ${className}`}>
      <figcaption className="flex flex-wrap gap-1.5">
        {entries.map((entry) => (
          <a
            key={entry.slug}
            href={entry.href}
            className="inline-block rounded-full bg-background/90 px-3 py-1 text-[13px] shadow-[0_1px_3px_#0000001a] backdrop-blur transition-colors hover:bg-background"
          >
            {entry.title}
          </a>
        ))}
      </figcaption>
      <div className="rounded-2xl bg-background p-4 shadow-[0_2px_6px_#00000014,0_30px_60px_#0000002e]">
        {children}
      </div>
    </figure>
  );
}

/**
 * One chapter of the story: its number, headline and line, then a band of the cloud painting with its live
 * components floating on it. `crop` picks the part of the panorama, so each chapter has its own sky.
 */
export function Chapter({
  id,
  number,
  title,
  line,
  docs,
  crop,
  children,
}: {
  id: string;
  number: string;
  title: string;
  line: string;
  docs: { label: string; href: string };
  crop: "left" | "center" | "right";
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-[1392px] px-3 pt-28 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-2">
        <div className="max-w-[640px]">
          <p className="font-mono text-[13px] text-muted-foreground">{number}</p>
          <h2
            id={id}
            className="mt-2 text-[clamp(32px,4vw,52px)] leading-[1.05] font-medium tracking-[-0.05em] text-balance"
          >
            {title}
          </h2>
          <p className="mt-3 text-[17px] text-muted-foreground">{line}</p>
        </div>
        <a
          href={docs.href}
          className="inline-flex items-center gap-1.5 text-[15px] transition-opacity hover:opacity-70"
        >
          {docs.label}
          <ArrowRight className="size-4" aria-hidden />
        </a>
      </div>
      <div
        className="relative overflow-hidden rounded-[28px] bg-cover px-4 py-10 sm:px-10 lg:py-16"
        style={{ backgroundImage: "url(/home/clouds.webp)", backgroundPosition: `${crop} center` }}
      >
        <div aria-hidden className="absolute inset-0 dark:bg-black/50" />
        <div className="relative flex flex-col items-center gap-6 lg:flex-row lg:items-start lg:justify-center lg:gap-10 lg:[&>*:nth-child(2)]:mt-20">
          {children}
        </div>
      </div>
    </section>
  );
}
