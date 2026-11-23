import { generateOGImage } from "fumadocs-ui/og";
import { appName, homeTagline } from "@/lib/shared";

export const revalidate = false;

export function GET() {
  return generateOGImage({
    title: appName,
    description: homeTagline,
    site: "kindui.dev",
  });
}
