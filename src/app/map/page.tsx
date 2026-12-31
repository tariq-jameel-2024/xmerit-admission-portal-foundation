import type { Metadata } from "next";
import { Suspense } from "react";

import { CampusMapClient } from "@/components/CampusMapClient";
import type { CampusMapPoint } from "@/components/CampusMapExplorer";
import { CAMPUS_COORDINATES } from "@/data/kpk-campus-coordinates";
import { allKpkFscColleges } from "@/data/kpk-fsc-colleges";
import { loadLiveLedger } from "@/lib/live-ledger";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "KPK Campus Map",
  description: "Interactive campus map of KPK universities, BS colleges, and FSc colleges with exact locations, directions, and institute details.",
};

function lowestFeeFromPrograms(fees: Array<number | null | undefined>): number | null {
  const nums = fees.filter((v): v is number => typeof v === "number" && Number.isFinite(v) && v > 0);
  if (nums.length === 0) return null;
  return Math.min(...nums);
}

export default async function CampusMapPage() {
  const ledger = await loadLiveLedger();

  const institutePoints: CampusMapPoint[] = ledger.institutes.flatMap((b): CampusMapPoint[] => {
    const coord = CAMPUS_COORDINATES[b.institute.slug];
    if (!coord) return [];
    const kind: CampusMapPoint["kind"] = b.institute.type === "UNIVERSITY" ? "UNIVERSITY" : "BS_COLLEGE";
    return [{
      slug: b.institute.slug,
      name: b.institute.name,
      shortName: b.institute.shortName,
      kind,
      sector: b.institute.sector,
      district: b.institute.district,
      address: coord.address,
      transitNote: coord.transitNote,
      areaLabel: coord.areaLabel,
      lat: coord.lat,
      lng: coord.lng,
      href: `/institutes/${b.institute.slug}`,
      programmeCount: b.programs.length,
      lowestFee: lowestFeeFromPrograms(b.programs.map((p) => p.semesterFee)),
      hasHostel: Boolean(b.institute.hasHostel),
      applyUrl: b.institute.applyUrl,
    }];
  });

  const fscPoints: CampusMapPoint[] = allKpkFscColleges.flatMap((c): CampusMapPoint[] => {
    const coord = CAMPUS_COORDINATES[c.slug];
    if (!coord) return [];
    const lowest = Math.min(...c.groups.flatMap((g) => [g.firstYearFee.totalForYear, g.secondYearFee.totalForYear]));
    return [{
      slug: c.slug,
      name: c.name,
      shortName: c.shortName,
      kind: "FSC_COLLEGE",
      sector: c.sector,
      district: c.district,
      address: coord.address,
      transitNote: coord.transitNote,
      areaLabel: coord.areaLabel,
      lat: coord.lat,
      lng: coord.lng,
      href: `/fsc-colleges/${c.slug}`,
      programmeCount: c.groups.length,
      lowestFee: Number.isFinite(lowest) ? lowest : null,
      hasHostel: Boolean(c.hasHostel),
      applyUrl: c.applyUrl,
    }];
  });

  const points = [...institutePoints, ...fscPoints].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <Suspense fallback={<div className="rounded-[14px] border border-[#E2E4E8] bg-white p-8 text-sm text-body dark:border-[#282C32] dark:bg-[#17191C]">Loading campus map…</div>}>
        <CampusMapClient points={points} />
      </Suspense>
    </main>
  );
}
