import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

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
    { media: "(prefers-color-scheme: light)", color: "#F2F3EF" },
    { media: "(prefers-color-scheme: dark)", color: "#121314" },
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
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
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
