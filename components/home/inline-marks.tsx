import { Fragment } from "react";

/** Names in running text, each after its mark: "A, B and C". */
export function InlineMarks({ items }: { items: { name: string; mark: React.ReactNode }[] }) {
  return items.map(({ name, mark }, index) => (
    <Fragment key={name}>
      <span className="whitespace-nowrap text-foreground">
        <span className="mr-1 inline-flex size-[1em] align-[-0.15em] [&>svg]:size-full">{mark}</span>
        {name}
      </span>
      {index < items.length - 2 ? ", " : index === items.length - 2 ? " and " : ""}
    </Fragment>
  ));
}
