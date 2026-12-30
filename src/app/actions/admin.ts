"use server";

import { desc, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { admissionCycles, entranceTestSchedules, meritRecords, programs } from "@/db/schema";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";

function dbOrError() {
  if (!isDatabaseConfigured()) return { ok: false as const, error: "DATABASE_URL is not configured." };
  const db = getDatabase();
  if (!db) return { ok: false as const, error: "Database connection unavailable." };
  return { ok: true as const, db };
}

const ProgrammeUpdateSchema = z.object({
  id: z.string().min(1),
  semesterFee: z.number().int().min(0).max(5000000),
  admissionFee: z.number().int().min(0).max(5000000),
  minInterPercentage: z.number().min(0).max(100),
  closingAggregate: z.number().min(0).max(100).nullable(),
});

export type ProgrammeUpdateInput = z.input<typeof ProgrammeUpdateSchema>;

export async function updateProgrammeAction(input: ProgrammeUpdateInput): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = ProgrammeUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }
  const conn = dbOrError();
  if (!conn.ok) return conn;
  const { db } = conn;
  const { id, semesterFee, admissionFee, minInterPercentage, closingAggregate } = parsed.data;

  try {
    await db.update(programs)
      .set({ semesterFee, admissionFee, minInterPercentage })
      .where(eq(programs.id, id));

    if (closingAggregate !== null) {
      // Update latest merit record for this program (by year desc, listNumber desc)
      const latest = await db.select({ id: meritRecords.id })
        .from(meritRecords)
        .where(eq(meritRecords.programId, id))
        .orderBy(desc(meritRecords.year), desc(meritRecords.listNumber))
        .limit(1);

      if (latest[0]) {
        await db.update(meritRecords)
          .set({ closingAggregate })
          .where(eq(meritRecords.id, latest[0].id));
      } else {
        // Create a baseline merit record if none exists so admin can manage it.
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

    revalidatePath("/");
    revalidatePath("/universities");
    revalidatePath("/hed-bs-colleges");
    revalidatePath("/merit-calculator");
    revalidatePath("/institutes/[slug]", "page");
    revalidatePath("/compare");
    revalidatePath("/deadlines");
    revalidatePath("/admin");

    return { ok: true, message: "Saved to DB ✓" };
  } catch (err) {
    console.error("updateProgrammeAction error", err);
    return { ok: false, error: "Failed to save programme changes." };
  }
}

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

export async function updateAdmissionCycleAction(input: CycleUpdateInput): Promise<{ ok: boolean; error?: string; message?: string }> {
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

  // If user provided a non-empty string but it's invalid
  const bad = (raw: string | null, parsedDate: Date | null) => raw && !parsedDate;
  if (bad(v.opensAt, opensAt) || bad(v.closesAt, closesAt) || bad(v.entryTestDate, entryTestDate)) {
    return { ok: false, error: "Invalid date format. Use a valid date/time value." };
  }

  try {
    await db.update(admissionCycles).set({
      intakeSession: v.intakeSession,
      opensAt,
      closesAt,
      entryTestDate,
      officialPortalUrl: v.officialPortalUrl,
      isOfficialVerified: v.isOfficialVerified,
      lastVerifiedAt: new Date(),
    }).where(eq(admissionCycles.id, v.id));

    revalidatePath("/deadlines");
    revalidatePath("/");
    revalidatePath("/institutes/[slug]", "page");
    revalidatePath("/admin");
    return { ok: true, message: "Saved to DB ✓" };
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

export async function updateEntranceTestAction(input: TestUpdateInput): Promise<{ ok: boolean; error?: string; message?: string }> {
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
    await db.update(entranceTestSchedules).set({
      sessionLabel: v.sessionLabel,
      registrationClosesAt,
      testDate,
      officialUrl: v.officialUrl,
      isOfficialVerified: v.isOfficialVerified,
      lastVerifiedAt: new Date(),
    }).where(eq(entranceTestSchedules.id, v.id));

    revalidatePath("/deadlines");
    revalidatePath("/admin");
    return { ok: true, message: "Saved to DB ✓" };
  } catch (err) {
    console.error("updateEntranceTestAction error", err);
    return { ok: false, error: "Failed to save entrance test schedule." };
  }
}
