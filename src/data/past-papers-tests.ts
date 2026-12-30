import type { CentralizedTestDef, PastPaperType } from "@/lib/types";

/**
 * Canonical registry for KPK centralized entrance tests.
 * Dedicated section cards on /past-papers and /past-papers/tests/[testCode]
 * render cleanly from this registry even before the first PDF is uploaded.
 */
export const CENTRALIZED_TESTS: readonly CentralizedTestDef[] = [
  {
    testCode: "ETEA",
    slug: "etea",
    title: "ETEA Engineering & Computing Entrance Test",
    shortTitle: "ETEA",
    conductingBody: "Educational Testing & Evaluation Agency (ETEA), Khyber Pakhtunkhwa",
    description:
      "Official centralized test for UET Peshawar, UET campuses, and public/private engineering programmes in KPK (Physics, Chemistry/CS, Mathematics, English).",
    acceptedBy: "UET Peshawar, UET Mardan, CECOS (Engineering), CUSIT/SUIT Engineering",
    officialUrl: "https://etea.edu.pk/",
    scheduleTestCode: "ETEA_ENGG",
    defaultTracks: ["Engineering", "Computer Science"],
    aliases: ["ETEA", "ETEA_ENGG", "ETEA-ENGG"],
  },
  {
    testCode: "KMU-CAT",
    slug: "kmu-cat",
    title: "KMU-CAT (Allied Health & Nursing)",
    shortTitle: "KMU-CAT",
    conductingBody: "Khyber Medical University (KMU), Peshawar",
    description:
      "Centralized admission test for BS Nursing, DPT, MLT, Anesthesia, Radiology, Cardiology, Dental, and Allied Health programmes across KMU campuses and affiliated colleges.",
    acceptedBy: "KMU Peshawar & KMU-affiliated public/private Allied Health & Nursing institutes",
    officialUrl: "https://kmu.edu.pk",
    scheduleTestCode: "KMU_CAT",
    defaultTracks: ["Allied Health", "Medical"],
    aliases: ["KMU-CAT", "KMU_CAT", "KMUCAT", "KMU"],
  },
  {
    testCode: "MDCAT",
    slug: "mdcat",
    title: "MDCAT (KPK / PMDC Medical & Dental)",
    shortTitle: "MDCAT",
    conductingBody: "PMDC / ETEA (Khyber Pakhtunkhwa)",
    description:
      "National medical & dental entrance exam papers, Biology/Chemistry/Physics/English/Logical Reasoning practice sets, answer keys, and syllabus outlines.",
    acceptedBy: "MBBS/BDS colleges & selected allied health / biomedical merit tracks",
    officialUrl: "https://etea.edu.pk/",
    scheduleTestCode: null,
    defaultTracks: ["Medical", "Allied Health"],
    aliases: ["MDCAT", "PMDC-MDCAT", "ETEA-MDCAT"],
  },
  {
    testCode: "NTS-NAT",
    slug: "nts-nat",
    title: "NTS NAT (IE / IM / ICS / ICOM)",
    shortTitle: "NTS-NAT",
    conductingBody: "National Testing Service (NTS)",
    description:
      "Monthly National Aptitude Test papers across NAT-IE, NAT-IM, NAT-ICS, and NAT-ICOM streams (Verbal, Analytical, Quantitative & Subject sections).",
    acceptedBy: "COMSATS Abbottabad, FAST (NAT quota), IMSciences, CECOS, CUSIT, SUIT, AWKUM, UoP",
    officialUrl: "https://www.nts.org.pk/",
    scheduleTestCode: "NTS_NAT",
    defaultTracks: ["Engineering", "Computer Science", "Medical", "Business", "General"],
    aliases: ["NTS-NAT", "NTS_NAT", "NAT", "NTS"],
  },
];

export function normalizeCentralTestCode(raw: string | null | undefined): string {
  const cleaned = (raw ?? "")
    .trim()
    .toUpperCase()
    .replace(/\s+/g, "-");
  if (!cleaned) return "";

  for (const def of CENTRALIZED_TESTS) {
    if (
      def.testCode.toUpperCase() === cleaned ||
      def.slug.toUpperCase() === cleaned ||
      def.aliases.some((a) => a.toUpperCase() === cleaned)
    ) {
      return def.testCode;
    }
  }
  return cleaned;
}

export function getCentralTestDef(testCodeOrSlug: string): CentralizedTestDef | null {
  const normalized = normalizeCentralTestCode(testCodeOrSlug);
  if (!normalized) return null;
  return CENTRALIZED_TESTS.find((d) => d.testCode === normalized) ?? null;
}

export const PAPER_TYPE_LABELS: Record<PastPaperType, string> = {
  PAST_PAPER: "Past Paper",
  SOLVED_PAPER: "Solved Paper",
  ANSWER_KEY: "Answer Key",
  SAMPLE_PAPER: "Sample Paper",
  SYLLABUS: "Syllabus",
};

export function pastPaperTypeLabel(type: PastPaperType): string {
  return PAPER_TYPE_LABELS[type] ?? "Past Paper";
}

export function formatFileSizeBytes(bytes: number | null | undefined): string | null {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) return null;
  if (bytes >= 1_048_576) return `${(bytes / 1_048_576).toFixed(1)} MB`;
  if (bytes >= 1_024) return `${Math.round(bytes / 1_024)} KB`;
  return `${bytes} B`;
}
