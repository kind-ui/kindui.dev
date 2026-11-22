import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-switcher";
import { origin } from "@/lib/shared";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "Kind UI — Components for AI interfaces and charts",
  description:
    "Open-source, accessible components for AI chat interfaces, in React, Vue, Svelte, Solid and Web Components, and charts.",
  icons: { icon: "/cherry-blossom.png", apple: "/cherry-blossom.png" },
  alternates: { canonical: "/" },
  openGraph: {
    title: "Kind UI",
    description: "Open-source components for AI chat interfaces and charts.",
    url: "/",
    siteName: "Kind UI",
    images: { url: "/og/image.png", width: 1200, height: 630, alt: "Kind UI" },
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
