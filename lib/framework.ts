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
