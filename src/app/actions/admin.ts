"use server";

import { randomUUID } from "crypto";
import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  admissionCycles,
  entranceTestSchedules,
  fscCollegeOverrides,
  meritRecords,
  programs,
  scholarships,
} from "@/db/schema";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";

function dbOrError() {
  if (!isDatabaseConfigured()) return { ok: false as const, error: "DATABASE_URL is not configured." };
  const db = getDatabase();
  if (!db) return { ok: false as const, error: "Database connection unavailable." };
  return { ok: true as const, db };
}

function revalidateAllPublicPaths() {
  revalidatePath("/");
  revalidatePath("/universities");
  revalidatePath("/hed-bs-colleges");
  revalidatePath("/fsc-colleges");
  revalidatePath("/fsc-colleges/[collegeSlug]", "page");
  revalidatePath("/fsc-colleges/[collegeSlug]/[groupSlug]", "page");
  revalidatePath("/merit-calculator");
  revalidatePath("/institutes/[slug]", "page");
  revalidatePath("/institutes/[slug]/programs/[programSlug]", "page");
  revalidatePath("/compare");
  revalidatePath("/deadlines");
  revalidatePath("/admin");
}

// ── 1. Programmes CRUD ──────────────────────────────────────────────────────

const ProgrammeUpdateSchema = z
  .object({
    id: z.string().min(1),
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
  if (!conn.ok) return conn;
  const { db } = conn;
  const {
    id,
    semesterFee,
    admissionFee,
    minInterPercentage,
    matricWeight,
    interWeight,
    testWeight,
    closingAggregate,
  } = parsed.data;

  try {
    await db
      .update(programs)
      .set({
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
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;
  const newId = `prog-admin-${randomUUID().slice(0, 8)}`;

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
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;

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
  if (!conn.ok) return conn;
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
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;

  const opensAt = parseDateOrNull(v.opensAt);
  const closesAt = parseDateOrNull(v.closesAt);
  const entryTestDate = parseDateOrNull(v.entryTestDate);

  const bad = (raw: string | null, parsedDate: Date | null) => raw && !parsedDate;
  if (bad(v.opensAt, opensAt) || bad(v.closesAt, closesAt) || bad(v.entryTestDate, entryTestDate)) {
    return { ok: false, error: "Invalid date format. Use a valid date/time value." };
  }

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
  if (!conn.ok) return conn;
  const { db } = conn;
  const v = parsed.data;
  const id = `${v.collegeSlug}::${v.groupSlug}`;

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
