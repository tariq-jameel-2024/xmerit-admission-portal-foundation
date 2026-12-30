import type { Metadata } from "next";

import { HedCollegesClient } from "@/components/HedCollegesClient";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "HED BS Colleges",
  description:
    "Direct FSc-merit BS admissions at HED Khyber Pakhtunkhwa Government Degree Colleges. No entry test; Hafiz-e-Quran and gap-year adjustments applied.",
};

export default async function HedCollegesPage() {
  const dataset = await getInstituteDataset();
  const colleges = dataset.institutes.filter((bundle) => bundle.institute.type === "COLLEGE");

  return (
    <div className="space-y-6">
      <HedCollegesClient colleges={colleges} />
    </div>
  );
}
