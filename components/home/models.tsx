import { MODEL_MARKS, type SvgIcon, svgIconBody } from "@kind-ui/agent-ui/core";
import { useId } from "react";

/** A model family's mark, with its ids prefixed so copies don't share Gemini's gradients and masks. */
function Mark({ icon }: { icon: SvgIcon }) {
  const prefix = useId().replace(/[^\w-]/g, "");
  return (
    <svg
      viewBox={`0 0 ${icon.width} ${icon.height}`}
      fill="currentColor"
      aria-hidden="true"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: the markup is Agent UI's own marks.
      dangerouslySetInnerHTML={{ __html: svgIconBody(icon, prefix) }}
    />
  );
}

const claude = <Mark icon={MODEL_MARKS.claude} />;
const gpt = <Mark icon={MODEL_MARKS.gpt} />;
const gemini = <Mark icon={MODEL_MARKS.gemini} />;

/** The models the homepage's composers offer, with "More models" opening the rest. */
export const models = [
  { id: "claude-opus-5.5", name: "Claude Opus 5.5", icon: claude },
  { id: "claude-sonnet-5.5", name: "Claude Sonnet 5.5", icon: claude },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", icon: gpt },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", icon: gpt },
  { id: "mai-code-2", name: "MAI Code 2", icon: <Mark icon={MODEL_MARKS.mai} /> },
  { id: "gemini-4-argon", name: "Gemini 4 Argon", icon: gemini },
  { id: "grok-4.7", name: "Grok 4.7", icon: <Mark icon={MODEL_MARKS.grok} /> },
];

export const moreModels = [
  { id: "gpt-6.2-astra", name: "GPT-6.2 Astra", icon: gpt },
  { id: "gpt-5.6-sol", name: "GPT-5.6 Sol", icon: gpt },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", icon: gemini },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", icon: gemini },
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", icon: gemini },
];

export const moreModelsAction = [{ id: "more", label: "More models" }];
