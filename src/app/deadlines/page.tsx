import type { Metadata } from "next";

import { DeadlinesClient } from "@/components/DeadlinesClient";
import { formatPktDateTime, resolveCycle, resolveEntranceTest } from "@/lib/deadlines-engine";
import { getAdmissionCycles, getEntranceTestSchedules, getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admission Deadlines",
  description:
    "KPK entrance test schedules and admission cycle status for universities and HED BS colleges. Verified dates only; no fabricated deadlines.",
};

function requiredTestForBundle(bundle: {
  programs: readonly { acceptedTests: readonly string[]; testWeight: number }[];
  institute: { type: string; sector: string };
}): string {
  const joined = bundle.programs.flatMap((p) => p.acceptedTests).join(" | ").toLowerCase();
  const hasTest = bundle.programs.some((p) => p.testWeight > 0);
  const hasDirect = bundle.programs.some((p) => p.testWeight === 0);

  const named: string[] = [];
  if (joined.includes("etea")) named.push("ETEA Engineering");
  if (joined.includes("kmu")) named.push("KMU-CAT");
  if (joined.includes("nat") || joined.includes("nts")) named.push("NTS NAT");
  if (joined.includes("nu test") || joined.includes("fast")) named.push("FAST-NU Test");
  if (joined.includes("giki")) named.push("GIKI Test");
  if (joined.includes("entry test") && named.length === 0) named.push("University Entry Test");

  if (!hasTest || (named.length === 0 && hasDirect)) {
    return bundle.institute.type === "COLLEGE"
      ? bundle.institute.sector === "SEMI_GOVT"
        ? "Direct FSc + Interview"
        : "No test (HED OCAS / Direct FSc)"
      : "No entry test (direct merit)";
  }
  if (named.length > 0 && hasDirect) return `${named.join(" / ")} / Direct merit`;
  if (named.length > 0) return named.join(" / ");
  return "See official notice";
}

export default async function DeadlinesPage() {
  const [dataset, cycles, tests] = await Promise.all([
    getInstituteDataset(),
    getAdmissionCycles(),
    getEntranceTestSchedules(),
  ]);

  const now = new Date();
  const bundleById = new Map(dataset.institutes.map((b) => [b.institute.id, b]));

  const resolvedCycles = cycles
    .map((cycle) => {
      const bundle = bundleById.get(cycle.instituteId);
      if (!bundle) return null;
      return {
        ...resolveCycle(cycle, bundle, now),
        requiredTest: requiredTestForBundle(bundle),
      };
    })
    .filter((v): v is NonNullable<typeof v> => v !== null)
    .sort((a, b) => {
      const rank = (s: string) =>
        s === "VERIFIED_OPEN" ? 0 : s === "VERIFIED_UPCOMING" ? 1 : s === "AWAITING_OFFICIAL_NOTICE" ? 2 : 3;
      const dr = rank(a.status) - rank(b.status);
      if (dr !== 0) return dr;
      return a.instituteName.localeCompare(b.instituteName);
    });

  const resolvedTests = tests.map((t) => resolveEntranceTest(t, now));

  return (
    <div className="space-y-6">
      <DeadlinesClient
        tests={resolvedTests}
        cycles={resolvedCycles}
        generatedAtPkt={formatPktDateTime(now.toISOString())}
      />
    </div>
  );
}
