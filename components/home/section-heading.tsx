import { ArrowRight } from "lucide-react";

/** A library section's heading: its title and line on the left, its docs button on the right. */
export function SectionHeading({
  id,
  title,
  docs,
  children,
}: {
  id: string;
  title: string;
  /** The docs button's words and link. */
  docs: { label: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <div className="mb-12 grid gap-8 px-2 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
      <div className="max-w-[640px]">
        <h2
          id={id}
          className="text-[clamp(32px,3.8vw,48px)] leading-[1.08] font-medium tracking-[-0.045em] text-balance"
        >
          {title}
        </h2>
        <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">{children}</p>
      </div>
      <a
        href={docs.href}
        className="inline-flex w-fit items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[15px] font-medium transition-colors hover:bg-muted"
      >
        {docs.label}
        <ArrowRight className="size-4" aria-hidden />
      </a>
    </div>
  );
}
