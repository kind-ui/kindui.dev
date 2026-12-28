import { MODEL_MARKS, type SvgIcon, svgIconBody } from "@kind-ui/agent-ui/core";
import { siClaude, siOpencode } from "simple-icons";
import { frameworks } from "@/lib/framework";
import { BrandIcon } from "./brand-icon";

function ModelMark({ icon, id }: { icon: SvgIcon; id: string }) {
  return (
    <svg
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      fill="currentColor"
      aria-hidden
      // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is Agent UI's own constant marks.
      dangerouslySetInnerHTML={{ __html: svgIconBody(icon, id) }}
    />
  );
}

/** The coding agents whose runs the AI SDK's harnesses stream, as `harnessTools()` renders them. */
export const agentMarks = [
  { name: "Claude Code", mark: <BrandIcon icon={siClaude} className="" /> },
  { name: "Codex", mark: <ModelMark icon={MODEL_MARKS.gpt} id="codex" /> },
  { name: "Grok Build", mark: <ModelMark icon={MODEL_MARKS.grok} id="grok-build" /> },
  { name: "OpenCode", mark: <BrandIcon icon={siOpencode} className="" /> },
];

export const frameworkMarks = frameworks.map(({ name, icon }) => ({
  name,
  mark: <BrandIcon icon={icon} className="" />,
}));
