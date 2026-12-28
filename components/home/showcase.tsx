import { ArrowRight } from "lucide-react";

/**
 * One idea of the story: its number, headline and points beside a glowing panel of live examples. The text stays in
 * view while the panel scrolls past on wide screens.
 */
export function Showcase({
  id,
  number,
  kicker,
  title,
  points,
  docs,
  reverse,
  children,
}: {
  id: string;
  number: string;
  kicker: string;
  title: string;
  points: { title: string; body: React.ReactNode }[];
  docs: { label: string; href: string };
  /** Puts the panel on the left. */
  reverse?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="mx-auto max-w-[1392px] px-3 pt-32 sm:px-6">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-14">
        <div className={`px-2 lg:sticky lg:top-20 lg:self-start lg:pt-8 ${reverse ? "lg:order-2" : ""}`}>
          <p className="font-mono text-[13px] text-[#7c3aed] dark:text-[#c29aff]">
            {number} · {kicker}
          </p>
          <h2
            id={id}
            className="mt-4 text-[clamp(36px,4.6vw,60px)] leading-[1.02] font-medium tracking-[-0.055em] text-balance"
          >
            {title}
          </h2>
          <ul className="mt-8 flex flex-col gap-5">
            {points.map((point) => (
              <li key={point.title} className="grid grid-cols-[12px_minmax(0,1fr)] gap-x-4">
                <span aria-hidden className="mt-2 size-2 rounded-full bg-[#9a63f6]" />
                <div>
                  <h3 className="text-[17px] font-medium tracking-[-0.01em]">{point.title}</h3>
                  <p className="mt-1 text-[15px] leading-relaxed text-muted-foreground">{point.body}</p>
                </div>
              </li>
            ))}
          </ul>
          <a
            href={docs.href}
            className="mt-8 inline-flex w-fit items-center gap-2 rounded-full border border-border px-5 py-2.5 text-[15px] font-medium transition-colors hover:bg-muted"
          >
            {docs.label}
            <ArrowRight className="size-4" aria-hidden />
          </a>
        </div>
        <div className="showcase-glow flex flex-col gap-3 rounded-[32px] p-3 sm:p-5">{children}</div>
      </div>
    </section>
  );
}
