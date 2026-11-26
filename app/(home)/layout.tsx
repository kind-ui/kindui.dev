import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/theme-switcher";
import { shareImage } from "@/lib/link-previews";
import { homeDescription, origin } from "@/lib/shared";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(origin),
  title: "Kind UI — Agent interfaces your agents can operate",
  description: homeDescription,
  icons: { icon: "/cherry-blossom.png", apple: "/cherry-blossom.png" },
  alternates: { canonical: "/" },
  openGraph: {
    title: "Kind UI — Agent interfaces your agents can operate",
    description: homeDescription,
    url: "/",
    siteName: "Kind UI",
    images: shareImage("/"),
  },
  twitter: { card: "summary_large_image", images: shareImage("/") },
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
