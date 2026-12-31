import { z } from "zod";

import {
  GENDERS,
  STUDY_GROUPS,
  TEST_TYPES,
  type Gender,
  type InstituteBundle,
  type InstituteRecord,
  type InstituteType,
  type MeritRecordData,
  type ProgramRecord,
  type ScholarshipRecord,
  type StudyGroup,
  type TestType,
} from "./types";

/**
 * xMerit merit engine.
 *
 * Pure, deterministic and isomorphic (safe on both the server and the client).
 *
 * KPK operates two parallel BS admission systems:
 *   1. Test-based universities  → weighted Matric + FSc + Entry Test aggregate
 *   2. HED KPK BS colleges      → direct FSc merit (no test, Hafiz bonus, gap deduction)
 */

export const DEFAULT_MATRIC_TOTAL = 1100;
export const DEFAULT_FSC_TOTAL = 1100;

export const HAFIZ_BONUS_MARKS = 20;
export const GAP_YEAR_DEDUCTION_MARKS = 10;

export const QUOTA_OPTIONS = [
  "OPEN_MERIT",
  "DISTRICT_LOCAL_HED",
  "MERGED_DISTRICTS_EX_FATA",
  "BALOCHISTAN_MINORITY_SPORTS",
] as const;

export type QuotaOption = (typeof QUOTA_OPTIONS)[number];

export const QUOTA_META: Record<QuotaOption, { label: string; shortLabel: string; description: string; relaxationPoints: number }> = {
  OPEN_MERIT: {
    label: "Open Merit (All KPK)",
    shortLabel: "Open Merit",
    description: "Standard open-merit competition across Khyber Pakhtunkhwa.",
    relaxationPoints: 0,
  },
  DISTRICT_LOCAL_HED: {
    label: "District Local Quota (HED Govt Colleges)",
    shortLabel: "District Local Quota",
    description: "HED government colleges reserve local-district seats; local closing cutoffs are often ~2–4% lower than open merit.",
    relaxationPoints: 3,
  },
  MERGED_DISTRICTS_EX_FATA: {
    label: "Merged Districts / Ex-FATA Quota",
    shortLabel: "Ex-FATA / Merged Districts",
    description: "Reserved seats for Khyber, Mohmand, Bajaur, Kurram, Orakzai, North & South Waziristan at UET, KMU, UOP, IMSciences, GIKI etc., with ~3.5–5% quota relaxation and FATA stipend eligibility.",
    relaxationPoints: 4.25,
  },
  BALOCHISTAN_MINORITY_SPORTS: {
    label: "Balochistan / Minority / Sports Reserved Quota",
    shortLabel: "Reserved Quota",
    description: "Reserved seats for Balochistan, minority, or sports quota applicants (where offered by the institute).",
    relaxationPoints: 3,
  },
};

/** Admission probability thresholds, expressed as aggregate points vs. last closing merit. */
export const BAND_THRESHOLDS = {
  safeMatch: 2.0,
  competitive: -1.5,
} as const;

export interface TestScoreEntry {
  testType: TestType;
  obtained: number;
  total: number;
}

export const TestScoreEntrySchema = z.object({
  testType: z.enum(TEST_TYPES),
  obtained: z.number().min(0, "Obtained marks cannot be negative."),
  total: z.number().min(1, "Total marks must be at least 1.").max(1200, "Total marks are too large."),
}).superRefine((v, ctx) => {
  if (v.obtained > v.total) {
    ctx.addIssue({ code: "custom", path: ["obtained"], message: "Obtained marks cannot exceed total marks." });
  }
});

export const StudentMarksSchema = z
  .object({
    matricMarks: z
      .number({ error: "Matric marks are required." })
      .min(0, "Matric marks cannot be negative."),
    matricTotal: z
      .number({ error: "Matric total marks are required." })
      .min(100, "Matric total marks must be at least 100.")
      .max(2000, "Matric total marks cannot exceed 2000.")
      .default(DEFAULT_MATRIC_TOTAL),
    fscMarks: z
      .number({ error: "FSc / Intermediate marks are required." })
      .min(0, "FSc marks cannot be negative."),
    fscTotal: z
      .number({ error: "FSc total marks are required." })
      .min(100, "FSc total marks must be at least 100.")
      .max(1300, "FSc total marks cannot exceed 1300.")
      .default(DEFAULT_FSC_TOTAL),
    studyGroup: z.enum(STUDY_GROUPS, {
      error: "Select a valid Intermediate study group.",
    }),
    testType: z.enum(TEST_TYPES, { error: "Select a valid entry test." }).default("NONE"),
    // legacy single-score percentage input (0-100)
    testScore: z
      .number()
      .min(0, "Test score cannot be negative.")
      .max(100, "Test score cannot exceed 100.")
      .nullish(),
    // new obtained/total inputs for primary test
    testObtained: z.number().min(0).nullish(),
    testTotal: z.number().min(1).max(1200).nullish(),
    // multi-test support
    tests: z.array(TestScoreEntrySchema).max(6).optional().default([]),
    gender: z.enum(GENDERS, { error: "Select a valid gender option." }),
    isHafiz: z.boolean().default(false),
    gapYears: z
      .number()
      .int("Gap years must be a whole number.")
      .min(0, "Gap years cannot be negative.")
      .max(5, "Gap years cannot exceed 5."),
    quota: z.enum(QUOTA_OPTIONS).default("OPEN_MERIT"),
  })
  .superRefine((value, ctx) => {
    if (value.matricMarks > value.matricTotal) {
      ctx.addIssue({
        code: "custom",
        path: ["matricMarks"],
        message: "Matric marks cannot exceed the Matric total marks.",
      });
    }
    if (value.fscMarks > value.fscTotal) {
      ctx.addIssue({
        code: "custom",
        path: ["fscMarks"],
        message: "FSc marks cannot exceed the FSc total marks.",
      });
    }
    if (typeof value.testObtained === "number" && typeof value.testTotal === "number" && value.testObtained > value.testTotal) {
      ctx.addIssue({ code: "custom", path: ["testObtained"], message: "Test obtained marks cannot exceed total marks." });
    }
  });

export type StudentMarks = z.infer<typeof StudentMarksSchema>;
export type StudentMarksInput = z.input<typeof StudentMarksSchema>;

export type MeritMode = "UNIVERSITY" | "COLLEGE";
export type MeritBand = "SAFE_MATCH" | "COMPETITIVE" | "LOW_CHANCE";
export type ProgramStatus = MeritBand | "INELIGIBLE" | "UNRATED";

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function percentage(obtained: number, total: number): number {
  if (total <= 0) return 0;
  return round2((obtained / total) * 100);
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function modeForInstitute(type: InstituteType): MeritMode {
  return type === "COLLEGE" ? "COLLEGE" : "UNIVERSITY";
}

export function bandForDiff(diff: number): MeritBand {
  if (diff >= BAND_THRESHOLDS.safeMatch) return "SAFE_MATCH";
  if (diff >= BAND_THRESHOLDS.competitive) return "COMPETITIVE";
  return "LOW_CHANCE";
}

export const BAND_META: Record<
  MeritBand,
  { label: string; shortLabel: string; tone: "emerald" | "amber" | "slate"; description: string }
> = {
  SAFE_MATCH: {
    label: "High Chance",
    shortLabel: "Safe Match",
    tone: "emerald",
    description: "You sit comfortably above the last closing merit.",
  },
  COMPETITIVE: {
    label: "Competitive",
    shortLabel: "Competitive",
    tone: "amber",
    description: "Borderline — a stronger entry test score locks this seat.",
  },
  LOW_CHANCE: {
    label: "Low Chance",
    shortLabel: "Low Chance",
    tone: "slate",
    description: "Below the last closing merit. Keep a safer backup option.",
  },
};

export interface CollegeAdjustment {
  hafizBonus: number;
  gapDeduction: number;
  adjustedFscMarks: number;
  adjustedFscPercentage: number;
  aggregate: number;
}

export function applyHedCollegeRules(input: StudentMarks): CollegeAdjustment {
  const hafizBonus = input.isHafiz ? HAFIZ_BONUS_MARKS : 0;
  const gapDeduction = input.gapYears * GAP_YEAR_DEDUCTION_MARKS;
  const adjustedFscMarks = Math.max(0, input.fscMarks + hafizBonus - gapDeduction);
  const adjustedFscPercentage = percentage(adjustedFscMarks, input.fscTotal);
  return {
    hafizBonus,
    gapDeduction,
    adjustedFscMarks,
    adjustedFscPercentage,
    aggregate: adjustedFscPercentage,
  };
}

export interface AggregateBreakdown {
  matricPercentage: number;
  fscPercentageRaw: number;
  fscPercentageUsed: number;
  testPercentageUsed: number | null;
  estimatedTestPercentage: number | null;
  contributions: { matric: number; inter: number; test: number };
  weights: { matric: number; inter: number; test: number };
  weightsNormalized: boolean;
  aggregate: number;
  simulated: boolean;
}

type WeightedProgram = Pick<ProgramRecord, "matricWeight" | "interWeight" | "testWeight">;

function normaliseWeights(program: WeightedProgram) {
  const raw = {
    matric: Math.max(0, program.matricWeight),
    inter: Math.max(0, program.interWeight),
    test: Math.max(0, program.testWeight),
  };
  const sum = raw.matric + raw.inter + raw.test;
  if (sum <= 0) {
    return { weights: { matric: 0, inter: 100, test: 0 }, normalised: true };
  }
  if (Math.abs(sum - 100) <= 0.01) {
    return { weights: raw, normalised: false };
  }
  return {
    weights: {
      matric: round2((raw.matric / sum) * 100),
      inter: round2((raw.inter / sum) * 100),
      test: round2((raw.test / sum) * 100),
    },
    normalised: true,
  };
}

export const TEST_TYPE_LABELS: Record<TestType, string> = {
  NONE: "No entry test",
  ETEA_ENGG: "ETEA Engineering Test",
  KMU_CAT: "KMU-CAT",
  MDCAT: "MDCAT",
  NTS_NAT: "NTS NAT",
  FAST_NU: "FAST-NU Test",
  GIKI_TEST: "GIKI Admission Test",
  UNI_INTERNAL: "University Internal Test",
  DIRECT_HED_FSC: "Direct FSc Merit (No Test)",
  NAT_UNIVERSITY: "NTS NAT / University Test",
};

export interface TestDefinition {
  code: TestType;
  label: string;
  totalMarks: number[];
  defaultTotal: number;
  conductingBody: string;
  accepting: string;
  note: string;
}

export const TEST_DEFINITIONS: TestDefinition[] = [
  { code: "ETEA_ENGG", label: "ETEA Engineering Test", totalMarks: [100, 200, 800], defaultTotal: 100, conductingBody: "ETEA, Khyber Pakhtunkhwa", accepting: "UET Peshawar, CECOS Engg, SUIT/CUSIT Engineering & KPK engineering colleges", note: "Typical formula: 10% Matric + 40% FSc + 50% ETEA (PEC engineering: min 60% FSc Pre-Engineering/ICS)." },
  { code: "KMU_CAT", label: "KMU-CAT", totalMarks: [100], defaultTotal: 100, conductingBody: "Khyber Medical University (KMU)", accepting: "KMU Peshawar BS Nursing, DPT, MLT, Anesthesia, Radiology, Dental & Allied Health", note: "KMU centralized BS formula (bsadmissions.kmu.edu.pk): 10% Matric + 50% FSc (Pre-Medical) + 40% KMU-CAT. Min 50% FSc for BSN/Allied Health (60% for DPT)." },
  { code: "MDCAT", label: "MDCAT", totalMarks: [200], defaultTotal: 200, conductingBody: "PMDC / ETEA (KPK)", accepting: "Medical/allied health merit tracks and public/private health sciences alternatives", note: "Common formula: 10% Matric + 40% FSc (Pre-Medical) + 50% MDCAT." },
  { code: "NTS_NAT", label: "NTS NAT", totalMarks: [100, 90], defaultTotal: 100, conductingBody: "National Testing Service (NTS)", accepting: "COMSATS, FAST (NAT quota), CECOS, IMSciences, AWKUM, CUSIT/SUIT, regional universities", note: "NAT-IE/ICS/IM/ICOM/IA as per programme. Common formula: 10% Matric + 40% FSc + 50% NAT." },
  { code: "FAST_NU", label: "FAST-NU Test", totalMarks: [100], defaultTotal: 100, conductingBody: "FAST-NUCES", accepting: "FAST NUCES Peshawar (Computing/Engineering/Business)", note: "Computing: 10% Matric + 40% FSc + 50% NU Test. Engineering: 17% Matric + 50% FSc + 33% NU Test." },
  { code: "GIKI_TEST", label: "GIKI Admission Test", totalMarks: [100], defaultTotal: 100, conductingBody: "GIKI, Topi", accepting: "GIKI Topi (all BS/Engineering programmes)", note: "GIKI profile: 85% GIKI Test + 15% academic record (FSc/Matric) with min 60% in Math & Physics (engineering)." },
  { code: "UNI_INTERNAL", label: "University Internal Test", totalMarks: [100], defaultTotal: 100, conductingBody: "Respective university", accepting: "UoP, ICP, IMSciences, AUP, AWKUM, CUSIT, SUIT, CECOS etc.", note: "Matched to each university's published weightage (commonly 10% Matric + 40% FSc + 50% Test)." },
  { code: "DIRECT_HED_FSC", label: "Direct FSc Merit (No Test)", totalMarks: [1100, 1200], defaultTotal: 1100, conductingBody: "HED KPK / College admission committee", accepting: "HED KPK BS Colleges (OCAS) & Edwardes College (Autonomous, interview/merit)", note: "HED colleges: 100% Adjusted FSc = (FSc + 20 Hafiz - 10×GapYears) / FSc Total. Edwardes: direct FSc merit + college interview/departmental review (Autonomous College, not HED OCAS)." },
];

function normalizeTestType(t: TestType): TestType {
  if (t === "NAT_UNIVERSITY") return "NTS_NAT";
  return t;
}

export function normalizeTestPercent(obtained: number, total: number): number {
  if (total <= 0) return 0;
  return round2(clamp((obtained / total) * 100, 0, 100));
}

export function collectTests(input: StudentMarks): TestScoreEntry[] {
  const out: TestScoreEntry[] = [];
  const seen = new Set<string>();
  const push = (e: TestScoreEntry) => {
    const tt = normalizeTestType(e.testType);
    if (tt === "NONE" || tt === "DIRECT_HED_FSC") return;
    if (!Number.isFinite(e.obtained) || !Number.isFinite(e.total) || e.total <= 0) return;
    const key = `${tt}|${e.obtained}|${e.total}`;
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ testType: tt, obtained: e.obtained, total: e.total });
  };

  for (const t of input.tests ?? []) push(t);

  // primary legacy/new fields
  if (input.testType && input.testType !== "NONE") {
    const tt = normalizeTestType(input.testType);
    if (typeof input.testObtained === "number" && typeof input.testTotal === "number" && input.testTotal > 0) {
      push({ testType: tt, obtained: input.testObtained, total: input.testTotal });
    } else if (typeof input.testScore === "number" && Number.isFinite(input.testScore)) {
      // legacy percentage score
      push({ testType: tt, obtained: input.testScore, total: 100 });
    }
  }
  return out;
}

export function testPercentForType(input: StudentMarks, testType: TestType): number | null {
  const target = normalizeTestType(testType);
  const matches = collectTests(input).filter((t) => normalizeTestType(t.testType) === target);
  if (matches.length === 0) return null;
  // best score if multiple entries for same test
  return Math.max(...matches.map((m) => normalizeTestPercent(m.obtained, m.total)));
}

export function computeAggregate(
  input: StudentMarks,
  program: WeightedProgram,
  mode: MeritMode,
  resolvedTestPercent?: number | null,
): AggregateBreakdown {
  const matricPercentage = percentage(input.matricMarks, input.matricTotal);
  const fscPercentageRaw = percentage(input.fscMarks, input.fscTotal);
  const college = applyHedCollegeRules(input);
  const fscPercentageUsed = mode === "COLLEGE" ? college.adjustedFscPercentage : fscPercentageRaw;

  const { weights, normalised } = normaliseWeights(program);

  const testRequired = weights.test > 0;
  const provided = typeof resolvedTestPercent === "number" && Number.isFinite(resolvedTestPercent)
    ? clamp(round2(resolvedTestPercent), 0, 100)
    : null;
  // fallback to legacy single testScore when no explicit resolved percent passed
  const legacy = typeof input.testScore === "number" && Number.isFinite(input.testScore)
    ? clamp(round2(input.testScore), 0, 100)
    : null;
  const hasTestScore = provided !== null || legacy !== null;
  const estimatedTestPercentage = testRequired
    ? round2(clamp((matricPercentage + fscPercentageRaw) / 2, 0, 100))
    : null;
  const testPercentageUsed = testRequired
    ? (provided ?? legacy ?? estimatedTestPercentage)
    : null;

  const contributions = {
    matric: round2((matricPercentage * weights.matric) / 100),
    inter: round2((fscPercentageUsed * weights.inter) / 100),
    test: round2(((testPercentageUsed ?? 0) * weights.test) / 100),
  };

  const aggregate = round2(contributions.matric + contributions.inter + contributions.test);

  return {
    matricPercentage,
    fscPercentageRaw,
    fscPercentageUsed,
    testPercentageUsed,
    estimatedTestPercentage,
    contributions,
    weights,
    weightsNormalized: normalised,
    aggregate,
    simulated: testRequired && !hasTestScore,
  };
}

export function testLabelSupports(testLabel: string, testType: TestType): boolean {
  const label = testLabel.toLowerCase();
  const t = normalizeTestType(testType);
  if (label.includes("none") || label.includes("direct fsc")) return false;
  if (t === "ETEA_ENGG") return label.includes("etea");
  if (t === "KMU_CAT") return label.includes("kmu") || label.includes("cat");
  if (t === "MDCAT") return label.includes("mdcat");
  if (t === "NTS_NAT" || t === "NAT_UNIVERSITY") {
    return label.includes("nat") || label.includes("nts") || label.includes("sat");
  }
  if (t === "FAST_NU") return label.includes("fast") || label.includes("nu test") || label.includes("nu admission");
  if (t === "GIKI_TEST") return label.includes("giki");
  if (t === "UNI_INTERNAL") {
    return (
      label.includes("entry test") ||
      label.includes("university test") ||
      label.includes("internal") ||
      label.includes("admission test") ||
      label.includes("aptitude") ||
      label.includes("interview") ||
      // common named university tests
      label.includes("uop") || label.includes("peshawar university") ||
      label.includes("icp") || label.includes("islamia") ||
      label.includes("imsciences") ||
      label.includes("aup") || label.includes("agriculture") ||
      label.includes("awkum") ||
      label.includes("cusit") || label.includes("city university") ||
      label.includes("suit") || label.includes("sarhad") ||
      label.includes("kust") || label.includes("ust ") || label.includes("ustb") ||
      label.includes("malakand") || label.includes("swat") ||
      label.includes("hitec") || label.includes("numl") || label.includes("iqra") ||
      label.includes("cecos") ||
      label.includes("ned") // harmless
    );
  }
  if (t === "DIRECT_HED_FSC") return label.includes("direct") || label.includes("fsc merit") || label.includes("none");
  return false;
}

export function requiredTestLabels(program: Pick<ProgramRecord, "acceptedTests" | "testWeight">) {
  if (program.testWeight <= 0) return [];
  return program.acceptedTests.filter((label) => {
    const l = label.toLowerCase();
    return !l.includes("none") && !l.includes("direct fsc");
  });
}

export interface ResolvedTest {
  testType: TestType;
  percent: number;
  obtained: number;
  total: number;
  label: string;
}

export function resolveTestForProgram(input: StudentMarks, program: Pick<ProgramRecord, "acceptedTests" | "testWeight">): ResolvedTest | null {
  if (program.testWeight <= 0) return null;
  const tests = collectTests(input);
  // find any test that the program accepts
  for (const t of tests) {
    const tt = normalizeTestType(t.testType);
    if (program.acceptedTests.some((label) => testLabelSupports(label, tt))) {
      return {
        testType: tt,
        percent: normalizeTestPercent(t.obtained, t.total),
        obtained: t.obtained,
        total: t.total,
        label: TEST_TYPE_LABELS[tt] ?? tt,
      };
    }
  }
  return null;
}

function isFemaleOnlyInstitute(institute: Pick<InstituteRecord, "name" | "slug" | "shortName">): boolean {
  const hay = `${institute.slug} ${institute.name} ${institute.shortName}`.toLowerCase();
  return (
    hay.includes("frontier-college-for-women") ||
    hay.includes("women-university") ||
    hay.includes("women university") ||
    hay.includes("sbbwu") ||
    hay.includes("girls-degree-college") ||
    hay.includes("girls degree college") ||
    hay.includes("girls postgraduate college") ||
    hay.includes("govt-girls") ||
    hay.includes("ggdc") ||
    hay.includes("ggpgc") ||
    hay.includes("girls college")
  );
}

export interface ScholarshipMatch {
  id: string;
  instituteId: string;
  instituteName: string;
  title: string;
  minFscPercentage: number | null;
  waiverPercentage: number;
  applicableGender: "ANY" | "FEMALE" | "MALE";
  conditions: string | null;
  semesterFee: number | null;
  estimatedFeeAfterWaiver: number | null;
  semesterSavings: number | null;
  annualSavings: number | null;
  isNeedBased: boolean;
  isAutomaticMeritWaiver: boolean;
}

export interface ScholarshipQuery {
  scholarships: readonly ScholarshipRecord[];
  instituteName: string;
  fscPercentage: number;
  gender: Gender;
  semesterFee: number | null;
}

export function matchScholarships(query: ScholarshipQuery): ScholarshipMatch[] {
  const { scholarships, instituteName, fscPercentage, gender, semesterFee } = query;

  return scholarships
    .filter((scholarship) => {
      const meetsMarks =
        scholarship.minFscPercentage === null || fscPercentage >= scholarship.minFscPercentage;
      const meetsGender =
        scholarship.applicableGender === "ANY" || scholarship.applicableGender === gender;
      return meetsMarks && meetsGender;
    })
    .map<ScholarshipMatch>((scholarship) => {
      const conditions = scholarship.conditions ?? "";
      const isConditionalPattern =
        /need|ehsaas|benazir|peef|zakat|bait-ul-maal|bursary|subject to|scrutiny|committee|position holder|top [1-3]|financial/i.test(
          `${scholarship.title} ${conditions}`,
        );
      const isAutomaticMeritWaiver =
        typeof scholarship.isAutomaticMeritWaiver === "boolean"
          ? scholarship.isAutomaticMeritWaiver
          : !isConditionalPattern && scholarship.minFscPercentage !== null;
      const isNeedBased = !isAutomaticMeritWaiver || isConditionalPattern || scholarship.minFscPercentage === null;

      const effectiveWaiver = isAutomaticMeritWaiver ? scholarship.waiverPercentage : 0;
      const semesterSavings =
        semesterFee === null ? null : Math.round((semesterFee * effectiveWaiver) / 100);
      return {
        id: scholarship.id,
        instituteId: scholarship.instituteId,
        instituteName,
        title: scholarship.title,
        minFscPercentage: scholarship.minFscPercentage,
        waiverPercentage: scholarship.waiverPercentage,
        applicableGender: scholarship.applicableGender,
        conditions: scholarship.conditions,
        semesterFee,
        estimatedFeeAfterWaiver:
          semesterFee === null || semesterSavings === null ? null : semesterFee - semesterSavings,
        semesterSavings,
        annualSavings: semesterSavings === null ? null : semesterSavings * 2,
        isNeedBased,
        isAutomaticMeritWaiver,
      };
    })
    .sort((a, b) => {
      if (a.isAutomaticMeritWaiver !== b.isAutomaticMeritWaiver) {
        return a.isAutomaticMeritWaiver ? -1 : 1;
      }
      if (b.waiverPercentage !== a.waiverPercentage) return b.waiverPercentage - a.waiverPercentage;
      return (b.minFscPercentage ?? 0) - (a.minFscPercentage ?? 0);
    });
}

export interface FormulaBreakdown {
  matricContribution: number;
  fscContribution: number;
  testContribution: number;
  usedTestLabel: string;
  equationText: string;
}

export interface ProgramEvaluation {
  mode: MeritMode;
  instituteId: string;
  instituteName: string;
  instituteShortName: string;
  instituteSlug: string;
  instituteType: InstituteType;
  sector: InstituteRecord["sector"];
  district: string;
  applyUrl: string;
  programId: string;
  programName: string;
  category: string;
  durationYears: number;
  semesterFee: number | null;
  admissionFee: number | null;
  minInterPercentage: number;
  requiredGroup: readonly string[];
  acceptedTests: readonly string[];
  requiredTestLabel: string | null;
  aggregate: number;
  breakdown: AggregateBreakdown;
  formulaBreakdown: FormulaBreakdown;
  collegeAdjustment: CollegeAdjustment;
  closingAggregate: number | null;
  closingYear: number | null;
  closingSession: string | null;
  closingListNumber: number | null;
  closingQuota: string | null;
  meritHistory: readonly MeritRecordData[];
  diff: number | null;
  band: MeritBand | null;
  status: ProgramStatus;
  eligible: boolean;
  isEligible: boolean;
  blockers: readonly string[];
  flags: readonly string[];
  scholarships: readonly ScholarshipMatch[];
  bestWaiverPercentage: number;
  estimatedFeeAfterWaiver: number | null;
  annualSavings: number | null;
  resolvedTest: ResolvedTest | null;
  quota: QuotaOption;
  quotaLabel: string;
  quotaAdjusted: boolean;
  quotaRelaxationPoints: number;
  effectiveClosingAggregate: number | null;
}

export interface AnalyzeOptions {
  instituteType?: InstituteType;
  instituteSlug?: string;
  scholarshipOnly?: boolean;
}

export interface MeritAnalysis {
  mode: MeritMode;
  generatedAt: string;
  matricPercentage: number;
  fscPercentageRaw: number;
  fscPercentage: number;
  gapDeduction: number;
  hafizBonus: number;
  adjustedFscMarks: number;
  adjustedFscPercentage: number;
  testPercentage: number | null;
  estimatedTestPercentage: number | null;
  testType: TestType;
  studyGroup: StudyGroup;
  evaluations: readonly ProgramEvaluation[];
  stats: {
    total: number;
    eligible: number;
    ineligible: number;
    safeMatches: number;
    competitive: number;
    lowChance: number;
    unrated: number;
    scholarshipsMatched: number;
    bestWaiverPercentage: number;
  };
}

const BAND_RANK: Record<MeritBand, number> = {
  SAFE_MATCH: 0,
  COMPETITIVE: 1,
  LOW_CHANCE: 2,
};


const EX_FATA_INSTITUTE_SLUGS = new Set([
  "uet-peshawar",
  "kmu-peshawar",
  "university-of-peshawar",
  "imsciences-peshawar",
  "giki-topi",
  "agriculture-university-peshawar",
  "university-of-engineering-technology-peshawar",
]);

export function quotaAppliesTo(quota: QuotaOption, institute: InstituteRecord, _program: ProgramRecord): boolean {
  if (quota === "OPEN_MERIT") return false;
  if (quota === "DISTRICT_LOCAL_HED") {
    return institute.type === "COLLEGE" && institute.sector === "PUBLIC";
  }
  if (quota === "MERGED_DISTRICTS_EX_FATA") {
    const slug = institute.slug.toLowerCase();
    const name = institute.name.toLowerCase();
    return EX_FATA_INSTITUTE_SLUGS.has(slug)
      || slug.includes("uet")
      || slug.includes("kmu")
      || slug.includes("imsciences")
      || slug.includes("giki")
      || name.includes("university of peshawar")
      || name.includes("agriculture university");
  }
  if (quota === "BALOCHISTAN_MINORITY_SPORTS") {
    // Reserved seats are commonly offered at public-sector universities and HED colleges.
    return institute.sector === "PUBLIC" || institute.sector === "SEMI_GOVT";
  }
  return false;
}

export function quotaRelaxationPoints(quota: QuotaOption, institute: InstituteRecord, program: ProgramRecord): number {
  if (!quotaAppliesTo(quota, institute, program)) return 0;
  return QUOTA_META[quota].relaxationPoints;
}
export function evaluateProgram(params: {
  input: StudentMarks;
  program: ProgramRecord;
  institute: InstituteRecord;
  latestMerit: MeritRecordData | null;
  meritHistory?: readonly MeritRecordData[];
  scholarships: readonly ScholarshipRecord[];
}): ProgramEvaluation {
  const { input, program, institute, latestMerit, scholarships } = params;
  const mode = modeForInstitute(institute.type);
  const resolvedTest = resolveTestForProgram(input, program);
  const breakdown = computeAggregate(input, program, mode, resolvedTest?.percent ?? null);
  const collegeAdjustment = applyHedCollegeRules(input);

  const blockers: string[] = [];
  const flags: string[] = [];

  // Gender restriction for female-only institutes
  if (input.gender === "MALE" && isFemaleOnlyInstitute(institute)) {
    blockers.push(`Female-only institute — ${institute.name} admits female candidates only.`);
  }

  if (breakdown.fscPercentageRaw < program.minInterPercentage) {
    blockers.push(
      `Intermediate ${breakdown.fscPercentageRaw.toFixed(2)}% is below the ${program.minInterPercentage}% minimum for ${program.name}.`,
    );
  }
  if (!program.requiredGroup.includes(input.studyGroup)) {
    blockers.push(
      `Requires ${program.requiredGroup.join(" / ")} — your group is ${input.studyGroup}.`,
    );
  }

  // Engineering PEC-style minimum (common for B.Sc Engineering)
  const isEngineeringProgram = /engineering/i.test(program.name) && !/technology/i.test(program.name);
  if (isEngineeringProgram && /pre-engineering|ics/i.test(program.requiredGroup.join(" "))) {
    if (breakdown.fscPercentageRaw < 60) {
      blockers.push(`PEC engineering minimum requires 60% FSc (Pre-Engineering/ICS) — you have ${breakdown.fscPercentageRaw.toFixed(2)}%.`);
    }
  }

  const testWeightsActive = breakdown.weights.test > 0;
  const testLabels = requiredTestLabels(program);
  const requiredTestLabel = testLabels.length > 0 ? testLabels.join(" / ") : program.acceptedTests.join(" / ");

  if (testWeightsActive) {
    const acceptedLabel = requiredTestLabel || program.acceptedTests.join(" / ");
    if (!resolvedTest) {
      // Check if user selected a non-matching test
      const userTests = collectTests(input);
      if (userTests.length === 0) {
        blockers.push(`Entry test required — ${program.name} accepts ${acceptedLabel}. Add your test score to check eligibility.`);
        flags.push("Entry Test Required");
        flags.push(`Simulated aggregate — test score estimated at ${breakdown.estimatedTestPercentage?.toFixed(2) ?? "0.00"}% from your Matric/FSc average.`);
      } else {
        const provided = userTests.map((t) => TEST_TYPE_LABELS[normalizeTestType(t.testType)] ?? t.testType).join(", ");
        blockers.push(`${program.name} requires ${acceptedLabel} — your provided test(s) (${provided}) do not match.`);
        flags.push("Required test not provided");
      }
    } else {
      flags.push(`${resolvedTest.label} used: ${resolvedTest.obtained}/${resolvedTest.total} = ${resolvedTest.percent.toFixed(2)}%.`);
    }
  }

  if (mode === "COLLEGE") {
    if (collegeAdjustment.hafizBonus > 0) {
      flags.push(`Hafiz-e-Quran bonus applied: +${HAFIZ_BONUS_MARKS} raw FSc marks.`);
    }
    if (collegeAdjustment.gapDeduction > 0) {
      flags.push(`Gap-year deduction applied: -${collegeAdjustment.gapDeduction} raw FSc marks (${input.gapYears} × ${GAP_YEAR_DEDUCTION_MARKS}).`);
    }
    if (institute.slug === "edwardes-college-peshawar") {
      flags.push("Autonomous College merit (FSc + interview) — own portal");
    } else {
      flags.push("Direct FSc merit — no entry test required for HED KPK BS colleges.");
    }
  }

  const scholarshipsMatched = matchScholarships({
    scholarships,
    instituteName: institute.name,
    fscPercentage: breakdown.fscPercentageRaw,
    gender: input.gender,
    semesterFee: program.semesterFee,
  });

  const bestAutomatic = scholarshipsMatched.find((s) => s.isAutomaticMeritWaiver);
  const bestWaiverPercentage = bestAutomatic?.waiverPercentage ?? 0;
  const estimatedFeeAfterWaiver =
    program.semesterFee === null
      ? null
      : Math.round((program.semesterFee * (100 - bestWaiverPercentage)) / 100);
  const annualSavings =
    program.semesterFee === null
      ? null
      : Math.round((program.semesterFee * bestWaiverPercentage) / 100) * 2;

  const eligible = blockers.length === 0;
  const closingAggregate = latestMerit ? round2(latestMerit.closingAggregate) : null;
  const quota = (input.quota ?? "OPEN_MERIT") as QuotaOption;
  const qRelax = quotaRelaxationPoints(quota, institute, program);
  const quotaAdjusted = qRelax > 0 && closingAggregate !== null;
  const effectiveClosingAggregate = closingAggregate === null ? null : round2(Math.max(0, closingAggregate - qRelax));
  if (quotaAdjusted) {
    flags.push(`Quota adjusted (${QUOTA_META[quota].shortLabel}): closing benchmark relaxed by ${qRelax.toFixed(2)} pts (${closingAggregate!.toFixed(2)}% → ${effectiveClosingAggregate!.toFixed(2)}%).`);
    if (quota === "MERGED_DISTRICTS_EX_FATA") {
      flags.push("Ex-FATA / Merged Districts applicant: reserved-seat quota applied; verify FATA stipend eligibility on the official portal.");
    }
  } else if (quota !== "OPEN_MERIT" && qRelax === 0 && closingAggregate !== null) {
    // Quota selected but not applicable to this institute/program.
    flags.push(`${QUOTA_META[quota].shortLabel} selected — not applicable to this institute; open-merit benchmark used.`);
  }
  const diff = effectiveClosingAggregate === null ? null : round2(breakdown.aggregate - effectiveClosingAggregate);
  let band: MeritBand | null = null;
  if (eligible) {
    if (diff !== null) {
      band = bandForDiff(diff);
    } else {
      // No closing benchmark published: bucket cleanly by aggregate margin over minimum eligibility.
      const margin = round2(breakdown.aggregate - program.minInterPercentage);
      band = margin >= 15 ? "SAFE_MATCH" : margin >= 5 ? "COMPETITIVE" : "LOW_CHANCE";
      flags.push("No closing-merit benchmark published — chance bucketed by aggregate margin over minimum eligibility.");
    }
  }
  const status: ProgramStatus = !eligible ? "INELIGIBLE" : band!;

  const usedTestLabel = resolvedTest
    ? `${resolvedTest.label} (${resolvedTest.obtained}/${resolvedTest.total} = ${resolvedTest.percent.toFixed(2)}%)`
    : (breakdown.weights.test > 0
      ? (breakdown.simulated ? `Estimated test (${(breakdown.estimatedTestPercentage ?? 0).toFixed(2)}%)` : "Test not provided")
      : (mode === "COLLEGE" ? "No entry test (Direct FSc merit)" : "No test required"));

  const sign = (n: number) => `${n > 0 ? "+" : ""}${n.toFixed(2)}`;
  const closingForText = effectiveClosingAggregate ?? closingAggregate;
  const closingLabelForText = quotaAdjusted && closingAggregate !== null && effectiveClosingAggregate !== null
    ? `Quota-adjusted Closing ${effectiveClosingAggregate.toFixed(2)}% (orig ${closingAggregate.toFixed(2)}%, -${qRelax.toFixed(2)} pts)`
    : (closingAggregate !== null ? `Closing ${closingAggregate.toFixed(2)}%` : "");
  const equationText = mode === "COLLEGE"
    ? `Adjusted FSc ${breakdown.fscPercentageUsed.toFixed(2)}% (Hafiz +${collegeAdjustment.hafizBonus}, Gap -${collegeAdjustment.gapDeduction}) = ${breakdown.aggregate.toFixed(2)}%${closingForText !== null ? ` vs ${closingLabelForText} (${sign(diff ?? 0)} pts)` : ""}`
    : `Matric ${breakdown.matricPercentage.toFixed(2)}%×${breakdown.weights.matric}%=${breakdown.contributions.matric.toFixed(2)} + FSc ${breakdown.fscPercentageUsed.toFixed(2)}%×${breakdown.weights.inter}%=${breakdown.contributions.inter.toFixed(2)}${breakdown.weights.test > 0 ? ` + Test ${(breakdown.testPercentageUsed ?? 0).toFixed(2)}%×${breakdown.weights.test}%=${breakdown.contributions.test.toFixed(2)}` : ""} = ${breakdown.aggregate.toFixed(2)}%${closingForText !== null ? ` vs ${closingLabelForText} (${sign(diff ?? 0)} pts)` : ""}`;

  const formulaBreakdown: FormulaBreakdown = {
    matricContribution: breakdown.contributions.matric,
    fscContribution: breakdown.contributions.inter,
    testContribution: breakdown.contributions.test,
    usedTestLabel,
    equationText,
  };

  return {
    mode,
    instituteId: institute.id,
    instituteName: institute.name,
    instituteShortName: institute.shortName,
    instituteSlug: institute.slug,
    instituteType: institute.type,
    sector: institute.sector,
    district: institute.district,
    applyUrl: institute.applyUrl,
    programId: program.id,
    programName: program.name,
    category: program.category,
    durationYears: program.durationYears,
    semesterFee: program.semesterFee,
    admissionFee: program.admissionFee,
    minInterPercentage: program.minInterPercentage,
    requiredGroup: program.requiredGroup,
    acceptedTests: program.acceptedTests,
    requiredTestLabel,
    aggregate: breakdown.aggregate,
    breakdown,
    formulaBreakdown,
    collegeAdjustment,
    closingAggregate,
    closingYear: latestMerit?.year ?? null,
    closingSession: latestMerit?.session ?? null,
    closingListNumber: latestMerit?.listNumber ?? null,
    quota,
    quotaLabel: QUOTA_META[quota].shortLabel,
    quotaAdjusted,
    quotaRelaxationPoints: qRelax,
    effectiveClosingAggregate,
    closingQuota: latestMerit?.quota ?? null,
    meritHistory: params.meritHistory ?? [],
    diff,
    band,
    status,
    eligible,
    isEligible: eligible,
    blockers,
    flags,
    scholarships: scholarshipsMatched,
    bestWaiverPercentage,
    estimatedFeeAfterWaiver,
    annualSavings,
    resolvedTest,
  };
}

export function analyzeMerit(
  input: StudentMarks,
  bundles: readonly InstituteBundle[],
  options: AnalyzeOptions = {},
): MeritAnalysis {
  const evaluations: ProgramEvaluation[] = [];

  for (const bundle of bundles) {
    const { institute, programs, scholarships } = bundle;
    if (options.instituteType && institute.type !== options.instituteType) continue;
    if (options.instituteSlug && institute.slug !== options.instituteSlug) continue;

    for (const program of programs) {
      evaluations.push(
        evaluateProgram({
          input,
          program,
          institute,
          latestMerit: program.latestMerit,
          meritHistory: program.meritHistory,
          scholarships,
        }),
      );
    }
  }

  const sorted = [...evaluations].sort((a, b) => {
    if (a.isEligible !== b.isEligible) return a.isEligible ? -1 : 1;
    const bandA = a.band ? BAND_RANK[a.band] : 3;
    const bandB = b.band ? BAND_RANK[b.band] : 3;
    if (bandA !== bandB) return bandA - bandB;
    if ((b.diff ?? -999) !== (a.diff ?? -999)) return (b.diff ?? -999) - (a.diff ?? -999);
    return b.aggregate - a.aggregate;
  });

  const filtered = options.scholarshipOnly
    ? sorted.filter((evaluation) => evaluation.scholarships.length > 0)
    : sorted;

  const college = applyHedCollegeRules(input);
  const first = evaluations[0];
  const eligibleEvaluations = filtered.filter((evaluation) => evaluation.isEligible);
  const matricPercentage = percentage(input.matricMarks, input.matricTotal);
  const fscPercentageRaw = percentage(input.fscMarks, input.fscTotal);

  // resolved primary test percentage for display (best/primary)
  const primaryTests = collectTests(input);
  const primaryPct = primaryTests.length > 0 ? normalizeTestPercent(primaryTests[0].obtained, primaryTests[0].total) : filterScore(input.testScore);

  return {
    mode: first?.mode ?? "UNIVERSITY",
    generatedAt: new Date().toISOString(),
    matricPercentage,
    fscPercentageRaw,
    fscPercentage: fscPercentageRaw,
    gapDeduction: college.gapDeduction,
    hafizBonus: college.hafizBonus,
    adjustedFscMarks: college.adjustedFscMarks,
    adjustedFscPercentage: college.adjustedFscPercentage,
    testPercentage: primaryPct,
    estimatedTestPercentage: first?.breakdown.estimatedTestPercentage ?? null,
    testType: input.testType,
    studyGroup: input.studyGroup,
    evaluations: filtered,
    stats: {
      total: filtered.length,
      eligible: eligibleEvaluations.length,
      ineligible: filtered.length - eligibleEvaluations.length,
      safeMatches: eligibleEvaluations.filter((evaluation) => evaluation.status === "SAFE_MATCH").length,
      competitive: eligibleEvaluations.filter((evaluation) => evaluation.status === "COMPETITIVE").length,
      lowChance: eligibleEvaluations.filter((evaluation) => evaluation.status === "LOW_CHANCE").length,
      unrated: eligibleEvaluations.filter((evaluation) => evaluation.status === "UNRATED").length,
      scholarshipsMatched: eligibleEvaluations.filter((evaluation) => evaluation.scholarships.length > 0).length,
      bestWaiverPercentage: filtered.reduce((max, evaluation) => Math.max(max, evaluation.bestWaiverPercentage), 0),
    },
  };
}

function filterScore(score: number | null | undefined): number | null {
  if (typeof score !== "number" || !Number.isFinite(score)) return null;
  return clamp(round2(score), 0, 100);
}

export interface ValidationResult {
  success: boolean;
  data: StudentMarks | null;
  errors: Record<string, string>;
}

export function validateStudentMarks(payload: unknown): ValidationResult {
  const parsed = StudentMarksSchema.safeParse(payload);
  if (parsed.success) {
    return { success: true, data: parsed.data, errors: {} };
  }
  const errors: Record<string, string> = {};
  for (const issue of parsed.error.issues) {
    const key = typeof issue.path[0] === "string" ? issue.path[0] : "form";
    if (!errors[key]) errors[key] = issue.message;
  }
  return { success: false, data: null, errors };
}

// Back-compat helper for UI
export function aggregateFormulaText(e: ProgramEvaluation): string {
  const b = e.breakdown;
  const m = `${b.matricPercentage.toFixed(2)}×${b.weights.matric}%`;
  const f = `${b.fscPercentageUsed.toFixed(2)}×${b.weights.inter}%`;
  const t = b.weights.test > 0 ? ` + ${(b.testPercentageUsed ?? 0).toFixed(2)}×${b.weights.test}%` : "";
  return `${m} + ${f}${t} = ${b.aggregate.toFixed(2)}%`;
}
