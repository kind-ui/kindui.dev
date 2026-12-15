import type { SimpleIcon } from "simple-icons";

// Near-black marks (GitHub, Notion) take the text color, so they stay visible in dark mode.
const fill = (icon: SimpleIcon) =>
  Number.parseInt(icon.hex, 16) < 0x333333 ? "currentColor" : `#${icon.hex}`;

export function BrandIcon({ icon, className = "size-4" }: { icon: SimpleIcon; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill(icon)} aria-hidden>
      <path d={icon.path} />
    </svg>
  );
}

/** A brand mark as an image URL, for components that take an image, like a source's favicon. */
export const brandImage = (icon: SimpleIcon) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#${icon.hex}"><path d="${icon.path}"/></svg>`)}`;
