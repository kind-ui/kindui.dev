import { ClaudeLogo, GeminiLogo, MicrosoftLogo, OpenAILogo, XAILogo } from "./model-logos";

/** The models the homepage's composers offer, with "More models" opening the rest. */
export const models = [
  { id: "claude-opus-5.5", name: "Claude Opus 5.5", icon: <ClaudeLogo /> },
  { id: "claude-sonnet-5.5", name: "Claude Sonnet 5.5", icon: <ClaudeLogo /> },
  { id: "gpt-6.2-sol", name: "GPT-6.2 Sol", icon: <OpenAILogo /> },
  { id: "gpt-6.1-terra", name: "GPT-6.1 Terra", icon: <OpenAILogo /> },
  { id: "mai-code-2", name: "MAI Code 2", icon: <MicrosoftLogo /> },
  { id: "gemini-4-argon", name: "Gemini 4 Argon", icon: <GeminiLogo /> },
  { id: "grok-4.7", name: "Grok 4.7", icon: <XAILogo /> },
];

export const moreModels = [
  { id: "gpt-6.2-astra", name: "GPT-6.2 Astra", icon: <OpenAILogo /> },
  { id: "gpt-5.6-sol", name: "GPT-5.6 Sol", icon: <OpenAILogo /> },
  { id: "gemini-4-carbon", name: "Gemini 4 Carbon", icon: <GeminiLogo /> },
  { id: "gemini-4-neon", name: "Gemini 4 Neon", icon: <GeminiLogo /> },
  { id: "gemini-3.8-flash", name: "Gemini 3.8 Flash", icon: <GeminiLogo /> },
];

export const moreModelsAction = [{ id: "more", label: "More models" }];
