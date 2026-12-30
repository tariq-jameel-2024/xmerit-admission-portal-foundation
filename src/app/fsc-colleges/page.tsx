import type { Metadata } from "next";

import { FscCollegesClient } from "@/components/FscCollegesClient";
import { getAllFscColleges } from "@/data/kpk-fsc-colleges";

export const metadata: Metadata = {
  title: "FSc / Intermediate Colleges (1st Year & 2nd Year)",
  description:
    "KPK FSc & Intermediate colleges across all 8 BISE boards — 1st Year admission, 2nd Year migration, fees, merit, and BS readiness.",
};

export default function FscCollegesPage() {
  const colleges = getAllFscColleges();
  return (
    <div className="space-y-6">
      <FscCollegesClient colleges={colleges} />
    </div>
  );
}
