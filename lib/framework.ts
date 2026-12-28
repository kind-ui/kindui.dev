import { type SimpleIcon, siReact, siSolid, siSvelte, siVuedotjs, siWebcomponentsdotorg } from "simple-icons";

export type Framework = "React" | "Web Components" | "Vue" | "Svelte" | "Solid";

export const frameworks: readonly { name: Framework; icon: SimpleIcon }[] = [
  { name: "React", icon: siReact },
  { name: "Web Components", icon: siWebcomponentsdotorg },
  { name: "Vue", icon: siVuedotjs },
  { name: "Svelte", icon: siSvelte },
  { name: "Solid", icon: siSolid },
];

export const frameworkNames: readonly Framework[] = frameworks.map((framework) => framework.name);

const homepageOrder: readonly Framework[] = ["React", "Vue", "Svelte", "Solid", "Web Components"];

/** The homepage's order: the frameworks with an AI SDK package first, then Solid and Web Components. */
export const homepageFrameworks = [...frameworks].sort(
  (a, b) => homepageOrder.indexOf(a.name) - homepageOrder.indexOf(b.name),
);
