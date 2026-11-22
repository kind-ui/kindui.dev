import { type Framework, frameworks } from "@/lib/framework";

export function FrameworkLogo({ name, className }: { name: Framework; className?: string }) {
  const icon = frameworks.find((framework) => framework.name === name)?.icon;
  return (
    <svg
      viewBox="0 0 24 24"
      fill={`#${icon?.hex}`}
      aria-hidden="true"
      className={`${name === "Solid" ? "dark:fill-[#6c9bd2] " : ""}${className ?? ""}`}
    >
      <path d={icon?.path} />
    </svg>
  );
}
