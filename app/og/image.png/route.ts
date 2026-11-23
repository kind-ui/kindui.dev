import { generateOGImage } from "fumadocs-ui/og";
import { appName, homeDescription } from "@/lib/shared";

export const revalidate = false;

export function GET() {
  return generateOGImage({
    title: appName,
    description: homeDescription,
    site: "kindui.dev",
  });
}
