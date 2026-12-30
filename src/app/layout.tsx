import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "@fontsource-variable/geist";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/jetbrains-mono";

import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ShortlistProvider } from "@/context/ShortlistContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "xMerit — KPK BS Merit & Scholarship Reference",
    template: "%s · xMerit",
  },
  description:
    "Calculate BS admission aggregates for KPK universities and HED Government Degree Colleges. Compare published weightages, closing merits, semester fees, and merit-based fee waivers.",
  applicationName: "xMerit",
  keywords: [
    "KPK BS admissions",
    "merit calculator",
    "HED KPK colleges",
    "ETEA",
    "NAT",
    "scholarship",
    "Peshawar universities",
  ],
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "var(--bg-canvas)" },
    { media: "(prefers-color-scheme: dark)", color: "var(--bg-canvas)" },
  ],
  width: "device-width",
  initialScale: 1,
};

const THEME_INIT_SCRIPT = `(() => {
  try {
    const stored = localStorage.getItem("xmerit-theme");
    const theme = stored === "dark" || stored === "light"
      ? stored
      : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
  } catch {
    document.documentElement.dataset.theme = "light";
  }
})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="relative min-h-dvh overflow-x-hidden bg-alabaster text-ink antialiased">

        <ShortlistProvider>
          <Navbar />
          <main className="relative mx-auto w-full max-w-7xl px-4 pb-16 pt-5 sm:px-6 sm:pt-7 lg:px-8">
            {children}
          </main>
          <Footer />
        </ShortlistProvider>
      </body>
    </html>
  );
}
