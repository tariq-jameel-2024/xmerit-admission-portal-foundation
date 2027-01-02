import { and, desc, eq } from "drizzle-orm";
import { unstable_noStore as noStore } from "next/cache";

import { admissionDeadlines, buildSnapshotDataset } from "@/data/kpk-dataset";
import {
  CENTRALIZED_TESTS,
  getCentralTestDef,
  normalizeCentralTestCode,
} from "@/data/past-papers-tests";
import { pastPapers } from "@/db/schema";

import {
  applyOverridesToPastPapers,
  localOverridesEnabled,
  readAdminOverrides,
} from "./admin-overrides";
import { getDatabase } from "./db";
import { isoToPktDateKey } from "./deadlines-engine";
import { slugifyProgram } from "./format";
import { loadLiveLedger } from "./live-ledger";
import type {
  AdmissionCycleRecord,
  AdmissionDeadline,
  CentralizedTestDef,
  EntranceTestScheduleRecord,
  InstituteBundle,
  InstituteDataset,
  PastPaperCentralSummary,
  PastPaperRecord,
  PastPaperScope,
  PastPapersSummary,
  PastPaperType,
  PastPaperUniversitySummary,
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

export async function getAdmissionDeadlines(): Promise<readonly AdmissionDeadline[]> {
  const ledger = await loadLiveLedger();
  const instById = new Map(ledger.institutes.map((b) => [b.institute.id, b.institute]));

  const live: AdmissionDeadline[] = [];
  const coveredInstituteSlugs = new Set<string>();
  const coveredCycleIds = new Set<string>();

  for (const cycle of ledger.admissionCycles) {
    const inst = instById.get(cycle.instituteId);
    if (!inst) continue;
    // Any live cycle (even one with its date cleared) supersedes bundled
    // fallback deadlines for that institute so admin edits stay authoritative.
    coveredInstituteSlugs.add(inst.slug);
    coveredCycleIds.add(cycle.id);
    const closesOn = isoToPktDateKey(cycle.closesAt);
    if (!closesOn) continue;
    live.push({
      id: `dl_cycle_${cycle.id}`,
      instituteSlug: inst.slug,
      instituteName: inst.shortName || inst.name,
      title: `${cycle.intakeSession} — Application closes`,
      closesOn,
      portalUrl: cycle.officialPortalUrl || inst.applyUrl,
      note: `${cycle.isOfficialVerified ? "Verified cycle window" : "Cycle window"} · ${cycle.typicalAnnualWindow}`,
    });
  }

  for (const test of ledger.entranceTests) {
    const closesOn = isoToPktDateKey(test.registrationClosesAt);
    if (!closesOn) continue;
    coveredCycleIds.add(test.id);
    live.push({
      id: `dl_test_${test.id}`,
      instituteSlug: "",
      instituteName: test.conductingBody,
      title: `${test.title} — Registration closes`,
      closesOn,
      portalUrl: test.officialUrl,
      note: `${test.sessionLabel}${test.isOfficialVerified ? " · Verified" : ""}`,
    });
  }

  const fallback = admissionDeadlines.filter(
    (d) => !coveredInstituteSlugs.has(d.instituteSlug) && !coveredCycleIds.has(d.id),
  );

  return [...live, ...fallback].sort((a, b) => a.closesOn.localeCompare(b.closesOn));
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

// ── Past Papers Read Helpers ────────────────────────────────────────────────

function toPastPaperScope(value: string): PastPaperScope {
  return value === "CENTRAL_TEST" ? "CENTRAL_TEST" : "UNIVERSITY_TEST";
}

function toPastPaperType(value: string): PastPaperType {
  if (
    value === "SOLVED_PAPER" ||
    value === "ANSWER_KEY" ||
    value === "SAMPLE_PAPER" ||
    value === "SYLLABUS"
  ) {
    return value;
  }
  return "PAST_PAPER";
}

function toIsoString(value: Date | string | null | undefined): string {
  if (!value) return new Date().toISOString();
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? new Date().toISOString() : d.toISOString();
}

async function queryPastPapersRows(onlyPublished: boolean): Promise<PastPaperRecord[]> {
  try {
    noStore();
  } catch {
    // Safe outside Next.js request context
  }

  const ledger = await loadLiveLedger();
  const instById = new Map(ledger.institutes.map((b) => [b.institute.id, b.institute]));

  let records: PastPaperRecord[] = [];
  const db = getDatabase();
  if (db) {
    try {
      const rows = await db
        .select({
          id: pastPapers.id,
          scope: pastPapers.scope,
          testCode: pastPapers.testCode,
          instituteId: pastPapers.instituteId,
          title: pastPapers.title,
          year: pastPapers.year,
          session: pastPapers.session,
          track: pastPapers.track,
          paperType: pastPapers.paperType,
          externalFileUrl: pastPapers.externalFileUrl,
          fileName: pastPapers.fileName,
          fileSizeBytes: pastPapers.fileSizeBytes,
          hasStoredPdf: pastPapers.hasStoredPdf,
          isSolved: pastPapers.isSolved,
          isOfficialVerified: pastPapers.isOfficialVerified,
          isPublished: pastPapers.isPublished,
          createdAt: pastPapers.createdAt,
          updatedAt: pastPapers.updatedAt,
        })
        .from(pastPapers)
        .orderBy(desc(pastPapers.updatedAt), desc(pastPapers.year));

      records = rows.map((row) => ({
        id: row.id,
        scope: toPastPaperScope(row.scope),
        testCode: row.testCode ? normalizeCentralTestCode(row.testCode) : null,
        instituteId: row.instituteId,
        title: row.title,
        year: row.year,
        session: row.session,
        track: row.track,
        paperType: toPastPaperType(row.paperType),
        externalFileUrl: row.externalFileUrl,
        fileName: row.fileName,
        fileSizeBytes: row.fileSizeBytes,
        hasStoredPdf: row.hasStoredPdf,
        isSolved: row.isSolved,
        isOfficialVerified: row.isOfficialVerified,
        isPublished: row.isPublished,
        createdAt: toIsoString(row.createdAt),
        updatedAt: toIsoString(row.updatedAt),
      }));
    } catch {
      // Gracefully degrade when DB is offline or PastPaper table is not yet pushed.
      records = [];
    }
  }

  if (localOverridesEnabled()) {
    try {
      const overrides = await readAdminOverrides();
      records = applyOverridesToPastPapers(records, overrides);
    } catch {
      // Ignore malformed local override file.
    }
  }

  const enriched = records.map((record) => {
    const inst = record.instituteId ? instById.get(record.instituteId) : undefined;
    return {
      ...record,
      scope: toPastPaperScope(record.scope),
      testCode: record.testCode ? normalizeCentralTestCode(record.testCode) : null,
      paperType: toPastPaperType(record.paperType),
      instituteName: inst?.name ?? record.instituteName ?? null,
      instituteShortName: inst?.shortName ?? record.instituteShortName ?? null,
      instituteSlug: inst?.slug ?? record.instituteSlug ?? null,
    };
  });

  const filtered = onlyPublished ? enriched.filter((p) => p.isPublished) : enriched;
  return filtered.sort((a, b) =>
    onlyPublished
      ? b.year - a.year || b.createdAt.localeCompare(a.createdAt)
      : b.updatedAt.localeCompare(a.updatedAt) || b.year - a.year,
  );
}

export async function getAllPastPapersForAdmin(): Promise<PastPaperRecord[]> {
  return queryPastPapersRows(false);
}

export async function getPastPapersSummary(): Promise<PastPapersSummary> {
  const [ledger, published] = await Promise.all([
    loadLiveLedger(),
    queryPastPapersRows(true),
  ]);

  const byTestCode = new Map<string, PastPaperRecord[]>();
  const byInstituteId = new Map<string, PastPaperRecord[]>();

  for (const p of published) {
    if (p.scope === "CENTRAL_TEST" && p.testCode) {
      const code = normalizeCentralTestCode(p.testCode);
      const list = byTestCode.get(code) ?? [];
      list.push(p);
      byTestCode.set(code, list);
    } else if (p.scope === "UNIVERSITY_TEST" && p.instituteId) {
      const list = byInstituteId.get(p.instituteId) ?? [];
      list.push(p);
      byInstituteId.set(p.instituteId, list);
    }
  }

  const { PAST_PAPER_BLUEPRINTS } = await import("@/data/kpk-past-papers");

  const centralTests: PastPaperCentralSummary[] = CENTRALIZED_TESTS.map((test) => {
    const items = byTestCode.get(test.testCode) ?? [];
    const bp = PAST_PAPER_BLUEPRINTS.filter((p) => p.testCode === test.testCode);
    const years = [...items.map((i) => i.year), ...bp.map((p) => p.year)];
    const tracks = Array.from(new Set([...items.map((i) => i.track), ...bp.map((p) => p.track)]));
    return {
      test,
      paperCount: items.length + bp.length,
      solvedCount: items.filter((i) => i.isSolved || i.paperType === "SOLVED_PAPER").length + bp.length,
      latestYear: years.length > 0 ? Math.max(...years) : null,
      tracks: tracks.length > 0 ? tracks : [...test.defaultTracks],
    };
  });

  const blueprintsBySlug = new Map<string, typeof PAST_PAPER_BLUEPRINTS[number][]>();
  for (const bp of PAST_PAPER_BLUEPRINTS) {
    for (const slug of bp.applicableInstitutes) {
      const arr = blueprintsBySlug.get(slug) ?? [];
      arr.push(bp);
      blueprintsBySlug.set(slug, arr);
    }
  }

  const universities: PastPaperUniversitySummary[] = ledger.institutes
    .filter((b) => b.institute.type === "UNIVERSITY")
    .map((b) => {
      const items = byInstituteId.get(b.institute.id) ?? [];
      const bp = blueprintsBySlug.get(b.institute.slug) ?? [];
      const years = [...items.map((i) => i.year), ...bp.map((p) => p.year)];
      const tracks = Array.from(new Set([...items.map((i) => i.track), ...bp.map((p) => p.track)]));
      const paperCount = items.length + bp.length;
      const solvedCount = items.filter((i) => i.isSolved || i.paperType === "SOLVED_PAPER").length + bp.length;
      return {
        institute: b.institute,
        paperCount,
        solvedCount,
        latestYear: years.length > 0 ? Math.max(...years) : null,
        tracks,
      };
    })
    .sort((a, b) => {
      if (b.paperCount !== a.paperCount) return b.paperCount - a.paperCount;
      return a.institute.name.localeCompare(b.institute.name);
    });

  const blueprintTotal = PAST_PAPER_BLUEPRINTS.length;
  return {
    source: ledger.meta.source,
    totalPublished: published.length + blueprintTotal,
    centralTests,
    universities,
  };
}

export async function getPastPapersByTestCode(testCode: string): Promise<{
  test: CentralizedTestDef;
  papers: PastPaperRecord[];
  schedule: EntranceTestScheduleRecord | null;
} | null> {
  const def = getCentralTestDef(testCode);
  if (!def) return null;

  const [allPublished, schedules] = await Promise.all([
    queryPastPapersRows(true),
    getEntranceTestSchedules(),
  ]);

  const papers = allPublished.filter(
    (p) =>
      p.scope === "CENTRAL_TEST" &&
      p.testCode !== null &&
      normalizeCentralTestCode(p.testCode) === def.testCode,
  );

  const schedule = def.scheduleTestCode
    ? schedules.find((s) => s.testCode === def.scheduleTestCode) ?? null
    : null;

  return { test: def, papers, schedule };
}

export async function getPastPapersByInstituteSlug(slug: string): Promise<{
  bundle: InstituteBundle;
  papers: PastPaperRecord[];
} | null> {
  const bundle = await getInstituteBySlug(slug);
  if (!bundle) return null;

  const allPublished = await queryPastPapersRows(true);
  const papers = allPublished.filter(
    (p) => p.scope === "UNIVERSITY_TEST" && p.instituteId === bundle.institute.id,
  );
  return { bundle, papers };
}
