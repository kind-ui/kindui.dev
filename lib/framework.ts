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

// Every framework, so a new one can't be missed: the Record type fails to compile without it.
const homepageRank: Record<Framework, number> = {
  React: 0,
  Vue: 1,
  Svelte: 2,
  Solid: 3,
  "Web Components": 4,
};

/** The homepage's order: the frameworks with an AI SDK package first, then Solid and Web Components. */
export const homepageFrameworks = [...frameworks].sort((a, b) => homepageRank[a.name] - homepageRank[b.name]);
