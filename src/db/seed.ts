import { and, count, like, notInArray, sql } from "drizzle-orm";

import { buildSeedPayload } from "@/data/kpk-dataset";

import type { XMeritDatabase } from "@/lib/db";

import { admissionCycles, entranceTestSchedules, institutes, meritRecords, programs, scholarships } from "./schema";
import { admissionCycleSeed, entranceTestScheduleSeed } from "@/data/kpk-deadlines";

export interface SeedSummary {
  institutes: number;
  programs: number;
  meritRecords: number;
  scholarships: number;
}

/**
 * Idempotent, upsert-based seeding for the xMerit knowledge base.
 *
 * Every row carries a deterministic primary key, so running the pipeline any
 * number of times converges on the exact same dataset — safe for CI, preview
 * environments and production re-deploys alike.
 */
export async function seedDatabase(db: XMeritDatabase): Promise<SeedSummary> {
  const payload = buildSeedPayload();
  const now = new Date();

  await db
    .insert(institutes)
    .values(
      payload.institutes.map((institute) => ({
        id: institute.id,
        name: institute.name,
        slug: institute.slug,
        type: institute.type,
        sector: institute.sector,
        district: institute.district,
        address: institute.address,
        bestForFields: [...institute.bestForFields],
        hasHostel: institute.hasHostel,
        applyUrl: institute.applyUrl,
        shortName: institute.shortName,
        tagline: institute.tagline,
        createdAt: now,
        updatedAt: now,
      })),
    )
    .onConflictDoUpdate({
      target: institutes.id,
      set: {
        name: sql`excluded."name"`,
        slug: sql`excluded."slug"`,
        type: sql`excluded."type"`,
        sector: sql`excluded."sector"`,
        district: sql`excluded."district"`,
        address: sql`excluded."address"`,
        bestForFields: sql`excluded."bestForFields"`,
        hasHostel: sql`excluded."hasHostel"`,
        applyUrl: sql`excluded."applyUrl"`,
        shortName: sql`excluded."shortName"`,
        tagline: sql`excluded."tagline"`,
        updatedAt: sql`now()`,
      },
    });

  await db
    .insert(programs)
    .values(
      payload.programs.map((program) => ({
        id: program.id,
        instituteId: program.instituteId,
        name: program.name,
        category: program.category,
        minInterPercentage: program.minInterPercentage,
        requiredGroup: [...program.requiredGroup],
        semesterFee: program.semesterFee,
        admissionFee: program.admissionFee,
        matricWeight: program.matricWeight,
        interWeight: program.interWeight,
        testWeight: program.testWeight,
        acceptedTests: [...program.acceptedTests],
        durationYears: program.durationYears,
      })),
    )
    .onConflictDoUpdate({
      target: programs.id,
      set: {
        instituteId: sql`excluded."instituteId"`,
        name: sql`excluded."name"`,
        category: sql`excluded."category"`,
        minInterPercentage: sql`excluded."minInterPercentage"`,
        requiredGroup: sql`excluded."requiredGroup"`,
        semesterFee: sql`excluded."semesterFee"`,
        admissionFee: sql`excluded."admissionFee"`,
        matricWeight: sql`excluded."matricWeight"`,
        interWeight: sql`excluded."interWeight"`,
        testWeight: sql`excluded."testWeight"`,
        acceptedTests: sql`excluded."acceptedTests"`,
        durationYears: sql`excluded."durationYears"`,
      },
    });

  await db
    .insert(meritRecords)
    .values(
      payload.meritRecords.map((record) => ({
        id: record.id,
        programId: record.programId,
        year: record.year,
        session: record.session,
        listNumber: record.listNumber,
        quota: record.quota,
        closingAggregate: record.closingAggregate,
      })),
    )
    .onConflictDoUpdate({
      target: meritRecords.id,
      set: {
        programId: sql`excluded."programId"`,
        year: sql`excluded."year"`,
        session: sql`excluded."session"`,
        listNumber: sql`excluded."listNumber"`,
        quota: sql`excluded."quota"`,
        closingAggregate: sql`excluded."closingAggregate"`,
      },
    });

  await db
    .insert(scholarships)
    .values(
      payload.scholarships.map((scholarship) => ({
        id: scholarship.id,
        instituteId: scholarship.instituteId,
        title: scholarship.title,
        minFscPercentage: scholarship.minFscPercentage,
        waiverPercentage: scholarship.waiverPercentage,
        conditions: scholarship.conditions,
        applicableGender: scholarship.applicableGender,
        isAutomaticMeritWaiver: Boolean(scholarship.isAutomaticMeritWaiver),
      })),
    )
    .onConflictDoUpdate({
      target: scholarships.id,
      set: {
        instituteId: sql`excluded."instituteId"`,
        title: sql`excluded."title"`,
        minFscPercentage: sql`excluded."minFscPercentage"`,
        waiverPercentage: sql`excluded."waiverPercentage"`,
        conditions: sql`excluded."conditions"`,
        applicableGender: sql`excluded."applicableGender"`,
        isAutomaticMeritWaiver: sql`excluded."isAutomaticMeritWaiver"`,
      },
    });

  // Purge stale seeded scholarship IDs (e.g. removed fake public-university blanket waivers)
  // while preserving custom admin-added rows (`sch-admin-*`).
  const activeScholarshipIds = payload.scholarships.map((s) => s.id);
  if (activeScholarshipIds.length > 0) {
    await db
      .delete(scholarships)
      .where(and(like(scholarships.id, "sch_%"), notInArray(scholarships.id, activeScholarshipIds)));
  }

  await db
    .insert(admissionCycles)
    .values(
      admissionCycleSeed.map((c) => ({
        id: c.id,
        instituteId: c.instituteId,
        intakeSession: c.intakeSession,
        offersSpringIntake: c.offersSpringIntake,
        opensAt: c.opensAt ? new Date(c.opensAt) : null,
        closesAt: c.closesAt ? new Date(c.closesAt) : null,
        entryTestDate: c.entryTestDate ? new Date(c.entryTestDate) : null,
        meritListDate: c.meritListDate ? new Date(c.meritListDate) : null,
        typicalAnnualWindow: c.typicalAnnualWindow,
        isOfficialVerified: c.isOfficialVerified,
        officialPortalUrl: c.officialPortalUrl,
        lastVerifiedAt: new Date(c.lastVerifiedAt),
      })),
    )
    .onConflictDoUpdate({
      target: admissionCycles.id,
      set: {
        instituteId: sql`excluded."instituteId"`,
        intakeSession: sql`excluded."intakeSession"`,
        offersSpringIntake: sql`excluded."offersSpringIntake"`,
        opensAt: sql`excluded."opensAt"`,
        closesAt: sql`excluded."closesAt"`,
        entryTestDate: sql`excluded."entryTestDate"`,
        meritListDate: sql`excluded."meritListDate"`,
        typicalAnnualWindow: sql`excluded."typicalAnnualWindow"`,
        isOfficialVerified: sql`excluded."isOfficialVerified"`,
        officialPortalUrl: sql`excluded."officialPortalUrl"`,
        lastVerifiedAt: sql`excluded."lastVerifiedAt"`,
      },
    });

  await db
    .insert(entranceTestSchedules)
    .values(
      entranceTestScheduleSeed.map((t) => ({
        id: t.id,
        testCode: t.testCode,
        title: t.title,
        conductingBody: t.conductingBody,
        sessionLabel: t.sessionLabel,
        registrationClosesAt: t.registrationClosesAt ? new Date(t.registrationClosesAt) : null,
        testDate: t.testDate ? new Date(t.testDate) : null,
        typicalScheduleWindow: t.typicalScheduleWindow,
        isOfficialVerified: t.isOfficialVerified,
        officialUrl: t.officialUrl,
        acceptedByInstitutes: t.acceptedByInstitutes,
        lastVerifiedAt: new Date(t.lastVerifiedAt),
      })),
    )
    .onConflictDoUpdate({
      target: entranceTestSchedules.id,
      set: {
        testCode: sql`excluded."testCode"`,
        title: sql`excluded."title"`,
        conductingBody: sql`excluded."conductingBody"`,
        sessionLabel: sql`excluded."sessionLabel"`,
        registrationClosesAt: sql`excluded."registrationClosesAt"`,
        testDate: sql`excluded."testDate"`,
        typicalScheduleWindow: sql`excluded."typicalScheduleWindow"`,
        isOfficialVerified: sql`excluded."isOfficialVerified"`,
        officialUrl: sql`excluded."officialUrl"`,
        acceptedByInstitutes: sql`excluded."acceptedByInstitutes"`,
        lastVerifiedAt: sql`excluded."lastVerifiedAt"`,
      },
    });

  return {
    institutes: payload.institutes.length,
    programs: payload.programs.length,
    meritRecords: payload.meritRecords.length,
    scholarships: payload.scholarships.length,
  };
}

/** True when the Institute table already holds at least one row. */
export async function hasSeedData(db: XMeritDatabase): Promise<boolean> {
  const [row] = await db.select({ total: count() }).from(institutes);
  return Number(row?.total ?? 0) > 0;
}

const globalForSeed = globalThis as typeof globalThis & {
  __xmeritSeedPromise?: Promise<SeedSummary | null>;
};

/**
 * Self-healing guard used by the repository: if the tables exist but are empty
 * (fresh preview database) the dataset is seeded once per process.
 */
export function ensureSeedData(db: XMeritDatabase): Promise<SeedSummary | null> {
  if (!globalForSeed.__xmeritSeedPromise) {
    globalForSeed.__xmeritSeedPromise = (async () => {
      if (await hasSeedData(db)) return null;
      return seedDatabase(db);
    })().catch(() => {
      globalForSeed.__xmeritSeedPromise = undefined;
      return null;
    });
  }
  return globalForSeed.__xmeritSeedPromise;
}
