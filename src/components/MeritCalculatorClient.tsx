"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, Calculator, ChevronDown, Database, Loader2, RotateCcw, Search, ShieldCheck, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";

import { calculateMeritAction } from "@/app/actions/merit";
import { MeritResultCard } from "@/components/MeritResultCard";
import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { ProToggle } from "@/components/ui/ProToggle";
import { useShortlist } from "@/context/ShortlistContext";
import { openAdvisorDrawer } from "@/lib/advisor/events";
import { cn, formatPercent, formatPkr } from "@/lib/format";
import { KPK_BISE_BOARDS, type FscCollege, type FscGroupName } from "@/data/kpk-fsc-colleges";
import {
  QUOTA_META,
  QUOTA_OPTIONS,
  TEST_DEFINITIONS,
  TEST_TYPE_LABELS,
  analyzeMerit,
  validateStudentMarks,
  type MeritAnalysis,
  type QuotaOption,
  type TestScoreEntry,
} from "@/lib/merit-engine";
import {
  STUDY_GROUPS,
  type DataSource,
  type Gender,
  type InstituteBundle,
  type StudyGroup,
  type TestType,
} from "@/lib/types";

interface FormState {
  matricMarks: string;
  matricTotal: string;
  fscMarks: string;
  fscTotal: string;
  studyGroup: StudyGroup;
  testType: TestType;
  testObtained: string;
  testTotal: string;
  gender: Gender;
  isHafiz: boolean;
  gapYears: number;
  quota: QuotaOption;
}

interface ExtraTestState { testType: TestType; obtained: string; total: string; }

const DEFAULT_FORM: FormState = {
  matricMarks: "972",
  matricTotal: "1200",
  fscMarks: "988",
  fscTotal: "1200",
  studyGroup: "Pre-Engineering",
  testType: "ETEA_ENGG",
  testObtained: "72",
  testTotal: "100",
  gender: "MALE",
  isHafiz: false,
  gapYears: 0,
  quota: "OPEN_MERIT",
};

const PRESETS: Array<{ id: string; label: string; patch: Partial<FormState>; extraTests?: ExtraTestState[]; multi?: boolean }> = [
  { id: "eng", label: "Pre-Engg 91% · ETEA + NAT", patch: { matricMarks: "1001", fscMarks: "1001", studyGroup: "Pre-Engineering", testType: "ETEA_ENGG", testObtained: "156", testTotal: "200", gender: "MALE", isHafiz: false, gapYears: 0 }, extraTests: [{ testType: "NTS_NAT", obtained: "82", total: "100" }], multi: true },
  { id: "med", label: "Pre-Medical 89% · KMU-CAT 78 + MDCAT 162/200", patch: { matricMarks: "979", fscMarks: "979", studyGroup: "Pre-Medical", testType: "KMU_CAT", testObtained: "78", testTotal: "100", gender: "FEMALE", isHafiz: false, gapYears: 0 }, extraTests: [{ testType: "MDCAT", obtained: "162", total: "200" }], multi: true },
  { id: "cs", label: "ICS 78% · FAST-NU + NAT", patch: { matricMarks: "880", fscMarks: "858", studyGroup: "ICS", testType: "FAST_NU", testObtained: "68", testTotal: "100", gender: "MALE", isHafiz: false, gapYears: 0 }, extraTests: [{ testType: "NTS_NAT", obtained: "74", total: "100" }], multi: true },
  { id: "hed", label: "HED Direct FSc · Hafiz-e-Quran", patch: { matricMarks: "840", fscMarks: "902", studyGroup: "Pre-Engineering", testType: "DIRECT_HED_FSC", testObtained: "", testTotal: "1100", isHafiz: true, gapYears: 0, gender: "MALE" } },
];

type ModeFilter = "ALL" | "UNIVERSITY" | "COLLEGE";
type ChanceFilter = "ALL" | "ELIGIBLE" | "SAFE_MATCH" | "COMPETITIVE" | "LOW_CHANCE" | "UNRATED" | "INELIGIBLE";
type SortBy = "CHANCE" | "FEE_AFTER_WAIVER" | "AGGREGATE" | "CLOSING_LOW";

function toNumber(value: string): number { return value.trim() === "" ? Number.NaN : Number(value); }

function primaryTestEntry(form: FormState): TestScoreEntry[] {
  if (form.testType === "NONE" || form.testType === "DIRECT_HED_FSC") return [];
  const obtained = toNumber(form.testObtained);
  const total = form.testTotal.trim() === "" ? 100 : toNumber(form.testTotal);
  if (!Number.isFinite(obtained) || !Number.isFinite(total) || total <= 0) return [];
  return [{ testType: form.testType, obtained, total }];
}

function toPayload(form: FormState, extraTests: ExtraTestState[]) {
  const extras: TestScoreEntry[] = extraTests
    .map((t) => ({ testType: t.testType, obtained: toNumber(t.obtained), total: t.total.trim() === "" ? 100 : toNumber(t.total) }))
    .filter((t) => Number.isFinite(t.obtained) && Number.isFinite(t.total) && t.total > 0 && t.testType !== "NONE" && t.testType !== "DIRECT_HED_FSC");
  const tests = [...primaryTestEntry(form), ...extras];
  const primary = tests[0];
  return {
    matricMarks: toNumber(form.matricMarks),
    matricTotal: form.matricTotal.trim() === "" ? 1100 : toNumber(form.matricTotal),
    fscMarks: toNumber(form.fscMarks),
    fscTotal: form.fscTotal.trim() === "" ? 1100 : toNumber(form.fscTotal),
    studyGroup: form.studyGroup,
    testType: primary ? primary.testType : form.testType,
    testScore: primary ? null : (form.testObtained.trim() === "" ? null : toNumber(form.testObtained)),
    testObtained: primary ? primary.obtained : null,
    testTotal: primary ? primary.total : null,
    tests,
    gender: form.gender,
    isHafiz: form.isHafiz,
    gapYears: form.gapYears,
    quota: form.quota,
  };
}

export interface MeritCalculatorClientProps {
  bundles: readonly InstituteBundle[];
  fscColleges: readonly FscCollege[];
  source: DataSource;
  programCount?: number;
}

type HeroRouteId = "ALL" | "eng" | "med" | "nat" | "hed";

interface HeroRouteDef {
  id: Exclude<HeroRouteId, "ALL">;
  label: string;
  tests: TestType[];
  mode: ModeFilter;
  conductingBody: string;
  threshold: string;
  formulaLabel: string;
  weights: { ssc: number; hssc: number; test: number };
}

const HERO_ROUTES: readonly HeroRouteDef[] = [
  {
    id: "eng",
    label: "ETEA Engineering",
    tests: ["ETEA_ENGG"],
    mode: "UNIVERSITY",
    conductingBody: "ETEA KP · UET & Engineering Seats",
    threshold: "Min 60% FSc (Pre-Engg / ICS)",
    formulaLabel: "10% SSC · 40% HSSC · 50% ETEA",
    weights: { ssc: 10, hssc: 40, test: 50 },
  },
  {
    id: "med",
    label: "KMU-CAT & MDCAT",
    tests: ["KMU_CAT", "MDCAT"],
    mode: "UNIVERSITY",
    conductingBody: "KMU Peshawar / PMDC",
    threshold: "Min 50–60% FSc (Pre-Medical)",
    formulaLabel: "10% SSC · 40% HSSC · 50% KMU-CAT",
    weights: { ssc: 10, hssc: 40, test: 50 },
  },
  {
    id: "nat",
    label: "NTS NAT / FAST / GIKI",
    tests: ["NTS_NAT", "FAST_NU", "GIKI_TEST", "UNI_INTERNAL"],
    mode: "UNIVERSITY",
    conductingBody: "NTS / FAST-NU / GIKI / Univ. Tests",
    threshold: "Min 50% FSc / ICS (60% Engg)",
    formulaLabel: "10% SSC · 40% HSSC · 50% Test",
    weights: { ssc: 10, hssc: 40, test: 50 },
  },
  {
    id: "hed",
    label: "Direct FSc (Colleges)",
    tests: ["DIRECT_HED_FSC"],
    mode: "COLLEGE",
    conductingBody: "HED KPK (OCAS) & Autonomous",
    threshold: "+20 Hafiz · −10 / Gap Year",
    formulaLabel: "100% Adjusted FSc (No Test)",
    weights: { ssc: 0, hssc: 100, test: 0 },
  },
];

export function MeritCalculatorClient({ bundles, fscColleges, source, programCount: programCountProp }: MeritCalculatorClientProps) {
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [extraTests, setExtraTests] = useState<ExtraTestState[]>([]);
  const [multiTests, setMultiTests] = useState(false);
  const [modeFilter, setModeFilter] = useState<ModeFilter>("ALL");
  const [chanceFilter, setChanceFilter] = useState<ChanceFilter>("ALL");
  const [onlyScholarship, setOnlyScholarship] = useState(false);
  const [aidFilter, setAidFilter] = useState<"ALL" | "MERIT_WAIVER" | "NEED_BASED" | "PEEF_KPK" | "EX_FATA">("ALL");
  const [includePrivateUniversities, setIncludePrivateUniversities] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [districtFilter, setDistrictFilter] = useState<string>("ALL");
  const [sortBy, setSortBy] = useState<SortBy>("CHANCE");
  const [query, setQuery] = useState("");
  const [activeHero, setActiveHero] = useState<HeroRouteId>("ALL");
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [serverResult, setServerResult] = useState<{ analysis: MeritAnalysis; source: DataSource; verifiedAt: string } | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState(false);
  const { saveSnapshot } = useShortlist();

  type Track = "BS" | "FSC_YEAR1" | "FSC_YEAR2";
  type BsFscMode = "COMPLETE" | "PART1";
  const [track, setTrack] = useState<Track>("BS");
  const [bsFscMode, setBsFscMode] = useState<BsFscMode>("COMPLETE");
  // FSc Year 1 admission (matric based)
  const [fsc1MatricMarks, setFsc1MatricMarks] = useState("950");
  const [fsc1MatricTotal, setFsc1MatricTotal] = useState("1100");
  const [fsc1Group, setFsc1Group] = useState<FscGroupName>("FSc Pre-Medical");
  const [fsc1Gender, setFsc1Gender] = useState<"MALE" | "FEMALE">("MALE");
  const [fsc1Board, setFsc1Board] = useState<string>("ALL");
  // FSc Year 2 migration / Part-I scholarship (Part-I marks based)
  const [fsc2Marks, setFsc2Marks] = useState("510");
  const [fsc2Total, setFsc2Total] = useState("600");
  const [fsc2Group, setFsc2Group] = useState<FscGroupName>("FSc Pre-Medical");
  const [fsc2Gender, setFsc2Gender] = useState<"MALE" | "FEMALE">("MALE");
  const [fsc2Board, setFsc2Board] = useState<string>("ALL");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const p = new URLSearchParams(window.location.search);
    if (p.size === 0) return;
    const mode = p.get("mode");
    if (mode === "fsc") {
      // One-time hydration from deep-link query parameters.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setTrack("FSC_YEAR1");
      const collegeSlug = p.get("college");
      if (collegeSlug) {
        const college = fscColleges.find((c) => c.slug === collegeSlug);
        if (college) {
          setFsc1Board(college.biseBoard);
          if (college.gender === "GIRLS") setFsc1Gender("FEMALE");
          if (college.gender === "BOYS") setFsc1Gender("MALE");
          // if college has a single dominant group, preselect it
          const g = college.groups[0];
          if (g) {
            const name = g.track === "PRE_MEDICAL" ? "FSc Pre-Medical" : g.track === "PRE_ENGINEERING" ? "FSc Pre-Engineering" : g.track === "FCS" ? "FCS (Computer Science)" : "FA Humanities";
            setFsc1Group(name as FscGroupName);
            setFsc2Group(name as FscGroupName);
            setFsc2Board(college.biseBoard);
            if (college.gender === "GIRLS") setFsc2Gender("FEMALE");
            if (college.gender === "BOYS") setFsc2Gender("MALE");
          }
        }
      }
      return;
    }
    const patch: Partial<FormState> = {};
    const get = (k: string) => p.get(k);
    if (get("matric")) patch.matricMarks = get("matric")!;
    if (get("matricTotal")) patch.matricTotal = get("matricTotal")!;
    if (get("fsc")) patch.fscMarks = get("fsc")!;
    if (get("fscTotal")) patch.fscTotal = get("fscTotal")!;
    if (get("group")) patch.studyGroup = get("group") as StudyGroup;
    if (get("gender") === "MALE" || get("gender") === "FEMALE") patch.gender = get("gender") as Gender;
    if (get("test")) patch.testType = get("test") as TestType;
    if (get("testObtained")) patch.testObtained = get("testObtained")!;
    if (get("testTotal")) patch.testTotal = get("testTotal")!;
    if (get("hafiz") === "1") patch.isHafiz = true;
    if (get("gap")) patch.gapYears = Number(get("gap"));
    const q = get("quota");
    if (q && (QUOTA_OPTIONS as readonly string[]).includes(q)) patch.quota = q as QuotaOption;
    if (Object.keys(patch).length > 0) setForm((prev) => ({ ...prev, ...patch }));
  }, [fscColleges]);

  async function copyShareLink() {
    const p = new URLSearchParams();
    p.set("matric", form.matricMarks); p.set("matricTotal", form.matricTotal);
    p.set("fsc", form.fscMarks); p.set("fscTotal", form.fscTotal);
    p.set("group", form.studyGroup); p.set("gender", form.gender);
    p.set("test", form.testType); p.set("testObtained", form.testObtained); p.set("testTotal", form.testTotal);
    p.set("hafiz", form.isHafiz ? "1" : "0"); p.set("gap", String(form.gapYears));
    p.set("quota", form.quota);
    const url = `${window.location.origin}${window.location.pathname}?${p.toString()}`;
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  const filteredBundles = useMemo(
    () => includePrivateUniversities ? bundles : bundles.filter((b) => b.institute.sector !== "PRIVATE"),
    [bundles, includePrivateUniversities],
  );

  const payload = useMemo(() => toPayload(form, multiTests ? extraTests : []), [form, extraTests, multiTests]);
  const validation = useMemo(() => validateStudentMarks(payload), [payload]);
  const liveAnalysis = useMemo<MeritAnalysis | null>(
    () => (validation.success && validation.data ? analyzeMerit(validation.data, filteredBundles) : null),
    [validation, filteredBundles],
  );
  const analysis = serverResult?.analysis ?? liveAnalysis;

  useEffect(() => {
    if (!validation.success || !validation.data) return;
    const v = validation.data;
    const matricPct = v.matricTotal > 0 ? (v.matricMarks / v.matricTotal) * 100 : 0;
    const fscPct = v.fscTotal > 0 ? (v.fscMarks / v.fscTotal) * 100 : 0;
    const primary = (v.tests ?? [])[0];
    const testScoreLabel = primary
      ? `${TEST_TYPE_LABELS[primary.testType] ?? primary.testType} ${primary.obtained}/${primary.total} (${((primary.obtained / primary.total) * 100).toFixed(2)}%)`
      : (v.testType === "DIRECT_HED_FSC" ? "Direct FSc Merit (No Test)" : "Not provided");
    saveSnapshot({
      updatedAt: new Date().toISOString(),
      matricMarks: v.matricMarks,
      matricTotal: v.matricTotal,
      fscMarks: v.fscMarks,
      fscTotal: v.fscTotal,
      matricPercent: matricPct,
      fscPercent: fscPct,
      studyGroup: v.studyGroup,
      gender: v.gender,
      testLabel: primary ? (TEST_TYPE_LABELS[primary.testType] ?? primary.testType) : (v.testType === "DIRECT_HED_FSC" ? "Direct FSc Merit" : "No test"),
      testScoreLabel,
      isHafiz: v.isHafiz,
      gapYears: v.gapYears,
      quotaLabel: QUOTA_META[((v as unknown as { quota?: QuotaOption }).quota ?? "OPEN_MERIT") as QuotaOption]?.label ?? "Open Merit (All KPK)",
    });
  }, [validation, saveSnapshot]);

  const categories = useMemo(() => {
    const s = new Set<string>();
    analysis?.evaluations.forEach((e) => s.add(e.category));
    return ["ALL", ...Array.from(s).sort()];
  }, [analysis]);
  const districts = useMemo(() => {
    const s = new Set<string>();
    analysis?.evaluations.forEach((e) => s.add(e.district));
    return ["ALL", ...Array.from(s).sort()];
  }, [analysis]);

  const evaluations = useMemo(() => {
    if (!analysis) return [];
    let list = analysis.evaluations.filter((e) => {
      if (!includePrivateUniversities && e.sector === "PRIVATE") return false;
      if (modeFilter !== "ALL" && e.instituteType !== modeFilter) return false;
      if (activeHero === "eng" && !e.acceptedTests.some((t) => /etea/i.test(t))) return false;
      if (activeHero === "med" && !e.acceptedTests.some((t) => /kmu/i.test(t)) && !/(nursing|dpt|pharm|medical|dental|anesthesia|radiology|cardiology|biotech)/i.test(e.programName)) return false;
      if (activeHero === "nat" && (e.instituteType !== "UNIVERSITY" || e.breakdown.weights.test <= 0 || e.acceptedTests.every((t) => /etea|kmu/i.test(t)))) return false;
      if (activeHero === "hed" && e.instituteType !== "COLLEGE") return false;
      if (onlyScholarship && e.scholarships.length === 0) return false;
      if (aidFilter !== "ALL") {
        const has = e.scholarships.some((s) => {
          const hay = `${s.title} ${s.conditions ?? ""}`.toLowerCase();
          if (aidFilter === "MERIT_WAIVER") return s.minFscPercentage !== null && !/need|ehsaas|bisp|peef|fata|merged district/i.test(hay);
          if (aidFilter === "NEED_BASED") return /need|ehsaas|bisp|hafiz|orphan|deserving|financial/i.test(hay) || s.minFscPercentage === null;
          if (aidFilter === "PEEF_KPK") return /peef|endowment/.test(hay);
          if (aidFilter === "EX_FATA") return /fata|ex-?fata|merged district|newly merged|nmd/.test(hay);
          return true;
        });
        if (!has) return false;
      }
      if (chanceFilter === "ELIGIBLE" && !e.isEligible) return false;
      if (chanceFilter === "INELIGIBLE" && e.isEligible) return false;
      if (chanceFilter === "SAFE_MATCH" || chanceFilter === "COMPETITIVE" || chanceFilter === "LOW_CHANCE" || chanceFilter === "UNRATED") {
        if (e.status !== chanceFilter) return false;
      }
      if (categoryFilter !== "ALL" && e.category !== categoryFilter) return false;
      if (districtFilter !== "ALL" && e.district !== districtFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${e.programName} ${e.instituteName} ${e.instituteShortName} ${e.district} ${e.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    list = [...list].sort((a, b) => {
      if (sortBy === "FEE_AFTER_WAIVER") return (a.estimatedFeeAfterWaiver ?? a.semesterFee ?? 9e9) - (b.estimatedFeeAfterWaiver ?? b.semesterFee ?? 9e9) || b.aggregate - a.aggregate;
      if (sortBy === "AGGREGATE") return b.aggregate - a.aggregate;
      if (sortBy === "CLOSING_LOW") return (a.closingAggregate ?? 999) - (b.closingAggregate ?? 999) || b.aggregate - a.aggregate;
      // CHANCE default
      if (a.isEligible !== b.isEligible) return a.isEligible ? -1 : 1;
      const rank: Record<string, number> = { SAFE_MATCH: 0, COMPETITIVE: 1, LOW_CHANCE: 2, UNRATED: 3, INELIGIBLE: 4 };
      return (rank[a.status] ?? 9) - (rank[b.status] ?? 9) || (b.diff ?? -999) - (a.diff ?? -999) || b.aggregate - a.aggregate;
    });
    return list;
  }, [analysis, modeFilter, chanceFilter, onlyScholarship, aidFilter, includePrivateUniversities, categoryFilter, districtFilter, query, sortBy, activeHero]);

  const displayStats = useMemo(() => {
    const total = evaluations.length;
    const eligible = evaluations.filter((e) => e.isEligible);
    const safeMatches = eligible.filter((e) => e.status === "SAFE_MATCH").length;
    const competitive = eligible.filter((e) => e.status === "COMPETITIVE").length;
    const lowChance = eligible.filter((e) => e.status === "LOW_CHANCE").length;
    const unrated = eligible.filter((e) => e.status === "UNRATED").length;
    const ineligible = total - eligible.length;
    const scholarshipsMatched = eligible.filter((e) => e.scholarships.length > 0).length;
    const bestWaiverPercentage = eligible.reduce((m, e) => Math.max(m, e.bestWaiverPercentage), 0);
    return { total, eligible: eligible.length, safeMatches, competitive, lowChance, unrated, ineligible, scholarshipsMatched, bestWaiverPercentage };
  }, [evaluations]);

  const visibleEvaluations = showAll ? evaluations : evaluations.slice(0, 8);

  function update(patch: Partial<FormState>) {
    setForm((p) => ({ ...p, ...patch }));
    setServerResult(null);
    setServerError(null);
  }
  function reset() {
    setForm(DEFAULT_FORM); setExtraTests([]); setMultiTests(false); setServerResult(null); setServerError(null);
    setChanceFilter("ALL"); setModeFilter("ALL"); setActiveHero("ALL"); setCategoryFilter("ALL"); setDistrictFilter("ALL"); setQuery(""); setShowAll(false); setCompareIds([]);
  }
  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);
    startTransition(async () => {
      const result = await calculateMeritAction(toPayload(form, multiTests ? extraTests : []));
      if (result.ok) setServerResult({ analysis: result.analysis, source: result.source, verifiedAt: result.verifiedAt });
      else setServerError(Object.values(result.errors)[0] ?? "Please review the highlighted fields.");
    });
  }

  function toggleCompare(programId: string) {
    setCompareIds((prev) => prev.includes(programId) ? prev.filter((id) => id !== programId) : (prev.length >= 3 ? [...prev.slice(1), programId] : [...prev, programId]));
  }

  const compareUrl = useMemo(() => {
    const slugs = compareIds
      .map((id) => analysis?.evaluations.find((e) => e.programId === id)?.instituteSlug)
      .filter((v, i, a): v is string => Boolean(v) && a.indexOf(v) === i)
      .slice(0, 3);
    return slugs.length >= 2 ? `/compare?inst=${slugs.join(",")}` : null;
  }, [compareIds, analysis]);

  const errors = validation.errors;
  const verified = Boolean(serverResult);
  const programCount = programCountProp ?? bundles.reduce((total, bundle) => total + bundle.programs.length, 0);

  const routeCounts = useMemo(() => {
    const allProgs = bundles.flatMap((b) => b.programs.map((p) => ({ b, p })));
    return {
      ALL: allProgs.length,
      eng: allProgs.filter(({ p }) => p.acceptedTests.some((t) => /etea/i.test(t))).length,
      med: allProgs.filter(
        ({ p }) =>
          p.acceptedTests.some((t) => /kmu/i.test(t)) ||
          /(nursing|dpt|pharm|medical|dental|anesthesia|radiology|cardiology|biotech)/i.test(p.name),
      ).length,
      nat: allProgs.filter(
        ({ b, p }) =>
          b.institute.type === "UNIVERSITY" &&
          p.testWeight > 0 &&
          !p.acceptedTests.every((t) => /etea|kmu/i.test(t)),
      ).length,
      hed: allProgs.filter(({ b }) => b.institute.type === "COLLEGE").length,
    };
  }, [bundles]);

  const activeRouteMeta =
    activeHero === "ALL"
      ? {
          id: "ALL" as const,
          label: "All KPK Routes (Dual System)",
          conductingBody: "ETEA · KMU · NTS · FAST · GIKI · HED",
          threshold: "Programme-specific SSC / HSSC bars",
          formulaLabel: "10% SSC · 40% HSSC · 50% Test (or 100% FSc)",
          weights: { ssc: 10, hssc: 40, test: 50 },
          count: routeCounts.ALL,
        }
      : {
          ...HERO_ROUTES.find((r) => r.id === activeHero)!,
          count: routeCounts[activeHero],
        };

  function selectHeroRoute(id: HeroRouteId) {
    setActiveHero(id);
    setShowAll(false);
    if (id === "ALL") {
      setModeFilter("ALL");
      return;
    }
    const def = HERO_ROUTES.find((r) => r.id === id)!;
    setModeFilter(def.mode);
    const nextTest = def.tests[0];
    if (nextTest) {
      const testDef = TEST_DEFINITIONS.find((d) => d.code === nextTest);
      update({
        testType: nextTest,
        testTotal: testDef ? String(testDef.defaultTotal) : form.testTotal,
        testObtained: nextTest === "DIRECT_HED_FSC" ? "" : form.testObtained,
      });
    }
  }

  return (
    <div className="space-y-6">
      <PageHeroShell
        eyebrow="Merit engine · university & HED college routes"
        title={
          <>
            Calculate your BS{" "}
            <span className="text-[#DC2626] dark:text-[#EF4444]">admission aggregate</span>
          </>
        }
        description={
          <>
            Enter Matric, FSc, and test marks once. xMerit evaluates published university
            weightages and HED college rules across{" "}
            <span className="font-mono font-semibold text-ink tabular-nums">{programCount}</span>{" "}
            KPK programmes—ranking closing-merit gaps and net fees after waivers.
          </>
        }
        actions={
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Filter by KPK test route">
            {HERO_ROUTES.map((route) => {
              const active = activeHero === route.id;
              return (
                <button
                  key={route.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => selectHeroRoute(active ? "ALL" : route.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-2 rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                    active
                      ? "border-[#DC2626] bg-[#DC2626] text-white shadow-sm dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white"
                      : "border-[#E2E4E8] bg-[#FFFFFF]/85 text-body hover:border-[#DC2626]/50 hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF] dark:hover:border-[#DC2626]/50 dark:hover:text-[#F9FAFB]",
                  )}
                >
                  {route.label}
                  <span
                    className={cn(
                      "font-mono text-[10px] tabular-nums",
                      active ? "opacity-85" : "opacity-65",
                    )}
                  >
                    {routeCounts[route.id]}
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              aria-pressed={activeHero === "ALL"}
              onClick={() => selectHeroRoute("ALL")}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                activeHero === "ALL"
                  ? "border-[#DC2626]/35 bg-[#FEF2F2] text-[#DC2626] dark:border-[#DC2626]/35 dark:bg-[#DC2626]/15 dark:text-[#EF4444]"
                  : "border-[#E2E4E8] bg-transparent text-body hover:border-[#DC2626]/40 hover:text-ink dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]",
              )}
            >
              All Routes
              <span className="font-mono text-[10px] tabular-nums opacity-75">{routeCounts.ALL}</span>
            </button>
          </div>
        }
        meta={
          <>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.7} />
              Server-validated Zod scoring
            </p>
            <p className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.7} />
              Source: {source === "database" ? "live PostgreSQL" : "bundled KPK snapshot"}
            </p>
          </>
        }
        rightWidget={
          <div className="flex h-full flex-col justify-between rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/80 p-4 dark:border-[#282C32] dark:bg-[#111214]/85 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                  Weightage &amp; route breakdown
                </p>
                <h2 className="mt-1.5 text-base font-bold tracking-[-0.02em] text-ink">
                  {activeRouteMeta.label}
                </h2>
              </div>
              <span className="rounded-[5px] border border-[#DC2626]/25 bg-[#DC2626]/[0.08] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#DC2626] tabular-nums dark:border-[#DC2626]/25 dark:bg-[#DC2626]/15 dark:text-[#EF4444]">
                {activeRouteMeta.count} programmes
              </span>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-[11px] font-medium text-body">
                <span>Published aggregate split</span>
                <span className="font-mono text-ink tabular-nums">{activeRouteMeta.formulaLabel}</span>
              </div>
              <div className="mt-2 flex h-3 w-full overflow-hidden rounded-full bg-[#09090B]/[0.08] dark:bg-[#262626]">
                {activeRouteMeta.weights.ssc > 0 ? (
                  <div
                    className="h-full bg-[#0B0D10]/70 transition-all duration-300 dark:bg-[#E5E7EB]/70"
                    style={{ width: `${activeRouteMeta.weights.ssc}%` }}
                    title={`Matric ${activeRouteMeta.weights.ssc}%`}
                  />
                ) : null}
                {activeRouteMeta.weights.hssc > 0 ? (
                  <div
                    className="h-full bg-[#DC2626] transition-all duration-300 dark:bg-[#DC2626]"
                    style={{ width: `${activeRouteMeta.weights.hssc}%` }}
                    title={`FSc ${activeRouteMeta.weights.hssc}%`}
                  />
                ) : null}
                {activeRouteMeta.weights.test > 0 ? (
                  <div
                    className="h-full bg-[#09090B]/45 transition-all duration-300 dark:bg-[#A1A1AA]/60"
                    style={{ width: `${activeRouteMeta.weights.test}%` }}
                    title={`Test ${activeRouteMeta.weights.test}%`}
                  />
                ) : null}
              </div>
              <div className="mt-2.5 grid grid-cols-3 gap-2 font-mono text-[11px] tabular-nums">
                <div className="rounded-[10px] border border-[#E2E4E8] bg-white px-2.5 py-2 dark:border-[#282C32] dark:bg-[#17191C]">
                  <span className="block text-[9px] uppercase tracking-[0.08em] text-body">SSC / Matric</span>
                  <span className="mt-0.5 block font-bold text-ink">{activeRouteMeta.weights.ssc}%</span>
                </div>
                <div className="rounded-[10px] border border-[#E2E4E8] bg-white px-2.5 py-2 dark:border-[#282C32] dark:bg-[#17191C]">
                  <span className="block text-[9px] uppercase tracking-[0.08em] text-body">HSSC / FSc</span>
                  <span className="mt-0.5 block font-bold text-[#DC2626] dark:text-[#EF4444]">{activeRouteMeta.weights.hssc}%</span>
                </div>
                <div className="rounded-[10px] border border-[#E2E4E8] bg-white px-2.5 py-2 dark:border-[#282C32] dark:bg-[#17191C]">
                  <span className="block text-[9px] uppercase tracking-[0.08em] text-body">Entry Test</span>
                  <span className="mt-0.5 block font-bold text-ink">{activeRouteMeta.weights.test}%</span>
                </div>
              </div>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-2 border-t border-[#E2E4E8] pt-3 text-[11px] dark:border-[#282C32]">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">Conducting body</dt>
                <dd className="mt-0.5 font-medium text-ink">{activeRouteMeta.conductingBody}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">Eligibility bar</dt>
                <dd className="mt-0.5 font-mono text-[11px] font-medium text-ink tabular-nums">{activeRouteMeta.threshold}</dd>
              </div>
            </dl>
          </div>
        }
      />

      <div className="bento-card p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Admission track</p>
            <p className="mt-1 text-sm text-body">Choose the real KPK journey: BS university merit, FSc 1st-year admission, or 2nd-year migration / Part-I scholarship check.</p>
          </div>
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {([
              ["BS", "BS Admissions (University)"] ,
              ["FSC_YEAR1", "FSc 1st Year Admission"] ,
              ["FSC_YEAR2", "FSc 2nd Year Migration / Part-I"],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTrack(id)}
                className={cn("inline-flex cursor-pointer items-center rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                  track === id
                    ? "border-[#DC2626] bg-[#DC2626] text-white shadow-sm dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white"
                    : "border-[#E2E4E8] bg-[#FFFFFF]/85 text-body hover:border-[#DC2626]/50 hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]")}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {track === "FSC_YEAR1" && (
        <FscYear1Panel
          fscColleges={fscColleges}
          matricMarks={fsc1MatricMarks}
          matricTotal={fsc1MatricTotal}
          group={fsc1Group}
          gender={fsc1Gender}
          board={fsc1Board}
          onMatricMarks={setFsc1MatricMarks}
          onMatricTotal={setFsc1MatricTotal}
          onGroup={setFsc1Group}
          onGender={setFsc1Gender}
          onBoard={setFsc1Board}
        />
      )}

      {track === "FSC_YEAR2" && (
        <FscYear2Panel
          fscColleges={fscColleges}
          marks={fsc2Marks}
          total={fsc2Total}
          group={fsc2Group}
          gender={fsc2Gender}
          board={fsc2Board}
          onMarks={setFsc2Marks}
          onTotal={setFsc2Total}
          onGroup={setFsc2Group}
          onGender={setFsc2Gender}
          onBoard={setFsc2Board}
        />
      )}

      {track === "BS" && (
      <div className="grid gap-5 lg:grid-cols-12">
      <form onSubmit={handleSubmit} noValidate className="bento-card h-fit p-5 sm:p-6 lg:col-span-5 lg:sticky lg:top-28">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="pill bg-[#FEF2F2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#DC2626]">Merit inputs</span>
            <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">Your academic profile</h2>
            <p className="mt-1 text-sm leading-relaxed text-body">Enter obtained/total marks. Test scores auto-convert to % (no manual percentage math).</p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button key={preset.id} type="button" onClick={() => { update(preset.patch); setExtraTests(preset.extraTests ?? []); setMultiTests(Boolean(preset.multi)); }}
              className="pill border border-[#E2E4E8] bg-transparent px-3 py-1.5 text-[11px] font-medium text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/[0.09] dark:hover:bg-white/[0.04]">
              <span className="font-mono text-[10px] text-body/70">Preset</span>{preset.label}
            </button>
          ))}
        </div>

        <div className="mt-5 rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-3 dark:border-white/[0.08] dark:bg-[#111214]/50">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">FSc marks mode (BS merit)</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button type="button" onClick={() => {
              setBsFscMode("COMPLETE");
              const total = Number(form.fscTotal);
              if (total <= 600) {
                const pct = total > 0 ? (Number(form.fscMarks) / total) : 0;
                update({ fscTotal: "1100", fscMarks: String(Math.round(pct * 1100)) });
              } else {
                update({ fscTotal: form.fscTotal === "1200" ? "1200" : "1100" });
              }
            }} className={cn("rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold transition-all", bsFscMode === "COMPLETE" ? "border-[#DC2626] bg-[#DC2626] text-white dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white" : "border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#17191C]")}>
              Complete FSc (1100/1200)
            </button>
            <button type="button" onClick={() => {
              setBsFscMode("PART1");
              const total = Number(form.fscTotal);
              if (total > 600) {
                const pct = total > 0 ? (Number(form.fscMarks) / total) : 0;
                update({ fscTotal: "550", fscMarks: String(Math.round(pct * 550)) });
              } else {
                update({ fscTotal: form.fscTotal === "600" ? "600" : "550" });
              }
            }} className={cn("rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold transition-all", bsFscMode === "PART1" ? "border-[#DC2626] bg-[#DC2626] text-white dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white" : "border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#17191C]")}>
              1st Year Only / 2nd Year Appearing (550/600)
            </button>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-body">
            {bsFscMode === "PART1"
              ? "Using HSSC Part-I marks only (common in KP when applying to UET/FAST/GIKI/CECOS/COMSATS/IMSciences before Part-II result). Aggregate is calculated from your Part-I percentage."
              : "Using complete FSc/HSSC marks (Part-I + Part-II). Switch to Part-I mode if your 2nd-year result is awaited."}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="matricMarks">Matric marks</label>
            <input id="matricMarks" type="number" inputMode="numeric" min={0} value={form.matricMarks} onChange={(e) => update({ matricMarks: e.target.value })} aria-invalid={Boolean(errors.matricMarks)} className="field-input mt-1.5" />
            {errors.matricMarks ? <p className="field-error mt-1">{errors.matricMarks}</p> : null}
          </div>
          <div>
            <label className="field-label" htmlFor="matricTotal">Matric total</label>
            <select id="matricTotal" value={form.matricTotal} onChange={(e) => update({ matricTotal: e.target.value })} className="field-input mt-1.5">
              <option value="1200">1200 (KPK BISE SSC / current)</option>
              <option value="1100">1100 (legacy / pre-2023 / other board)</option>
            </select>
          </div>
          <div>
            <label className="field-label" htmlFor="fscMarks">{bsFscMode === "PART1" ? "1st Year (Part-I) marks" : "FSc / Inter marks"}</label>
            <input id="fscMarks" type="number" inputMode="numeric" min={0} value={form.fscMarks} onChange={(e) => update({ fscMarks: e.target.value })} aria-invalid={Boolean(errors.fscMarks)} className="field-input mt-1.5" />
            {errors.fscMarks ? <p className="field-error mt-1">{errors.fscMarks}</p> : null}
          </div>
          <div>
            <label className="field-label" htmlFor="fscTotal">{bsFscMode === "PART1" ? "Part-I total" : "FSc / HSSC total"}</label>
            <select id="fscTotal" value={form.fscTotal} onChange={(e) => update({ fscTotal: e.target.value })} className="field-input mt-1.5">
              {bsFscMode === "PART1" ? (
                <>
                  <option value="600">600 (HSSC Part-I / 1200 scheme)</option>
                  <option value="550">550 (legacy Part-I)</option>
                </>
              ) : (
                <>
                  <option value="1200">1200 (Complete FSc / current)</option>
                  <option value="1100">1100 (legacy / pre-2023 / other board)</option>
                </>
              )}
            </select>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="studyGroup">FSc study group</label>
            <select id="studyGroup" value={form.studyGroup} onChange={(e) => update({ studyGroup: e.target.value as StudyGroup })} className="field-input mt-1.5">
              {STUDY_GROUPS.map((g) => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <span className="field-label">Gender</span>
            <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-[12px] border border-[#E2E4E8] bg-[#F6F6F4] p-1 dark:border-[#282C32] dark:bg-[#1F2226]">
              {(["MALE","FEMALE"] as Gender[]).map((g) => (
                <button key={g} type="button" onClick={() => update({ gender: g })} className={cn("rounded-[9px] px-3 py-2 text-[12px] font-semibold transition-colors", form.gender === g ? "bg-[#DC2626] text-white dark:bg-[#DC2626] dark:text-white" : "text-body hover:text-ink")}>
                  {g === "MALE" ? "Male" : "Female"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-4 rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-3 dark:border-white/[0.08] dark:bg-[#111214]/50">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[12px] font-semibold text-ink">Entry test (obtained / total)</p>
              <p className="text-[11px] text-body">Auto-converts to % for aggregate formula.</p>
            </div>
            <button type="button" onClick={() => setMultiTests((v) => !v)} className={cn("rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold transition-colors", multiTests ? "border-[#DC2626] bg-[#FEF2F2] text-[#DC2626] dark:border-[#DC2626] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#EF4444]" : "border-[#E2E4E8] text-body dark:border-[#282C32]")}>
              {multiTests ? "Multiple tests: ON" : "Add multiple test scores"}
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-3">
            <div className="col-span-2 sm:col-span-1">
              <label className="field-label" htmlFor="testType">Primary test</label>
              <select id="testType" value={form.testType} onChange={(e) => {
                const tt = e.target.value as TestType;
                const def = TEST_DEFINITIONS.find((d) => d.code === tt);
                update({ testType: tt, testTotal: def ? String(def.defaultTotal) : form.testTotal, testObtained: (tt === "NONE" || tt === "DIRECT_HED_FSC") ? "" : form.testObtained });
              }} className="field-input mt-1.5">
                <option value="NONE">No entry test</option>
                <option value="DIRECT_HED_FSC">Direct FSc Merit (No Test)</option>
                {TEST_DEFINITIONS.filter((d) => d.code !== "DIRECT_HED_FSC").map((d) => <option key={d.code} value={d.code}>{d.label}</option>)}
              </select>
            </div>
            <div>
              <label className="field-label" htmlFor="testObtained">Obtained</label>
              <input id="testObtained" type="number" inputMode="numeric" min={0} value={form.testObtained} disabled={form.testType === "NONE" || form.testType === "DIRECT_HED_FSC"} onChange={(e) => update({ testObtained: e.target.value })} className="field-input mt-1.5 disabled:opacity-50" placeholder="e.g. 72" />
            </div>
            <div>
              <label className="field-label" htmlFor="testTotal">Total</label>
              <select id="testTotal" value={form.testTotal} disabled={form.testType === "NONE" || form.testType === "DIRECT_HED_FSC"} onChange={(e) => update({ testTotal: e.target.value })} className="field-input mt-1.5 disabled:opacity-50">
                {(TEST_DEFINITIONS.find((d) => d.code === form.testType)?.totalMarks ?? [100,200,800]).map((n) => <option key={n} value={n}>{n}</option>)}
                {!((TEST_DEFINITIONS.find((d) => d.code === form.testType)?.totalMarks ?? [100,200,800]) as number[]).includes(Number(form.testTotal)) && form.testTotal ? <option value={form.testTotal}>{form.testTotal}</option> : null}
              </select>
            </div>
          </div>
          {form.testType !== "NONE" && form.testType !== "DIRECT_HED_FSC" && form.testObtained && form.testTotal ? (
            <p className="mt-2 text-[11px] text-body">Converted: <span className="font-mono font-semibold tabular-nums text-ink">{((Number(form.testObtained)/Number(form.testTotal))*100).toFixed(2)}%</span></p>
          ) : null}

          {multiTests ? (
            <div className="mt-3 space-y-3 border-t border-[#E2E4E8] pt-3 dark:border-white/[0.08]">
              {extraTests.map((t, idx) => (
                <div key={idx} className="grid grid-cols-2 gap-2 sm:grid-cols-[1fr_90px_90px_auto] sm:items-end">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="field-label">Extra test {idx+1}</label>
                    <select value={t.testType} onChange={(e) => { const v=[...extraTests]; v[idx]={...v[idx], testType: e.target.value as TestType, total: String(TEST_DEFINITIONS.find(d=>d.code===e.target.value)?.defaultTotal ?? 100)}; setExtraTests(v); }} className="field-input mt-1.5">
                      {TEST_DEFINITIONS.filter((d)=>d.code!=="DIRECT_HED_FSC").map((d)=><option key={d.code} value={d.code}>{d.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">Obtained</label>
                    <input type="number" inputMode="numeric" value={t.obtained} onChange={(e)=>{const v=[...extraTests]; v[idx]={...v[idx], obtained:e.target.value}; setExtraTests(v);}} className="field-input mt-1.5" />
                  </div>
                  <div>
                    <label className="field-label">Total</label>
                    <input type="number" inputMode="numeric" value={t.total} onChange={(e)=>{const v=[...extraTests]; v[idx]={...v[idx], total:e.target.value}; setExtraTests(v);}} className="field-input mt-1.5" />
                  </div>
                  <button type="button" onClick={()=>setExtraTests(extraTests.filter((_,i)=>i!==idx))} className="col-span-2 mb-1 rounded-md px-2 py-2 text-[11px] text-body hover:bg-[#09090B]/[0.05] dark:hover:bg-white/[0.05] sm:col-span-1">Remove</button>
                </div>
              ))}
              <button type="button" onClick={()=>setExtraTests([...extraTests,{testType:"NTS_NAT",obtained:"",total:"100"}])} className="text-[11px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]">+ Add another test score</button>
              <p className="text-[11px] text-body">The engine picks the matching test required by each programme (e.g. MDCAT or KMU-CAT; ETEA or NTS).</p>
            </div>
          ) : null}
        </div>

        <div className="mt-4">
          <label className="field-label" htmlFor="quota">Quota / Domicile</label>
          <select
            id="quota"
            value={form.quota}
            onChange={(e) => update({ quota: e.target.value as QuotaOption })}
            className="field-input mt-1.5"
          >
            {QUOTA_OPTIONS.map((q) => (
              <option key={q} value={q}>{QUOTA_META[q].label}</option>
            ))}
          </select>
          <p className="mt-1.5 text-[11px] leading-relaxed text-body">
            {QUOTA_META[form.quota].description}
            {form.quota !== "OPEN_MERIT" ? <span className="font-medium text-[#B91C1C] dark:text-[#FCA5A5]"> Closing benchmark is adjusted transparently where this quota applies.</span> : null}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-[12px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-3 dark:border-white/[0.08] dark:bg-[#111214]/50">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold text-ink">Hafiz-e-Quran</p>
                <p className="text-[11px] text-body">+20 FSc marks (HED rule)</p>
              </div>
              <ProToggle checked={form.isHafiz} onCheckedChange={(checked) => update({ isHafiz: checked })} ariaLabel="Hafiz-e-Quran" />
            </div>
          </div>
          <div>
            <label className="field-label" htmlFor="gapYears">Gap years</label>
            <select id="gapYears" value={String(form.gapYears)} onChange={(e) => update({ gapYears: Number(e.target.value) })} className="field-input mt-1.5">
              {[0,1,2,3,4,5].map((n)=><option key={n} value={n}>{n} {n===1?"year":"years"}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 space-y-2">
          <ProToggle checked={includePrivateUniversities} onCheckedChange={(v)=>{setIncludePrivateUniversities(v); setServerResult(null);}} ariaLabel="Include private universities" label="Include private universities" description="Show CECOS, CUSIT, SUIT, FAST, GIKI alongside public options" />
          <ProToggle checked={onlyScholarship} onCheckedChange={setOnlyScholarship} ariaLabel="Only scholarship matches" label="Only scholarship matches" description="Limit to programmes with a waiver you qualify for" />
          <div>
            <label className="field-label" htmlFor="aidFilter">Financial aid / scholarship track</label>
            <select id="aidFilter" value={aidFilter} onChange={(e) => setAidFilter(e.target.value as "ALL" | "MERIT_WAIVER" | "NEED_BASED" | "PEEF_KPK" | "EX_FATA")} className="field-input mt-1.5">
              <option value="ALL">All Aid Types</option>
              <option value="MERIT_WAIVER">Automatic Merit Waiver (FSc / Matric %)</option>
              <option value="NEED_BASED">Need-Based (Ehsaas / BISP)</option>
              <option value="PEEF_KPK">PEEF KPK Endowment</option>
              <option value="EX_FATA">Merged Districts (Ex-FATA) Scholarship</option>
            </select>
            <p className="mt-1 text-[11px] text-body">Filters to programmes offering the selected aid track (where published in xMerit data).</p>
          </div>
        </div>

        {serverError ? <div className="mt-4 rounded-[12px] border border-[#E14B3E]/20 bg-[#FDECEC] px-3 py-2.5 text-sm text-[#9A2B22] dark:border-[#F87171]/20 dark:bg-[#2A1717] dark:text-[#FCA5A5]">{serverError}</div> : null}

        <div className="mt-5 flex items-center gap-2.5">
          <button type="submit" className="btn-primary flex-1 py-3 disabled:opacity-65" disabled={pending}>
            {pending ? <><Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.8} />Calculating…</> : <><Calculator className="h-4 w-4" strokeWidth={1.8} />Calculate aggregate</>}
          </button>
          <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] px-4 py-3 text-[13px] font-medium text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/10 dark:hover:bg-white/[0.04]">
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.8} /> Reset
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            const mObt = Number(form.matricMarks);
            const mTot = Number(form.matricTotal) || 1200;
            const fObt = Number(form.fscMarks);
            const fTot = Number(form.fscTotal) || 1200;
            const tObt = Number(form.testObtained);
            const tTot = Number(form.testTotal) || 100;
            const testSnippet =
              form.testType !== "NONE" && form.testType !== "DIRECT_HED_FSC" && Number.isFinite(tObt) && form.testObtained.trim() !== ""
                ? ` & ${form.testType} ${tObt}/${tTot}`
                : "";
            openAdvisorDrawer({
              source: "calculator",
              matricMarks: Number.isFinite(mObt) ? mObt : undefined,
              matricTotal: mTot,
              fscMarks: Number.isFinite(fObt) ? fObt : undefined,
              fscTotal: fTot,
              studyGroup: form.studyGroup,
              gender: form.gender,
              testType: form.testType,
              testObtained: Number.isFinite(tObt) ? tObt : undefined,
              testTotal: tTot,
              quota: form.quota,
              isHafiz: form.isHafiz,
              gapYears: form.gapYears,
              prompt: `Matric ${form.matricMarks}/${mTot}, FSc ${form.studyGroup} ${form.fscMarks}/${fTot}${testSnippet} — analyze my best KPK options & scholarships`,
            });
          }}
          className="mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#DCDFE4] bg-[#F8F9FA] px-4 py-2.5 text-[12.5px] font-semibold text-[#0B0D10] transition-colors hover:border-[#DC2626] dark:border-[#2E3238] dark:bg-[#1E2024] dark:text-[#F9FAFB] dark:hover:border-[#EF4444]"
        >
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[1px] bg-[#DC2626] dark:bg-[#EF4444]" />
          Analyze options in Advisor →
        </button>

        <p className="mt-4 flex items-center gap-1.5 text-[11px] leading-relaxed text-body">
          <Database className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" strokeWidth={1.6} />
          {verified ? <span>Verified from the live PostgreSQL dataset ({serverResult?.source}).</span> : <span>Live preview — click Calculate to verify against PostgreSQL ({source}).</span>}
        </p>
      </form>

      <div className="space-y-4 lg:col-span-7">
        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 sm:pb-0">
          <div className="bento-card min-w-[148px] shrink-0 p-4 sm:min-w-0">
            <p className="text-[11px] font-medium text-body">Your aggregate</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-ink tabular-nums">{analysis ? formatPercent(analysis.evaluations[0]?.aggregate ?? analysis.fscPercentage) : "—"}</p>
            <p className="mt-0.5 text-[11px] text-body">{analysis ? "Based on top matched formula" : "Enter marks to compute"}</p>
          </div>
          <button type="button" onClick={()=>setChanceFilter(chanceFilter==="SAFE_MATCH"?"ALL":"SAFE_MATCH")} className={cn("bento-card min-w-[148px] shrink-0 p-4 text-left transition-all sm:min-w-0", chanceFilter==="SAFE_MATCH" && "ring-2 ring-[#DC2626]")}>
            <p className="text-[11px] font-medium text-body">High-chance</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-[#DC2626] tabular-nums">{displayStats.safeMatches}</p>
            <p className="mt-0.5 text-[11px] text-body">Click to filter</p>
          </button>
          <button type="button" onClick={()=>setChanceFilter(chanceFilter==="COMPETITIVE"?"ALL":"COMPETITIVE")} className={cn("bento-card min-w-[148px] shrink-0 p-4 text-left transition-all sm:min-w-0", chanceFilter==="COMPETITIVE" && "ring-2 ring-[#A16207]")}>
            <p className="text-[11px] font-medium text-body">Competitive</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-[#D97706] tabular-nums dark:text-[#FCD34D]">{displayStats.competitive}</p>
            <p className="mt-0.5 text-[11px] text-body">Click to filter</p>
          </button>
          <button type="button" onClick={()=>setChanceFilter(chanceFilter==="ELIGIBLE"?"ALL":"ELIGIBLE")} className={cn("bento-card min-w-[148px] shrink-0 p-4 text-left transition-all sm:min-w-0", chanceFilter==="ELIGIBLE" && "ring-2 ring-[#DC2626]")}>
            <p className="text-[11px] font-medium text-body">Eligible</p>
            <p className="mt-1 font-mono text-2xl font-bold tracking-tight text-ink tabular-nums">{displayStats.eligible}<span className="text-sm font-medium text-body">/{displayStats.total}</span></p>
            <p className="mt-0.5 text-[11px] text-body">Scholarships: {displayStats.scholarshipsMatched}</p>
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {([
            ["ALL","All results"],
            ["ELIGIBLE",`Eligible (${displayStats.eligible})`],
            ["SAFE_MATCH",`High-chance (${displayStats.safeMatches})`],
            ["COMPETITIVE",`Competitive (${displayStats.competitive})`],
            ["LOW_CHANCE",`Low-chance (${displayStats.lowChance})`],
            ["INELIGIBLE",`Ineligible (${displayStats.ineligible})`],
          ] as const).map(([key,label]) => (
            <button key={key} type="button" onClick={()=>setChanceFilter(key)}
              className={cn("rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors",
                chanceFilter===key ? "border-[#DC2626] bg-[#FEF2F2] text-[#DC2626] dark:border-[#DC2626] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#EF4444]" : "border-[#E2E4E8] text-body hover:text-ink dark:border-[#282C32]")}>
              {label}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-body">Count check: <span className="font-mono tabular-nums">{displayStats.safeMatches} + {displayStats.competitive} + {displayStats.lowChance} = {displayStats.safeMatches + displayStats.competitive + displayStats.lowChance}</span> eligible programmes ({displayStats.eligible}). Scholarships counted among eligible only.</p>

        <div className="bento-card p-4">
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_auto_auto_auto] xl:items-center">
            <div className="relative min-w-0">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body/70" />
              <input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search programme or institute..." className="field-input pl-9" />
            </div>
            <select value={categoryFilter} onChange={(e)=>setCategoryFilter(e.target.value)} className="field-input min-w-0 xl:w-auto xl:min-w-[150px]">
              {categories.map((c)=> <option key={c} value={c}>{c==="ALL"?"All fields":c}</option>)}
            </select>
            <select value={districtFilter} onChange={(e)=>setDistrictFilter(e.target.value)} className="field-input min-w-0 xl:w-auto xl:min-w-[140px]">
              {districts.map((d)=> <option key={d} value={d}>{d==="ALL"?"All districts":d}</option>)}
            </select>
            <select value={sortBy} onChange={(e)=>setSortBy(e.target.value as SortBy)} className="field-input min-w-0 xl:w-auto xl:min-w-[190px]">
              <option value="CHANCE">Sort: Best Chance</option>
              <option value="FEE_AFTER_WAIVER">Sort: Lowest Fee after Waiver</option>
              <option value="AGGREGATE">Sort: Highest Aggregate</option>
              <option value="CLOSING_LOW">Sort: Lowest Closing Merit</option>
            </select>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {(["ALL","UNIVERSITY","COLLEGE"] as ModeFilter[]).map((m)=> (
              <button key={m} type="button" onClick={()=>setModeFilter(m)} className={cn("rounded-[5px] px-3 py-1.5 text-[11px] font-semibold", modeFilter===m?"bg-[#09090B]/[0.06] text-ink dark:bg-white/[0.08]":"text-body hover:text-ink")}>
                {m==="ALL"?"All institutes":m==="UNIVERSITY"?"Universities":"BS Colleges"}
              </button>
            ))}
            <button type="button" onClick={copyShareLink} className="ml-auto inline-flex items-center gap-1.5 rounded-[5px] border border-[#E2E4E8] px-3 py-1.5 text-[11px] font-semibold text-body hover:text-ink dark:border-[#282C32]">
              {copied ? "Link copied" : "Copy shareable result link"}
            </button>
            {compareUrl ? (
              <Link href={compareUrl} className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#DC2626] px-3.5 py-1.5 text-[11px] font-semibold text-white dark:bg-[#DC2626] dark:text-white">
                Compare selected ({compareIds.length}) <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            ) : <span className="text-[11px] text-body">Select 2–3 to compare.</span>}
          </div>
        </div>

        {analysis ? (
          <div className="space-y-3">
            {visibleEvaluations.map((evaluation, index) => (
              <motion.div key={`${evaluation.instituteId}-${evaluation.programId}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, delay: Math.min(index * 0.02, 0.25) }}>
                <MeritResultCard
                  evaluation={evaluation}
                  showHedNote={form.isHafiz || form.gapYears > 0}
                  compareSelected={compareIds.includes(evaluation.programId)}
                  onToggleCompare={() => toggleCompare(evaluation.programId)}
                />
              </motion.div>
            ))}
            {evaluations.length === 0 ? (
              <div className="bento-card p-8 text-center">
                <p className="text-sm font-medium text-ink">No programmes match these filters.</p>
                <p className="mt-1 text-sm text-body">Try clearing filters or showing ineligible programmes to see exact reasons.</p>
                <button type="button" onClick={()=>{setChanceFilter("ALL"); setCategoryFilter("ALL"); setDistrictFilter("ALL"); setQuery(""); setOnlyScholarship(false);}} className="mt-3 text-[12px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]">Clear filters</button>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="bento-card flex flex-col items-center justify-center p-10 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-[10px] bg-[#09090B]/[0.04] dark:bg-white/[0.04]"><SlidersHorizontal className="h-5 w-5 text-body" strokeWidth={1.5} /></div>
            <p className="mt-4 text-sm font-medium text-ink">Enter your marks to see matches</p>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-body">Results appear instantly as you type and can be verified against PostgreSQL.</p>
          </div>
        )}

        {evaluations.length > 8 ? (
          <button type="button" onClick={()=>setShowAll((v)=>!v)} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2 text-[12px] font-semibold text-ink hover:bg-white dark:border-[#282C32] dark:bg-[#1F2226]">
            {showAll ? "Show fewer" : `Show all ${evaluations.length} results`} <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showAll && "rotate-180")} />
          </button>
        ) : null}
      </div>
      </div>
      )}
    </div>
  );
}


function trackForGroupName(name: FscGroupName): "PRE_MEDICAL"|"PRE_ENGINEERING"|"FCS"|"FA_HUMANITIES"|null {
  if (name === "FSc Pre-Medical") return "PRE_MEDICAL";
  if (name === "FSc Pre-Engineering") return "PRE_ENGINEERING";
  if (name === "FCS (Computer Science)") return "FCS";
  if (name === "FA Humanities") return "FA_HUMANITIES";
  return null;
}


function FscYear1Panel(props: {
  fscColleges: readonly FscCollege[];
  matricMarks: string; matricTotal: string; group: FscGroupName; gender: "MALE" | "FEMALE"; board: string;
  onMatricMarks: (v: string) => void; onMatricTotal: (v: string) => void; onGroup: (v: FscGroupName) => void; onGender: (v: "MALE"|"FEMALE") => void; onBoard: (v: string) => void;
}) {
  const matric = Number(props.matricMarks);
  const total = Number(props.matricTotal) || 1200;
  const pct = total > 0 ? (matric / total) * 100 : 0;
  const trackMap: Record<string, string> = { "FSc Pre-Medical":"PRE_MEDICAL", "FSc Pre-Engineering":"PRE_ENGINEERING", "FCS (Computer Science)":"FCS", "FA Humanities":"FA_HUMANITIES" };
  const rows = useMemo(() => {
    return props.fscColleges.flatMap((college) => {
      if (props.board !== "ALL" && college.biseBoard !== props.board) return [];
      if (props.gender === "FEMALE" && college.gender === "BOYS") return [];
      if (props.gender === "MALE" && college.gender === "GIRLS") return [];
      return college.groups.filter((g) => g.track === trackMap[props.group]).map((group) => {
        const closing = group.firstYearClosingMeritPercent ?? 0;
        const diff = pct - closing;
        const status = diff >= 2 ? "SAFE_MATCH" : diff >= -1.5 ? "COMPETITIVE" : "LOW_CHANCE";
        const bestScholarship = [...group.matricScholarships].filter((s) => pct >= s.minPercent).sort((a,b)=>b.waiverPercent-a.waiverPercent)[0] ?? null;
        const waiver = bestScholarship?.waiverPercent ?? 0;
        const netYear1 = group.firstYearFee.totalForYear - Math.round((group.firstYearFee.annualTuition * waiver) / 100);
        return { college, group, diff, status, bestScholarship, waiver, netYear1, closing };
      });
    }).sort((a,b) => {
      const rank: Record<string,number> = {SAFE_MATCH:0,COMPETITIVE:1,LOW_CHANCE:2};
      return (rank[a.status]-rank[b.status]) || (b.diff-a.diff) || (a.group.firstYearFee.totalForYear-b.group.firstYearFee.totalForYear);
    });
  }, [props.fscColleges, props.board, props.gender, props.group, pct]);

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="bento-card h-fit p-5 sm:p-6 lg:col-span-5">
        <span className="pill bg-[#FEF2F2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#DC2626]">FSc 1st Year Admission</span>
        <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">Matric-based college ranking</h2>
        <p className="mt-1 text-sm leading-relaxed text-body">Enter Matric marks to rank KPK FSc colleges (Morning vs 2nd shift) and see Matric-based scholarship waivers.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div><label className="field-label">Matric marks obtained</label><input type="number" value={props.matricMarks} onChange={(e)=>props.onMatricMarks(e.target.value)} className="field-input mt-1.5" /></div>
          <div><label className="field-label">Matric total</label>
            <select value={props.matricTotal} onChange={(e)=>props.onMatricTotal(e.target.value)} className="field-input mt-1.5">
              <option value="1200">1200 (KPK BISE SSC / current)</option>
              <option value="1100">1100 (legacy / pre-2023 / other board)</option>
            </select>
          </div>
          <div><label className="field-label">Group</label>
            <select value={props.group} onChange={(e)=>props.onGroup(e.target.value as FscGroupName)} className="field-input mt-1.5">
              {(["FSc Pre-Medical","FSc Pre-Engineering","FCS (Computer Science)","FA Humanities"] as FscGroupName[]).map((g)=><option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div><label className="field-label">Gender</label>
            <select value={props.gender} onChange={(e)=>props.onGender(e.target.value as "MALE"|"FEMALE")} className="field-input mt-1.5">
              <option value="MALE">Male</option><option value="FEMALE">Female</option>
            </select>
          </div>
          <div className="col-span-2"><label className="field-label">BISE Board (optional)</label>
            <select value={props.board} onChange={(e)=>props.onBoard(e.target.value)} className="field-input mt-1.5">
              <option value="ALL">All KPK BISE Boards</option>
              {KPK_BISE_BOARDS.map((b)=><option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>
        <div className="mt-4 rounded-[8px] border border-[#DC2626]/20 bg-[#FEF2F2]/50 p-4 dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.06]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Your Matric Percentage</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#DC2626] tabular-nums dark:text-[#EF4444]">{pct.toFixed(2)}%</p>
          <p className="mt-1 text-[11px] text-body">Used for 1st-year open merit and Matric-based scholarships.</p>
        </div>
      </div>
      <div className="space-y-3 lg:col-span-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">Ranked FSc 1st Year options <span className="font-mono text-body tabular-nums">({rows.length})</span></p>
          <Link href="/fsc-colleges" className="text-[12px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]">Open full FSc directory →</Link>
        </div>
        {rows.map(({college, group, diff, status, bestScholarship, waiver, netYear1, closing}) => (
          <Link key={`${college.slug}-${group.slug}`} href={`/fsc-colleges/${college.slug}/${group.slug}`} className="bento-card block p-4 transition-colors hover:border-[#DC2626]/30 dark:hover:border-[#DC2626]/30">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={cn("rounded-[5px] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em]", status==="SAFE_MATCH"?"bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/[0.12] dark:text-[#EF4444]": status==="COMPETITIVE"?"bg-[#FEF3C7] text-[#A16207] dark:bg-[#3A2E12] dark:text-[#FCD34D]":"bg-[#FAFAFA] text-[#71717A] dark:bg-[#1F2226] dark:text-[#9CA3AF]")}>{status==="SAFE_MATCH"?"High Chance":status==="COMPETITIVE"?"Competitive":"Low Chance"}</span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-body">{college.biseBoard}</span>
                </div>
                <p className="mt-2 text-sm font-bold text-ink">{group.name} — {college.shortName}</p>
                <p className="mt-0.5 text-[11px] text-body">{college.district} · {college.city} · {group.shift}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(netYear1)} <span className="text-[10px] font-normal text-body">/ 1st yr net</span></p>
                <p className="mt-0.5 text-[10px] text-body">Closing {closing}% · Gap {diff >= 0 ? "+" : ""}{diff.toFixed(2)}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-body">
              <span className="rounded-[8px] border border-[#E2E4E8] px-2 py-1 dark:border-[#282C32]">1st Yr {formatPkr(group.firstYearFee.totalForYear)}</span>
              <span className="rounded-[8px] border border-[#E2E4E8] px-2 py-1 dark:border-[#282C32]">2nd Yr {formatPkr(group.secondYearFee.totalForYear)}</span>
              {bestScholarship ? <span className="rounded-[8px] border border-[#DC2626]/20 bg-[#FEF2F2]/60 px-2 py-1 text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.08] dark:text-[#EF4444]">{bestScholarship.label} ({waiver}%)</span> : <span className="rounded-[8px] border border-[#E2E4E8] px-2 py-1 dark:border-[#282C32]">No auto matric waiver at {pct.toFixed(1)}%</span>}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function FscYear2Panel(props: {
  fscColleges: readonly FscCollege[];
  marks: string; total: string; group: FscGroupName; gender: "MALE" | "FEMALE"; board: string;
  onMarks: (v: string) => void; onTotal: (v: string) => void; onGroup: (v: FscGroupName) => void; onGender: (v: "MALE"|"FEMALE") => void; onBoard: (v: string) => void;
}) {
  const marks = Number(props.marks);
  const total = Number(props.total) || 600;
  const pct = total > 0 ? (marks / total) * 100 : 0;
  const trackMap: Record<string, string> = { "FSc Pre-Medical":"PRE_MEDICAL", "FSc Pre-Engineering":"PRE_ENGINEERING", "FCS (Computer Science)":"FCS", "FA Humanities":"FA_HUMANITIES" };
  const rows = useMemo(() => {
    return props.fscColleges.flatMap((college) => {
      if (props.board !== "ALL" && college.biseBoard !== props.board) return [];
      if (props.gender === "FEMALE" && college.gender === "BOYS") return [];
      if (props.gender === "MALE" && college.gender === "GIRLS") return [];
      return college.groups.filter((g) => g.track === trackMap[props.group]).map((group) => {
        const part1Scholarships = group.part1Scholarships;
        const best = [...part1Scholarships].filter((s) => pct >= s.minPercent).sort((a,b)=>b.waiverPercent-a.waiverPercent)[0] ?? null;
        const waiver = best?.waiverPercent ?? 0;
        const netYear2 = group.secondYearFee.totalForYear - Math.round((group.secondYearFee.annualTuition * waiver) / 100);
        return { college, group, best, waiver, netYear2, acceptsMigration: group.acceptsSecondYearMigration };
      });
    }).sort((a,b) => (Number(b.acceptsMigration) - Number(a.acceptsMigration)) || (b.waiver - a.waiver) || (a.netYear2 - b.netYear2));
  }, [props.fscColleges, props.board, props.gender, props.group, pct]);

  const bsTargets = [
    { name: "UET Peshawar (Engineering)", min: 70, note: "ETEA + FSc/Part-I weightage applies; strong Part-I helps." },
    { name: "FAST NUCES (CS/SE)", min: 65, note: "NU test + academics; Part-I used for provisional admission." },
    { name: "GIKI (Engineering/CS)", min: 75, note: "GIKI test + academics; early application on Part-I." },
    { name: "CECOS (CS/Engg)", min: 60, note: "Internal/ETEA route; Part-I marks accepted provisionally." },
    { name: "COMSATS (CS/SE)", min: 65, note: "NTS/NAT route; Part-I provisional merit common." },
    { name: "IMSciences (BBA/CS)", min: 60, note: "NTS/SAT/University test; Part-I based provisional merit." },
    { name: "KMU Allied Health", min: 60, note: "KMU-CAT + FSc (Pre-Medical); Part-I used for initial screening." },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      <div className="bento-card h-fit p-5 sm:p-6 lg:col-span-5">
        <span className="pill bg-[#FEF2F2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-[#DC2626]">FSc 2nd Year Migration & Part-I Scholarship</span>
        <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">Use your 1st Year marks</h2>
        <p className="mt-1 text-sm leading-relaxed text-body">Check 2nd-year lateral transfer options, Part-I based tuition waivers, and preview your BS provisional-merit signal.</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div><label className="field-label">1st Year (Part-I) obtained</label><input type="number" value={props.marks} onChange={(e)=>props.onMarks(e.target.value)} className="field-input mt-1.5" /></div>
          <div><label className="field-label">Part-I total</label>
            <select value={props.total} onChange={(e)=>props.onTotal(e.target.value)} className="field-input mt-1.5">
              <option value="550">550 (KPK BISE common)</option>
              <option value="600">600</option>
              <option value="505">505 (some boards/combos)</option>
              <option value="520">520</option>
            </select>
          </div>
          <div><label className="field-label">Group</label>
            <select value={props.group} onChange={(e)=>props.onGroup(e.target.value as FscGroupName)} className="field-input mt-1.5">
              {(["FSc Pre-Medical","FSc Pre-Engineering","FCS (Computer Science)","FA Humanities"] as FscGroupName[]).map((g)=><option key={g} value={g}>{g}</option>)}
            </select>
          </div>
          <div><label className="field-label">Gender</label>
            <select value={props.gender} onChange={(e)=>props.onGender(e.target.value as "MALE"|"FEMALE")} className="field-input mt-1.5">
              <option value="MALE">Male</option><option value="FEMALE">Female</option>
            </select>
          </div>
          <div className="col-span-2"><label className="field-label">BISE Board (optional)</label>
            <select value={props.board} onChange={(e)=>props.onBoard(e.target.value)} className="field-input mt-1.5">
              <option value="ALL">All KPK BISE Boards</option>
              {KPK_BISE_BOARDS.map((b)=><option key={b} value={b}>{b}</option>)}
            </select>
          </div>
        </div>

        <div className="mt-4 rounded-[8px] border border-[#DC2626]/20 bg-[#FEF2F2]/50 p-4 dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.06]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Part-I Percentage / BS Provisional Signal</p>
          <p className="mt-1 font-mono text-2xl font-bold text-[#DC2626] tabular-nums dark:text-[#EF4444]">{pct.toFixed(2)}%</p>
          <p className="mt-1 text-[11px] text-body">Most KPK universities (UET, FAST, GIKI, CECOS, COMSATS, IMSciences) can evaluate provisional merit using 1st-year marks while Part-II result is awaited.</p>
        </div>

        <div className="mt-4">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Projected BS target signal</p>
          <div className="mt-2 space-y-2">
            {bsTargets.map((t) => {
              const ok = pct >= t.min;
              return (
                <div key={t.name} className="flex items-start justify-between gap-3 rounded-[12px] border border-[#E2E4E8] bg-[#F6F6F4] px-3 py-2 dark:border-[#282C32] dark:bg-[#17191C]">
                  <div>
                    <p className="text-[12px] font-medium text-ink">{t.name}</p>
                    <p className="text-[10px] text-body">{t.note}</p>
                  </div>
                  <span className={cn("shrink-0 rounded-[5px] px-2 py-0.5 text-[10px] font-bold", ok ? "bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/[0.12] dark:text-[#EF4444]" : "bg-[#FAFAFA] text-[#71717A] dark:bg-[#1F2226] dark:text-[#9CA3AF]")}>{ok ? "On track" : `Needs ${t.min}%+`}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="space-y-3 lg:col-span-7">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink">2nd Year migration & scholarship options <span className="font-mono text-body tabular-nums">({rows.length})</span></p>
          <Link href="/fsc-colleges" className="text-[12px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]">Open full FSc directory →</Link>
        </div>
        {rows.map(({college, group, best, waiver, netYear2, acceptsMigration}) => (
          <Link key={`${college.slug}-${group.slug}`} href={`/fsc-colleges/${college.slug}/${group.slug}`} className="bento-card block p-4 transition-colors hover:border-[#DC2626]/30 dark:hover:border-[#DC2626]/30">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={cn("rounded-[5px] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em]", acceptsMigration ? "bg-[#FEF2F2] text-[#DC2626] dark:bg-[#DC2626]/[0.12] dark:text-[#EF4444]" : "bg-[#FAFAFA] text-[#71717A] dark:bg-[#1F2226] dark:text-[#9CA3AF]")}>{acceptsMigration ? "Migration Open" : "Continuation"}</span>
                  {waiver > 0 ? <span className="rounded-[5px] bg-[#FEF3C7] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.06em] text-[#A16207] dark:bg-[#3A2E12] dark:text-[#FCD34D]">{waiver}% Part-I Waiver</span> : null}
                </div>
                <p className="mt-2 text-sm font-bold text-ink">{group.name} — {college.shortName}</p>
                <p className="mt-0.5 text-[11px] text-body">{college.district} · {college.biseBoard}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(netYear2)} <span className="text-[10px] font-normal text-body">/ 2nd yr net</span></p>
                <p className="mt-0.5 text-[10px] text-body">2nd Year full {formatPkr(group.secondYearFee.totalForYear)}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-[10px] text-body">
              <span className="rounded-[8px] border border-[#E2E4E8] px-2 py-1 dark:border-[#282C32]">Part-I {pct.toFixed(1)}%</span>
              {best ? <span className="rounded-[8px] border border-[#DC2626]/20 bg-[#FEF2F2]/60 px-2 py-1 text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.08] dark:text-[#EF4444]">{best.label}</span> : <span className="rounded-[8px] border border-[#E2E4E8] px-2 py-1 dark:border-[#282C32]">No auto Part-I waiver at this %</span>}
              <span className="rounded-[8px] border border-[#E2E4E8] px-2 py-1 dark:border-[#282C32]">BISE migration ~PKR 2,500–4,000</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
