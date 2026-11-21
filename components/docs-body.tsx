"use client";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { getSection } from "@/lib/sections";
import { docsRoute } from "@/lib/shared";

export function SectionBody({ children }: { children: ReactNode }) {
  const section = getSection(usePathname().slice(`${docsRoute}/`.length));

  return <body className={`${section ?? ""} relative flex min-h-screen flex-col`}>{children}</body>;
}
