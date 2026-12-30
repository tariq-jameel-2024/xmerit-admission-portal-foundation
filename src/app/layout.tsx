import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";

import { AdvisorDockTrigger } from "@/components/AdvisorDockTrigger";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ShortlistProvider } from "@/context/ShortlistContext";
import "./globals.css";

const geistHeading = Geist({
  subsets: ["latin"],
  variable: "--font-geist-heading",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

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
    { media: "(prefers-color-scheme: light)", color: "#F6F6F4" },
    { media: "(prefers-color-scheme: dark)", color: "#111214" },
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistHeading.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="flex min-h-dvh flex-col overflow-x-hidden bg-[#F6F6F4] text-[#0B0D10] antialiased dark:bg-[#111214] dark:text-[#F9FAFB]">
        <ShortlistProvider>
          <Navbar />
          <main className="relative mx-auto w-full max-w-7xl flex-1 px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
            {children}
          </main>
          <Footer />
          <AdvisorDockTrigger />
        </ShortlistProvider>
      </body>
    </html>
  );
}
