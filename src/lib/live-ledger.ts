import { asc, desc } from "drizzle-orm";
import { unstable_noStore as noStore } from "next/cache";

import { buildSnapshotDataset } from "@/data/kpk-dataset";
import { admissionCycleSeed, entranceTestScheduleSeed } from "@/data/kpk-deadlines";
import { allKpkFscColleges, type FscCollege } from "@/data/kpk-fsc-colleges";
import { applyOverridesToCycles, applyOverridesToFsc, applyOverridesToInstitutes, applyOverridesToTests, hasAnyOverrides, localOverridesEnabled, readAdminOverrides } from "./admin-overrides";
import {
  admissionCycles,
  entranceTestSchedules,
  fscCollegeOverrides,
  institutes,
  meritRecords,
  programs,
  scholarships,
} from "@/db/schema";
import { ensureSeedData } from "@/db/seed";

import { getDatabase, type XMeritDatabase } from "./db";
import { formatPktDateTime } from "./deadlines-engine";
import type {
  AdmissionCycleRecord,
  DataSource,
  EntranceTestScheduleRecord,
  InstituteBundle,
  InstituteRecord,
  InstituteType,
  MeritRecordData,
  ProgramRecord,
  ProgramWithMerit,
  ScholarshipAudience,
  ScholarshipRecord,
  Sector,
} from "./types";

export interface LiveLedgerMeta {
  source: DataSource;
  syncedAtIso: string;
  syncedAtPkt: string;
  label: string;
  localOverridesActive: boolean;
}

export interface LiveLedgerSnapshot {
  meta: LiveLedgerMeta;
  institutes: readonly InstituteBundle[];
  fscColleges: readonly FscCollege[];
  admissionCycles: readonly AdmissionCycleRecord[];
  entranceTests: readonly EntranceTestScheduleRecord[];
}

const snapshotInstitutes: readonly InstituteBundle[] = buildSnapshotDataset();

function toAudience(value: string): ScholarshipAudience {
  return value === "FEMALE" || value === "MALE" ? value : "ANY";
}

function toInstituteType(value: string): InstituteType {
  return value === "COLLEGE" ? "COLLEGE" : "UNIVERSITY";
}

function toSector(value: string): Sector {
  return value === "PUBLIC" || value === "SEMI_GOVT" ? value : "PRIVATE";
}

function toIso(value: Date | string | null | undefined): string | null {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

function pickLatestMerit(records: readonly MeritRecordData[]): MeritRecordData | null {
  if (records.length === 0) return null;
  return [...records].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.listNumber - a.listNumber;
  })[0]!;
}

async function queryInstitutesFromDb(db: XMeritDatabase): Promise<InstituteBundle[]> {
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
        isAutomaticMeritWaiver: scholarships.isAutomaticMeritWaiver,
      })
      .from(scholarships)
      .orderBy(desc(scholarships.isAutomaticMeritWaiver), desc(scholarships.waiverPercentage)),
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
      isAutomaticMeritWaiver: Boolean(row.isAutomaticMeritWaiver),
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

async function queryCyclesFromDb(db: XMeritDatabase): Promise<readonly AdmissionCycleRecord[]> {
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
}

async function queryTestsFromDb(db: XMeritDatabase): Promise<readonly EntranceTestScheduleRecord[]> {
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
    .from(entranceTestSchedules);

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
}

async function queryFscWithOverrides(db: XMeritDatabase): Promise<readonly FscCollege[]> {
  try {
    const overrides = await db
      .select({
        collegeSlug: fscCollegeOverrides.collegeSlug,
        groupSlug: fscCollegeOverrides.groupSlug,
        firstYearFee: fscCollegeOverrides.firstYearFee,
        secondYearFee: fscCollegeOverrides.secondYearFee,
        firstYearClosingMeritPercent: fscCollegeOverrides.firstYearClosingMeritPercent,
        firstYearClosingMerit: fscCollegeOverrides.firstYearClosingMerit,
        acceptsSecondYearMigration: fscCollegeOverrides.acceptsSecondYearMigration,
      })
      .from(fscCollegeOverrides);

    if (overrides.length === 0) return allKpkFscColleges;

    const map = new Map<string, (typeof overrides)[number]>();
    for (const o of overrides) {
      map.set(`${o.collegeSlug}::${o.groupSlug}`, o);
    }

    return allKpkFscColleges.map((college) => {
      const hasAny = college.groups.some((g) => map.has(`${college.slug}::${g.slug}`));
      if (!hasAny) return college;
      return {
        ...college,
        groups: college.groups.map((g) => {
          const ov = map.get(`${college.slug}::${g.slug}`);
          if (!ov) return g;
          const adjustFee = (
            fee: typeof g.firstYearFee,
            nextTotal: number,
          ): typeof g.firstYearFee => {
            const delta = nextTotal - fee.totalForYear;
            return {
              ...fee,
              totalForYear: nextTotal,
              annualTuition: Math.max(0, fee.annualTuition + delta),
            };
          };
          return {
            ...g,
            firstYearClosingMerit: ov.firstYearClosingMerit,
            firstYearClosingMeritPercent: ov.firstYearClosingMeritPercent,
            acceptsSecondYearMigration: ov.acceptsSecondYearMigration,
            firstYearFee: adjustFee(g.firstYearFee, ov.firstYearFee),
            secondYearFee: adjustFee(g.secondYearFee, ov.secondYearFee),
            twoYearGrandTotal: ov.firstYearFee + ov.secondYearFee,
          };
        }),
      };
    });
  } catch {
    // Table may not be migrated yet in an older DB; keep static FSc catalog.
    return allKpkFscColleges;
  }
}

function buildMeta(source: DataSource, now = new Date(), localOverridesActive = false): LiveLedgerMeta {
  const syncedAtIso = now.toISOString();
  const syncedAtPkt = formatPktDateTime(syncedAtIso);
  const label =
    source === "database"
      ? `Ledger synced from live PostgreSQL · Updated ${syncedAtPkt}`
      : localOverridesActive
        ? `Local override ledger active (PostgreSQL offline) · Updated ${syncedAtPkt}`
        : `Ledger loaded from bundled KPK snapshot (PostgreSQL offline) · Checked ${syncedAtPkt}`;
  return { source, syncedAtIso, syncedAtPkt, label, localOverridesActive };
}

/**
 * Unified server data loader used by ALL Advisor tools and live public views.
 * Always opts out of Next.js data caching (`unstable_noStore()`) and queries
 * PostgreSQL via Drizzle first; degrades gracefully to static `src/data/*`
 * ONLY when `DATABASE_URL` is absent or unreachable.
 */
export async function loadLiveLedger(options?: { db?: XMeritDatabase | null }): Promise<LiveLedgerSnapshot> {
  try {
    noStore();
  } catch {
    // Safe no-op when invoked outside Next.js request context (e.g. CLI scripts).
  }

  const overrides = localOverridesEnabled() ? await readAdminOverrides() : null;
  const active = Boolean(overrides && hasAnyOverrides(overrides));

  const applyLocal = (data: {
    institutes: readonly InstituteBundle[];
    fscColleges: readonly FscCollege[];
    admissionCycles: readonly AdmissionCycleRecord[];
    entranceTests: readonly EntranceTestScheduleRecord[];
  }) => {
    if (!active || !overrides) return data;
    const institutes = applyOverridesToInstitutes(data.institutes, overrides);
    const instituteSlugById = new Map(
      data.institutes.map((b) => [b.institute.id, b.institute.slug]),
    );
    return {
      institutes,
      fscColleges: applyOverridesToFsc(data.fscColleges, overrides),
      admissionCycles: applyOverridesToCycles(data.admissionCycles, overrides, instituteSlugById),
      entranceTests: applyOverridesToTests(data.entranceTests, overrides),
    };
  };

  const snapshotLedger = (): LiveLedgerSnapshot => {
    const data = applyLocal({
      institutes: snapshotInstitutes,
      fscColleges: allKpkFscColleges,
      admissionCycles: admissionCycleSeed,
      entranceTests: entranceTestScheduleSeed,
    });
    return {
      meta: buildMeta("snapshot", new Date(), active),
      ...data,
    };
  };

  const db = options?.db !== undefined ? options.db : getDatabase();
  if (!db) {
    return snapshotLedger();
  }

  try {
    let instBundles = await queryInstitutesFromDb(db);
    if (instBundles.length === 0) {
      await ensureSeedData(db);
      instBundles = await queryInstitutesFromDb(db);
    }

    if (instBundles.length > 0) {
      const [cycles, tests, fscColleges] = await Promise.all([
        queryCyclesFromDb(db),
        queryTestsFromDb(db),
        queryFscWithOverrides(db),
      ]);
      const data = applyLocal({
        institutes: instBundles,
        fscColleges,
        admissionCycles: cycles,
        entranceTests: tests,
      });
      return {
        meta: buildMeta("database", new Date(), active),
        ...data,
      };
    }
  } catch {
    // Unreachable database or unpushed schema — fall through cleanly to snapshot.
  }

  return snapshotLedger();
}
