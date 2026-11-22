import { type SimpleIcon, siReact, siSolid, siSvelte, siVuedotjs, siWebcomponentsdotorg } from "simple-icons";

export type Framework = "React" | "Web Components" | "Vue" | "Svelte" | "Solid";

export const frameworks: readonly { name: Framework; suffix: string; icon: SimpleIcon }[] = [
  { name: "React", suffix: "", icon: siReact },
  { name: "Web Components", suffix: "-web", icon: siWebcomponentsdotorg },
  { name: "Vue", suffix: "-vue", icon: siVuedotjs },
  { name: "Svelte", suffix: "-svelte", icon: siSvelte },
  { name: "Solid", suffix: "-solid", icon: siSolid },
];

export const frameworkNames: readonly Framework[] = frameworks.map((framework) => framework.name);

/** The key Fumadocs docs tabs use for the same choice. */
export const frameworkStorageKey = "framework";

export const frameworkSuffix = (name: Framework) =>
  frameworks.find((framework) => framework.name === name)?.suffix ?? "";
