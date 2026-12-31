import type { Metadata, Viewport } from "next";
import { Geist, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";

import { AdvisorDockTrigger } from "@/components/AdvisorDockTrigger";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ShortlistProvider } from "@/context/ShortlistContext";
import {
  SITE_DEFAULT_TITLE,
  SITE_DESCRIPTION,
  SITE_LOCALE,
  SITE_NAME,
  SITE_TITLE_TEMPLATE,
  SITE_URL,
  absoluteUrl,
} from "@/lib/seo";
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
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_DEFAULT_TITLE,
    template: SITE_TITLE_TEMPLATE,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "KPK BS admissions",
    "KPK merit calculator",
    "HED KPK colleges",
    "FSc colleges KPK",
    "ETEA merit",
    "KMU CAT",
    "MDCAT KPK",
    "NAT admissions",
    "Peshawar universities",
    "BS closing merit",
    "KPK scholarship",
    "BISE Peshawar",
  ],
  alternates: {
    canonical: "./",
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: SITE_LOCALE,
    url: absoluteUrl("/"),
    siteName: SITE_NAME,
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: absoluteUrl("/icon"),
        width: 512,
        height: 512,
        alt: "xMerit KP",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_DEFAULT_TITLE,
    description: SITE_DESCRIPTION,
    images: [absoluteUrl("/icon")],
  },
  category: "education",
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
