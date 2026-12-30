import type { Metadata } from "next";

import { MeritCalculatorClient } from "@/components/MeritCalculatorClient";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Merit Calculator",
  description:
    "Calculate BS admission aggregates for KPK universities and HED Government Degree Colleges. See closing-merit gaps and eligible fee waivers.",
};

export default async function MeritCalculatorPage() {
  const dataset = await getInstituteDataset();
  const programCount = dataset.institutes.reduce((total, bundle) => total + bundle.programs.length, 0);

  return (
    <div className="space-y-6">
      <MeritCalculatorClient
        bundles={dataset.institutes}
        source={dataset.source}
        programCount={programCount}
      />
    </div>
  );
}
