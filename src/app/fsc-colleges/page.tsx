import type { Metadata } from "next";

import { FscCollegesClient } from "@/components/FscCollegesClient";
import { loadLiveLedger } from "@/lib/live-ledger";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FSc / Intermediate Colleges (1st Year & 2nd Year)",
  description:
    "KPK FSc & Intermediate colleges across all 8 BISE boards — 1st Year admission, 2nd Year migration, fees, merit, and BS readiness.",
};

export default async function FscCollegesPage() {
  const ledger = await loadLiveLedger();
  return (
    <div className="space-y-6">
      <FscCollegesClient colleges={ledger.fscColleges} />
    </div>
  );
}
