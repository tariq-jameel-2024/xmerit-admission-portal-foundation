import type { Metadata } from "next";

import { UniversitiesExplorer } from "@/components/UniversitiesExplorer";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "KPK Universities",
  description:
    "Compare KPK universities by district, weightage, accepted entry test, latest closing merit, semester fee, and published scholarship tiers.",
};

export default async function UniversitiesPage() {
  const dataset = await getInstituteDataset();
  const universities = dataset.institutes.filter(
    (bundle) => bundle.institute.type === "UNIVERSITY",
  );

  return (
    <div className="space-y-6">
      <UniversitiesExplorer bundles={universities} />
    </div>
  );
}
