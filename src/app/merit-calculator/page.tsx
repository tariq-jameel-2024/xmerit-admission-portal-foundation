import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, FileText } from "lucide-react";

import { MeritCalculatorClient } from "@/components/MeritCalculatorClient";
import { loadLiveLedger } from "@/lib/live-ledger";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Merit Calculator",
  description:
    "Calculate BS admission aggregates for KPK universities and HED Government Degree Colleges. See closing-merit gaps and eligible fee waivers.",
};

export default async function MeritCalculatorPage() {
  const [dataset, ledger] = await Promise.all([getInstituteDataset(), loadLiveLedger()]);
  const programCount = dataset.institutes.reduce((total, bundle) => total + bundle.programs.length, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {[
          { code: "ETEA", label: "ETEA" },
          { code: "KMU-CAT", label: "KMU-CAT" },
          { code: "MDCAT", label: "MDCAT" },
          { code: "NTS-NAT", label: "NTS NAT" },
        ].map((t) => (
          <Link key={t.code} href={`/past-papers?test=${encodeURIComponent(t.code)}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-3 py-2 text-[11px] font-semibold text-body transition-colors hover:border-[#DC2626]/30 hover:text-ink dark:border-[#282C32] dark:bg-[#17191C]">
            <FileText className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" />
            Practice {t.label} Past Papers
            <ArrowUpRight className="h-3 w-3 opacity-60" />
          </Link>
        ))}
      </div>
      <MeritCalculatorClient
        bundles={dataset.institutes}
        fscColleges={ledger.fscColleges}
        source={dataset.source}
        programCount={programCount}
      />
    </div>
  );
}
