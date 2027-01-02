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
import {
  checkDatabaseConnection,
  getDatabase,
  isDatabaseConfigured,
  type XMeritDatabase,
} from "@/lib/db";
import {
  PastPaperCreateExternalSchema,
  PastPaperUpdateSchema,
} from "@/lib/past-paper-validation";
import { revalidateAllPublicPaths } from "@/lib/revalidate-paths";
import {
  type AdminCycleOverride,
  type AdminFscOverride,
  type AdminInstituteOverride,
  type AdminOverrides,
  type AdminPastPaperOverride,
  type AdminProgramOverride,
  type AdminTestOverride,
  clearAdminOverrides,
  hasAnyOverrides,
  localOverridesEnabled,
  readAdminOverrides,
  writeAdminOverrides,
} from "@/lib/admin-overrides";
import { slugifyProgram } from "@/lib/format";
import { loadLiveLedger } from "@/lib/live-ledger";
import {
  deleteLocalPastPaperFile,
  readLocalPastPaperFile,
} from "@/lib/local-past-paper-store";
import type {
  InstituteRecord,
  PastPaperRecord,
  ProgramRecord,
  ScholarshipRecord,
} from "@/lib/types";

class ActionInputError extends Error {}

interface ProgramLocator {
  instituteId: string;
  instituteSlug: string;
  programSlug: string;
}

async function findProgramLocator(
  programId: string,
  nameOverride?: string,
): Promise<ProgramLocator | null> {
  try {
    const ledger = await loadLiveLedger();
    for (const bundle of ledger.institutes) {
      const program = bundle.programs.find((p) => p.id === programId);
      if (program) {
        return {
          instituteId: bundle.institute.id,
          instituteSlug: bundle.institute.slug,
          programSlug: slugifyProgram(nameOverride ?? program.name),
        };
      }
    }
  } catch {
    // ignore lookup failure; id-based matching still works
  }
  return null;
}

async function findInstituteSlugById(instituteId: string): Promise<string | undefined> {
  try {
    const ledger = await loadLiveLedger();
    return ledger.institutes.find((b) => b.institute.id === instituteId)?.institute.slug;
  } catch {
    return undefined;
  }
}

async function findCycleInstituteSlug(cycleId: string): Promise<string | undefined> {
  try {
    const ledger = await loadLiveLedger();
    const cycle = ledger.admissionCycles.find((c) => c.id === cycleId);
    if (!cycle) return undefined;
    return ledger.institutes.find((b) => b.institute.id === cycle.instituteId)?.institute.slug;
  } catch {
    return undefined;
  }
}

async function findTestCode(testId: string): Promise<string | undefined> {
  try {
    const ledger = await loadLiveLedger();
    return ledger.entranceTests.find((t) => t.id === testId)?.testCode;
  } catch {
    return undefined;
  }
}

type SaveOutcome = { ok: true; mode: "database" | "local" } | { ok: false; error: string };

/**
 * Writes to PostgreSQL when it is configured and reachable; on any connection
 * failure (or missing DATABASE_URL) falls back to the local override ledger in
 * development. When PostgreSQL succeeds in development, the same change is
 * mirrored into `data/admin-overrides.json` so offline fallbacks stay in sync.
 */
async function attemptSave(
  dbOp: (db: XMeritDatabase) => Promise<void>,
  localMutation: (ov: AdminOverrides) => void | Promise<void>,
  errors: { db?: string; local?: string } = {},
): Promise<SaveOutcome> {
  const db = getDatabase();
  if (db) {
    try {
      await dbOp(db);
      if (localOverridesEnabled()) {
        try {
          const ov = await readAdminOverrides();
          await localMutation(ov);
          await writeAdminOverrides(ov);
        } catch (mirrorErr) {
          console.error("Admin override local mirror failed", mirrorErr);
        }
      }
      return { ok: true, mode: "database" };
    } catch (err) {
      if (err instanceof ActionInputError) {
        return { ok: false, error: err.message };
      }
      console.error("Admin PostgreSQL save failed; attempting local override fallback", err);
    }
  }

  if (!localOverridesEnabled()) {
    return {
      ok: false,
      error:
        errors.db ??
        (isDatabaseConfigured()
          ? "PostgreSQL is unreachable and local overrides are disabled."
          : "DATABASE_URL is not configured."),
    };
  }

  try {
    const ov = await readAdminOverrides();
    await localMutation(ov);
    await writeAdminOverrides(ov);
    return { ok: true, mode: "local" };
  } catch (err) {
    if (err instanceof ActionInputError) {
      return { ok: false, error: err.message };
    }
    console.error("Local override save failed", err);
    return { ok: false, error: errors.local ?? "Failed to save local override." };
  }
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

  const locator = await findProgramLocator(id, name);
  const patch: AdminProgramOverride = {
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

  const outcome = await attemptSave(
    async (db) => {
      const updated = await db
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
        .where(eq(programs.id, id))
        .returning({ id: programs.id });

      if (updated.length === 0) {
        throw new Error("Programme not found in PostgreSQL");
      }

      if (closingAggregate === null) {
        await db.delete(meritRecords).where(eq(meritRecords.programId, id));
      } else {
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
    },
    (ov) => {
      const prev = ov.programs[id] ?? {};
      const next: AdminProgramOverride = {
        ...prev,
        ...patch,
        ...(locator
          ? { instituteSlug: locator.instituteSlug, programSlug: locator.programSlug }
          : {}),
      };
      ov.programs[id] = next;
      if (locator) {
        ov.programs[`${locator.instituteSlug}::${locator.programSlug}`] = { ...next };
      }
      if (ov.programsCreated.some((p) => p.id === id)) {
        ov.programsCreated = ov.programsCreated.map((p) =>
          p.id === id
            ? {
                ...p,
                ...(name ? { name } : {}),
                ...(category ? { category } : {}),
                semesterFee,
                admissionFee,
                minInterPercentage,
                matricWeight,
                interWeight,
                testWeight,
                closingAggregate,
              }
            : p,
        );
      }
    },
    {
      db: "Failed to save programme changes.",
      local: "Failed to save local override.",
    },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Saved to PostgreSQL ✓ (Advisor live-synced)"
        : "Saved to local override ledger ✓ (PostgreSQL offline)",
  };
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
  const v = parsed.data;
  const newId = `prog-admin-${randomUUID().slice(0, 8)}`;
  const createdRecord: ProgramRecord & { closingAggregate?: number | null } = {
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
  };

  const outcome = await attemptSave(
    async (db) => {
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
    },
    (ov) => {
      ov.programsCreated = [
        ...ov.programsCreated.filter((p) => p.id !== newId),
        createdRecord,
      ];
      ov.programsDeleted = ov.programsDeleted.filter((id) => id !== newId);
    },
    { db: "Failed to create programme.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    id: newId,
    message:
      outcome.mode === "database"
        ? "Programme created in PostgreSQL ✓"
        : "Programme created in local override ledger ✓",
  };
}

export async function deleteProgrammeAction(input: {
  id: string;
}): Promise<{ ok: boolean; error?: string; message?: string }> {
  const id = String(input?.id ?? "").trim();
  if (!id) return { ok: false, error: "Programme id is required." };

  const locator = await findProgramLocator(id);
  const outcome = await attemptSave(
    async (db) => {
      await db.delete(meritRecords).where(eq(meritRecords.programId, id));
      await db.delete(programs).where(eq(programs.id, id));
    },
    (ov) => {
      if (!ov.programsDeleted.includes(id)) ov.programsDeleted.push(id);
      ov.programsCreated = ov.programsCreated.filter((p) => p.id !== id);
      delete ov.programs[id];
      if (locator) {
        delete ov.programs[`${locator.instituteSlug}::${locator.programSlug}`];
        for (const [key, val] of Object.entries(ov.programs)) {
          if (
            val &&
            val.instituteSlug === locator.instituteSlug &&
            val.programSlug === locator.programSlug
          ) {
            delete ov.programs[key];
          }
        }
      }
    },
    { db: "Failed to delete programme.", local: "Failed to delete local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Programme deleted from PostgreSQL ✓"
        : "Programme deleted in local override ledger ✓",
  };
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
  const v = parsed.data;
  const newId = v.id ?? `sch-admin-${randomUUID().slice(0, 8)}`;
  const record: ScholarshipRecord = {
    id: newId,
    instituteId: v.instituteId,
    title: v.title,
    minFscPercentage: v.minFscPercentage,
    waiverPercentage: v.waiverPercentage,
    applicableGender: v.applicableGender,
    isAutomaticMeritWaiver: v.isAutomaticMeritWaiver,
    conditions: v.conditions,
  };

  const outcome = await attemptSave(
    async (db) => {
      if (v.id) {
        const updated = await db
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
          .where(eq(scholarships.id, v.id))
          .returning({ id: scholarships.id });
        if (updated.length === 0) {
          throw new Error("Scholarship not found in PostgreSQL");
        }
        return;
      }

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
    },
    (ov) => {
      if (v.id) {
        ov.scholarships[newId] = { ...(ov.scholarships[newId] ?? {}), ...record };
        if (ov.scholarshipsCreated.some((s) => s.id === newId)) {
          ov.scholarshipsCreated = ov.scholarshipsCreated.map((s) =>
            s.id === newId ? { ...s, ...record } : s,
          );
        }
      } else {
        ov.scholarshipsCreated = [
          ...ov.scholarshipsCreated.filter((s) => s.id !== newId),
          record,
        ];
      }
      ov.scholarshipsDeleted = ov.scholarshipsDeleted.filter((id) => id !== newId);
    },
    { db: "Failed to save scholarship.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    id: newId,
    message:
      outcome.mode === "database"
        ? v.id
          ? "Scholarship updated in PostgreSQL ✓"
          : "Scholarship added to PostgreSQL ✓"
        : v.id
          ? "Scholarship updated in local override ledger ✓"
          : "Scholarship added to local override ledger ✓",
  };
}

export async function deleteScholarshipAction(
  id: string,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!id || !id.trim()) return { ok: false, error: "Scholarship ID is required." };
  const targetId = id.trim();
  const outcome = await attemptSave(
    async (db) => {
      await db.delete(scholarships).where(eq(scholarships.id, targetId));
    },
    (ov) => {
      if (!ov.scholarshipsDeleted.includes(targetId)) ov.scholarshipsDeleted.push(targetId);
      ov.scholarshipsCreated = ov.scholarshipsCreated.filter((x) => x.id !== targetId);
      delete ov.scholarships[targetId];
    },
    { db: "Failed to delete scholarship.", local: "Failed to delete local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Scholarship removed from PostgreSQL ✓"
        : "Scholarship deleted in local override ledger ✓",
  };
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
  const v = parsed.data;

  const opensAt = parseDateOrNull(v.opensAt);
  const closesAt = parseDateOrNull(v.closesAt);
  const entryTestDate = parseDateOrNull(v.entryTestDate);

  const bad = (raw: string | null, parsedDate: Date | null) => raw && !parsedDate;
  if (bad(v.opensAt, opensAt) || bad(v.closesAt, closesAt) || bad(v.entryTestDate, entryTestDate)) {
    return { ok: false, error: "Invalid date format. Use a valid date/time value." };
  }

  const instituteSlug = await findCycleInstituteSlug(v.id);
  const localPatch: AdminCycleOverride = {
    intakeSession: v.intakeSession,
    opensAt: opensAt ? opensAt.toISOString() : null,
    closesAt: closesAt ? closesAt.toISOString() : null,
    entryTestDate: entryTestDate ? entryTestDate.toISOString() : null,
    isOfficialVerified: v.isOfficialVerified,
    officialPortalUrl: v.officialPortalUrl,
    lastVerifiedAt: new Date().toISOString(),
    ...(instituteSlug ? { instituteSlug } : {}),
  };

  const outcome = await attemptSave(
    async (db) => {
      const updated = await db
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
        .where(eq(admissionCycles.id, v.id))
        .returning({ id: admissionCycles.id });
      if (updated.length === 0) {
        throw new Error("Admission cycle not found in PostgreSQL");
      }
    },
    (ov) => {
      ov.cycles[v.id] = { ...(ov.cycles[v.id] ?? {}), ...localPatch };
    },
    { db: "Failed to save admission cycle.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Saved to PostgreSQL ✓"
        : "Saved to local override ledger ✓ (PostgreSQL offline)",
  };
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
  const v = parsed.data;

  const registrationClosesAt = parseDateOrNull(v.registrationClosesAt);
  const testDate = parseDateOrNull(v.testDate);
  const bad = (raw: string | null, parsedDate: Date | null) => raw && !parsedDate;
  if (bad(v.registrationClosesAt, registrationClosesAt) || bad(v.testDate, testDate)) {
    return { ok: false, error: "Invalid date format. Use a valid date/time value." };
  }

  const testCode = await findTestCode(v.id);
  const localPatch: AdminTestOverride = {
    sessionLabel: v.sessionLabel,
    registrationClosesAt: registrationClosesAt ? registrationClosesAt.toISOString() : null,
    testDate: testDate ? testDate.toISOString() : null,
    officialUrl: v.officialUrl,
    isOfficialVerified: v.isOfficialVerified,
    lastVerifiedAt: new Date().toISOString(),
    ...(testCode ? { testCode } : {}),
  };

  const outcome = await attemptSave(
    async (db) => {
      const updated = await db
        .update(entranceTestSchedules)
        .set({
          sessionLabel: v.sessionLabel,
          registrationClosesAt,
          testDate,
          officialUrl: v.officialUrl,
          isOfficialVerified: v.isOfficialVerified,
          lastVerifiedAt: new Date(),
        })
        .where(eq(entranceTestSchedules.id, v.id))
        .returning({ id: entranceTestSchedules.id });
      if (updated.length === 0) {
        throw new Error("Entrance test schedule not found in PostgreSQL");
      }
    },
    (ov) => {
      ov.tests[v.id] = { ...(ov.tests[v.id] ?? {}), ...localPatch };
    },
    { db: "Failed to save entrance test schedule.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Saved to PostgreSQL ✓"
        : "Saved to local override ledger ✓ (PostgreSQL offline)",
  };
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
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid FSc override input.",
    };
  }
  const v = parsed.data;
  const id = `${v.collegeSlug}::${v.groupSlug}`;
  const localRecord: AdminFscOverride = {
    firstYearFee: v.firstYearFee,
    secondYearFee: v.secondYearFee,
    firstYearClosingMeritPercent: v.firstYearClosingMeritPercent,
    firstYearClosingMerit: v.firstYearClosingMerit,
    acceptsSecondYearMigration: v.acceptsSecondYearMigration,
  };

  const outcome = await attemptSave(
    async (db) => {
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
    },
    (ov) => {
      ov.fsc[id] = { ...(ov.fsc[id] ?? {}), ...localRecord };
    },
    {
      db: "Failed to save FSc override (ensure db:push has created FscCollegeOverride).",
      local: "Failed to save local override.",
    },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "FSc override saved to PostgreSQL ✓"
        : "FSc override saved to local override ledger ✓",
  };
}

// ── 5. Past Papers CRUD ─────────────────────────────────────────────────────

export type PastPaperCreateInput = z.input<typeof PastPaperCreateExternalSchema>;
export type PastPaperUpdateInput = z.input<typeof PastPaperUpdateSchema>;

function makePastPaperOverrideFromCreate(
  id: string,
  v: z.infer<typeof PastPaperCreateExternalSchema>,
  nowIso: string,
): { record: PastPaperRecord; override: AdminPastPaperOverride } {
  const normalizedTestCode =
    v.scope === "CENTRAL_TEST" && v.testCode ? normalizeCentralTestCode(v.testCode) : null;
  const normalizedInstituteId = v.scope === "UNIVERSITY_TEST" ? v.instituteId ?? null : null;
  const externalFileUrl = v.externalFileUrl?.trim() || null;
  const fileName = v.fileName?.trim() || null;

  const override: AdminPastPaperOverride = {
    scope: v.scope,
    testCode: normalizedTestCode,
    instituteId: normalizedInstituteId,
    title: v.title,
    year: v.year,
    session: v.session?.trim() || null,
    track: v.track,
    paperType: v.paperType,
    externalFileUrl,
    fileName,
    fileSizeBytes: v.fileSizeBytes ?? null,
    hasStoredPdf: false,
    isSolved: v.isSolved,
    isOfficialVerified: v.isOfficialVerified,
    isPublished: v.isPublished,
    updatedAt: nowIso,
  };

  const record: PastPaperRecord = {
    id,
    scope: v.scope,
    testCode: normalizedTestCode,
    instituteId: normalizedInstituteId,
    instituteName: null,
    instituteShortName: null,
    instituteSlug: null,
    title: v.title,
    year: v.year,
    session: v.session?.trim() || null,
    track: v.track,
    paperType: v.paperType,
    externalFileUrl,
    fileName,
    fileSizeBytes: v.fileSizeBytes ?? null,
    hasStoredPdf: false,
    isSolved: v.isSolved,
    isOfficialVerified: v.isOfficialVerified,
    isPublished: v.isPublished,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return { record, override };
}

export async function createPastPaperAction(
  input: PastPaperCreateInput,
): Promise<{ ok: boolean; error?: string; message?: string; id?: string }> {
  const parsed = PastPaperCreateExternalSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid past paper payload." };
  }
  const v = parsed.data;
  const newId = `pp-${randomUUID().slice(0, 10)}`;
  const nowIso = new Date().toISOString();
  const { record } = makePastPaperOverrideFromCreate(newId, v, nowIso);

  const normalizedTestCode =
    v.scope === "CENTRAL_TEST" && v.testCode ? normalizeCentralTestCode(v.testCode) : null;
  const normalizedInstituteId = v.scope === "UNIVERSITY_TEST" ? v.instituteId ?? null : null;

  const outcome = await attemptSave(
    async (db) => {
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
    },
    (ov) => {
      ov.pastPapersCreated = [
        ...ov.pastPapersCreated.filter((p) => p.id !== newId),
        record,
      ];
      ov.pastPapersDeleted = ov.pastPapersDeleted.filter((id) => id !== newId);
    },
    { db: "Failed to save past paper (ensure db:push has created PastPaper).", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    id: newId,
    message:
      outcome.mode === "database"
        ? "Past paper saved to PostgreSQL ✓"
        : "Past paper saved to local override ledger ✓",
  };
}

export async function updatePastPaperAction(
  input: PastPaperUpdateInput,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  const parsed = PastPaperUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid past paper payload." };
  }
  const v = parsed.data;

  const normalizedTestCode =
    v.scope === "CENTRAL_TEST" && v.testCode ? normalizeCentralTestCode(v.testCode) : null;
  const normalizedInstituteId = v.scope === "UNIVERSITY_TEST" ? v.instituteId ?? null : null;

  const outcome = await attemptSave(
    async (db) => {
      await db.transaction(async (tx) => {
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
          throw new Error("PAST_PAPER_NOT_FOUND");
        }

        const nextHasStoredPdf = v.clearStoredPdf ? false : existing.hasStoredPdf;
        const nextExternalUrl =
          v.externalFileUrl !== undefined
            ? v.externalFileUrl?.trim() || null
            : existing.externalFileUrl;

        if (!nextHasStoredPdf && !nextExternalUrl) {
          throw new ActionInputError(
            "Provide either an uploaded PDF file or a valid https:// external PDF URL.",
          );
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
      });
    },
    async (ov) => {
      const created = ov.pastPapersCreated.find((r) => r.id === v.id);
      const patchExisting = ov.pastPapers[v.id];
      const existing = created
        ? { ...created, ...(patchExisting ?? {}) }
        : (patchExisting ?? {});

      const nextHasStoredPdf = v.clearStoredPdf
        ? false
        : Boolean(existing.hasStoredPdf ?? false);
      const nextExternalUrl =
        v.externalFileUrl !== undefined
          ? v.externalFileUrl?.trim() || null
          : (existing.externalFileUrl ?? null);

      if (!nextHasStoredPdf && !nextExternalUrl) {
        throw new ActionInputError(
          "Provide either an uploaded PDF file or a valid https:// external PDF URL.",
        );
      }

      const nowIso = new Date().toISOString();
      const patch: AdminPastPaperOverride = {
        scope: v.scope,
        testCode: normalizedTestCode,
        instituteId: normalizedInstituteId,
        title: v.title,
        year: v.year,
        session: v.session?.trim() || null,
        track: v.track,
        paperType: v.paperType,
        externalFileUrl: nextExternalUrl,
        fileName: v.clearStoredPdf ? null : existing.fileName ?? null,
        fileSizeBytes: v.clearStoredPdf ? null : v.fileSizeBytes ?? existing.fileSizeBytes ?? null,
        hasStoredPdf: nextHasStoredPdf,
        isSolved: v.isSolved,
        isOfficialVerified: v.isOfficialVerified,
        isPublished: v.isPublished,
        updatedAt: nowIso,
      };

      if (created) {
        ov.pastPapersCreated = ov.pastPapersCreated.map((r) =>
          r.id === v.id ? { ...r, ...patch, updatedAt: nowIso } : r,
        );
      }
      ov.pastPapers[v.id] = { ...(ov.pastPapers[v.id] ?? {}), ...patch };
      if (v.clearStoredPdf) {
        await deleteLocalPastPaperFile(v.id);
      }
    },
    { db: "Failed to update past paper.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Past paper updated in PostgreSQL ✓"
        : "Past paper updated in local override ledger ✓",
  };
}

export async function deletePastPaperAction(
  id: string,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!id || !id.trim()) return { ok: false, error: "Past paper ID is required." };
  const targetId = id.trim();
  const outcome = await attemptSave(
    async (db) => {
      await db.delete(pastPapers).where(eq(pastPapers.id, targetId));
    },
    (ov) => {
      if (!ov.pastPapersDeleted.includes(targetId)) ov.pastPapersDeleted.push(targetId);
      ov.pastPapersCreated = ov.pastPapersCreated.filter((p) => p.id !== targetId);
      delete ov.pastPapers[targetId];
      void deleteLocalPastPaperFile(targetId);
    },
    { db: "Failed to delete past paper.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Past paper deleted from PostgreSQL ✓"
        : "Past paper deleted from local override ledger ✓",
  };
}

export async function togglePastPaperPublishAction(
  id: string,
  isPublished: boolean,
): Promise<{ ok: boolean; error?: string; message?: string }> {
  if (!id || !id.trim()) return { ok: false, error: "Past paper ID is required." };
  const targetId = id.trim();
  const nowIso = new Date().toISOString();
  const outcome = await attemptSave(
    async (db) => {
      await db
        .update(pastPapers)
        .set({ isPublished, updatedAt: new Date() })
        .where(eq(pastPapers.id, targetId));
    },
    (ov) => {
      if (ov.pastPapersCreated.some((p) => p.id === targetId)) {
        ov.pastPapersCreated = ov.pastPapersCreated.map((p) =>
          p.id === targetId ? { ...p, isPublished, updatedAt: nowIso } : p,
        );
      }
      ov.pastPapers[targetId] = {
        ...(ov.pastPapers[targetId] ?? {}),
        isPublished,
        updatedAt: nowIso,
      };
    },
    { db: "Failed to update publish status.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? isPublished
          ? "Past paper published ✓"
          : "Past paper moved to Draft ✓"
        : isPublished
          ? "Past paper published in local override ledger ✓"
          : "Past paper moved to Draft in local override ledger ✓",
  };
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
  const v = parsed.data;
  const slug = await findInstituteSlugById(v.id);

  const localPatch: AdminInstituteOverride = {
    name: v.name,
    sector: v.sector,
    district: v.district,
    hasHostel: v.hasHostel,
    bestForFields: v.bestForFields,
    applyUrl: v.applyUrl,
    ...(slug ? { slug } : {}),
  };

  const outcome = await attemptSave(
    async (db) => {
      const updated = await db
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
        .where(eq(institutes.id, v.id))
        .returning({ id: institutes.id });
      if (updated.length === 0) {
        throw new Error("Institute not found in PostgreSQL");
      }
    },
    (ov) => {
      ov.institutes[v.id] = { ...(ov.institutes[v.id] ?? {}), ...localPatch };
      if (slug) {
        ov.institutes[slug] = { ...(ov.institutes[slug] ?? {}), ...localPatch };
        ov.institutesCreated = ov.institutesCreated.map((inst) =>
          inst.id === v.id
            ? {
                ...inst,
                name: v.name,
                sector: v.sector,
                district: v.district,
                hasHostel: v.hasHostel,
                bestForFields: v.bestForFields,
                applyUrl: v.applyUrl,
              }
            : inst,
        );
      }
    },
    { db: "Failed to update institute.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    message:
      outcome.mode === "database"
        ? "Institute updated in PostgreSQL ✓ (live-synced)"
        : "Institute saved to local override ledger ✓ (PostgreSQL offline)",
  };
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
  const v = parsed.data;
  const slug = v.slug && v.slug.trim() ? slugify(v.slug) : slugify(v.name);
  if (!slug) return { ok: false, error: "A valid slug could not be generated from the name." };
  const id = `inst-admin-${slug}`;

  try {
    const ledger = await loadLiveLedger();
    if (
      ledger.institutes.some(
        (b) => b.institute.slug === slug || b.institute.id === id,
      )
    ) {
      return { ok: false, error: "An institute with this slug/id already exists." };
    }
  } catch {
    // continue; local mutation will still upsert
  }

  const record: InstituteRecord = {
    id,
    name: v.name,
    shortName: v.shortName,
    slug,
    type: v.type,
    sector: v.sector,
    district: v.district,
    address: v.address,
    bestForFields: v.bestForFields,
    hasHostel: v.hasHostel,
    applyUrl: v.applyUrl,
    tagline: v.tagline,
  };

  const outcome = await attemptSave(
    async (db) => {
      const existing = await db
        .select({ id: institutes.id })
        .from(institutes)
        .where(eq(institutes.id, id))
        .limit(1);
      if (existing.length > 0) {
        throw new ActionInputError("An institute with this slug/id already exists.");
      }
      const existingSlug = await db
        .select({ id: institutes.id })
        .from(institutes)
        .where(eq(institutes.slug, slug))
        .limit(1);
      if (existingSlug.length > 0) {
        throw new ActionInputError("An institute with this slug/id already exists.");
      }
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
    },
    (ov) => {
      ov.institutesCreated = [
        ...ov.institutesCreated.filter((inst) => inst.id !== id && inst.slug !== slug),
        record,
      ];
    },
    { db: "Failed to create institute.", local: "Failed to save local override." },
  );

  if (!outcome.ok) return outcome;
  revalidateAllPublicPaths();
  return {
    ok: true,
    id,
    message:
      outcome.mode === "database"
        ? "Institute created in PostgreSQL ✓ (live-synced)"
        : "Institute created in local override ledger ✓",
  };
}

// ── 6. Local overrides status / push ────────────────────────────────────────

export async function getAdminOverrideStatusAction(): Promise<{
  ok: boolean;
  active: boolean;
  updatedAt: string | null;
  count: number;
}> {
  if (!localOverridesEnabled()) return { ok: true, active: false, updatedAt: null, count: 0 };
  const ov = await readAdminOverrides();
  const count =
    Object.keys(ov.institutes).length +
    ov.institutesCreated.length +
    Object.keys(ov.programs).length +
    ov.programsCreated.length +
    ov.programsDeleted.length +
    Object.keys(ov.scholarships).length +
    ov.scholarshipsCreated.length +
    ov.scholarshipsDeleted.length +
    Object.keys(ov.cycles).length +
    Object.keys(ov.fsc).length +
    Object.keys(ov.tests).length +
    Object.keys(ov.pastPapers).length +
    ov.pastPapersCreated.length +
    ov.pastPapersDeleted.length;
  return { ok: true, active: hasAnyOverrides(ov), updatedAt: ov.updatedAt, count };
}

const PAST_PAPER_PATCH_KEYS = [
  "scope",
  "testCode",
  "instituteId",
  "title",
  "year",
  "session",
  "track",
  "paperType",
  "externalFileUrl",
  "fileName",
  "fileSizeBytes",
  "hasStoredPdf",
  "isSolved",
  "isOfficialVerified",
  "isPublished",
] as const;

export async function pushLocalOverridesToDbAction(): Promise<{
  ok: boolean;
  error?: string;
  message?: string;
}> {
  if (!localOverridesEnabled()) {
    return { ok: false, error: "Local overrides are only available in development." };
  }
  const db = getDatabase();
  if (!db || !(await checkDatabaseConnection(db))) {
    return { ok: false, error: "PostgreSQL is still offline. Connect DB first, then push." };
  }
  const ov = await readAdminOverrides();
  if (!hasAnyOverrides(ov)) return { ok: true, message: "No local overrides to push." };

  try {
    const ledger = await loadLiveLedger({ db });
    const instIdBySlug = new Map(ledger.institutes.map((b) => [b.institute.slug, b.institute.id]));
    const instIds = new Set(ledger.institutes.map((b) => b.institute.id));
    const programIdByLocator = new Map<string, string>();
    for (const b of ledger.institutes) {
      for (const p of b.programs) {
        programIdByLocator.set(`${b.institute.slug}::${slugifyProgram(p.name)}`, p.id);
      }
    }
    const programIds = new Set(
      ledger.institutes.flatMap((b) => b.programs.map((p) => p.id)),
    );

    for (const created of ov.institutesCreated) {
      const exists = await db
        .select({ id: institutes.id })
        .from(institutes)
        .where(eq(institutes.id, created.id))
        .limit(1);
      if (!exists[0]) {
        await db.insert(institutes).values({
          id: created.id,
          name: created.name,
          slug: created.slug,
          type: created.type,
          sector: created.sector,
          district: created.district,
          address: created.address,
          bestForFields: [...created.bestForFields],
          hasHostel: created.hasHostel,
          applyUrl: created.applyUrl,
          shortName: created.shortName,
          tagline: created.tagline,
          updatedAt: new Date(),
        });
      }
    }

    for (const [key, v] of Object.entries(ov.institutes)) {
      const targetId = instIds.has(key)
        ? key
        : instIdBySlug.get(key) ??
          (v.slug ? ledger.institutes.find((b) => b.institute.slug === v.slug)?.institute.id : undefined) ??
          key;
      const { slug: _slug, ...rest } = v;
      const patch: Record<string, unknown> = { ...rest, updatedAt: new Date() };
      if (rest.bestForFields) patch.bestForFields = [...rest.bestForFields];
      await db.update(institutes).set(patch as any).where(eq(institutes.id, targetId));
    }

    for (const [key, v] of Object.entries(ov.programs)) {
      const targetId = programIds.has(key)
        ? key
        : v.instituteSlug && v.programSlug
          ? programIdByLocator.get(`${v.instituteSlug}::${v.programSlug}`) ?? key
          : key;
      const { closingAggregate, instituteSlug: _is, programSlug: _ps, ...prog } = v;
      if (Object.keys(prog).length > 0) {
        const patch: any = { ...prog };
        if (prog.requiredGroup) patch.requiredGroup = [...prog.requiredGroup];
        if (prog.acceptedTests) patch.acceptedTests = [...prog.acceptedTests];
        await db.update(programs).set(patch).where(eq(programs.id, targetId));
      }
      if (closingAggregate !== undefined) {
        if (closingAggregate === null) {
          await db.delete(meritRecords).where(eq(meritRecords.programId, targetId));
        } else {
          const latest = await db
            .select({ id: meritRecords.id })
            .from(meritRecords)
            .where(eq(meritRecords.programId, targetId))
            .orderBy(desc(meritRecords.year), desc(meritRecords.listNumber))
            .limit(1);
          if (latest[0]) {
            await db
              .update(meritRecords)
              .set({ closingAggregate })
              .where(eq(meritRecords.id, latest[0].id));
          } else {
            await db.insert(meritRecords).values({
              id: `mr-admin-${targetId}`,
              programId: targetId,
              year: new Date().getFullYear(),
              session: "Fall",
              listNumber: 1,
              quota: "Open Merit",
              closingAggregate,
            });
          }
        }
      }
    }

    for (const p of ov.programsCreated) {
      const exists = await db
        .select({ id: programs.id })
        .from(programs)
        .where(eq(programs.id, p.id))
        .limit(1);
      if (!exists[0]) {
        await db.insert(programs).values({
          id: p.id,
          instituteId: p.instituteId,
          name: p.name,
          category: p.category as any,
          minInterPercentage: p.minInterPercentage,
          requiredGroup: [...p.requiredGroup] as any,
          semesterFee: p.semesterFee,
          admissionFee: p.admissionFee,
          matricWeight: p.matricWeight,
          interWeight: p.interWeight,
          testWeight: p.testWeight,
          acceptedTests: [...p.acceptedTests] as any,
          durationYears: p.durationYears,
        });
        if (p.closingAggregate != null) {
          await db.insert(meritRecords).values({
            id: `mr-admin-${p.id}`,
            programId: p.id,
            year: new Date().getFullYear(),
            session: "Fall",
            listNumber: 1,
            quota: "Open Merit",
            closingAggregate: p.closingAggregate,
          });
        }
      }
    }

    for (const id of ov.programsDeleted) {
      await db.delete(meritRecords).where(eq(meritRecords.programId, id));
      await db.delete(programs).where(eq(programs.id, id));
    }

    for (const [id, v] of Object.entries(ov.scholarships)) {
      const exists = await db
        .select({ id: scholarships.id })
        .from(scholarships)
        .where(eq(scholarships.id, id))
        .limit(1);
      if (exists[0]) {
        await db.update(scholarships).set(v).where(eq(scholarships.id, id));
      } else {
        await db.insert(scholarships).values({
          id,
          instituteId: v.instituteId!,
          title: v.title!,
          minFscPercentage: v.minFscPercentage ?? null,
          waiverPercentage: v.waiverPercentage ?? 0,
          applicableGender: (v.applicableGender ?? "ANY") as any,
          isAutomaticMeritWaiver: v.isAutomaticMeritWaiver ?? false,
          conditions: v.conditions ?? null,
        });
      }
    }

    for (const sc of ov.scholarshipsCreated) {
      const exists = await db
        .select({ id: scholarships.id })
        .from(scholarships)
        .where(eq(scholarships.id, sc.id))
        .limit(1);
      if (!exists[0]) {
        await db.insert(scholarships).values({
          ...sc,
          applicableGender: sc.applicableGender as any,
        });
      }
    }

    for (const id of ov.scholarshipsDeleted) {
      await db.delete(scholarships).where(eq(scholarships.id, id));
    }

    for (const [id, raw] of Object.entries(ov.cycles)) {
      const { instituteSlug: _is, instituteId: _iid, ...rest } = raw;
      const patch: Record<string, unknown> = { ...rest, lastVerifiedAt: new Date() };
      for (const key of ["opensAt", "closesAt", "entryTestDate", "meritListDate"] as const) {
        const val = (rest as Record<string, unknown>)[key];
        if (val !== undefined) patch[key] = val ? new Date(String(val)) : null;
      }
      await db.update(admissionCycles).set(patch as any).where(eq(admissionCycles.id, id));
    }

    for (const [id, v] of Object.entries(ov.fsc)) {
      const [collegeSlug, groupSlug] = id.split("::");
      const college = ledger.fscColleges.find((c) => c.slug === collegeSlug);
      const group = college?.groups.find((g) => g.slug === groupSlug);
      if (!group) continue;
      const full = {
        firstYearFee: v.firstYearFee ?? group.firstYearFee.totalForYear,
        secondYearFee: v.secondYearFee ?? group.secondYearFee.totalForYear,
        firstYearClosingMeritPercent:
          v.firstYearClosingMeritPercent !== undefined
            ? v.firstYearClosingMeritPercent
            : group.firstYearClosingMeritPercent,
        firstYearClosingMerit: v.firstYearClosingMerit ?? group.firstYearClosingMerit,
        acceptsSecondYearMigration:
          v.acceptsSecondYearMigration !== undefined
            ? v.acceptsSecondYearMigration
            : group.acceptsSecondYearMigration,
      };
      await db
        .insert(fscCollegeOverrides)
        .values({
          id,
          collegeSlug,
          groupSlug,
          ...full,
          updatedAt: new Date(),
        })
        .onConflictDoUpdate({
          target: fscCollegeOverrides.id,
          set: { ...full, updatedAt: new Date() },
        });
    }

    for (const [id, raw] of Object.entries(ov.tests)) {
      const { testCode, ...rest } = raw;
      const patch: Record<string, unknown> = { ...rest, lastVerifiedAt: new Date() };
      if (raw.registrationClosesAt !== undefined) {
        patch.registrationClosesAt = raw.registrationClosesAt ? new Date(raw.registrationClosesAt) : null;
      }
      if (raw.testDate !== undefined) {
        patch.testDate = raw.testDate ? new Date(raw.testDate) : null;
      }
      if (testCode) patch.testCode = testCode;
      if (Object.keys(patch).length > 0) {
        await db
          .update(entranceTestSchedules)
          .set(patch as any)
          .where(eq(entranceTestSchedules.id, id));
      }
    }

    for (const record of ov.pastPapersCreated) {
      const exists = await db
        .select({ id: pastPapers.id })
        .from(pastPapers)
        .where(eq(pastPapers.id, record.id))
        .limit(1);
      if (exists[0]) continue;
      const localBytes = await readLocalPastPaperFile(record.id);
      await db.transaction(async (tx) => {
        await tx.insert(pastPapers).values({
          id: record.id,
          scope: record.scope,
          testCode: record.testCode ? normalizeCentralTestCode(record.testCode) : null,
          instituteId: record.instituteId ?? null,
          title: record.title,
          year: record.year,
          session: record.session,
          track: record.track,
          paperType: record.paperType,
          externalFileUrl: record.externalFileUrl,
          fileName: record.fileName,
          fileSizeBytes: record.fileSizeBytes,
          hasStoredPdf: Boolean(localBytes),
          isSolved: record.isSolved,
          isOfficialVerified: record.isOfficialVerified,
          isPublished: record.isPublished,
          createdAt: record.createdAt ? new Date(record.createdAt) : new Date(),
          updatedAt: record.updatedAt ? new Date(record.updatedAt) : new Date(),
        });
        if (localBytes) {
          await tx
            .insert(pastPaperFiles)
            .values({
              paperId: record.id,
              mimeType: "application/pdf",
              data: Buffer.from(localBytes),
            })
            .onConflictDoUpdate({
              target: pastPaperFiles.paperId,
              set: {
                mimeType: "application/pdf",
                data: Buffer.from(localBytes),
                createdAt: new Date(),
              },
            });
        }
      });
    }

    for (const [id, patch] of Object.entries(ov.pastPapers)) {
      const dbPatch: Record<string, unknown> = { updatedAt: new Date() };
      for (const key of PAST_PAPER_PATCH_KEYS) {
        const val = patch[key];
        if (val !== undefined) dbPatch[key] = val;
      }
      if (Object.keys(dbPatch).length > 1) {
        await db.update(pastPapers).set(dbPatch as any).where(eq(pastPapers.id, id));
      }
    }

    for (const id of ov.pastPapersDeleted) {
      await db.delete(pastPapers).where(eq(pastPapers.id, id));
    }

    await clearAdminOverrides();
    revalidateAllPublicPaths();
    return { ok: true, message: "Local overrides pushed to PostgreSQL ✓ (ledger cleared)" };
  } catch (err) {
    console.error("pushLocalOverridesToDbAction error", err);
    return { ok: false, error: "Failed to push some overrides to PostgreSQL." };
  }
}

// ── 7. Bulk programme import ────────────────────────────────────────────────

const BulkProgrammeSchema = z
  .object({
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
    if (!v.instituteId && !v.instituteSlug) {
      ctx.addIssue({
        code: "custom",
        path: ["instituteId"],
        message: "instituteId or instituteSlug is required.",
      });
    }
  });

export async function bulkImportProgrammesAction(
  rows: unknown[],
): Promise<{
  ok: boolean;
  error?: string;
  message?: string;
  created?: number;
  errors?: string[];
}> {
  if (!Array.isArray(rows) || rows.length === 0) {
    return { ok: false, error: "Provide a non-empty JSON array of programmes." };
  }
  if (rows.length > 500) {
    return { ok: false, error: "Limit bulk import to 500 rows per batch." };
  }

  const ledger = await loadLiveLedger();
  const slugToId = new Map(ledger.institutes.map((b) => [b.institute.slug, b.institute.id]));
  const knownIds = new Set(ledger.institutes.map((b) => b.institute.id));

  const errors: string[] = [];
  const valid: Array<
    z.infer<typeof BulkProgrammeSchema> & {
      resolvedInstituteId: string;
      newId: string;
    }
  > = [];

  rows.forEach((row, idx) => {
    const parsed = BulkProgrammeSchema.safeParse(row);
    if (!parsed.success) {
      errors.push(`Row ${idx + 1}: ${parsed.error.issues[0]?.message ?? "Invalid row"}`);
      return;
    }
    const v = parsed.data;
    const resolvedInstituteId =
      v.instituteId && knownIds.has(v.instituteId)
        ? v.instituteId
        : v.instituteSlug
          ? slugToId.get(v.instituteSlug)
          : undefined;
    if (!resolvedInstituteId) {
      errors.push(
        `Row ${idx + 1}: unknown institute (${v.instituteId ?? v.instituteSlug ?? "missing"})`,
      );
      return;
    }
    valid.push({
      ...v,
      resolvedInstituteId,
      newId: `prog-import-${randomUUID().slice(0, 8)}`,
    });
  });

  if (valid.length === 0) {
    return { ok: false, error: "No valid rows to import.", errors: errors.slice(0, 20) };
  }

  const outcome = await attemptSave(
    async (db) => {
      await db.transaction(async (tx) => {
        for (const v of valid) {
          await tx.insert(programs).values({
            id: v.newId,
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
              id: `mr-import-${v.newId}`,
              programId: v.newId,
              year: new Date().getFullYear(),
              session: "Fall",
              listNumber: 1,
              quota: "Open Merit",
              closingAggregate: v.closingAggregate,
            });
          }
        }
      });
    },
    (ov) => {
      for (const v of valid) {
        ov.programsCreated = ov.programsCreated.filter((p) => p.id !== v.newId);
        ov.programsCreated.push({
          id: v.newId,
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
          closingAggregate: v.closingAggregate ?? null,
        });
      }
    },
    { db: "Bulk import failed.", local: "Failed to save local override." },
  );

  if (!outcome.ok) {
    return { ok: false, error: outcome.error, errors: errors.slice(0, 20) };
  }

  revalidateAllPublicPaths();
  return {
    ok: true,
    created: valid.length,
    message:
      outcome.mode === "database"
        ? `Imported ${valid.length} programme(s) into PostgreSQL ✓ (live-synced)`
        : `Imported ${valid.length} programme(s) into local override ledger ✓`,
    errors: errors.slice(0, 20),
  };
}
