import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import type { FscCollege } from "@/data/kpk-fsc-colleges";
import type {
  AdmissionCycleRecord,
  InstituteBundle,
  InstituteRecord,
  MeritRecordData,
  ProgramRecord,
  ProgramWithMerit,
  ScholarshipRecord,
} from "./types";

export interface AdminOverrides {
  updatedAt: string | null;
  institutes: Record<string, Partial<Pick<InstituteRecord, "name" | "shortName" | "type" | "sector" | "district" | "address" | "tagline" | "bestForFields" | "hasHostel" | "applyUrl">>>;
  programs: Record<string, Partial<Pick<ProgramRecord, "name" | "category" | "minInterPercentage" | "requiredGroup" | "semesterFee" | "admissionFee" | "matricWeight" | "interWeight" | "testWeight" | "acceptedTests" | "durationYears">> & { closingAggregate?: number | null }>;
  programsCreated: Array<ProgramRecord & { closingAggregate?: number | null }>;
  programsDeleted: string[];
  scholarships: Record<string, Partial<Pick<ScholarshipRecord, "instituteId" | "title" | "minFscPercentage" | "waiverPercentage" | "applicableGender" | "isAutomaticMeritWaiver" | "conditions">>>;
  scholarshipsCreated: ScholarshipRecord[];
  scholarshipsDeleted: string[];
  cycles: Record<string, Partial<Pick<AdmissionCycleRecord, "intakeSession" | "offersSpringIntake" | "closesAt" | "typicalAnnualWindow" | "isOfficialVerified" | "officialPortalUrl">>>;
  fsc: Record<string, {
    firstYearFee: number;
    secondYearFee: number;
    firstYearClosingMeritPercent: number;
    firstYearClosingMerit: string;
    acceptsSecondYearMigration: boolean;
  }>;
}

const EMPTY: AdminOverrides = {
  updatedAt: null,
  institutes: {},
  programs: {},
  programsCreated: [],
  programsDeleted: [],
  scholarships: {},
  scholarshipsCreated: [],
  scholarshipsDeleted: [],
  cycles: {},
  fsc: {},
};

function overridesPath(): string {
  return path.join(process.cwd(), "data", "admin-overrides.json");
}

export function localOverridesEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export async function readAdminOverrides(): Promise<AdminOverrides> {
  if (!localOverridesEnabled()) return { ...EMPTY };
  try {
    const raw = await readFile(overridesPath(), "utf8");
    const parsed = JSON.parse(raw) as Partial<AdminOverrides>;
    return {
      ...EMPTY,
      ...parsed,
      institutes: parsed.institutes ?? {},
      programs: parsed.programs ?? {},
      programsCreated: parsed.programsCreated ?? [],
      programsDeleted: parsed.programsDeleted ?? [],
      scholarships: parsed.scholarships ?? {},
      scholarshipsCreated: parsed.scholarshipsCreated ?? [],
      scholarshipsDeleted: parsed.scholarshipsDeleted ?? [],
      cycles: parsed.cycles ?? {},
      fsc: parsed.fsc ?? {},
    };
  } catch {
    return { ...EMPTY };
  }
}

export async function writeAdminOverrides(next: AdminOverrides): Promise<void> {
  if (!localOverridesEnabled()) {
    throw new Error("Local admin overrides are disabled in production.");
  }
  const dir = path.dirname(overridesPath());
  await mkdir(dir, { recursive: true });
  const payload: AdminOverrides = { ...next, updatedAt: new Date().toISOString() };
  await writeFile(overridesPath(), JSON.stringify(payload, null, 2) + "\n", "utf8");
}

export async function clearAdminOverrides(): Promise<void> {
  if (!localOverridesEnabled()) return;
  await writeFile(overridesPath(), JSON.stringify({ ...EMPTY, updatedAt: null }, null, 2) + "\n", "utf8").catch(async () => {
    // ignore missing
  });
}

function pickLatestMerit(records: readonly MeritRecordData[]): MeritRecordData | null {
  if (records.length === 0) return null;
  return [...records].sort((a, b) => {
    if (a.year !== b.year) return b.year - a.year;
    return b.listNumber - a.listNumber;
  })[0]!;
}

function applyProgramOverride(program: ProgramWithMerit, ov: AdminOverrides["programs"][string] | undefined): ProgramWithMerit {
  if (!ov) return program;
  const next: ProgramWithMerit = {
    ...program,
    name: ov.name ?? program.name,
    category: ov.category ?? program.category,
    minInterPercentage: ov.minInterPercentage ?? program.minInterPercentage,
    requiredGroup: ov.requiredGroup ?? program.requiredGroup,
    semesterFee: ov.semesterFee ?? program.semesterFee,
    admissionFee: ov.admissionFee ?? program.admissionFee,
    matricWeight: ov.matricWeight ?? program.matricWeight,
    interWeight: ov.interWeight ?? program.interWeight,
    testWeight: ov.testWeight ?? program.testWeight,
    acceptedTests: ov.acceptedTests ?? program.acceptedTests,
    durationYears: ov.durationYears ?? program.durationYears,
  };

  if (ov.closingAggregate !== undefined) {
    if (ov.closingAggregate === null) {
      next.latestMerit = null;
      next.meritHistory = [];
    } else {
      const existing = next.latestMerit;
      const rec: MeritRecordData = {
        id: existing?.id ?? `ov-merit-${program.id}`,
        programId: program.id,
        year: existing?.year ?? new Date().getFullYear(),
        session: existing?.session ?? "Fall",
        listNumber: existing?.listNumber ?? 1,
        quota: existing?.quota ?? "Open Merit",
        closingAggregate: ov.closingAggregate,
      };
      next.latestMerit = rec;
      next.meritHistory = [rec, ...next.meritHistory.filter((m) => m.id !== rec.id)];
    }
  }
  return next;
}

export function applyOverridesToInstitutes(
  bundles: readonly InstituteBundle[],
  overrides: AdminOverrides,
): InstituteBundle[] {
  const deletedPrograms = new Set(overrides.programsDeleted);
  const deletedScholarships = new Set(overrides.scholarshipsDeleted);

  const createdProgramsByInst = new Map<string, ProgramWithMerit[]>();
  for (const p of overrides.programsCreated) {
    if (deletedPrograms.has(p.id)) continue;
    const rec: MeritRecordData | null = p.closingAggregate != null ? {
      id: `ov-merit-${p.id}`,
      programId: p.id,
      year: new Date().getFullYear(),
      session: "Fall",
      listNumber: 1,
      quota: "Open Merit",
      closingAggregate: p.closingAggregate,
    } : null;
    const prog: ProgramWithMerit = { ...p, latestMerit: rec, meritHistory: rec ? [rec] : [] };
    const list = createdProgramsByInst.get(p.instituteId) ?? [];
    list.push(prog);
    createdProgramsByInst.set(p.instituteId, list);
  }

  const createdScholarshipsByInst = new Map<string, ScholarshipRecord[]>();
  for (const s of overrides.scholarshipsCreated) {
    if (deletedScholarships.has(s.id)) continue;
    const list = createdScholarshipsByInst.get(s.instituteId) ?? [];
    list.push(s);
    createdScholarshipsByInst.set(s.instituteId, list);
  }

  return bundles.map((bundle) => {
    const instOv = overrides.institutes[bundle.institute.id];
    const institute: InstituteRecord = instOv ? { ...bundle.institute, ...instOv } : bundle.institute;

    const programs = [...bundle.programs]
      .filter((p) => !deletedPrograms.has(p.id))
      .map((p) => applyProgramOverride(p, overrides.programs[p.id]));

    for (const p of createdProgramsByInst.get(bundle.institute.id) ?? []) {
      if (!programs.some((x) => x.id === p.id)) programs.push(p);
    }

    const scholarships = [...bundle.scholarships]
      .filter((s) => !deletedScholarships.has(s.id))
      .map((s) => {
        const ov = overrides.scholarships[s.id];
        return ov ? { ...s, ...ov } : s;
      });
    for (const s of createdScholarshipsByInst.get(bundle.institute.id) ?? []) {
      if (!scholarships.some((x) => x.id === s.id)) scholarships.push(s);
    }

    return { institute, programs, scholarships };
  });
}

export function applyOverridesToCycles(
  cycles: readonly AdmissionCycleRecord[],
  overrides: AdminOverrides,
): AdmissionCycleRecord[] {
  return cycles.map((c) => {
    const ov = overrides.cycles[c.id];
    return ov ? { ...c, ...ov } : c;
  });
}

export function applyOverridesToFsc(
  colleges: readonly FscCollege[],
  overrides: AdminOverrides,
): FscCollege[] {
  return colleges.map((college) => {
    let changed = false;
    const groups = college.groups.map((g) => {
      const ov = overrides.fsc[`${college.slug}::${g.slug}`];
      if (!ov) return g;
      changed = true;
      return {
        ...g,
        firstYearClosingMeritPercent: ov.firstYearClosingMeritPercent,
        firstYearClosingMerit: ov.firstYearClosingMerit,
        acceptsSecondYearMigration: ov.acceptsSecondYearMigration,
        firstYearFee: { ...g.firstYearFee, totalForYear: ov.firstYearFee },
        secondYearFee: { ...g.secondYearFee, totalForYear: ov.secondYearFee },
        twoYearGrandTotal: ov.firstYearFee + ov.secondYearFee,
      };
    });
    return changed ? { ...college, groups } : college;
  });
}

export function hasAnyOverrides(ov: AdminOverrides): boolean {
  return Boolean(
    ov.updatedAt &&
    (Object.keys(ov.institutes).length ||
      Object.keys(ov.programs).length ||
      ov.programsCreated.length ||
      ov.programsDeleted.length ||
      Object.keys(ov.scholarships).length ||
      ov.scholarshipsCreated.length ||
      ov.scholarshipsDeleted.length ||
      Object.keys(ov.cycles).length ||
      Object.keys(ov.fsc).length),
  );
}
