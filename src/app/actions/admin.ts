"use server";

import { randomUUID } from "crypto";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import {
  admissionCycles,
  entranceTestSchedules,
  fscCollegeOverrides,
  institutes,
  meritRecords,
  pastPaperFiles,
  pastPapers,
  programs,
  scholarships,
} from "@/db/schema";
import { normalizeCentralTestCode } from "@/data/past-papers-tests";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import {
  PastPaperCreateExternalSchema,
  PastPaperUpdateSchema,
} from "@/lib/past-paper-validation";
import { revalidateAllPublicPaths } from "@/lib/revalidate-paths";
import { clearAdminOverrides, hasAnyOverrides, localOverridesEnabled, readAdminOverrides, writeAdminOverrides } from "@/lib/admin-overrides";

function dbOrError() {
  if (!isDatabaseConfigured()) return { ok: false as const, error: "DATABASE_URL is not configured." };
  const db = getDatabase();
  if (!db) return { ok: false as const, error: "Database connection unavailable." };
  return { ok: true as const, db };
}

function canUseLocalOverrides() {
  return localOverridesEnabled();
}

async function saveOverride(mutator: (ov: Awaited<ReturnType<typeof readAdminOverrides>>) => void | Promise<void>) {
  const ov = await readAdminOverrides();
  await mutator(ov);
  await writeAdminOverrides(ov);
  revalidateAllPublicPaths();
}

// ── 1. Programmes CRUD ──────────────────────────────────────────────────────

const ProgrammeUpdateSchema = z
  .object({
    id: z.string().min(1),
    name: z.string().trim().min(2).max(160).optional(),
    category: z.enum(["CS & IT", "Engineering", "Business", "General Sciences"]).optional(),
    semesterFee: z.number().int().min(0).max(5_000_000),
    admissionFee: z.number().int().min(0).max(5_000_000),
    minInterPercentage: z.number().min(0).max(100),
    matricWeight: z.number().min(0).max(100),
    interWeight: z.number().min(0).max(100),
    testWeight: z.number().min(0).max(100),
    closingAggregate: z.number().min(0).max(100).nullable(),
  })
  .superRefine((v, ctx) => {
    const sum = v.matricWeight + v.interWeight + v.testWeight;
    if (Math.abs(sum - 100) > 0.1) {
      ctx.addIssue({
        code: "custom",
        path: ["matricWeight"],
        message: `Weights must sum to 100% (currently ${sum}%).`,
      });
    }
  });

export type ProgrammeUpdateInput = z.input<typeof ProgrammeUpdateSchema>;

export async function updateProgrammeAction(
  input: ProgrammeUpdateInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = ProgrammeUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const conn = dbOrError();
  const {
    id,
    name,
    category,
    semesterFee,
    admissionFee,
    minInterPercentage,
    matricWeight,
    interWeight,
    testWeight,
    closingAggregate,
  } = parsed.data;

  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        ov.programs[id] = {
          ...(ov.programs[id] ?? {}),
          ...(name ? { name } : {}),
          ...(category ? { category } : {}),
          semesterFee,
          admissionFee,
          minInterPercentage,
          matricWeight,
          interWeight,
          testWeight,
          closingAggregate,
        };
        // also update created programs if present
        ov.programsCreated = ov.programsCreated.map((p) => p.id === id ? { ...p, ...(name?{name}:{}), ...(category?{category}:{}), semesterFee, admissionFee, minInterPercentage, matricWeight, interWeight, testWeight, closingAggregate } : p);
      });
      return { ok: true, message: "Saved to local override ledger ✓ (PostgreSQL offline)" };
    } catch (err) {
      console.error("updateProgrammeAction local override error", err);
      return { ok: false, error: "Failed to save local override." };
    }
  }

  const { db } = conn;
  try {
    await db
      .update(programs)
      .set({
        ...(name ? { name } : {}),
        ...(category ? { category } : {}),
        semesterFee,
        admissionFee,
        minInterPercentage,
        matricWeight,
        interWeight,
        testWeight,
      })
      .where(eq(programs.id, id));

    if (closingAggregate !== null) {
      const latest = await db
        .select({ id: meritRecords.id })
        .from(meritRecords)
        .where(eq(meritRecords.programId, id))
        .orderBy(desc(meritRecords.year), desc(meritRecords.listNumber))
        .limit(1);

      if (latest[0]) {
        await db
          .update(meritRecords)
          .set({ closingAggregate })
          .where(eq(meritRecords.id, latest[0].id));
      } else {
        await db.insert(meritRecords).values({
          id: `mr-admin-${id}`,
          programId: id,
          year: new Date().getFullYear(),
          session: "Fall",
          listNumber: 1,
          quota: "Open Merit",
          closingAggregate,
        });
      }
    }

    revalidateAllPublicPaths();
    return { ok: true, message: "Saved to PostgreSQL ✓ (Advisor live-synced)" };
  } catch (err) {
    console.error("updateProgrammeAction error", err);
    return { ok: false, error: "Failed to save programme changes." };
  }
}

const ProgrammeCreateSchema = z
  .object({
    instituteId: z.string().min(1),
    name: z.string().trim().min(2).max(160),
    category: z.enum(["CS & IT", "Engineering", "Business", "General Sciences"]),
    minInterPercentage: z.number().min(0).max(100),
    requiredGroup: z.array(z.string().trim().min(1)).min(1),
    semesterFee: z.number().int().min(0).max(5_000_000),
    admissionFee: z.number().int().min(0).max(5_000_000),
    matricWeight: z.number().min(0).max(100),
    interWeight: z.number().min(0).max(100),
    testWeight: z.number().min(0).max(100),
    acceptedTests: z.array(z.string().trim().min(1)).min(1),
    durationYears: z.number().min(1).max(6).default(4),
    closingAggregate: z.number().min(0).max(100).nullable(),
  })
  .superRefine((v, ctx) => {
    const sum = v.matricWeight + v.interWeight + v.testWeight;
    if (Math.abs(sum - 100) > 0.1) {
      ctx.addIssue({
        code: "custom",
        path: ["matricWeight"],
        message: `Weights must sum to 100% (currently ${sum}%).`,
      });
    }
  });

export type ProgrammeCreateInput = z.input<typeof ProgrammeCreateSchema>;

export async function createProgrammeAction(
  input: ProgrammeCreateInput,
): Promise<{ ok: boolean; error?: string; message?: string; id?: string }> {
  const parsed = ProgrammeCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const conn = dbOrError();
  const v = parsed.data;
  const newId = `prog-admin-${randomUUID().slice(0, 8)}`;

  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        ov.programsCreated.push({
          id: newId,
          instituteId: v.instituteId,
          name: v.name,
          category: v.category,
          minInterPercentage: v.minInterPercentage,
          requiredGroup: v.requiredGroup,
          semesterFee: v.semesterFee,
          admissionFee: v.admissionFee,
          matricWeight: v.matricWeight,
          interWeight: v.interWeight,
          testWeight: v.testWeight,
          acceptedTests: v.acceptedTests,
          durationYears: v.durationYears,
          closingAggregate: v.closingAggregate,
        });
      });
      return { ok: true, id: newId, message: "Programme created in local override ledger ✓" };
    } catch (err) {
      console.error("createProgrammeAction local override error", err);
      return { ok: false, error: "Failed to save local override." };
    }
  }

  const { db } = conn;
  try {
    await db.insert(programs).values({
      id: newId,
      instituteId: v.instituteId,
      name: v.name,
      category: v.category,
      minInterPercentage: v.minInterPercentage,
      requiredGroup: v.requiredGroup,
      semesterFee: v.semesterFee,
      admissionFee: v.admissionFee,
      matricWeight: v.matricWeight,
      interWeight: v.interWeight,
      testWeight: v.testWeight,
      acceptedTests: v.acceptedTests,
      durationYears: v.durationYears,
    });

    if (v.closingAggregate !== null) {
      await db.insert(meritRecords).values({
        id: `mr-admin-${newId}`,
        programId: newId,
        year: new Date().getFullYear(),
        session: "Fall",
        listNumber: 1,
        quota: "Open Merit",
        closingAggregate: v.closingAggregate,
      });
    }

    revalidateAllPublicPaths();
    return { ok: true, id: newId, message: "Programme created in PostgreSQL ✓" };
  } catch (err) {
    console.error("createProgrammeAction error", err);
    return { ok: false, error: "Failed to create programme." };
  }
}

export async function deleteProgrammeAction(input: { id: string }): Promise<{ ok: boolean; error?: string; message?: string }> {
  const id = String(input?.id ?? "").trim();
  if (!id) return { ok: false, error: "Programme id is required." };
  const conn = dbOrError();
  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        if (!ov.programsDeleted.includes(id)) ov.programsDeleted.push(id);
        ov.programsCreated = ov.programsCreated.filter((p) => p.id !== id);
        delete ov.programs[id];
      });
      return { ok: true, message: "Programme deleted in local override ledger ✓" };
    } catch (err) {
      console.error("deleteProgrammeAction local override error", err);
      return { ok: false, error: "Failed to delete local override." };
    }
  }
  const { db } = conn;
  try {
    await db.delete(meritRecords).where(eq(meritRecords.programId, id));
    await db.delete(programs).where(eq(programs.id, id));
    revalidateAllPublicPaths();
    return { ok: true, message: "Programme deleted from PostgreSQL ✓" };
  } catch (err) {
    console.error("deleteProgrammeAction error", err);
    return { ok: false, error: "Failed to delete programme." };
  }
}

// ── 2. Scholarships CRUD ────────────────────────────────────────────────────

const ScholarshipUpsertSchema = z.object({
  id: z.string().min(1).optional(),
  instituteId: z.string().min(1),
  title: z.string().trim().min(3).max(200),
  minFscPercentage: z.number().min(0).max(100).nullable(),
  waiverPercentage: z.number().int().min(0).max(100),
  applicableGender: z.enum(["ANY", "FEMALE", "MALE"]),
  isAutomaticMeritWaiver: z.boolean(),
  conditions: z.string().trim().max(500).nullable(),
});

export type ScholarshipUpsertInput = z.input<typeof ScholarshipUpsertSchema>;

export async function upsertScholarshipAction(
  input: ScholarshipUpsertInput,
): Promise<{ ok: boolean; error?: string; message?: string; id?: string }> {
  const parsed = ScholarshipUpsertSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid scholarship input." };
  }
  const conn = dbOrError();
  const v = parsed.data;
  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      const newId = v.id ?? `sch-admin-${randomUUID().slice(0, 8)}`;
      await saveOverride((ov) => {
        const record = {
          id: newId,
          instituteId: v.instituteId,
          title: v.title,
          minFscPercentage: v.minFscPercentage,
          waiverPercentage: v.waiverPercentage,
          applicableGender: v.applicableGender,
          isAutomaticMeritWaiver: v.isAutomaticMeritWaiver,
          conditions: v.conditions,
        };
        if (v.id) {
          ov.scholarships[newId] = record;
          ov.scholarshipsCreated = ov.scholarshipsCreated.map((s) => s.id === newId ? { ...s, ...record } : s);
        } else {
          ov.scholarshipsCreated.push(record);
        }
      });
      return { ok: true, id: newId, message: v.id ? "Scholarship updated in local override ledger ✓" : "Scholarship added to local override ledger ✓" };
    } catch (err) {
      console.error("upsertScholarshipAction local override error", err);
      return { ok: false, error: "Failed to save local override." };
    }
  }
  const { db } = conn;
  try {
    if (v.id) {
      await db
        .update(scholarships)
        .set({
          instituteId: v.instituteId,
          title: v.title,
          minFscPercentage: v.minFscPercentage,
          waiverPercentage: v.waiverPercentage,
          applicableGender: v.applicableGender,
          isAutomaticMeritWaiver: v.isAutomaticMeritWaiver,
          conditions: v.conditions,
        })
        .where(eq(scholarships.id, v.id));
      revalidateAllPublicPaths();
      return { ok: true, id: v.id, message: "Scholarship updated in PostgreSQL ✓" };
    }

    const newId = `sch-admin-${randomUUID().slice(0, 8)}`;
    await db.insert(scholarships).values({
      id: newId,
      instituteId: v.instituteId,
      title: v.title,
      minFscPercentage: v.minFscPercentage,
      waiverPercentage: v.waiverPercentage,
      applicableGender: v.applicableGender,
      isAutomaticMeritWaiver: v.isAutomaticMeritWaiver,
      conditions: v.conditions,
    });
    revalidateAllPublicPaths();
    return { ok: true, id: newId, message: "Scholarship added to PostgreSQL ✓" };
  } catch (err) {
    console.error("upsertScholarshipAction error", err);
    return { ok: false, error: "Failed to save scholarship." };
  }
}

export async function deleteScholarshipAction(
  id: string,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!id || !id.trim()) return { ok: false, error: "Scholarship ID is required." };
  const conn = dbOrError();
  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        if (!ov.scholarshipsDeleted.includes(id)) ov.scholarshipsDeleted.push(id);
        ov.scholarshipsCreated = ov.scholarshipsCreated.filter((x) => x.id !== id);
        delete ov.scholarships[id];
      });
      return { ok: true, message: "Scholarship deleted in local override ledger ✓" };
    } catch (err) {
      console.error("deleteScholarshipAction local override error", err);
      return { ok: false, error: "Failed to delete local override." };
    }
  }
  const { db } = conn;

  try {
    await db.delete(scholarships).where(eq(scholarships.id, id));
    revalidateAllPublicPaths();
    return { ok: true, message: "Scholarship removed from PostgreSQL ✓" };
  } catch (err) {
    console.error("deleteScholarshipAction error", err);
    return { ok: false, error: "Failed to delete scholarship." };
  }
}

// ── 3. Deadlines & Entrance Tests ───────────────────────────────────────────

const CycleUpdateSchema = z.object({
  id: z.string().min(1),
  intakeSession: z.string().trim().min(1).max(120),
  opensAt: z.string().trim().nullable(),
  closesAt: z.string().trim().nullable(),
  entryTestDate: z.string().trim().nullable(),
  officialPortalUrl: z.string().trim().url().max(500),
  isOfficialVerified: z.boolean(),
});

export type CycleUpdateInput = z.input<typeof CycleUpdateSchema>;

function parseDateOrNull(value: string | null): Date | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d;
}

export async function updateAdmissionCycleAction(
  input: CycleUpdateInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = CycleUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const conn = dbOrError();
  const v = parsed.data;

  const opensAt = parseDateOrNull(v.opensAt);
  const closesAt = parseDateOrNull(v.closesAt);
  const entryTestDate = parseDateOrNull(v.entryTestDate);

  const bad = (raw: string | null, parsedDate: Date | null) => raw && !parsedDate;
  if (bad(v.opensAt, opensAt) || bad(v.closesAt, closesAt) || bad(v.entryTestDate, entryTestDate)) {
    return { ok: false, error: "Invalid date format. Use a valid date/time value." };
  }

  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        ov.cycles[v.id] = {
          ...(ov.cycles[v.id] ?? {}),
          intakeSession: v.intakeSession,
          closesAt: closesAt ? closesAt.toISOString() : null,
          isOfficialVerified: v.isOfficialVerified,
          officialPortalUrl: v.officialPortalUrl,
        };
      });
      return { ok: true, message: "Saved to local override ledger ✓ (PostgreSQL offline)" };
    } catch (err) {
      console.error("updateAdmissionCycleAction local override error", err);
      return { ok: false, error: "Failed to save local override." };
    }
  }

  const { db } = conn;
  try {
    await db
      .update(admissionCycles)
      .set({
        intakeSession: v.intakeSession,
        opensAt,
        closesAt,
        entryTestDate,
        officialPortalUrl: v.officialPortalUrl,
        isOfficialVerified: v.isOfficialVerified,
        lastVerifiedAt: new Date(),
      })
      .where(eq(admissionCycles.id, v.id));

    revalidateAllPublicPaths();
    return { ok: true, message: "Saved to PostgreSQL ✓" };
  } catch (err) {
    console.error("updateAdmissionCycleAction error", err);
    return { ok: false, error: "Failed to save admission cycle." };
  }
}

const TestUpdateSchema = z.object({
  id: z.string().min(1),
  sessionLabel: z.string().trim().min(1).max(120),
  registrationClosesAt: z.string().trim().nullable(),
  testDate: z.string().trim().nullable(),
  officialUrl: z.string().trim().url().max(500),
  isOfficialVerified: z.boolean(),
});

export type TestUpdateInput = z.input<typeof TestUpdateSchema>;

export async function updateEntranceTestAction(
  input: TestUpdateInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = TestUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;

  const registrationClosesAt = parseDateOrNull(v.registrationClosesAt);
  const testDate = parseDateOrNull(v.testDate);
  const bad = (raw: string | null, parsedDate: Date | null) => raw && !parsedDate;
  if (bad(v.registrationClosesAt, registrationClosesAt) || bad(v.testDate, testDate)) {
    return { ok: false, error: "Invalid date format. Use a valid date/time value." };
  }

  try {
    await db
      .update(entranceTestSchedules)
      .set({
        sessionLabel: v.sessionLabel,
        registrationClosesAt,
        testDate,
        officialUrl: v.officialUrl,
        isOfficialVerified: v.isOfficialVerified,
        lastVerifiedAt: new Date(),
      })
      .where(eq(entranceTestSchedules.id, v.id));

    revalidateAllPublicPaths();
    return { ok: true, message: "Saved to PostgreSQL ✓" };
  } catch (err) {
    console.error("updateEntranceTestAction error", err);
    return { ok: false, error: "Failed to save entrance test schedule." };
  }
}

// ── 4. FSc College Group Overrides ──────────────────────────────────────────

const FscOverrideSchema = z.object({
  collegeSlug: z.string().min(1).max(160),
  groupSlug: z.string().min(1).max(160),
  firstYearFee: z.number().int().min(0).max(5_000_000),
  secondYearFee: z.number().int().min(0).max(5_000_000),
  firstYearClosingMeritPercent: z.number().min(0).max(100).nullable(),
  firstYearClosingMerit: z.string().trim().min(1).max(240),
  acceptsSecondYearMigration: z.boolean(),
});

export type FscOverrideInput = z.input<typeof FscOverrideSchema>;

export async function upsertFscOverrideAction(
  input: FscOverrideInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = FscOverrideSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid FSc override input." };
  }
  const conn = dbOrError();
  const v = parsed.data;
  const id = `${v.collegeSlug}::${v.groupSlug}`;
  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        ov.fsc[id] = {
          firstYearFee: v.firstYearFee,
          secondYearFee: v.secondYearFee,
          firstYearClosingMeritPercent: v.firstYearClosingMeritPercent ?? 0,
          firstYearClosingMerit: v.firstYearClosingMerit,
          acceptsSecondYearMigration: v.acceptsSecondYearMigration,
        };
      });
      return { ok: true, message: "FSc override saved to local override ledger ✓" };
    } catch (err) {
      console.error("upsertFscOverrideAction local override error", err);
      return { ok: false, error: "Failed to save local override." };
    }
  }
  const { db } = conn;
  try {
    await db
      .insert(fscCollegeOverrides)
      .values({
        id,
        collegeSlug: v.collegeSlug,
        groupSlug: v.groupSlug,
        firstYearFee: v.firstYearFee,
        secondYearFee: v.secondYearFee,
        firstYearClosingMeritPercent: v.firstYearClosingMeritPercent,
        firstYearClosingMerit: v.firstYearClosingMerit,
        acceptsSecondYearMigration: v.acceptsSecondYearMigration,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: fscCollegeOverrides.id,
        set: {
          firstYearFee: v.firstYearFee,
          secondYearFee: v.secondYearFee,
          firstYearClosingMeritPercent: v.firstYearClosingMeritPercent,
          firstYearClosingMerit: v.firstYearClosingMerit,
          acceptsSecondYearMigration: v.acceptsSecondYearMigration,
          updatedAt: new Date(),
        },
      });

    revalidateAllPublicPaths();
    return { ok: true, message: "FSc override saved to PostgreSQL ✓" };
  } catch (err) {
    console.error("upsertFscOverrideAction error", err);
    return { ok: false, error: "Failed to save FSc override (ensure db:push has created FscCollegeOverride)." };
  }
}

// ── 5. Past Papers CRUD ─────────────────────────────────────────────────────

export type PastPaperCreateInput = z.input<typeof PastPaperCreateExternalSchema>;
export type PastPaperUpdateInput = z.input<typeof PastPaperUpdateSchema>;

export async function createPastPaperAction(
  input: PastPaperCreateInput,
): Promise<{ ok: boolean; error?: string; message?: string; id?: string }> {
  const parsed = PastPaperCreateExternalSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid past paper payload." };
  }
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;
  const newId = `pp-${randomUUID().slice(0, 10)}`;

  const normalizedTestCode =
    v.scope === "CENTRAL_TEST" && v.testCode ? normalizeCentralTestCode(v.testCode) : null;
  const normalizedInstituteId = v.scope === "UNIVERSITY_TEST" ? v.instituteId ?? null : null;

  try {
    await db.insert(pastPapers).values({
      id: newId,
      scope: v.scope,
      testCode: normalizedTestCode,
      instituteId: normalizedInstituteId,
      title: v.title,
      year: v.year,
      session: v.session?.trim() || null,
      track: v.track,
      paperType: v.paperType,
      externalFileUrl: v.externalFileUrl?.trim() || null,
      fileName: v.fileName?.trim() || null,
      fileSizeBytes: v.fileSizeBytes ?? null,
      hasStoredPdf: false,
      isSolved: v.isSolved,
      isOfficialVerified: v.isOfficialVerified,
      isPublished: v.isPublished,
    });

    revalidateAllPublicPaths();
    return { ok: true, id: newId, message: "Past paper saved to PostgreSQL ✓" };
  } catch (err) {
    console.error("createPastPaperAction error", err);
    return { ok: false, error: "Failed to save past paper (ensure db:push has created PastPaper)." };
  }
}

export async function updatePastPaperAction(
  input: PastPaperUpdateInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = PastPaperUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid past paper payload." };
  }
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;

  const normalizedTestCode =
    v.scope === "CENTRAL_TEST" && v.testCode ? normalizeCentralTestCode(v.testCode) : null;
  const normalizedInstituteId = v.scope === "UNIVERSITY_TEST" ? v.instituteId ?? null : null;

  try {
    const result = await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({
          id: pastPapers.id,
          hasStoredPdf: pastPapers.hasStoredPdf,
          externalFileUrl: pastPapers.externalFileUrl,
          fileName: pastPapers.fileName,
          fileSizeBytes: pastPapers.fileSizeBytes,
        })
        .from(pastPapers)
        .where(eq(pastPapers.id, v.id))
        .limit(1);

      if (!existing) {
        return { ok: false as const, error: "Past paper not found in PostgreSQL." };
      }

      const nextHasStoredPdf = v.clearStoredPdf ? false : existing.hasStoredPdf;
      const nextExternalUrl =
        v.externalFileUrl !== undefined
          ? v.externalFileUrl?.trim() || null
          : existing.externalFileUrl;

      if (!nextHasStoredPdf && !nextExternalUrl) {
        return {
          ok: false as const,
          error: "Provide either an uploaded PDF file or a valid https:// external PDF URL.",
        };
      }

      if (v.clearStoredPdf && existing.hasStoredPdf) {
        await tx.delete(pastPaperFiles).where(eq(pastPaperFiles.paperId, v.id));
      }

      await tx
        .update(pastPapers)
        .set({
          scope: v.scope,
          testCode: normalizedTestCode,
          instituteId: normalizedInstituteId,
          title: v.title,
          year: v.year,
          session: v.session?.trim() || null,
          track: v.track,
          paperType: v.paperType,
          externalFileUrl: nextExternalUrl,
          fileName: v.clearStoredPdf ? null : existing.fileName,
          fileSizeBytes: v.clearStoredPdf ? null : v.fileSizeBytes ?? existing.fileSizeBytes,
          hasStoredPdf: nextHasStoredPdf,
          isSolved: v.isSolved,
          isOfficialVerified: v.isOfficialVerified,
          isPublished: v.isPublished,
          updatedAt: new Date(),
        })
        .where(eq(pastPapers.id, v.id));

      return { ok: true as const };
    });

    if (!result.ok) {
      return result;
    }

    revalidateAllPublicPaths();
    return { ok: true, message: "Past paper updated in PostgreSQL ✓" };
  } catch (err) {
    console.error("updatePastPaperAction error", err);
    return { ok: false, error: "Failed to update past paper." };
  }
}

export async function deletePastPaperAction(
  id: string,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!id || !id.trim()) return { ok: false, error: "Past paper ID is required." };
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;

  try {
    await db.delete(pastPapers).where(eq(pastPapers.id, id.trim()));
    revalidateAllPublicPaths();
    return { ok: true, message: "Past paper deleted from PostgreSQL ✓" };
  } catch (err) {
    console.error("deletePastPaperAction error", err);
    return { ok: false, error: "Failed to delete past paper." };
  }
}

export async function togglePastPaperPublishAction(
  id: string,
  isPublished: boolean,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!id || !id.trim()) return { ok: false, error: "Past paper ID is required." };
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;

  try {
    await db
      .update(pastPapers)
      .set({ isPublished, updatedAt: new Date() })
      .where(eq(pastPapers.id, id.trim()));
    revalidateAllPublicPaths();
    return {
      ok: true,
      message: isPublished ? "Past paper published ✓" : "Past paper moved to Draft ✓",
    };
  } catch (err) {
    console.error("togglePastPaperPublishAction error", err);
    return { ok: false, error: "Failed to update publish status." };
  }
}

// ── 5. Institutes CRUD ──────────────────────────────────────────────────────

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const InstituteUpdateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(200),
  sector: z.enum(["PUBLIC", "PRIVATE", "SEMI_GOVT"]),
  district: z.string().trim().min(2).max(120),
  hasHostel: z.boolean(),
  bestForFields: z.array(z.string().trim().min(1)).max(20),
  applyUrl: z.string().trim().url().max(500),
});

export type InstituteUpdateInput = z.input<typeof InstituteUpdateSchema>;

export async function updateInstituteAction(
  input: InstituteUpdateInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = InstituteUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid institute input." };
  }
  const conn = dbOrError();
  const v = parsed.data;
  if (!conn.ok) {
    if (!canUseLocalOverrides()) return conn;
    try {
      await saveOverride((ov) => {
        ov.institutes[v.id] = {
          ...(ov.institutes[v.id] ?? {}),
          name: v.name,
          sector: v.sector,
          district: v.district,
          hasHostel: v.hasHostel,
          bestForFields: v.bestForFields,
          applyUrl: v.applyUrl,
        };
      });
      return { ok: true, message: "Institute saved to local override ledger ✓ (PostgreSQL offline)" };
    } catch (err) {
      console.error("updateInstituteAction local override error", err);
      return { ok: false, error: "Failed to save local override." };
    }
  }
  const { db } = conn;
  try {
    await db
      .update(institutes)
      .set({
        name: v.name,
        sector: v.sector,
        district: v.district,
        hasHostel: v.hasHostel,
        bestForFields: v.bestForFields,
        applyUrl: v.applyUrl,
        updatedAt: new Date(),
      })
      .where(eq(institutes.id, v.id));

    revalidateAllPublicPaths();
    return { ok: true, message: "Institute updated in PostgreSQL ✓ (live-synced)" };
  } catch (err) {
    console.error("updateInstituteAction error", err);
    return { ok: false, error: "Failed to update institute." };
  }
}

const InstituteCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  shortName: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(200).optional(),
  type: z.enum(["UNIVERSITY", "COLLEGE"]),
  sector: z.enum(["PUBLIC", "PRIVATE", "SEMI_GOVT"]),
  district: z.string().trim().min(2).max(120),
  address: z.string().trim().min(2).max(300),
  tagline: z.string().trim().min(2).max(240),
  bestForFields: z.array(z.string().trim().min(1)).max(20),
  hasHostel: z.boolean(),
  applyUrl: z.string().trim().url().max(500),
});

export type InstituteCreateInput = z.input<typeof InstituteCreateSchema>;

export async function createInstituteAction(
  input: InstituteCreateInput,
): Promise<{ ok: boolean; error?: string; message?: string; id?: string }> {
  const parsed = InstituteCreateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid institute input." };
  }
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;
  const slug = (v.slug && v.slug.trim()) ? slugify(v.slug) : slugify(v.name);
  if (!slug) return { ok: false, error: "A valid slug could not be generated from the name." };
  const id = `inst-admin-${slug}`;

  try {
    await db.insert(institutes).values({
      id,
      name: v.name,
      slug,
      type: v.type,
      sector: v.sector,
      district: v.district,
      address: v.address,
      bestForFields: v.bestForFields,
      hasHostel: v.hasHostel,
      applyUrl: v.applyUrl,
      shortName: v.shortName,
      tagline: v.tagline,
      updatedAt: new Date(),
    });

    revalidateAllPublicPaths();
    return { ok: true, id, message: "Institute created in PostgreSQL ✓ (live-synced)" };
  } catch (err) {
    console.error("createInstituteAction error", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return { ok: false, error: "An institute with this slug/id already exists." };
    }
    return { ok: false, error: "Failed to create institute." };
  }
}

const BulkProgrammeSchema = z.object({
  instituteId: z.string().min(1).optional(),
  instituteSlug: z.string().min(1).optional(),
  name: z.string().trim().min(2).max(160),
  category: z.enum(["CS & IT", "Engineering", "Business", "General Sciences"]),
  minInterPercentage: z.number().min(0).max(100),
  requiredGroup: z.array(z.string().trim().min(1)).min(1),
  semesterFee: z.number().int().min(0).max(5_000_000),
  admissionFee: z.number().int().min(0).max(5_000_000),
  matricWeight: z.number().min(0).max(100),
  interWeight: z.number().min(0).max(100),
  testWeight: z.number().min(0).max(100),
  acceptedTests: z.array(z.string().trim().min(1)).min(1),
  durationYears: z.number().min(1).max(6).default(4),
  closingAggregate: z.number().min(0).max(100).nullable().optional(),
}).superRefine((v, ctx) => {
  const sum = v.matricWeight + v.interWeight + v.testWeight;
  if (Math.abs(sum - 100) > 0.1) {
    ctx.addIssue({ code: "custom", path: ["matricWeight"], message: `Weights must sum to 100% (currently ${sum}%).` });
  }
  if (!v.instituteId && !v.instituteSlug) {
    ctx.addIssue({ code: "custom", path: ["instituteId"], message: "instituteId or instituteSlug is required." });
  }
});


export async function getAdminOverrideStatusAction(): Promise<{ ok: boolean; active: boolean; updatedAt: string | null; count: number }> {
  if (!localOverridesEnabled()) return { ok: true, active: false, updatedAt: null, count: 0 };
  const ov = await readAdminOverrides();
  const count = Object.keys(ov.institutes).length + Object.keys(ov.programs).length + ov.programsCreated.length + ov.programsDeleted.length + Object.keys(ov.scholarships).length + ov.scholarshipsCreated.length + ov.scholarshipsDeleted.length + Object.keys(ov.cycles).length + Object.keys(ov.fsc).length;
  return { ok: true, active: hasAnyOverrides(ov), updatedAt: ov.updatedAt, count };
}

export async function pushLocalOverridesToDbAction(): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!localOverridesEnabled()) return { ok: false, error: "Local overrides are only available in development." };
  const conn = dbOrError();
  if (!conn.ok) return { ok: false, error: "PostgreSQL is still offline. Connect DB first, then push." };
  const { db } = conn;
  const ov = await readAdminOverrides();
  if (!hasAnyOverrides(ov)) return { ok: true, message: "No local overrides to push." };

  try {
    for (const [id, v] of Object.entries(ov.institutes)) {
      const patch: any = { ...v, updatedAt: new Date() };
      if (v.bestForFields) patch.bestForFields = [...v.bestForFields];
      await db.update(institutes).set(patch).where(eq(institutes.id, id));
    }
    for (const [id, v] of Object.entries(ov.programs)) {
      const { closingAggregate, ...prog } = v;
      if (Object.keys(prog).length > 0) {
        const patch: any = { ...prog };
        if (prog.requiredGroup) patch.requiredGroup = [...prog.requiredGroup];
        if (prog.acceptedTests) patch.acceptedTests = [...prog.acceptedTests];
        await db.update(programs).set(patch).where(eq(programs.id, id));
      }
      if (closingAggregate !== undefined && closingAggregate !== null) {
        const latest = await db.select({ id: meritRecords.id }).from(meritRecords).where(eq(meritRecords.programId, id)).orderBy(desc(meritRecords.year), desc(meritRecords.listNumber)).limit(1);
        if (latest[0]) {
          await db.update(meritRecords).set({ closingAggregate }).where(eq(meritRecords.id, latest[0].id));
        } else {
          await db.insert(meritRecords).values({ id: `mr-admin-${id}`, programId: id, year: new Date().getFullYear(), session: "Fall", listNumber: 1, quota: "Open Merit", closingAggregate });
        }
      }
    }
    for (const p of ov.programsCreated) {
      const exists = await db.select({ id: programs.id }).from(programs).where(eq(programs.id, p.id)).limit(1);
      if (!exists[0]) {
        await db.insert(programs).values({ id: p.id, instituteId: p.instituteId, name: p.name, category: p.category as any, minInterPercentage: p.minInterPercentage, requiredGroup: [...p.requiredGroup] as any, semesterFee: p.semesterFee, admissionFee: p.admissionFee, matricWeight: p.matricWeight, interWeight: p.interWeight, testWeight: p.testWeight, acceptedTests: [...p.acceptedTests] as any, durationYears: p.durationYears });
        if (p.closingAggregate != null) {
          await db.insert(meritRecords).values({ id: `mr-admin-${p.id}`, programId: p.id, year: new Date().getFullYear(), session: "Fall", listNumber: 1, quota: "Open Merit", closingAggregate: p.closingAggregate });
        }
      }
    }
    for (const id of ov.programsDeleted) {
      await db.delete(meritRecords).where(eq(meritRecords.programId, id));
      await db.delete(programs).where(eq(programs.id, id));
    }
    for (const [id, v] of Object.entries(ov.scholarships)) {
      const exists = await db.select({ id: scholarships.id }).from(scholarships).where(eq(scholarships.id, id)).limit(1);
      if (exists[0]) await db.update(scholarships).set(v).where(eq(scholarships.id, id));
      else await db.insert(scholarships).values({ id, instituteId: v.instituteId!, title: v.title!, minFscPercentage: v.minFscPercentage ?? null, waiverPercentage: v.waiverPercentage ?? 0, applicableGender: (v.applicableGender ?? "ANY") as any, isAutomaticMeritWaiver: v.isAutomaticMeritWaiver ?? false, conditions: v.conditions ?? null });
    }
    for (const sc of ov.scholarshipsCreated) {
      const exists = await db.select({ id: scholarships.id }).from(scholarships).where(eq(scholarships.id, sc.id)).limit(1);
      if (!exists[0]) await db.insert(scholarships).values({ ...sc, applicableGender: sc.applicableGender as any });
    }
    for (const id of ov.scholarshipsDeleted) {
      await db.delete(scholarships).where(eq(scholarships.id, id));
    }
    for (const [id, v] of Object.entries(ov.cycles)) {
      await db.update(admissionCycles).set({ ...v, closesAt: v.closesAt ? new Date(v.closesAt) : undefined, lastVerifiedAt: new Date() }).where(eq(admissionCycles.id, id));
    }
    for (const [id, v] of Object.entries(ov.fsc)) {
      const [collegeSlug, groupSlug] = id.split("::");
      await db.insert(fscCollegeOverrides).values({ id, collegeSlug, groupSlug, ...v, updatedAt: new Date() }).onConflictDoUpdate({ target: fscCollegeOverrides.id, set: { ...v, updatedAt: new Date() } });
    }

    await clearAdminOverrides();
    revalidateAllPublicPaths();
    return { ok: true, message: "Local overrides pushed to PostgreSQL ✓ (ledger cleared)" };
  } catch (err) {
    console.error("pushLocalOverridesToDbAction error", err);
    return { ok: false, error: "Failed to push some overrides to PostgreSQL." };
  }
}
export async function bulkImportProgrammesAction(
  rows: unknown[],
): Promise<{ ok: boolean; error?: string; message?: string; created?: number; errors?: string[] }> {
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, error: "Provide a non-empty JSON array of programmes." };
  }
  if (rows.length > 500) {
    return { ok: false, error: "Limit bulk import to 500 rows per batch." };
  }

  // Resolve institute slug -> id map
  const instRows = await db.select({ id: institutes.id, slug: institutes.slug }).from(institutes);
  const slugToId = new Map(instRows.map((r) => [r.slug, r.id]));
  const knownIds = new Set(instRows.map((r) => r.id));

  const errors: string[] = [];
  const valid: Array<z.infer<typeof BulkProgrammeSchema> & { resolvedInstituteId: string }> = [];

  rows.forEach((row, idx) => {
    const parsed = BulkProgrammeSchema.safeParse(row);
    if (!parsed.success) {
      errors.push(`Row ${idx + 1}: ${parsed.error.issues[0]?.message ?? "Invalid row"}`);
      return;
    }
    const v = parsed.data;
    const resolvedInstituteId = v.instituteId && knownIds.has(v.instituteId)
      ? v.instituteId
      : (v.instituteSlug ? slugToId.get(v.instituteSlug) : undefined);
    if (!resolvedInstituteId) {
      errors.push(`Row ${idx + 1}: unknown institute (${v.instituteId ?? v.instituteSlug ?? "missing"})`);
      return;
    }
    valid.push({ ...v, resolvedInstituteId });
  });

  if (valid.length === 0) {
    return { ok: false, error: "No valid rows to import.", errors: errors.slice(0, 20) };
  }

  try {
    await db.transaction(async (tx) => {
      for (const v of valid) {
        const newId = `prog-import-${randomUUID().slice(0, 8)}`;
        await tx.insert(programs).values({
          id: newId,
          instituteId: v.resolvedInstituteId,
          name: v.name,
          category: v.category,
          minInterPercentage: v.minInterPercentage,
          requiredGroup: v.requiredGroup,
          semesterFee: v.semesterFee,
          admissionFee: v.admissionFee,
          matricWeight: v.matricWeight,
          interWeight: v.interWeight,
          testWeight: v.testWeight,
          acceptedTests: v.acceptedTests,
          durationYears: v.durationYears,
        });
        if (v.closingAggregate !== null && v.closingAggregate !== undefined) {
          await tx.insert(meritRecords).values({
            id: `mr-import-${newId}`,
            programId: newId,
            year: new Date().getFullYear(),
            session: "Fall",
            listNumber: 1,
            quota: "Open Merit",
            closingAggregate: v.closingAggregate,
          });
        }
      }
    });

    revalidateAllPublicPaths();
    return {
      ok: true,
      created: valid.length,
      message: `Imported ${valid.length} programme(s) into PostgreSQL ✓ (live-synced)`,
      errors: errors.slice(0, 20),
    };
  } catch (err) {
    console.error("bulkImportProgrammesAction error", err);
    return { ok: false, error: "Bulk import failed.", errors: errors.slice(0, 20) };
  }
}
