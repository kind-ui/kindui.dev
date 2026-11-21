import { generateOGImage } from "fumadocs-ui/og";
import { appName } from "@/lib/shared";

export const revalidate = false;

export function GET() {
  return generateOGImage({
    title: appName,
    description: "Open-source components for AI chat interfaces and charts.",
    site: "kindui.dev",
  });
}
