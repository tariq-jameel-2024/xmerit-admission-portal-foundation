import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";

import type { FscCollege } from "@/data/kpk-fsc-colleges";
import { slugifyProgram } from "./format";
import type {
  AdmissionCycleRecord,
  EntranceTestScheduleRecord,
  InstituteBundle,
  InstituteRecord,
  MeritRecordData,
  PastPaperRecord,
  PastPaperScope,
  PastPaperType,
  ProgramRecord,
  ProgramWithMerit,
  ScholarshipRecord,
} from "./types";

export interface AdminInstituteOverride
  extends Partial<
    Pick<
      InstituteRecord,
      | "name"
      | "shortName"
      | "type"
      | "sector"
      | "district"
      | "address"
      | "tagline"
      | "bestForFields"
      | "hasHostel"
      | "applyUrl"
    >
  > {
  /** Deterministic slug stored alongside the id so fallback matching never misses. */
  slug?: string;
}

export interface AdminProgramOverride
  extends Partial<
    Pick<
      ProgramRecord,
      | "name"
      | "category"
      | "minInterPercentage"
      | "requiredGroup"
      | "semesterFee"
      | "admissionFee"
      | "matricWeight"
      | "interWeight"
      | "testWeight"
      | "acceptedTests"
      | "durationYears"
    >
  > {
  closingAggregate?: number | null;
  instituteSlug?: string;
  programSlug?: string;
}

export interface AdminCycleOverride
  extends Partial<
    Pick<
      AdmissionCycleRecord,
      | "intakeSession"
      | "offersSpringIntake"
      | "opensAt"
      | "closesAt"
      | "entryTestDate"
      | "meritListDate"
      | "typicalAnnualWindow"
      | "isOfficialVerified"
      | "officialPortalUrl"
      | "lastVerifiedAt"
    >
  > {
  instituteId?: string;
  instituteSlug?: string;
}

export interface AdminTestOverride
  extends Partial<
    Pick<
      EntranceTestScheduleRecord,
      | "testCode"
      | "title"
      | "conductingBody"
      | "sessionLabel"
      | "registrationClosesAt"
      | "testDate"
      | "typicalScheduleWindow"
      | "isOfficialVerified"
      | "officialUrl"
      | "acceptedByInstitutes"
      | "lastVerifiedAt"
    >
  > {}

export interface AdminFscOverride {
  firstYearFee?: number;
  secondYearFee?: number;
  firstYearClosingMeritPercent?: number | null;
  firstYearClosingMerit?: string;
  acceptsSecondYearMigration?: boolean;
}

export interface AdminPastPaperOverride {
  scope?: PastPaperScope;
  testCode?: string | null;
  instituteId?: string | null;
  title?: string;
  year?: number;
  session?: string | null;
  track?: string;
  paperType?: PastPaperType;
  externalFileUrl?: string | null;
  fileName?: string | null;
  fileSizeBytes?: number | null;
  hasStoredPdf?: boolean;
  isSolved?: boolean;
  isOfficialVerified?: boolean;
  isPublished?: boolean;
  updatedAt?: string;
}

export interface AdminOverrides {
  updatedAt: string | null;
  institutes: Record<string, AdminInstituteOverride>;
  institutesCreated: InstituteRecord[];
  programs: Record<string, AdminProgramOverride>;
  programsCreated: Array<ProgramRecord & { closingAggregate?: number | null }>;
  programsDeleted: string[];
  scholarships: Record<
    string,
    Partial<
      Pick<
        ScholarshipRecord,
        | "instituteId"
        | "title"
        | "minFscPercentage"
        | "waiverPercentage"
        | "applicableGender"
        | "isAutomaticMeritWaiver"
        | "conditions"
      >
    >
  >;
  scholarshipsCreated: ScholarshipRecord[];
  scholarshipsDeleted: string[];
  cycles: Record<string, AdminCycleOverride>;
  fsc: Record<string, AdminFscOverride>;
  tests: Record<string, AdminTestOverride>;
  pastPapers: Record<string, AdminPastPaperOverride>;
  pastPapersCreated: PastPaperRecord[];
  pastPapersDeleted: string[];
}

const EMPTY: AdminOverrides = {
  updatedAt: null,
  institutes: {},
  institutesCreated: [],
  programs: {},
  programsCreated: [],
  programsDeleted: [],
  scholarships: {},
  scholarshipsCreated: [],
  scholarshipsDeleted: [],
  cycles: {},
  fsc: {},
  tests: {},
  pastPapers: {},
  pastPapersCreated: [],
  pastPapersDeleted: [],
};

function overridesPath(): string {
  return path.join(process.cwd(), "data", "admin-overrides.json");
}

export function localOverridesEnabled(): boolean {
  return process.env.NODE_ENV !== "production";
}

export function emptyAdminOverrides(): AdminOverrides {
  return {
    ...EMPTY,
    institutes: {},
    institutesCreated: [],
    programs: {},
    programsCreated: [],
    programsDeleted: [],
    scholarships: {},
    scholarshipsCreated: [],
    scholarshipsDeleted: [],
    cycles: {},
    fsc: {},
    tests: {},
    pastPapers: {},
    pastPapersCreated: [],
    pastPapersDeleted: [],
  };
}

export async function readAdminOverrides(): Promise<AdminOverrides> {
  if (!localOverridesEnabled()) return emptyAdminOverrides();
  try {
    const raw = await readFile(overridesPath(), "utf8");
    const parsed = JSON.parse(raw) as Partial<AdminOverrides>;
    return {
      ...emptyAdminOverrides(),
      ...parsed,
      institutes: parsed.institutes ?? {},
      institutesCreated: parsed.institutesCreated ?? [],
      programs: parsed.programs ?? {},
      programsCreated: parsed.programsCreated ?? [],
      programsDeleted: parsed.programsDeleted ?? [],
      scholarships: parsed.scholarships ?? {},
      scholarshipsCreated: parsed.scholarshipsCreated ?? [],
      scholarshipsDeleted: parsed.scholarshipsDeleted ?? [],
      cycles: parsed.cycles ?? {},
      fsc: parsed.fsc ?? {},
      tests: parsed.tests ?? {},
      pastPapers: parsed.pastPapers ?? {},
      pastPapersCreated: parsed.pastPapersCreated ?? [],
      pastPapersDeleted: parsed.pastPapersDeleted ?? [],
    };
  } catch {
    return emptyAdminOverrides();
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
  await writeFile(overridesPath(), JSON.stringify(emptyAdminOverrides(), null, 2) + "\n").catch(async () => {
    // ignore missing
  });
}

function findInstituteOverride(
  overrides: AdminOverrides,
  institute: InstituteRecord,
): AdminInstituteOverride | undefined {
  const direct = overrides.institutes[institute.id];
  if (direct) return direct;
  const bySlugKey = overrides.institutes[institute.slug];
  if (bySlugKey) return bySlugKey;
  for (const candidate of Object.values(overrides.institutes)) {
    if (candidate && candidate.slug === institute.slug) return candidate;
  }
  return undefined;
}

function findProgramOverride(
  overrides: AdminOverrides,
  instituteSlug: string,
  program: ProgramWithMerit,
): AdminProgramOverride | undefined {
  const direct = overrides.programs[program.id];
  if (direct) return direct;

  const slug = slugifyProgram(program.name);
  const composite = overrides.programs[`${instituteSlug}::${slug}`];
  if (composite) return composite;

  for (const [key, candidate] of Object.entries(overrides.programs)) {
    if (!candidate) continue;
    if (candidate.instituteSlug && candidate.instituteSlug !== instituteSlug) continue;
    if (candidate.programSlug && candidate.programSlug === slug) return candidate;
    if (!candidate.instituteSlug && !candidate.programSlug && key === slug) return candidate;
  }
  return undefined;
}

function findCycleOverride(
  overrides: AdminOverrides,
  cycle: AdmissionCycleRecord,
  instituteSlug?: string,
): AdminCycleOverride | undefined {
  const direct = overrides.cycles[cycle.id];
  if (direct) return direct;
  if (!instituteSlug) return undefined;
  for (const candidate of Object.values(overrides.cycles)) {
    if (!candidate) continue;
    if (candidate.instituteSlug === instituteSlug) return candidate;
  }
  return undefined;
}

function findTestOverride(
  overrides: AdminOverrides,
  test: EntranceTestScheduleRecord,
): AdminTestOverride | undefined {
  const direct = overrides.tests[test.id];
  if (direct) return direct;
  for (const candidate of Object.values(overrides.tests)) {
    if (candidate && candidate.testCode && candidate.testCode === test.testCode) return candidate;
  }
  return undefined;
}

function applyProgramOverride(
  program: ProgramWithMerit,
  ov: AdminProgramOverride | undefined,
): ProgramWithMerit {
  if (!ov) return program;
  const next: ProgramWithMerit = {
    ...program,
    name: ov.name ?? program.name,
    category: ov.category ?? program.category,
    minInterPercentage: ov.minInterPercentage ?? program.minInterPercentage,
    requiredGroup: ov.requiredGroup ?? program.requiredGroup,
    semesterFee: ov.semesterFee !== undefined ? ov.semesterFee : program.semesterFee,
    admissionFee: ov.admissionFee !== undefined ? ov.admissionFee : program.admissionFee,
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
    const rec: MeritRecordData | null =
      p.closingAggregate != null
        ? {
            id: `ov-merit-${p.id}`,
            programId: p.id,
            year: new Date().getFullYear(),
            session: "Fall",
            listNumber: 1,
            quota: "Open Merit",
            closingAggregate: p.closingAggregate,
          }
        : null;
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

  const combined: InstituteBundle[] = [...bundles];
  for (const created of overrides.institutesCreated ?? []) {
    if (!combined.some((b) => b.institute.id === created.id)) {
      combined.push({ institute: created, programs: [], scholarships: [] });
    }
  }

  return combined.map((bundle) => {
    const instOv = findInstituteOverride(overrides, bundle.institute);
    let institute: InstituteRecord = bundle.institute;
    if (instOv) {
      const { slug: slugOverride, ...patch } = instOv;
      institute = { ...bundle.institute, ...patch, slug: slugOverride ?? bundle.institute.slug };
    }

    const programs = [...bundle.programs]
      .filter((p) => !deletedPrograms.has(p.id))
      .map((p) => applyProgramOverride(p, findProgramOverride(overrides, institute.slug, p)));

    for (const p of createdProgramsByInst.get(bundle.institute.id) ?? []) {
      if (!programs.some((x) => x.id === p.id)) {
        programs.push(applyProgramOverride(p, findProgramOverride(overrides, institute.slug, p)));
      }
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
  instituteSlugById?: ReadonlyMap<string, string>,
): AdmissionCycleRecord[] {
  return cycles.map((c) => {
    const instituteSlug = instituteSlugById?.get(c.instituteId);
    const ov = findCycleOverride(overrides, c, instituteSlug);
    if (!ov) return c;
    const { instituteId: _instituteId, instituteSlug: _instituteSlug, ...patch } = ov;
    return { ...c, ...patch };
  });
}

export function applyOverridesToFsc(
  colleges: readonly FscCollege[],
  overrides: AdminOverrides,
): FscCollege[] {
  return colleges.map((college) => {
    let changed = false;
    const groups = college.groups.map((g) => {
      const ov = overrides.fsc[`${college.slug}::${g.slug}`] ?? overrides.fsc[g.id];
      if (!ov) return g;
      changed = true;
      const firstYearFee = ov.firstYearFee ?? g.firstYearFee.totalForYear;
      const secondYearFee = ov.secondYearFee ?? g.secondYearFee.totalForYear;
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
        firstYearClosingMeritPercent:
          ov.firstYearClosingMeritPercent !== undefined
            ? ov.firstYearClosingMeritPercent
            : g.firstYearClosingMeritPercent,
        firstYearClosingMerit: ov.firstYearClosingMerit ?? g.firstYearClosingMerit,
        acceptsSecondYearMigration:
          ov.acceptsSecondYearMigration !== undefined
            ? ov.acceptsSecondYearMigration
            : g.acceptsSecondYearMigration,
        firstYearFee: adjustFee(g.firstYearFee, firstYearFee),
        secondYearFee: adjustFee(g.secondYearFee, secondYearFee),
        twoYearGrandTotal: firstYearFee + secondYearFee,
      };
    });
    return changed ? { ...college, groups } : college;
  });
}

export function applyOverridesToTests(
  tests: readonly EntranceTestScheduleRecord[],
  overrides: AdminOverrides,
): EntranceTestScheduleRecord[] {
  return tests.map((test) => {
    const ov = findTestOverride(overrides, test);
    return ov ? { ...test, ...ov } : test;
  });
}

export function applyOverridesToPastPapers(
  records: readonly PastPaperRecord[],
  overrides: AdminOverrides,
): PastPaperRecord[] {
  const deleted = new Set(overrides.pastPapersDeleted ?? []);
  const result: PastPaperRecord[] = [];

  for (const record of records) {
    if (deleted.has(record.id)) continue;
    const ov = overrides.pastPapers?.[record.id];
    result.push(ov ? { ...record, ...ov } : record);
  }

  for (const created of overrides.pastPapersCreated ?? []) {
    if (deleted.has(created.id)) continue;
    const ov = overrides.pastPapers?.[created.id];
    const merged = ov ? { ...created, ...ov } : created;
    const idx = result.findIndex((r) => r.id === created.id);
    if (idx >= 0) result[idx] = merged;
    else result.push(merged);
  }

  return result;
}

export function hasAnyOverrides(ov: AdminOverrides): boolean {
  return Boolean(
    ov.updatedAt &&
      (Object.keys(ov.institutes).length ||
        (ov.institutesCreated?.length ?? 0) ||
        Object.keys(ov.programs).length ||
        ov.programsCreated.length ||
        ov.programsDeleted.length ||
        Object.keys(ov.scholarships).length ||
        ov.scholarshipsCreated.length ||
        ov.scholarshipsDeleted.length ||
        Object.keys(ov.cycles).length ||
        Object.keys(ov.fsc).length ||
        Object.keys(ov.tests ?? {}).length ||
        Object.keys(ov.pastPapers ?? {}).length ||
        (ov.pastPapersCreated?.length ?? 0) ||
        (ov.pastPapersDeleted?.length ?? 0)),
  );
}
