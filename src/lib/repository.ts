import { asc, desc } from "drizzle-orm";

import { admissionCycles, entranceTestSchedules, institutes, meritRecords, programs, scholarships } from "@/db/schema";
import { admissionDeadlines, buildSnapshotDataset } from "@/data/kpk-dataset";
import { admissionCycleSeed, entranceTestScheduleSeed } from "@/data/kpk-deadlines";
import { ensureSeedData } from "@/db/seed";

import { getDatabase, type XMeritDatabase } from "./db";
import { slugifyProgram } from "./format";
import type {
  AdmissionCycleRecord,
  AdmissionDeadline,
  DataSource,
  EntranceTestScheduleRecord,
  InstituteBundle,
  InstituteDataset,
  InstituteRecord,
  InstituteType,
  MeritRecordData,
  ProgramRecord,
  ProgramWithMerit,
  ScholarshipAudience,
  ScholarshipRecord,
  Sector,
} from "./types";

/**
 * Read model for the whole application.
 *
 * Live PostgreSQL rows always win; every function degrades gracefully to the
 * bundled KPK snapshot so the preview never renders an empty state, even before
 * `DATABASE_URL` is wired up or if the database is momentarily unreachable.
 */

const snapshotInstitutes: readonly InstituteBundle[] = buildSnapshotDataset();

export const snapshotDataset: InstituteDataset = {
  source: "snapshot",
  institutes: snapshotInstitutes,
};

function toAudience(value: string): ScholarshipAudience {
  return value === "FEMALE" || value === "MALE" ? value : "ANY";
}

function toInstituteType(value: string): InstituteType {
  return value === "COLLEGE" ? "COLLEGE" : "UNIVERSITY";
}

function toSector(value: string): Sector {
  return value === "PUBLIC" || value === "SEMI_GOVT" ? value : "PRIVATE";
}

function pickLatestMerit(records: readonly MeritRecordData[]): MeritRecordData | null {
  if (records.length === 0) return null;
  return [...records].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.listNumber - a.listNumber;
  })[0]!;
}

async function loadFromDatabase(db: XMeritDatabase): Promise<InstituteBundle[]> {
  const [instituteRows, programRows, meritRows, scholarshipRows] = await Promise.all([
    db
      .select({
        id: institutes.id,
        name: institutes.name,
        shortName: institutes.shortName,
        slug: institutes.slug,
        type: institutes.type,
        sector: institutes.sector,
        district: institutes.district,
        address: institutes.address,
        bestForFields: institutes.bestForFields,
        hasHostel: institutes.hasHostel,
        applyUrl: institutes.applyUrl,
        tagline: institutes.tagline,
      })
      .from(institutes)
      .orderBy(asc(institutes.name)),
    db
      .select({
        id: programs.id,
        instituteId: programs.instituteId,
        name: programs.name,
        category: programs.category,
        minInterPercentage: programs.minInterPercentage,
        requiredGroup: programs.requiredGroup,
        semesterFee: programs.semesterFee,
        admissionFee: programs.admissionFee,
        matricWeight: programs.matricWeight,
        interWeight: programs.interWeight,
        testWeight: programs.testWeight,
        acceptedTests: programs.acceptedTests,
        durationYears: programs.durationYears,
      })
      .from(programs)
      .orderBy(asc(programs.name)),
    db
      .select({
        id: meritRecords.id,
        programId: meritRecords.programId,
        year: meritRecords.year,
        session: meritRecords.session,
        listNumber: meritRecords.listNumber,
        quota: meritRecords.quota,
        closingAggregate: meritRecords.closingAggregate,
      })
      .from(meritRecords)
      .orderBy(desc(meritRecords.year), desc(meritRecords.listNumber)),
    db
      .select({
        id: scholarships.id,
        instituteId: scholarships.instituteId,
        title: scholarships.title,
        minFscPercentage: scholarships.minFscPercentage,
        waiverPercentage: scholarships.waiverPercentage,
        conditions: scholarships.conditions,
        applicableGender: scholarships.applicableGender,
      })
      .from(scholarships)
      .orderBy(desc(scholarships.waiverPercentage)),
  ]);

  if (instituteRows.length === 0) return [];

  const meritByProgram = new Map<string, MeritRecordData[]>();
  for (const row of meritRows) {
    const list = meritByProgram.get(row.programId) ?? [];
    list.push({
      id: row.id,
      programId: row.programId,
      year: row.year,
      session: row.session,
      listNumber: row.listNumber,
      quota: row.quota,
      closingAggregate: row.closingAggregate,
    });
    meritByProgram.set(row.programId, list);
  }

  const programsByInstitute = new Map<string, ProgramWithMerit[]>();
  for (const row of programRows) {
    const history = meritByProgram.get(row.id) ?? [];
    const record: ProgramRecord = {
      id: row.id,
      instituteId: row.instituteId,
      name: row.name,
      category: row.category,
      minInterPercentage: row.minInterPercentage,
      requiredGroup: row.requiredGroup,
      semesterFee: row.semesterFee,
      admissionFee: row.admissionFee,
      matricWeight: row.matricWeight,
      interWeight: row.interWeight,
      testWeight: row.testWeight,
      acceptedTests: row.acceptedTests,
      durationYears: row.durationYears,
    };
    const list = programsByInstitute.get(row.instituteId) ?? [];
    list.push({ ...record, latestMerit: pickLatestMerit(history), meritHistory: history });
    programsByInstitute.set(row.instituteId, list);
  }

  const scholarshipsByInstitute = new Map<string, ScholarshipRecord[]>();
  for (const row of scholarshipRows) {
    const list = scholarshipsByInstitute.get(row.instituteId) ?? [];
    list.push({
      id: row.id,
      instituteId: row.instituteId,
      title: row.title,
      minFscPercentage: row.minFscPercentage,
      waiverPercentage: row.waiverPercentage,
      conditions: row.conditions,
      applicableGender: toAudience(row.applicableGender),
    });
    scholarshipsByInstitute.set(row.instituteId, list);
  }

  return instituteRows.map<InstituteBundle>((row) => {
    const institute: InstituteRecord = {
      id: row.id,
      name: row.name,
      shortName: row.shortName,
      slug: row.slug,
      type: toInstituteType(row.type),
      sector: toSector(row.sector),
      district: row.district,
      address: row.address,
      bestForFields: row.bestForFields,
      hasHostel: row.hasHostel,
      applyUrl: row.applyUrl,
      tagline: row.tagline,
    };

    return {
      institute,
      programs: programsByInstitute.get(row.id) ?? [],
      scholarships: scholarshipsByInstitute.get(row.id) ?? [],
    };
  });
}

/** Live database first, bundled snapshot as a graceful fallback. */
export async function getInstituteDataset(): Promise<InstituteDataset> {
  const db = getDatabase();
  if (!db) return snapshotDataset;

  try {
    const live = await loadFromDatabase(db);
    if (live.length > 0) return { source: "database", institutes: live };

    // Tables exist but are empty — seed once, then re-read.
    await ensureSeedData(db);
    const seeded = await loadFromDatabase(db);
    if (seeded.length > 0) {
      return { source: "database" satisfies DataSource, institutes: seeded };
    }
  } catch {
    // Unreachable database (or schema not pushed yet) — fall through to snapshot.
  }

  return snapshotDataset;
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
  // Sort by closing merit desc then fee asc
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

function toIso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export async function getAdmissionCycles(): Promise<readonly AdmissionCycleRecord[]> {
  const db = getDatabase();
  if (!db) return admissionCycleSeed;
  try {
    const rows = await db
      .select({
        id: admissionCycles.id,
        instituteId: admissionCycles.instituteId,
        intakeSession: admissionCycles.intakeSession,
        offersSpringIntake: admissionCycles.offersSpringIntake,
        opensAt: admissionCycles.opensAt,
        closesAt: admissionCycles.closesAt,
        entryTestDate: admissionCycles.entryTestDate,
        meritListDate: admissionCycles.meritListDate,
        typicalAnnualWindow: admissionCycles.typicalAnnualWindow,
        isOfficialVerified: admissionCycles.isOfficialVerified,
        officialPortalUrl: admissionCycles.officialPortalUrl,
        lastVerifiedAt: admissionCycles.lastVerifiedAt,
      })
      .from(admissionCycles);
    if (rows.length === 0) return admissionCycleSeed;
    return rows.map((r) => ({
      id: r.id,
      instituteId: r.instituteId,
      intakeSession: r.intakeSession,
      offersSpringIntake: r.offersSpringIntake,
      opensAt: toIso(r.opensAt),
      closesAt: toIso(r.closesAt),
      entryTestDate: toIso(r.entryTestDate),
      meritListDate: toIso(r.meritListDate),
      typicalAnnualWindow: r.typicalAnnualWindow,
      isOfficialVerified: r.isOfficialVerified,
      officialPortalUrl: r.officialPortalUrl,
      lastVerifiedAt: toIso(r.lastVerifiedAt) ?? new Date().toISOString(),
    }));
  } catch {
    return admissionCycleSeed;
  }
}

export async function getEntranceTestSchedules(): Promise<readonly EntranceTestScheduleRecord[]> {
  const db = getDatabase();
  if (!db) return entranceTestScheduleSeed;
  try {
    const rows = await db
      .select({
        id: entranceTestSchedules.id,
        testCode: entranceTestSchedules.testCode,
        title: entranceTestSchedules.title,
        conductingBody: entranceTestSchedules.conductingBody,
        sessionLabel: entranceTestSchedules.sessionLabel,
        registrationClosesAt: entranceTestSchedules.registrationClosesAt,
        testDate: entranceTestSchedules.testDate,
        typicalScheduleWindow: entranceTestSchedules.typicalScheduleWindow,
        isOfficialVerified: entranceTestSchedules.isOfficialVerified,
        officialUrl: entranceTestSchedules.officialUrl,
        acceptedByInstitutes: entranceTestSchedules.acceptedByInstitutes,
        lastVerifiedAt: entranceTestSchedules.lastVerifiedAt,
      })
      .from(entranceTestSchedules)
      .orderBy(asc(entranceTestSchedules.title));
    if (rows.length === 0) return entranceTestScheduleSeed;
    return rows.map((r) => ({
      id: r.id,
      testCode: r.testCode,
      title: r.title,
      conductingBody: r.conductingBody,
      sessionLabel: r.sessionLabel,
      registrationClosesAt: toIso(r.registrationClosesAt),
      testDate: toIso(r.testDate),
      typicalScheduleWindow: r.typicalScheduleWindow,
      isOfficialVerified: r.isOfficialVerified,
      officialUrl: r.officialUrl,
      acceptedByInstitutes: r.acceptedByInstitutes,
      lastVerifiedAt: toIso(r.lastVerifiedAt) ?? new Date().toISOString(),
    }));
  } catch {
    return entranceTestScheduleSeed;
  }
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
