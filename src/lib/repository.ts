import { admissionDeadlines, buildSnapshotDataset } from "@/data/kpk-dataset";

import { slugifyProgram } from "./format";
import { loadLiveLedger } from "./live-ledger";
import type {
  AdmissionCycleRecord,
  AdmissionDeadline,
  EntranceTestScheduleRecord,
  InstituteBundle,
  InstituteDataset,
  ProgramWithMerit,
} from "./types";

/**
 * Read model for the whole application.
 *
 * Delegates to the unified live PostgreSQL-first ledger (`loadLiveLedger()`),
 * which always opts out of static caching and degrades gracefully to the bundled
 * KPK snapshot only when PostgreSQL is unreachable.
 */

export const snapshotDataset: InstituteDataset = {
  source: "snapshot",
  institutes: buildSnapshotDataset(),
};

export async function getInstituteDataset(): Promise<InstituteDataset> {
  const ledger = await loadLiveLedger();
  return { source: ledger.meta.source, institutes: ledger.institutes };
}

export async function getInstituteBySlug(slug: string): Promise<InstituteBundle | null> {
  const dataset = await getInstituteDataset();
  return dataset.institutes.find((bundle) => bundle.institute.slug === slug) ?? null;
}

export async function getProgramBySlug(
  instituteSlug: string,
  programSlug: string,
): Promise<{ bundle: InstituteBundle; program: ProgramWithMerit } | null> {
  const bundle = await getInstituteBySlug(instituteSlug);
  if (!bundle) return null;
  const program = bundle.programs.find((p) => slugifyProgram(p.name) === programSlug) ?? null;
  if (!program) return null;
  return { bundle, program };
}

/** Find the same-named programme at other KPK institutes (for alternatives). */
export async function getSameProgramAlternatives(
  programName: string,
  excludeInstituteId: string,
  limit = 6,
): Promise<Array<{ bundle: InstituteBundle; program: ProgramWithMerit }>> {
  const dataset = await getInstituteDataset();
  const needle = programName.toLowerCase().trim();
  const out: Array<{ bundle: InstituteBundle; program: ProgramWithMerit }> = [];
  for (const bundle of dataset.institutes) {
    if (bundle.institute.id === excludeInstituteId) continue;
    const match = bundle.programs.find((p) => p.name.toLowerCase().trim() === needle);
    if (match) out.push({ bundle, program: match });
  }
  out.sort((a, b) => {
    const ac = a.program.latestMerit?.closingAggregate ?? -1;
    const bc = b.program.latestMerit?.closingAggregate ?? -1;
    if (bc !== ac) return bc - ac;
    return (a.program.semesterFee ?? Number.MAX_SAFE_INTEGER) - (b.program.semesterFee ?? Number.MAX_SAFE_INTEGER);
  });
  return out.slice(0, limit);
}

export function getAdmissionDeadlines(): readonly AdmissionDeadline[] {
  return admissionDeadlines;
}

export async function getAdmissionCycles(): Promise<readonly AdmissionCycleRecord[]> {
  const ledger = await loadLiveLedger();
  return ledger.admissionCycles;
}

export async function getEntranceTestSchedules(): Promise<readonly EntranceTestScheduleRecord[]> {
  const ledger = await loadLiveLedger();
  return ledger.entranceTests;
}

export async function getAdmissionCycleForInstitute(instituteId: string): Promise<AdmissionCycleRecord | null> {
  const cycles = await getAdmissionCycles();
  return cycles.find((c) => c.instituteId === instituteId) ?? null;
}

export interface PlatformStats {
  institutes: number;
  universities: number;
  colleges: number;
  programs: number;
  scholarships: number;
  districts: number;
  highestWaiver: number;
  lowestSemesterFee: number | null;
  highestClosingMerit: number | null;
}

export function computePlatformStats(institutesData: readonly InstituteBundle[]): PlatformStats {
  const allPrograms = institutesData.flatMap((bundle) => bundle.programs);
  const allScholarships = institutesData.flatMap((bundle) => bundle.scholarships);
  const fees = allPrograms
    .map((program) => program.semesterFee)
    .filter((fee): fee is number => typeof fee === "number");
  const closings = allPrograms
    .map((program) => program.latestMerit?.closingAggregate)
    .filter((value): value is number => typeof value === "number");

  return {
    institutes: institutesData.length,
    universities: institutesData.filter((bundle) => bundle.institute.type === "UNIVERSITY").length,
    colleges: institutesData.filter((bundle) => bundle.institute.type === "COLLEGE").length,
    programs: allPrograms.length,
    scholarships: allScholarships.length,
    districts: new Set(institutesData.map((bundle) => bundle.institute.district)).size,
    highestWaiver: allScholarships.reduce(
      (max, scholarship) => Math.max(max, scholarship.waiverPercentage),
      0,
    ),
    lowestSemesterFee: fees.length > 0 ? Math.min(...fees) : null,
    highestClosingMerit: closings.length > 0 ? Math.max(...closings) : null,
  };
}
