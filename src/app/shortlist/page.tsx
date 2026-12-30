import type { Metadata } from "next";

import { ShortlistClient } from "@/components/ShortlistClient";

export const metadata: Metadata = {
  title: "Shortlist & Parents Decision PDF",
  description:
    "Save BS/FSc options, compare merit and net fees side by side, share on WhatsApp, and print a clean A4 Parents Decision PDF.",
};

export default function ShortlistPage() {
  return <ShortlistClient />;
}
