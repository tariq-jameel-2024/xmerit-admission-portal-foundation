import {
  DISCIPLINES,
} from "@/data/field-guides";
import {
  getFscMarksScheme,
  SSC_MATRIC_1200_REFERENCE,
  type FscCollege,
  type FscGroup,
  type FscTrack,
  type GenderPolicy,
} from "@/data/kpk-fsc-colleges";
import {
  formatPktDate,
  pktDateKey,
  resolveCycle,
  resolveEntranceTest,
  statusLabel,
} from "@/lib/deadlines-engine";
import { slugifyProgram } from "@/lib/format";
import { getCampusCoordinate, googleMapsDirectionsUrl } from "@/data/kpk-campus-coordinates";
import { loadLiveLedger, type LiveLedgerSnapshot } from "@/lib/live-ledger";
import {
  analyzeMerit,
  matchScholarships,
  percentage,
  round2,
  type ProgramEvaluation,
  type QuotaOption,
  type TestScoreEntry,
} from "@/lib/merit-engine";
import type {
  Gender,
  InstituteBundle,
  ProgramWithMerit,
  StudyGroup,
  TestType,
} from "@/lib/types";

import type {
  AdvisorCompareCard,
  AdvisorDeadlineCard,
  AdvisorFscCard,
  AdvisorInstituteCard,
  AdvisorProgrammeCard,
  AdvisorStatusTone,
} from "./types";

// ── Normalization helpers ───────────────────────────────────────────────────

function normalizeStudyGroup(raw?: string | null): StudyGroup {
  const s = (raw ?? "").toLowerCase().trim();
  if (/pre[-\s]*med|medical|bio/.test(s)) return "Pre-Medical";
  if (/ics|computer|fcs/.test(s)) return "ICS";
  if (/human|arts|fa|com|commerce|business|dba/.test(s)) return "Humanities/Commerce";
  return "Pre-Engineering";
}

function normalizeGender(raw?: string | null): Gender {
  const s = (raw ?? "").toLowerCase().trim();
  if (/fem|girl|woman|women|female/.test(s)) return "FEMALE";
  return "MALE";
}

function normalizeQuota(raw?: string | null): QuotaOption {
  const s = (raw ?? "").toUpperCase().replace(/[\s-]+/g, "_").trim();
  if (s.includes("FATA") || s.includes("MERGED")) return "MERGED_DISTRICTS_EX_FATA";
  if (s.includes("LOCAL") || s.includes("DISTRICT") || s.includes("HED")) return "DISTRICT_LOCAL_HED";
  if (s.includes("BALOCH") || s.includes("MINOR") || s.includes("SPORT") || s.includes("RESERVED")) {
    return "BALOCHISTAN_MINORITY_SPORTS";
  }
  return "OPEN_MERIT";
}

function normalizeTestTypeName(raw: string): TestType {
  const s = raw.toUpperCase().replace(/[\s-]+/g, "_").trim();
  if (s.includes("ETEA")) return "ETEA_ENGG";
  if (s.includes("KMU") || s === "CAT") return "KMU_CAT";
  if (s.includes("MDCAT")) return "MDCAT";
  if (s.includes("NAT") || s.includes("NTS")) return "NTS_NAT";
  if (s.includes("FAST") || s === "NU") return "FAST_NU";
  if (s.includes("GIKI")) return "GIKI_TEST";
  if (s.includes("DIRECT") || s.includes("HED") || s === "NONE" || s === "NO_TEST") return "DIRECT_HED_FSC";
  if (s.includes("UNI")) return "UNI_INTERNAL";
  return "UNI_INTERNAL";
}

function normalizeTestInputs(
  tests?:
    | Array<{ testType: string; obtained: number; total?: number }>
    | Record<string, number | { obtained: number; total?: number }>
    | null,
): TestScoreEntry[] {
  const out: TestScoreEntry[] = [];
  if (!tests) return out;
  if (Array.isArray(tests)) {
    for (const t of tests) {
      if (!t || typeof t.obtained !== "number" || !Number.isFinite(t.obtained)) continue;
      const tt = normalizeTestTypeName(t.testType);
      if (tt === "NONE" || tt === "DIRECT_HED_FSC") continue;
      const total = typeof t.total === "number" && t.total > 0 ? t.total : (tt === "MDCAT" ? 200 : 100);
      out.push({ testType: tt, obtained: Math.min(t.obtained, total), total });
    }
    return out;
  }
  for (const [k, v] of Object.entries(tests)) {
    const tt = normalizeTestTypeName(k);
    if (tt === "NONE" || tt === "DIRECT_HED_FSC") continue;
    if (typeof v === "number" && Number.isFinite(v)) {
      const total = tt === "MDCAT" && v > 100 ? 200 : 100;
      out.push({ testType: tt, obtained: Math.min(v, total), total });
    } else if (v && typeof v === "object" && typeof v.obtained === "number" && Number.isFinite(v.obtained)) {
      const total = typeof v.total === "number" && v.total > 0 ? v.total : (tt === "MDCAT" ? 200 : 100);
      out.push({ testType: tt, obtained: Math.min(v.obtained, total), total });
    }
  }
  return out;
}

const INSTITUTE_ALIASES: Array<[RegExp, string]> = [
  [/\bcecos\b/i, "cecos-university-peshawar"],
  [/\bfast\b|\bnuces\b/i, "fast-nuces-peshawar"],
  [/\buet\b/i, "uet-peshawar"],
  [/\bims\b|\bimsciences\b/i, "imsciences-peshawar"],
  [/\bicp\b|\bislamia college university\b/i, "islamia-college-university-peshawar"],
  [/\bedwardes\b/i, "edwardes-college-peshawar"],
  [/\bgiki\b/i, "giki-topi"],
  [/\bkmu\b|\bkhyber medical\b/i, "khyber-medical-university"],
  [/\buop\b|\buniversity of peshawar\b|\bpeshawar university\b/i, "university-of-peshawar"],
  [/\baup\b|\bagriculture university\b/i, "agriculture-university-peshawar"],
  [/\bcusit\b|\bcity university\b/i, "city-university-peshawar"],
  [/\bsuit\b|\bsarhad university\b/i, "sarhad-university-peshawar"],
  [/\bcomsats\b/i, "comsats-abbottabad"],
  [/\bawkum\b|\babdul wali khan\b/i, "awkum-mardan"],
  [/\bkust\b|\bkohat university\b/i, "kust-kohat"],
  [/\bustb\b|\bust bannu\b/i, "ust-bannu"],
  [/\bmalakand\b|\buom\b/i, "university-of-malakand"],
  [/\bswat\b.*\buniversity\b|\buos\b/i, "university-of-swat"],
  [/\bjahanzeb\b/i, "jahanzeb-college-swat"],
  [/\bfrontier college\b|\bfcw\b/i, "frontier-college-for-women-peshawar"],
  [/\bgcms\b/i, "gcms-peshawar"],
  [/\bgovt\.?\s*college peshawar\b|\bgc peshawar\b|\bgcp\b/i, "government-college-peshawar"],
  [/\bhayatabad\b.*\bgpgc\b|\bgpgc\b.*\bhayatabad\b/i, "gpgc-hayatabad"],
  [/\bgpgc\s*mardan\b/i, "gpgc-mardan"],
  [/\bhadaf\b|\bpgc\b/i, "hadaf-group-of-colleges-pgc"],
  [/\bpmdc\b|\bpeshawar model\b/i, "peshawar-model-degree-colleges-pmdc"],
  [/\bpeace\b/i, "the-peace-group-of-colleges"],
  [/\bconcordia\b/i, "concordia-colleges-kpk"],
  [/\bmec\b|\bmodern education\b|\bmuslim educational\b/i, "muslim-educational-complex-mec-peshawar"],
  [/\bjcw\b|\bjinnah college for women\b/i, "jinnah-college-for-women-peshawar"],
];

const FSC_SLUG_ALIASES: Array<[RegExp, string]> = [
  [/\bicp\b|\bislamia\b/i, "islamia-college-peshawar-intermediate"],
  [/\bedwardes\b/i, "edwardes-college-peshawar"],
  [/\bjcw\b|\bjinnah\b/i, "jinnah-college-for-women-peshawar"],
  [/\bpmdc\b|\bpeshawar model\b/i, "peshawar-model-degree-colleges-pmdc"],
  [/\bhadaf\b|\bpgc\b/i, "hadaf-group-of-colleges-pgc"],
  [/\bpeace\b/i, "the-peace-group-of-colleges"],
  [/\bmec\b|\bmuslim educational\b/i, "muslim-educational-complex-mec-peshawar"],
  [/\bconcordia\b/i, "concordia-colleges-kpk"],
  [/\bgovt\.?\s*college peshawar\b|\bgc peshawar\b|\bgcp\b|\bgovernment college peshawar\b/i, "government-college-peshawar-fsc"],
  [/\bhayatabad\b.*\bgpgc\b|\bgpgc\b.*\bhayatabad\b/i, "gpgc-hayatabad-fsc"],
  [/\bfrontier\b|\bfcw\b/i, "frontier-college-for-women-peshawar-fsc"],
  [/\bgcms\b/i, "government-college-of-management-sciences-peshawar"],
  [/\bmardan\b.*\bgpgc\b|\bgpgc\s*mardan\b/i, "gpgc-mardan-fsc"],
  [/\bjahanzeb\b/i, "jahanzeb-college-swat-fsc"],
];

function resolveFscSlugAlias(query: string): string | null {
  for (const [pattern, slug] of FSC_SLUG_ALIASES) {
    if (pattern.test(query)) return slug;
  }
  return null;
}

function resolveSlugAlias(query: string): string | null {
  for (const [pattern, slug] of INSTITUTE_ALIASES) {
    if (pattern.test(query)) return slug;
  }
  return null;
}

function matchesDiscipline(
  program: Pick<ProgramWithMerit, "name" | "category">,
  disciplineQuery?: string | null,
): boolean {
  if (!disciplineQuery || !disciplineQuery.trim()) return true;
  const q = disciplineQuery.toLowerCase().trim();
  const n = program.name.toLowerCase();
  const c = program.category.toLowerCase();

  if (/\b(cs|computer|software|ai|artificial|data|cyber|it|computing)\b/.test(q)) {
    const specificCyber = /cyber|security/.test(q);
    const specificAi = /\b(ai|artificial)\b/.test(q);
    const specificSe = /software/.test(q);
    if (specificCyber && !/cyber/.test(n)) return false;
    if (specificAi && !/artificial|ai\b|computer science/.test(n)) return false;
    if (specificSe && !/software|computer science/.test(n)) return false;
    return (
      c === "cs & it" ||
      /(computer|software|artificial intelligence|data science|cyber|information technology)/.test(n)
    );
  }
  if (/eng|civil|electrical|mechanical|mechatronics|chemical|industrial|arch/.test(q)) {
    const tokens = q
      .split(/\s+/)
      .filter((t) => t.length > 2 && !/^(eng|engg|engineering|bsc|bs|core)$/.test(t));
    if (tokens.length > 0) {
      return tokens.some((t) => n.includes(t));
    }
    return c === "engineering" || /engineering|architecture/.test(n);
  }
  if (/med|nurs|dpt|pharm|allied|health|mlt|physio|radiology|anesthesia|dental|bio/.test(q)) {
    return /(nursing|dpt|physical therapy|pharm|medical|mlt|radiology|anesthesia|dental|biotech|microbio|nutrition|health)/.test(n);
  }
  if (/bba|business|commerce|account|finance|econ/.test(q)) {
    return c === "business" || /(bba|business|commerce|accounting|finance|economics)/.test(n);
  }
  return q
    .split(/\s+/)
    .filter(Boolean)
    .every((tok) => `${n} ${c}`.includes(tok));
}

function statusFromEvaluation(ev: ProgramEvaluation): { status: AdvisorStatusTone; text: string } {
  if (!ev.eligible) return { status: "INELIGIBLE", text: "Ineligible" };
  if (ev.band === "SAFE_MATCH") return { status: "SAFE_MATCH", text: "High Chance" };
  if (ev.band === "COMPETITIVE") return { status: "COMPETITIVE", text: "Competitive" };
  return { status: "LOW_CHANCE", text: "Low Chance" };
}

function pickAutomaticMeritScholarship(scholarships: ProgramEvaluation["scholarships"]) {
  return scholarships.find((s) => s.isAutomaticMeritWaiver) ?? null;
}

function pickConditionalAidNote(scholarships: ProgramEvaluation["scholarships"]): string | null {
  const aid = scholarships.filter((s) => !s.isAutomaticMeritWaiver);
  if (aid.length === 0) return null;
  return aid
    .slice(0, 2)
    .map((s) => `${s.title} (${s.waiverPercentage}% conditional — scrutiny/quota required)`)
    .join(" · ");
}

function toProgrammeCard(
  ev: ProgramEvaluation,
  bundleMap: Map<string, InstituteBundle>,
): AdvisorProgrammeCard {
  const bundle = bundleMap.get(ev.instituteId);
  const { status, text } = statusFromEvaluation(ev);
  const totalSems = Math.max(2, Math.round((ev.durationYears ?? 4) * 2));
  const firstSemTotal =
    ev.semesterFee != null ? ev.semesterFee + (ev.admissionFee ?? 0) : null;
  const fullCost =
    ev.semesterFee != null ? ev.semesterFee * totalSems + (ev.admissionFee ?? 0) : null;

  const autoMerit = pickAutomaticMeritScholarship(ev.scholarships);
  const conditionalAid = pickConditionalAidNote(ev.scholarships);
  const autoWaiver = autoMerit?.waiverPercentage ?? 0;
  const netFee =
    ev.semesterFee != null
      ? Math.round((ev.semesterFee * (100 - autoWaiver)) / 100)
      : null;

  return {
    kind: "bs_program",
    id: `bs:${ev.programId}`,
    programId: ev.programId,
    instituteName: ev.instituteName,
    instituteShortName: ev.instituteShortName,
    instituteSlug: ev.instituteSlug,
    instituteType: ev.instituteType,
    sector: ev.sector,
    district: ev.district,
    hasHostel: bundle?.institute.hasHostel ?? false,
    programName: ev.programName,
    category: ev.category,
    durationYears: ev.durationYears,
    aggregate: ev.aggregate,
    closingAggregate: ev.effectiveClosingAggregate ?? ev.closingAggregate,
    closingLabel: ev.closingYear
      ? `${ev.closingSession ?? ev.closingYear} · List ${ev.closingListNumber ?? 1}`
      : null,
    diff: ev.diff,
    band: ev.band,
    status,
    statusText: text,
    reason: ev.blockers[0] ?? conditionalAid ?? ev.flags[0] ?? null,
    semesterFee: ev.semesterFee,
    admissionFee: ev.admissionFee,
    firstSemesterTotal: firstSemTotal,
    fullDegreeCost: fullCost,
    bestWaiverPercentage: autoWaiver,
    netSemesterFee: netFee,
    scholarshipTitle: autoMerit?.title ?? conditionalAid,
    acceptedTests: [...ev.acceptedTests],
    weightageLabel:
      ev.mode === "COLLEGE"
        ? "100% Adjusted FSc (No Test)"
        : `${Math.round(ev.breakdown.weights.matric)}/${Math.round(ev.breakdown.weights.inter)}/${Math.round(ev.breakdown.weights.test)}`,
    quotaLabel: ev.quotaLabel,
    detailHref: `/institutes/${ev.instituteSlug}/programs/${slugifyProgram(ev.programName)}`,
    officialUrl: ev.applyUrl,
  };
}

// ── TOOL 1: calculateStudentBsOptions ───────────────────────────────────────

export interface CalculateBsInput {
  matricObtained?: number | null;
  matricTotal?: number | null;
  fscObtained: number;
  fscTotal?: number | null;
  studyGroup?: string | null;
  gender?: string | null;
  quota?: string | null;
  isHafiz?: boolean | null;
  gapYears?: number | null;
  tests?:
    | Array<{ testType: string; obtained: number; total?: number }>
    | Record<string, number | { obtained: number; total?: number }>
    | null;
  maxSemesterFeePkr?: number | null;
  district?: string | null;
  disciplineQuery?: string | null;
  instituteQuery?: string | null;
  noTestOnly?: boolean | null;
  limit?: number | null;
}

export async function calculateStudentBsOptions(
  input: CalculateBsInput,
  ledgerOverride?: LiveLedgerSnapshot,
) {
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const bundleMap = new Map(ledger.institutes.map((b) => [b.institute.id, b]));

  const fscTotal = input.fscTotal && input.fscTotal > 0 ? input.fscTotal : 1200;
  const fscObtained = Math.min(Math.max(0, input.fscObtained), fscTotal);
  const fscPct = percentage(fscObtained, fscTotal);

  const matricTotal = input.matricTotal && input.matricTotal > 0 ? input.matricTotal : 1200;
  const matricInferred = input.matricObtained == null || !Number.isFinite(input.matricObtained);
  const matricObtained = matricInferred
    ? Math.round((fscPct / 100) * matricTotal)
    : Math.min(Math.max(0, input.matricObtained!), matricTotal);

  const studyGroup = normalizeStudyGroup(input.studyGroup);
  const gender = normalizeGender(input.gender);
  const quota = normalizeQuota(input.quota);
  const isHafiz = Boolean(input.isHafiz);
  const gapYears = Math.min(Math.max(0, Math.round(input.gapYears ?? 0)), 5);
  const testEntries = normalizeTestInputs(input.tests);
  const primary = testEntries[0];

  const analysis = analyzeMerit(
    {
      matricMarks: matricObtained,
      matricTotal,
      fscMarks: fscObtained,
      fscTotal,
      studyGroup,
      testType: input.noTestOnly ? "DIRECT_HED_FSC" : (primary?.testType ?? "NONE"),
      testScore: null,
      testObtained: primary?.obtained ?? null,
      testTotal: primary?.total ?? null,
      tests: testEntries,
      gender,
      isHafiz,
      gapYears,
      quota,
    },
    ledger.institutes,
  );

  const aliasSlug = input.instituteQuery ? resolveSlugAlias(input.instituteQuery) : null;
  const districtNeedle = input.district?.toLowerCase().trim() ?? "";
  const instNeedle = input.instituteQuery?.toLowerCase().trim() ?? "";

  const filtered = analysis.evaluations.filter((ev) => {
    if (input.noTestOnly) {
      const noTest =
        ev.mode === "COLLEGE" ||
        ev.breakdown.weights.test === 0 ||
        ev.acceptedTests.some((t) => /direct|none|no entry/i.test(t));
      if (!noTest) return false;
    }
    if (districtNeedle && !ev.district.toLowerCase().includes(districtNeedle)) return false;
    if (instNeedle) {
      const matchSlug = aliasSlug ? ev.instituteSlug === aliasSlug : false;
      const hay = `${ev.instituteName} ${ev.instituteShortName} ${ev.instituteSlug}`.toLowerCase();
      if (!matchSlug && !hay.includes(instNeedle)) return false;
    }
    if (!matchesDiscipline({ name: ev.programName, category: ev.category }, input.disciplineQuery)) {
      return false;
    }
    if (typeof input.maxSemesterFeePkr === "number" && input.maxSemesterFeePkr > 0) {
      const autoMerit = pickAutomaticMeritScholarship(ev.scholarships);
      const autoWaiver = autoMerit?.waiverPercentage ?? 0;
      const effectiveFee =
        ev.semesterFee != null
          ? Math.round((ev.semesterFee * (100 - autoWaiver)) / 100)
          : null;
      if (effectiveFee == null || effectiveFee > input.maxSemesterFeePkr) return false;
    }
    return true;
  });

  // Sort eligible & high-chance first, preferring rated closing merits before unrated.
  const statusOrder: Record<string, number> = {
    SAFE_MATCH: 0,
    COMPETITIVE: 1,
    LOW_CHANCE: 2,
    UNRATED: 3,
    INELIGIBLE: 4,
  };
  const sorted = [...filtered].sort((a, b) => {
    const sa = statusOrder[a.status] ?? 5;
    const sb = statusOrder[b.status] ?? 5;
    if (sa !== sb) return sa - sb;
    const aRated = a.closingAggregate !== null ? 0 : 1;
    const bRated = b.closingAggregate !== null ? 0 : 1;
    if (aRated !== bRated) return aRated - bRated;
    if ((b.diff ?? -999) !== (a.diff ?? -999)) return (b.diff ?? -999) - (a.diff ?? -999);
    const feeA = a.semesterFee ?? Number.MAX_SAFE_INTEGER;
    const feeB = b.semesterFee ?? Number.MAX_SAFE_INTEGER;
    return feeA - feeB;
  });

  const limit = Math.min(Math.max(1, input.limit ?? 8), 15);
  const topEvaluations = sorted.slice(0, limit);
  const cards = topEvaluations.map((ev) => toProgrammeCard(ev, bundleMap));

  return {
    ledgerMeta: ledger.meta,
    source: ledger.meta.source,
    studentProfile: {
      matricObtained,
      matricTotal,
      matricPercentage: analysis.matricPercentage,
      matricInferred,
      fscObtained,
      fscTotal,
      fscPercentage: analysis.fscPercentageRaw,
      adjustedFscMarks: analysis.adjustedFscMarks,
      adjustedFscPercentage: analysis.adjustedFscPercentage,
      isPart1Provisional: fscTotal <= 600,
      studyGroup,
      gender,
      quota,
      isHafiz,
      gapYears,
      testsProvided: testEntries.map((t) => ({
        testType: t.testType,
        obtained: t.obtained,
        total: t.total,
        percent: percentage(t.obtained, t.total),
      })),
    },
    counts: {
      matchedTotal: sorted.length,
      eligible: sorted.filter((e) => e.eligible).length,
      highChance: sorted.filter((e) => e.status === "SAFE_MATCH").length,
      competitive: sorted.filter((e) => e.status === "COMPETITIVE").length,
      lowChance: sorted.filter((e) => e.status === "LOW_CHANCE").length,
      ineligible: sorted.filter((e) => !e.eligible).length,
    },
    matches: topEvaluations.map((ev) => {
      const autoMerit = pickAutomaticMeritScholarship(ev.scholarships);
      const conditionalAid = pickConditionalAidNote(ev.scholarships);
      const autoWaiver = autoMerit?.waiverPercentage ?? 0;
      const netFee =
        ev.semesterFee != null
          ? Math.round((ev.semesterFee * (100 - autoWaiver)) / 100)
          : null;
      const totalSems = Math.max(2, Math.round((ev.durationYears ?? 4) * 2));
      const firstSemPayable =
        netFee != null ? netFee + (ev.admissionFee ?? 0) : null;
      const fullDegreeCost =
        netFee != null ? netFee * totalSems + (ev.admissionFee ?? 0) : null;
      const bundle = bundleMap.get(ev.instituteId);
      return {
        instituteShortName: ev.instituteShortName,
        instituteSlug: ev.instituteSlug,
        district: ev.district,
        sector: ev.sector,
        instituteType: ev.instituteType,
        hostelAvailable: bundle?.institute.hasHostel ?? false,
        programName: ev.programName,
        durationYears: ev.durationYears,
        totalSemesters: totalSems,
        acceptedTests: ev.acceptedTests,
        weightageLabel:
          ev.mode === "COLLEGE"
            ? "100% Adjusted FSc (No Test)"
            : `${Math.round(ev.breakdown.weights.matric)}/${Math.round(ev.breakdown.weights.inter)}/${Math.round(ev.breakdown.weights.test)}`,
        aggregate: ev.aggregate,
        closingAggregate: ev.effectiveClosingAggregate ?? ev.closingAggregate,
        deficitOrSurplusPts: ev.diff,
        diff: ev.diff,
        status: statusFromEvaluation(ev).status,
        blockers: ev.blockers,
        flags: ev.flags,
        formula: ev.formulaBreakdown.equationText,
        regularSemesterFeePkr: ev.semesterFee,
        semesterFeePkr: ev.semesterFee,
        admissionFeePkr: ev.admissionFee,
        firstSemesterPayablePkr: firstSemPayable,
        fullDegreeCostPkr: fullDegreeCost,
        automaticMeritWaiverPercent: autoWaiver,
        bestWaiverPercentage: autoWaiver,
        guaranteedNetSemesterFeePkr: netFee,
        netSemesterFeePkr: netFee,
        scholarshipMatched: autoMerit
          ? {
              title: autoMerit.title,
              waiverPercentage: autoMerit.waiverPercentage,
              conditions: autoMerit.conditions,
              isAutomaticMeritWaiver: true,
            }
          : null,
        conditionalAidNote: conditionalAid,
        detailHref: `/institutes/${ev.instituteSlug}/programs/${slugifyProgram(ev.programName)}`,
        officialUrl: ev.applyUrl,
      };
    }),
    realisticAlternatives: analysis.evaluations
      .filter((e) => e.eligible && (e.band === "SAFE_MATCH" || e.band === "COMPETITIVE"))
      .slice(0, 4)
      .map((e) => ({
        instituteShortName: e.instituteShortName,
        programName: e.programName,
        aggregate: e.aggregate,
        closingAggregate: e.effectiveClosingAggregate ?? e.closingAggregate,
        diff: e.diff,
        regularSemesterFeePkr: e.semesterFee,
        detailHref: `/institutes/${e.instituteSlug}/programs/${slugifyProgram(e.programName)}`,
      })),
    cards,
  };
}

// ── TOOL 2: evaluateFscCollegeOptions ───────────────────────────────────────

export interface EvaluateFscInput {
  stage?: "FIRST_YEAR" | "SECOND_YEAR" | "BOTH" | null;
  marksObtained?: number | null;
  marksTotal?: number | null;
  track?: string | null;
  gender?: string | null;
  district?: string | null;
  collegeQuery?: string | null;
  includeMarksScheme?: boolean | null;
  limit?: number | null;
}

function normalizeFscTrack(raw?: string | null): FscTrack | null {
  if (!raw) return null;
  const s = raw.toLowerCase().trim();
  if (/pre[-\s]*med|medical|bio/.test(s)) return "PRE_MEDICAL";
  if (/pre[-\s]*eng|engineering/.test(s)) return "PRE_ENGINEERING";
  if (/fcs|ics|computer/.test(s)) return "FCS";
  if (/i\.?com/.test(s)) return "ICOM";
  if (/d\.?com|dba/.test(s)) return "DCOM_DBA";
  if (/fa|humanities|arts/.test(s)) return "FA_HUMANITIES";
  return null;
}

function normalizeGenderPolicy(raw?: string | null): GenderPolicy | null {
  if (!raw) return null;
  const s = raw.toLowerCase().trim();
  if (/boy|male/.test(s) && !/female/.test(s)) return "BOYS";
  if (/girl|female|woman|women/.test(s)) return "GIRLS";
  return null;
}

function fscGenderAllows(policy: GenderPolicy, target: GenderPolicy | null): boolean {
  if (!target || target === "CO_ED") return true;
  if (policy === "CO_ED") return true;
  return policy === target;
}

export async function evaluateFscCollegeOptions(
  input: EvaluateFscInput,
  ledgerOverride?: LiveLedgerSnapshot,
) {
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const stage: "FIRST_YEAR" | "SECOND_YEAR" =
    input.stage === "SECOND_YEAR" || (input.marksTotal && input.marksTotal <= 600)
      ? "SECOND_YEAR"
      : "FIRST_YEAR";
  const defaultTotal = stage === "SECOND_YEAR" ? 600 : 1200;
  const marksTotal = input.marksTotal && input.marksTotal > 0 ? input.marksTotal : defaultTotal;
  const hasMarks = typeof input.marksObtained === "number" && Number.isFinite(input.marksObtained);
  const marksObtained = hasMarks ? Math.min(Math.max(0, input.marksObtained!), marksTotal) : null;
  const pct = marksObtained !== null ? percentage(marksObtained, marksTotal) : null;

  const track = normalizeFscTrack(input.track);
  const genderTarget = normalizeGenderPolicy(input.gender);
  const districtNeedle = input.district?.toLowerCase().trim() ?? "";
  const collegeNeedle = input.collegeQuery?.toLowerCase().trim() ?? "";
  const aliasSlug = collegeNeedle ? resolveSlugAlias(collegeNeedle) : null;

  const rows: Array<{
    college: FscCollege;
    group: FscGroup;
    status: AdvisorStatusTone;
    statusText: string;
    closingPercent: number | null;
    diff: number | null;
    waiverPercent: number;
    scholarshipLabel: string | null;
    netYearFee: number;
  }> = [];

  for (const college of ledger.fscColleges) {
    if (!fscGenderAllows(college.gender, genderTarget)) continue;
    if (districtNeedle && !college.district.toLowerCase().includes(districtNeedle)) continue;
    if (collegeNeedle) {
      const hay = `${college.name} ${college.shortName} ${college.slug}`.toLowerCase();
      const fscAlias = resolveFscSlugAlias(collegeNeedle);
      const aliasHit = fscAlias ? college.slug === fscAlias : false;
      if (!aliasHit && !hay.includes(collegeNeedle)) continue;
    }

    for (const group of college.groups) {
      if (track && group.track !== track) continue;

      const closingPercent =
        stage === "FIRST_YEAR"
          ? group.firstYearClosingMeritPercent
          : (group.secondYearMigrationMinPercent ?? group.firstYearClosingMeritPercent);
      const diff = pct !== null && closingPercent !== null ? round2(pct - closingPercent) : null;

      let status: AdvisorStatusTone = "INFO";
      let statusText = stage === "SECOND_YEAR" && group.acceptsSecondYearMigration ? "Migration Open" : "Listed";
      if (diff !== null) {
        if (diff >= 2) {
          status = "SAFE_MATCH";
          statusText = "High Chance";
        } else if (diff >= -1.5) {
          status = "COMPETITIVE";
          statusText = "Competitive";
        } else {
          status = "LOW_CHANCE";
          statusText = "Low Chance";
        }
      }

      const tierList = stage === "FIRST_YEAR" ? group.matricScholarships : group.part1Scholarships;
      const bestTier =
        pct !== null
          ? [...tierList].filter((t) => pct >= t.minPercent).sort((a, b) => b.waiverPercent - a.waiverPercent)[0] ?? null
          : null;
      const waiverPercent = bestTier?.waiverPercent ?? 0;
      const yearFee = stage === "FIRST_YEAR" ? group.firstYearFee : group.secondYearFee;
      const netYearFee = yearFee.totalForYear - Math.round((yearFee.annualTuition * waiverPercent) / 100);

      rows.push({
        college,
        group,
        status,
        statusText,
        closingPercent,
        diff,
        waiverPercent,
        scholarshipLabel: bestTier ? `${bestTier.label} (${bestTier.waiverPercent}%)` : null,
        netYearFee,
      });
    }
  }

  const order: Record<AdvisorStatusTone, number> = {
    SAFE_MATCH: 0,
    COMPETITIVE: 1,
    INFO: 2,
    LOW_CHANCE: 3,
    INELIGIBLE: 4,
  };
  rows.sort((a, b) => {
    const oa = order[a.status] ?? 5;
    const ob = order[b.status] ?? 5;
    if (oa !== ob) return oa - ob;
    if ((b.diff ?? -999) !== (a.diff ?? -999)) return (b.diff ?? -999) - (a.diff ?? -999);
    return a.netYearFee - b.netYearFee;
  });

  const bestRowsLimit = Math.min(Math.max(1, input.limit ?? 8), 60);
  const topRows = rows.slice(0, bestRowsLimit);

  const cards: AdvisorFscCard[] = topRows.map((r) => ({
    kind: "fsc_group",
    id: `fsc:${r.college.slug}/${r.group.slug}`,
    collegeName: r.college.name,
    collegeShortName: r.college.shortName,
    collegeSlug: r.college.slug,
    groupSlug: r.group.slug,
    groupName: r.group.name,
    track: r.group.track,
    sector: r.college.sector,
    district: r.college.district,
    biseBoard: r.college.biseBoard,
    shift: r.group.shift,
    gender: r.college.gender,
    hasHostel: r.college.hasHostel,
    stage,
    yourPercent: pct,
    closingPercent: r.closingPercent,
    closingMeritText: r.group.firstYearClosingMerit,
    status: r.status,
    statusText: r.statusText,
    firstYearFee: r.group.firstYearFee.totalForYear,
    secondYearFee: r.group.secondYearFee.totalForYear,
    twoYearTotal: r.group.twoYearGrandTotal,
    bestWaiverPercentage: r.waiverPercent,
    netYearFee: r.netYearFee,
    scholarshipLabel: r.scholarshipLabel,
    acceptsSecondYearMigration: r.group.acceptsSecondYearMigration,
    migrationPolicy: r.group.migrationPolicy,
    detailHref: `/fsc-colleges/${r.college.slug}/${r.group.slug}`,
    officialUrl: r.college.applyUrl,
  }));

  const marksScheme =
    input.includeMarksScheme || track !== null || stage === "FIRST_YEAR" || stage === "SECOND_YEAR"
      ? {
          hssc: getFscMarksScheme(track ?? "PRE_ENGINEERING"),
          sscMatric1200: SSC_MATRIC_1200_REFERENCE,
        }
      : null;

  return {
    ledgerMeta: ledger.meta,
    stage,
    marksObtained,
    marksTotal,
    percentage: pct,
    track: track ?? "ALL",
    totalMatched: rows.length,
    options: topRows.map((r) => ({
      collegeName: r.college.name,
      collegeShortName: r.college.shortName,
      sector: r.college.sector,
      district: r.college.district,
      biseBoard: r.college.biseBoard,
      gender: r.college.gender,
      groupName: r.group.name,
      shift: r.group.shift,
      closingMerit: r.group.firstYearClosingMerit,
      closingPercent: r.closingPercent,
      status: r.statusText,
      firstYearFeePkr: r.group.firstYearFee.totalForYear,
      secondYearFeePkr: r.group.secondYearFee.totalForYear,
      twoYearGrandTotalPkr: r.group.twoYearGrandTotal,
      bestWaiverPercentage: r.waiverPercent,
      netYearFeePkr: r.netYearFee,
      scholarshipLabel: r.scholarshipLabel,
      acceptsSecondYearMigration: r.group.acceptsSecondYearMigration,
      migrationPolicy: r.group.migrationPolicy,
      hostelAvailable: r.college.hasHostel,
      hostelNote: r.college.hostelNote ?? null,
      detailHref: `/fsc-colleges/${r.college.slug}/${r.group.slug}`,
      officialUrl: r.college.applyUrl,
    })),
    biseMarksScheme: marksScheme,
    cards,
  };
}

// ── TOOL 3: lookupInstituteOrProgramme ──────────────────────────────────────

export interface LookupOptions {
  fscPercent?: number | null;
  gender?: string | null;
  disciplineQuery?: string | null;
}

export async function lookupInstituteOrProgramme(
  query: string,
  options: LookupOptions = {},
  ledgerOverride?: LiveLedgerSnapshot,
) {
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const q = query.toLowerCase().trim();
  const aliasSlug = resolveSlugAlias(query);
  const fscPct =
    typeof options.fscPercent === "number" && Number.isFinite(options.fscPercent)
      ? options.fscPercent
      : null;
  const gender = normalizeGender(options.gender);

  // Match BS institutes
  const matchedBundles: InstituteBundle[] = [];
  for (const bundle of ledger.institutes) {
    const inst = bundle.institute;
    const campus = getCampusCoordinate(inst.slug);
    const hay = `${inst.name} ${inst.shortName} ${inst.slug} ${inst.district} ${inst.tagline} ${inst.address} ${campus?.address ?? ""} ${campus?.transitNote ?? ""} ${campus?.areaLabel ?? ""} ${campus ? "campus map location directions" : ""}`.toLowerCase();
    const aliasMatch = aliasSlug ? inst.slug === aliasSlug : false;
    const tokenMatch =
      q.length > 0 &&
      q
        .split(/\s+/)
        .filter((t) => !/scholarship|waiver|fee|fees|hostel|brt|location|located|where|near|campus|map|directions|bs|marks|par|kitni|net|kya|hogi|hai/.test(t))
        .every((tok) => hay.includes(tok) || bundle.programs.some((p) => p.name.toLowerCase().includes(tok)));
    if (aliasMatch || tokenMatch) {
      matchedBundles.push(bundle);
    }
  }

  // Fallback: if a query matched a specific programme across institutes
  const matchedProgramsAcross: Array<{ bundle: InstituteBundle; program: ProgramWithMerit }> = [];
  if (matchedBundles.length === 0) {
    for (const bundle of ledger.institutes) {
      for (const p of bundle.programs) {
        if (matchesDiscipline(p, query)) {
          matchedProgramsAcross.push({ bundle, program: p });
        }
      }
    }
  }

  // Match FSc colleges too
  const fscAliasSlug = resolveFscSlugAlias(query);
  const matchedFscColleges = ledger.fscColleges.filter((c) => {
    const hay = `${c.name} ${c.shortName} ${c.slug} ${c.district} ${c.biseBoard}`.toLowerCase();
    if (fscAliasSlug && c.slug === fscAliasSlug) return true;
    const meaningful = q
      .split(/\s+/)
      .filter((t) => !/fsc|1st|2nd|year|fee|scholarship|hostel|migration/.test(t));
    return meaningful.length > 0 && meaningful.every((t) => hay.includes(t));
  });

  const cards: Array<AdvisorInstituteCard | AdvisorProgrammeCard | AdvisorFscCard> = [];

  const bsDetails = matchedBundles.slice(0, 3).map((bundle) => {
    const inst = bundle.institute;
    const relevantPrograms = options.disciplineQuery
      ? bundle.programs.filter((p) => matchesDiscipline(p, options.disciplineQuery))
      : bundle.programs;
    const progsToUse = relevantPrograms.length > 0 ? relevantPrograms : bundle.programs;
    const fees = bundle.programs.map((p) => p.semesterFee).filter((v): v is number => typeof v === "number");
    const closings = bundle.programs
      .map((p) => p.latestMerit?.closingAggregate)
      .filter((v): v is number => typeof v === "number");
    const tests = Array.from(new Set(bundle.programs.flatMap((p) => p.acceptedTests)));
    const maxWaiver = bundle.scholarships.reduce((m, s) => Math.max(m, s.waiverPercentage), 0);

    const campus = getCampusCoordinate(inst.slug);
    cards.push({
      kind: "institute",
      id: `inst:${inst.id}`,
      name: inst.name,
      shortName: inst.shortName,
      slug: inst.slug,
      type: inst.type,
      sector: inst.sector,
      district: inst.district,
      address: inst.address,
      hasHostel: inst.hasHostel,
      programCount: bundle.programs.length,
      lowestFee: fees.length ? Math.min(...fees) : null,
      highestFee: fees.length ? Math.max(...fees) : null,
      highestClosing: closings.length ? Math.max(...closings) : null,
      maxWaiver,
      acceptedTests: tests,
      detailHref: `/institutes/${inst.slug}`,
      officialUrl: inst.applyUrl,
      campusAddress: campus?.address,
      transitNote: campus?.transitNote,
      lat: campus?.lat,
      lng: campus?.lng,
      mapHref: campus ? `/map?focus=${encodeURIComponent(inst.slug)}` : undefined,
      directionsUrl: campus ? googleMapsDirectionsUrl(campus.lat, campus.lng) : undefined,
    });

    const progBreakdown = progsToUse.slice(0, 10).map((p) => {
      const totalSems = Math.max(2, Math.round((p.durationYears ?? 4) * 2));
      const firstSemTotal = p.semesterFee != null ? p.semesterFee + (p.admissionFee ?? 0) : null;
      const fullDegreeCost =
        p.semesterFee != null ? p.semesterFee * totalSems + (p.admissionFee ?? 0) : null;

      const matchedSchol =
        fscPct !== null
          ? matchScholarships({
              scholarships: bundle.scholarships,
              instituteName: inst.name,
              fscPercentage: fscPct,
              gender,
              semesterFee: p.semesterFee,
            })
          : [];
      const bestWaiver = pickAutomaticMeritScholarship(matchedSchol)?.waiverPercentage ?? 0;
      const conditionalAid = pickConditionalAidNote(matchedSchol);
      const netFee =
        fscPct !== null && p.semesterFee != null
          ? Math.round((p.semesterFee * (100 - bestWaiver)) / 100)
          : null;

      if (fscPct !== null || progsToUse.length <= 4) {
        cards.push({
          kind: "bs_program",
          id: `bs:${p.id}`,
          programId: p.id,
          instituteName: inst.name,
          instituteShortName: inst.shortName,
          instituteSlug: inst.slug,
          instituteType: inst.type,
          sector: inst.sector,
          district: inst.district,
          hasHostel: inst.hasHostel,
          programName: p.name,
          category: p.category,
          durationYears: p.durationYears,
          aggregate: null,
          closingAggregate: p.latestMerit?.closingAggregate ?? null,
          closingLabel: p.latestMerit
            ? `${p.latestMerit.session} · List ${p.latestMerit.listNumber}`
            : null,
          diff: null,
          band: null,
          status: "INFO",
          statusText: fscPct !== null && bestWaiver > 0 ? `${bestWaiver}% Waiver` : "On Record",
          reason: pickAutomaticMeritScholarship(matchedSchol)?.title ?? conditionalAid ?? null,
          semesterFee: p.semesterFee,
          admissionFee: p.admissionFee,
          firstSemesterTotal: firstSemTotal,
          fullDegreeCost,
          bestWaiverPercentage: bestWaiver,
          netSemesterFee: netFee,
          scholarshipTitle: matchedSchol[0]?.title ?? null,
          acceptedTests: [...p.acceptedTests],
          weightageLabel:
            inst.type === "COLLEGE"
              ? "100% Adjusted FSc"
              : `${Math.round(p.matricWeight)}/${Math.round(p.interWeight)}/${Math.round(p.testWeight)}`,
          quotaLabel: "Open Merit",
          detailHref: `/institutes/${inst.slug}/programs/${slugifyProgram(p.name)}`,
          officialUrl: inst.applyUrl,
        });
      }

      return {
        programName: p.name,
        category: p.category,
        durationYears: p.durationYears,
        totalSemesters: totalSems,
        regularSemesterFeePkr: p.semesterFee,
        admissionFeePkr: p.admissionFee,
        firstSemesterTotalPkr: firstSemTotal,
        fullDegreeCostPkr: fullDegreeCost,
        weightage: `${p.matricWeight}/${p.interWeight}/${p.testWeight}`,
        acceptedTests: p.acceptedTests,
        minInterPercentage: p.minInterPercentage,
        requiredGroup: p.requiredGroup,
        latestClosingMerit: p.latestMerit?.closingAggregate ?? null,
        fscPercentEvaluated: fscPct,
        matchedWaiverPercent: bestWaiver,
        netSemesterFeeAfterWaiverPkr: netFee,
        detailHref: `/institutes/${inst.slug}/programs/${slugifyProgram(p.name)}`,
      };
    });

    return {
      name: inst.name,
      shortName: inst.shortName,
      slug: inst.slug,
      type: inst.type,
      sector: inst.sector,
      district: inst.district,
      address: inst.address,
      hasHostel: inst.hasHostel,
      applyUrl: inst.applyUrl,
      tagline: inst.tagline,
      totalPrograms: bundle.programs.length,
      campusLocation: campus ? {
        campusAddress: campus.address,
        transitNote: campus.transitNote,
        areaLabel: campus.areaLabel,
        coordinates: { lat: campus.lat, lng: campus.lng },
        mapHref: `/map?focus=${encodeURIComponent(inst.slug)}`,
        googleMapsDirectionsUrl: googleMapsDirectionsUrl(campus.lat, campus.lng),
      } : null,
      scholarships: bundle.scholarships.map((s) => ({
        title: s.title,
        minFscPercentage: s.minFscPercentage,
        waiverPercentage: s.waiverPercentage,
        applicableGender: s.applicableGender,
        conditions: s.conditions,
      })),
      programmes: progBreakdown,
    };
  });

  if (matchedBundles.length === 0 && matchedProgramsAcross.length > 0) {
    for (const { bundle, program: p } of matchedProgramsAcross.slice(0, 8)) {
      const totalSems = Math.max(2, Math.round((p.durationYears ?? 4) * 2));
      cards.push({
        kind: "bs_program",
        id: `bs:${p.id}`,
        programId: p.id,
        instituteName: bundle.institute.name,
        instituteShortName: bundle.institute.shortName,
        instituteSlug: bundle.institute.slug,
        instituteType: bundle.institute.type,
        sector: bundle.institute.sector,
        district: bundle.institute.district,
        hasHostel: bundle.institute.hasHostel,
        programName: p.name,
        category: p.category,
        durationYears: p.durationYears,
        aggregate: null,
        closingAggregate: p.latestMerit?.closingAggregate ?? null,
        closingLabel: p.latestMerit ? `${p.latestMerit.session} · List ${p.latestMerit.listNumber}` : null,
        diff: null,
        band: null,
        status: "INFO",
        statusText: "On Record",
        reason: null,
        semesterFee: p.semesterFee,
        admissionFee: p.admissionFee,
        firstSemesterTotal: p.semesterFee != null ? p.semesterFee + (p.admissionFee ?? 0) : null,
        fullDegreeCost: p.semesterFee != null ? p.semesterFee * totalSems + (p.admissionFee ?? 0) : null,
        bestWaiverPercentage: 0,
        netSemesterFee: p.semesterFee,
        scholarshipTitle: null,
        acceptedTests: [...p.acceptedTests],
        weightageLabel:
          bundle.institute.type === "COLLEGE"
            ? "100% Adjusted FSc"
            : `${Math.round(p.matricWeight)}/${Math.round(p.interWeight)}/${Math.round(p.testWeight)}`,
        quotaLabel: "Open Merit",
        detailHref: `/institutes/${bundle.institute.slug}/programs/${slugifyProgram(p.name)}`,
        officialUrl: bundle.institute.applyUrl,
      });
    }
  }

  return {
    ledgerMeta: ledger.meta,
    query,
    fscPercentEvaluated: fscPct,
    bsInstitutes: bsDetails,
    fscColleges: matchedFscColleges.slice(0, 3).map((c) => ({
      name: c.name,
      shortName: c.shortName,
      slug: c.slug,
      sector: c.sector,
      district: c.district,
      biseBoard: c.biseBoard,
      gender: c.gender,
      address: c.address,
      hasHostel: c.hasHostel,
      hostelNote: c.hostelNote ?? null,
      applyUrl: c.applyUrl,
      groups: c.groups.map((g) => ({
        name: g.name,
        shift: g.shift,
        firstYearFeePkr: g.firstYearFee.totalForYear,
        secondYearFeePkr: g.secondYearFee.totalForYear,
        twoYearGrandTotalPkr: g.twoYearGrandTotal,
        closingMerit: g.firstYearClosingMerit,
        acceptsSecondYearMigration: g.acceptsSecondYearMigration,
        detailHref: `/fsc-colleges/${c.slug}/${g.slug}`,
      })),
    })),
    cards: cards.slice(0, 8),
  };
}

// ── TOOL 4: compareKpkOptions ───────────────────────────────────────────────

export async function compareKpkOptions(
  slugsOrNames: string[],
  targetField?: string | null,
  ledgerOverride?: LiveLedgerSnapshot,
) {
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const resolvedBundles: InstituteBundle[] = [];
  const seen = new Set<string>();

  for (const raw of slugsOrNames.slice(0, 4)) {
    const alias = resolveSlugAlias(raw);
    const q = raw.toLowerCase().trim();
    const hit =
      (alias ? ledger.institutes.find((b) => b.institute.slug === alias) : null) ??
      ledger.institutes.find((b) => {
        const hay = `${b.institute.slug} ${b.institute.shortName} ${b.institute.name}`.toLowerCase();
        return hay.includes(q);
      });
    if (hit && !seen.has(hit.institute.id)) {
      seen.add(hit.institute.id);
      resolvedBundles.push(hit);
    }
  }

  const fscMatches: FscCollege[] = [];
  for (const raw of slugsOrNames.slice(0, 4)) {
    const fscAlias = resolveFscSlugAlias(raw);
    const q = raw.toLowerCase().trim();
    const hit =
      (fscAlias ? ledger.fscColleges.find((c) => c.slug === fscAlias) : null) ??
      ledger.fscColleges.find((c) => {
        const hay = `${c.slug} ${c.shortName} ${c.name}`.toLowerCase();
        return hay.includes(q);
      });
    if (hit && !fscMatches.some((x) => x.id === hit.id)) {
      fscMatches.push(hit);
    }
  }

  const wantsFscCompare =
    fscMatches.length >= 2 &&
    (resolvedBundles.length < slugsOrNames.length ||
      Boolean(targetField && /fsc|matric|inter|1st|2nd|pre-med|pre-eng|fcs/i.test(targetField)));

  const rows = resolvedBundles.slice(0, 3).map((b) => {
    const fieldProgs = targetField
      ? b.programs.filter((p) => matchesDiscipline(p, targetField))
      : b.programs;
    const progs = fieldProgs.length > 0 ? fieldProgs : b.programs;
    const closings = progs
      .map((p) => p.latestMerit?.closingAggregate)
      .filter((v): v is number => typeof v === "number");
    const fees = progs
      .map((p) => p.semesterFee)
      .filter((v): v is number => typeof v === "number");
    const maxWaiver = b.scholarships.reduce((m, s) => Math.max(m, s.waiverPercentage), 0);
    const tests = Array.from(new Set(progs.flatMap((p) => p.acceptedTests)));

    return {
      slug: b.institute.slug,
      shortName: b.institute.shortName,
      name: b.institute.name,
      sectorLabel:
        b.institute.sector === "SEMI_GOVT"
          ? "Autonomous"
          : b.institute.sector === "PUBLIC"
            ? "Public"
            : "Private",
      district: b.institute.district,
      acceptedTests: tests,
      closingRange:
        closings.length > 0
          ? closings.length === 1 || Math.min(...closings) === Math.max(...closings)
            ? `${Math.max(...closings).toFixed(2)}%`
            : `${Math.min(...closings).toFixed(1)}% – ${Math.max(...closings).toFixed(1)}%`
          : "—",
      semesterFeeRange:
        fees.length > 0
          ? Math.min(...fees) === Math.max(...fees)
            ? `PKR ${Math.min(...fees).toLocaleString("en-US")}`
            : `PKR ${Math.min(...fees).toLocaleString("en-US")} – ${Math.max(...fees).toLocaleString("en-US")}`
          : "—",
      maxWaiver,
      hasHostel: b.institute.hasHostel,
      detailHref: `/institutes/${b.institute.slug}`,
      officialUrl: b.institute.applyUrl,
    };
  });

  const fscTrack = targetField ? normalizeFscTrack(targetField) : null;
  const fscRows = fscMatches.slice(0, 3).map((c) => {
    const trackGroups = fscTrack ? c.groups.filter((g) => g.track === fscTrack) : c.groups;
    const groupsToUse = trackGroups.length > 0 ? trackGroups : c.groups;
    const min1 = Math.min(...groupsToUse.map((g) => g.firstYearFee.totalForYear));
    const max1 = Math.max(...groupsToUse.map((g) => g.firstYearFee.totalForYear));
    const closingVals = groupsToUse
      .map((g) => g.firstYearClosingMeritPercent)
      .filter((v): v is number => typeof v === "number");
    const maxW = Math.max(0, ...groupsToUse.flatMap((g) => g.matricScholarships.map((s) => s.waiverPercent)));
    const firstGroup = groupsToUse[0]!;
    return {
      slug: c.slug,
      shortName: c.shortName,
      name: c.name,
      sectorLabel:
        c.sector === "PUBLIC_HED"
          ? "HED Public"
          : c.sector === "AUTONOMOUS"
            ? "Autonomous"
            : "Private",
      district: c.district,
      acceptedTests: [`Direct Matric Merit (${c.biseBoard})`],
      closingRange:
        closingVals.length > 0
          ? closingVals.length === 1 || Math.min(...closingVals) === Math.max(...closingVals)
            ? `${Math.max(...closingVals).toFixed(2)}%`
            : `${Math.min(...closingVals).toFixed(1)}% – ${Math.max(...closingVals).toFixed(1)}%`
          : firstGroup.firstYearClosingMerit,
      semesterFeeRange:
        min1 === max1
          ? `PKR ${min1.toLocaleString("en-US")}/yr`
          : `PKR ${min1.toLocaleString("en-US")} – ${max1.toLocaleString("en-US")}/yr`,
      maxWaiver: maxW,
      hasHostel: c.hasHostel,
      detailHref: `/fsc-colleges/${c.slug}/${firstGroup.slug}`,
      officialUrl: c.applyUrl,
    };
  });

  const activeRows = wantsFscCompare ? fscRows : rows;
  const compareHref =
    !wantsFscCompare && rows.length >= 2
      ? `/compare?inst=${encodeURIComponent(rows.map((r) => r.slug).join(","))}`
      : wantsFscCompare
        ? "/fsc-colleges"
        : "/compare";

  const card: AdvisorCompareCard | null =
    activeRows.length >= 2
      ? {
          kind: "compare",
          id: `compare:${activeRows.map((r) => r.slug).join("-")}`,
          compareHref,
          targetField: targetField ?? null,
          rows: activeRows,
        }
      : null;

  return {
    ledgerMeta: ledger.meta,
    targetField: targetField ?? null,
    compareHref,
    bsComparison: rows,
    fscComparison: fscMatches.slice(0, 3).map((c) => {
      const min1 = Math.min(...c.groups.map((g) => g.firstYearFee.totalForYear));
      const max1 = Math.max(...c.groups.map((g) => g.firstYearFee.totalForYear));
      const maxW = Math.max(
        0,
        ...c.groups.flatMap((g) => g.matricScholarships.map((s) => s.waiverPercent)),
      );
      return {
        slug: c.slug,
        shortName: c.shortName,
        name: c.name,
        sector: c.sector,
        district: c.district,
        biseBoard: c.biseBoard,
        gender: c.gender,
        firstYearFeeRangePkr: `${min1} – ${max1}`,
        maxMatricWaiverPercent: maxW,
        hasHostel: c.hasHostel,
        groups: c.groups.slice(0, 4).map((g) => ({
          name: g.name,
          closingMerit: g.firstYearClosingMerit,
          firstYearFeePkr: g.firstYearFee.totalForYear,
          twoYearTotalPkr: g.twoYearGrandTotal,
          detailHref: `/fsc-colleges/${c.slug}/${g.slug}`,
        })),
      };
    }),
    cards: card ? [card] : [],
  };
}

// ── TOOL 5: getDeadlinesAndTestSchedule ─────────────────────────────────────

export async function getDeadlinesAndTestSchedule(
  query: string = "",
  ledgerOverride?: LiveLedgerSnapshot,
) {
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const now = new Date();
  const bundleById = new Map(ledger.institutes.map((b) => [b.institute.id, b]));
  const q = query.toLowerCase().trim();
  const aliasSlug = q ? resolveSlugAlias(q) : null;

  const resolvedTests = ledger.entranceTests.map((t) => resolveEntranceTest(t, now));
  const resolvedCycles = ledger.admissionCycles
    .map((c) => {
      const bundle = bundleById.get(c.instituteId);
      return bundle ? resolveCycle(c, bundle, now) : null;
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const matchingTests = q
    ? resolvedTests.filter((t) => {
        const hay = `${t.testCode} ${t.title} ${t.conductingBody} ${t.acceptedByInstitutes}`.toLowerCase();
        if (/etea/.test(q) && t.testCode === "ETEA_ENGG") return true;
        if (/kmu|cat|mdcat/.test(q) && t.testCode === "KMU_CAT") return true;
        if (/nat|nts/.test(q) && t.testCode === "NTS_NAT") return true;
        if (/fast/.test(q) && t.testCode === "FAST_NU") return true;
        if (/giki/.test(q) && t.testCode === "GIKI_TEST") return true;
        if (/hed|ocas|college/.test(q) && t.testCode === "HED_BS_PORTAL") return true;
        if (/all|test|deadline|schedule|spring|fall|2027|intake/.test(q)) return true;
        return hay.includes(q);
      })
    : resolvedTests;

  const matchingCycles = q
    ? resolvedCycles.filter((c) => {
        if (aliasSlug && c.instituteSlug === aliasSlug) return true;
        if (/spring/.test(q)) return c.offersSpringIntake;
        if (/all|deadline|cycle|intake|fall|2027/.test(q)) return true;
        const hay = `${c.instituteName} ${c.instituteSlug} ${c.instituteDistrict} ${c.intakeSession}`.toLowerCase();
        return q
          .split(/\s+/)
          .filter((t) => !/deadline|admission|date|schedule|when|open|2027|2026/.test(t))
          .some((tok) => hay.includes(tok));
      })
    : resolvedCycles;

  const testList = (matchingTests.length > 0 ? matchingTests : resolvedTests).slice(0, 6);
  const cycleList = (matchingCycles.length > 0 ? matchingCycles : resolvedCycles.filter((c) => c.offersSpringIntake)).slice(0, 6);

  const cards: AdvisorDeadlineCard[] = [
    ...testList.slice(0, 4).map<AdvisorDeadlineCard>((t) => ({
      kind: "deadline",
      id: `dl-test:${t.id}`,
      category: "ENTRANCE_TEST",
      title: t.title,
      conductingOrDistrict: t.conductingBody,
      sessionLabel: t.sessionLabel,
      status: t.status,
      statusLabel: statusLabel(t.status),
      daysLeft: t.daysLeft,
      closesAtText: t.registrationClosesAt ? formatPktDate(t.registrationClosesAt) : null,
      typicalWindow: t.typicalScheduleWindow,
      lastVerifiedText: formatPktDate(t.lastVerifiedAt),
      detailHref: "/deadlines?tab=tests",
      officialUrl: t.officialUrl,
    })),
    ...cycleList.slice(0, 4).map<AdvisorDeadlineCard>((c) => ({
      kind: "deadline",
      id: `dl-cycle:${c.id}`,
      category: "ADMISSION_CYCLE",
      title: `${c.instituteName} — ${c.intakeSession}`,
      conductingOrDistrict: c.instituteDistrict,
      sessionLabel: c.offersSpringIntake ? "Fall + Spring Intake" : "Fall Intake",
      status: c.status,
      statusLabel: statusLabel(c.status),
      daysLeft: c.daysLeft,
      closesAtText: c.closesAt ? formatPktDate(c.closesAt) : null,
      typicalWindow: c.typicalAnnualWindow,
      lastVerifiedText: formatPktDate(c.lastVerifiedAt),
      detailHref: `/institutes/${c.instituteSlug}`,
      officialUrl: c.officialPortalUrl,
    })),
  ].slice(0, 6);

  return {
    ledgerMeta: ledger.meta,
    checkedAtPkt: ledger.meta.syncedAtPkt,
    pktDate: pktDateKey(now),
    zeroFakeDatesPolicy:
      "Exact calendar dates are shown ONLY when isOfficialVerified is true from an official notice. Unannounced portals stay marked Awaiting official notice with their typical annual window.",
    entranceTests: testList.map((t) => ({
      testCode: t.testCode,
      title: t.title,
      status: t.status,
      statusLabel: statusLabel(t.status),
      registrationClosesAt: t.registrationClosesAt ? formatPktDate(t.registrationClosesAt) : null,
      testDate: t.testDate ? formatPktDate(t.testDate) : null,
      typicalScheduleWindow: t.typicalScheduleWindow,
      acceptedByInstitutes: t.acceptedByInstitutes,
      officialUrl: t.officialUrl,
    })),
    admissionCycles: cycleList.map((c) => ({
      instituteName: c.instituteName,
      instituteSlug: c.instituteSlug,
      district: c.instituteDistrict,
      intakeSession: c.intakeSession,
      offersSpringIntake: c.offersSpringIntake,
      status: c.status,
      statusLabel: statusLabel(c.status),
      closesAt: c.closesAt ? formatPktDate(c.closesAt) : null,
      typicalAnnualWindow: c.typicalAnnualWindow,
      officialPortalUrl: c.officialPortalUrl,
    })),
    disciplinesAvailable: DISCIPLINES.map((d) => ({ slug: d.slug, name: d.shortName })),
    cards,
  };
}

export interface PastPaperLookupResult {
  source: "dataset";
  summary: string;
  cards: Array<{
    type: "past_paper";
    title: string;
    detailHref: string;
    testCode: string | null;
    year: number;
    totalMcqs: number;
    durationMinutes: number;
    negativeMarking: string;
    sections: Array<{ subject: string; mcqs: number; marks: number }>;
  }>;
}

export async function lookupPastPaperBlueprints(query: string): Promise<PastPaperLookupResult> {
  const { PAST_PAPER_BLUEPRINTS } = await import("@/data/kpk-past-papers");
  const q = query.toLowerCase();
  const wantsNegative = /\bnegative\b/.test(q);
  const wantsKmu = /\b(kmu|kmu[-\s]*cat|nursing|allied health)\b/.test(q);
  const wantsEtea = /\b(etea|engineering\s+test)\b/.test(q);
  const wantsMdcat = /\bmdcat\b/.test(q);
  const wantsNts = /\b(nts|nat|nat-?ie|nat-?ics|nat-?im|nat-?icom)\b/.test(q);
  const wantsFast = /\b(fast|nuces|nu test)\b/.test(q);
  const wantsGiki = /\bgiki\b/.test(q);
  const wantsUop = /\b(uop|university of peshawar)\b/.test(q);
  const wantsIcp = /\b(icp|islamia college)\b/.test(q);
  const wantsAup = /\b(aup|agriculture university)\b/.test(q);
  const wantsAwkum = /\bawkum\b/.test(q);
  const wantsBise = /\b(bise|board|hssc|matric|ssc|slo)\b/.test(q);

  const hasSpecific = wantsKmu || wantsEtea || wantsMdcat || wantsNts || wantsFast || wantsGiki || wantsUop || wantsIcp || wantsAup || wantsAwkum || wantsBise;

  let matches = PAST_PAPER_BLUEPRINTS.filter((p) => {
    if (wantsKmu && p.testCode === "KMU-CAT") return true;
    if (wantsEtea && p.testCode === "ETEA") return true;
    if (wantsMdcat && p.testCode === "MDCAT") return true;
    if (wantsNts && p.testCode === "NTS-NAT") return true;
    if (wantsFast && /fast|nuces/.test(p.slug)) return true;
    if (wantsGiki && /giki/.test(p.slug)) return true;
    if (wantsUop && /uop|university-of-peshawar/.test(p.slug)) return true;
    if (wantsIcp && /icp|islamia|edwardes/.test(p.slug)) return true;
    if (wantsAup && /aup|agriculture/.test(p.slug)) return true;
    if (wantsAwkum && /awkum/.test(p.slug)) return true;
    if (wantsBise && (p.kind === "BISE_BOARD" || p.kind === "SCHOLARSHIP_TEST")) return true;
    if (hasSpecific) return false;
    const hay = `${p.title} ${p.slug} ${p.testCode ?? ""} ${p.track}`.toLowerCase();
    return q.split(/[^a-z0-9]+/).filter((t) => t.length > 3).some((t) => hay.includes(t));
  });
  if (matches.length === 0) matches = PAST_PAPER_BLUEPRINTS.slice(0, 6);

  const top = matches.slice(0, 8);
  const lines = top.map((p) => {
    const dist = p.sections.filter((s) => s.mcqs > 0).map((s) => `${s.subject} ${s.mcqs}`).join(", ");
    return `- ${p.title} (${p.year}): ${p.totalMcqs > 0 ? `${p.totalMcqs} MCQs / ${p.totalMarks} marks` : `${p.totalMarks} marks`}, ${p.durationMinutes} min, negative marking: ${p.negativeMarking}. Distribution: ${dist}. Link: /past-papers/${p.slug}`;
  });
  const summary = `Past paper blueprints (verified pattern data, ${top.length} shown):\n${lines.join("\n")}${wantsNegative ? "\nNote: Negative marking varies by test (e.g. FAST-NU applies negative marking; ETEA/KMU-CAT/NTS NAT typically no negative marking — always verify current year policy)." : ""}`;

  return {
    source: "dataset",
    summary,
    cards: top.map((p) => ({
      type: "past_paper" as const,
      title: p.title,
      detailHref: `/past-papers/${p.slug}`,
      testCode: p.testCode,
      year: p.year,
      totalMcqs: p.totalMcqs,
      durationMinutes: p.durationMinutes,
      negativeMarking: p.negativeMarking,
      sections: p.sections.map((s) => ({ subject: s.subject, mcqs: s.mcqs, marks: s.marks })),
    })),
  };
}

export async function lookupCampusLocation(query: string, ledgerOverride?: LiveLedgerSnapshot) {
  const { getCampusCoordinate, googleMapsDirectionsUrl } = await import("@/data/kpk-campus-coordinates");
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const q = query.toLowerCase();
  const inst = ledger.institutes.find((b) => q.includes(b.institute.slug) || q.includes(b.institute.shortName.toLowerCase()) || q.includes(b.institute.name.toLowerCase()));
  if (!inst) return { source: "dataset" as const, summary: "Institute not found for location lookup. Ask with institute name (e.g. UET Peshawar, CECOS, GIKI).", cards: [] };
  const c = getCampusCoordinate(inst.institute.slug);
  if (!c) return { source: "dataset" as const, summary: `Campus coordinates not published for ${inst.institute.name} in the verified ledger. Official portal: ${inst.institute.applyUrl}`, cards: [] };
  const directions = googleMapsDirectionsUrl(c.lat, c.lng);
  return {
    source: "dataset" as const,
    summary: `${inst.institute.name} campus: ${c.address}. Transit: ${c.transitNote}. Map: /map?focus=${inst.institute.slug}. Directions: ${directions}`,
    cards: [{ type: "campus_location" as const, title: inst.institute.name, detailHref: `/map?focus=${inst.institute.slug}`, directionsUrl: directions, address: c.address, transitNote: c.transitNote, lat: c.lat, lng: c.lng }],
  };
}
