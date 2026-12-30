import type { InstituteBundle, ProgramWithMerit } from "@/lib/types";

export type DisciplineSlug =
  | "cs-ai"
  | "cyber-it"
  | "engineering"
  | "medical-allied"
  | "business"
  | "natural-social";

export type DecisionTrack = "flagship" | "private-scholarship" | "low-fee-public";

export interface TrackDef {
  key: DecisionTrack;
  label: string;
  description: string;
}

export interface DisciplineDef {
  slug: DisciplineSlug;
  name: string;
  shortName: string;
  eyebrow: string;
  briefing: string;
  requiredBackground: string;
  primaryTests: string;
  compareTop3: readonly string[]; // institute slugs
}

export interface FieldProgrammePick {
  program: ProgramWithMerit;
  why: string;
}

export interface FieldInstituteEntry {
  bundle: InstituteBundle;
  track: DecisionTrack;
  picks: FieldProgrammePick[];
  /** Best (highest) closing aggregate among picked programmes, or null. */
  topClosing: number | null;
  /** Lowest semester fee among picked programmes, or null. */
  lowestFee: number | null;
  minInter: number | null;
  tests: string[];
  maxWaiver: number;
}

export interface FieldTrackGroup {
  track: TrackDef;
  entries: FieldInstituteEntry[];
}

export interface FieldGuide {
  discipline: DisciplineDef;
  tracks: FieldTrackGroup[];
  totalInstitutes: number;
  totalProgrammes: number;
  closingMin: number | null;
  closingMax: number | null;
  feeMin: number | null;
  feeMax: number | null;
}

export const TRACKS: Record<DecisionTrack, TrackDef> = {
  flagship: {
    key: "flagship",
    label: "High-competition flagships",
    description:
      "Highest published closing merits and the strongest research/industry standing for this field in KPK. Expect competitive entry tests.",
  },
  "private-scholarship": {
    key: "private-scholarship",
    label: "Strong private & autonomous options",
    description:
      "Private or autonomous institutes with relevant programmes and published merit/need-based fee waivers. Compare net fee after waiver, not sticker fee alone.",
  },
  "low-fee-public": {
    key: "low-fee-public",
    label: "Best low-fee public & HED direct-merit options",
    description:
      "Public-sector or HED colleges with lower semester fees. HED BS colleges admit on adjusted FSc merit (no entry test); public universities may still require a test.",
  },
};

export const DISCIPLINES: readonly DisciplineDef[] = [
  {
    slug: "cs-ai",
    name: "Computer Science, AI & Software Engineering",
    shortName: "CS, AI & SE",
    eyebrow: "Computing & software",
    briefing:
      "The most contested BS track in KPK. Flagship campuses filter through entry tests (FAST-NU, GIKI, ETEA/NTS), while HED colleges offer the same degree title on direct FSc merit at a fraction of the fee. Compare closing aggregate, test requirement, and net semester cost before choosing.",
    requiredBackground: "FSc Pre-Engineering or ICS (some universities also accept FSc Pre-Medical with Additional Mathematics)",
    primaryTests: "FAST-NU, GIKI, ETEA / NTS NAT, university tests, or Direct FSc Merit (HED colleges)",
    compareTop3: ["fast-nuces-peshawar", "giki-topi", "imsciences-peshawar"],
  },
  {
    slug: "cyber-it",
    name: "Cyber Security, Data Science & IT",
    shortName: "Cyber, Data & IT",
    eyebrow: "Emerging computing",
    briefing:
      "Cyber security, data science and IT programmes are growing across KPK's private and public universities. These degrees share the Pre-Engineering/ICS entry base with CS but differ in lab focus, curriculum, and test route. Check the exact programme name and accepted test on the institute profile.",
    requiredBackground: "FSc Pre-Engineering or ICS (programme-specific; some accept Pre-Medical with Additional Mathematics)",
    primaryTests: "GIKI / NTS NAT, ETEA, university tests (CUSIT/SUIT/AUP), or NTS NAT for COMSATS",
    compareTop3: ["giki-topi", "imsciences-peshawar", "cecos-university-peshawar"],
  },
  {
    slug: "engineering",
    name: "Core Engineering (Civil, Electrical, Mechanical, Computer Systems)",
    shortName: "Core Engineering",
    eyebrow: "PEC-pathway engineering",
    briefing:
      "KPK's PEC-recognized engineering route runs through ETEA for UET and public engineering seats, while GIKI and some private universities accept their own test or NTS. The aggregate weight is usually 10% Matric, 40% FSc, 50% test. Confirm PEC recognition and the exact test accepted before applying.",
    requiredBackground: "FSc Pre-Engineering (minimum 60% for most engineering programmes)",
    primaryTests: "ETEA Engineering Test (UET/public), GIKI Admission Test, NTS NAT (selected private universities)",
    compareTop3: ["uet-peshawar", "giki-topi", "cecos-university-peshawar"],
  },
  {
    slug: "medical-allied",
    name: "Allied Health, BS Nursing, DPT & Pharm-D",
    shortName: "Allied Health & Pharmacy",
    eyebrow: "Pre-medical BS pathways",
    briefing:
      "For Pre-Medical students looking beyond MBBS/BDS, KPK offers BS Nursing, DPT, Medical Lab Technology, Pharm-D and allied health programmes. KMU uses KMU-CAT with a 10/50/40 (Matric/FSc/Test) weight; other universities use their own test or NTS. Check programme duration (Pharm-D/DPT are 5 years) and clinical training arrangements.",
    requiredBackground: "FSc Pre-Medical (minimum typically 45–60% depending on programme)",
    primaryTests: "KMU-CAT (KMU/affiliated), university entry test, or NTS NAT (programme-specific)",
    compareTop3: ["khyber-medical-university", "university-of-peshawar", "comsats-abbottabad"],
  },
  {
    slug: "business",
    name: "Business (BBA), Accounting, Finance & Economics",
    shortName: "Business & Commerce",
    eyebrow: "Management & commerce",
    briefing:
      "Business programmes in KPK range from IMSciences' selective BBA to affordable HED commerce colleges. Entry routes vary: university tests/NTS for most universities, and direct FSc merit for public HED colleges such as GCMS Peshawar. Compare curriculum focus, fee, and scholarship support rather than title alone.",
    requiredBackground: "FSc/ICS/FA/I.Com/D.Com (most BBA programmes accept all intermediate groups; minimum 45%)",
    primaryTests: "IMSciences/CECOS/CUSIT/SUIT/AWKUM university tests, NTS NAT, or Direct FSc Merit (HED colleges)",
    compareTop3: ["imsciences-peshawar", "cecos-university-peshawar", "university-of-peshawar"],
  },
  {
    slug: "natural-social",
    name: "Natural Sciences, English & Low-Fee Public BS",
    shortName: "Sciences & Humanities",
    eyebrow: "Public BS foundations",
    briefing:
      "KPK's public universities and HED colleges carry strong, low-fee BS programmes in Physics, Mathematics, Chemistry, Botany/Zoology, English, Psychology, Economics and social sciences. For HED colleges, admission is direct FSc merit with no entry test; for universities, an entry test or NTS may apply. These are the most affordable BS routes in the province.",
    requiredBackground: "Relevant FSc/FA group (Pre-Engineering/ICS for Maths/Physics; Pre-Medical for life sciences; any group for English/social sciences)",
    primaryTests: "Direct FSc Merit (HED colleges) or university test / NTS NAT (public universities)",
    compareTop3: ["islamia-college-university-peshawar", "university-of-peshawar", "frontier-college-for-women-peshawar"],
  },
];

export function getDiscipline(slug: string): DisciplineDef | undefined {
  return DISCIPLINES.find((d) => d.slug === slug);
}

interface TrackRule {
  track: DecisionTrack;
  instituteSlugs: readonly string[];
  /** Match programs by name/category. Return a short "why" note, or null to skip. */
  match: (p: ProgramWithMerit) => string | null;
}

interface DisciplineRule {
  slug: DisciplineSlug;
  tracks: TrackRule[];
}

/** Human-curated, transparent field mapping. Only institutes/programmes that exist in the dataset are included. */
const RULES: DisciplineRule[] = [
  {
    slug: "cs-ai",
    tracks: [
      {
        track: "flagship",
        instituteSlugs: ["fast-nuces-peshawar", "giki-topi", "imsciences-peshawar", "uet-peshawar", "comsats-abbottabad", "islamia-college-university-peshawar", "university-of-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("computer science") || n === "bs software engineering" || n.includes("artificial intelligence")) {
            if (n.includes("artificial intelligence")) return "Dedicated BS AI programme with competitive test-based admission.";
            if (n.includes("software engineering")) return "BS Software Engineering with published closing-merit history.";
            return "Flagship CS programme with published test-weighted aggregate.";
          }
          return null;
        },
      },
      {
        track: "private-scholarship",
        instituteSlugs: ["cecos-university-peshawar", "city-university-peshawar", "sarhad-university-peshawar", "agriculture-university-peshawar", "awkum-mardan"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("computer science") || n.includes("software engineering") || n.includes("artificial intelligence") || n.includes("data science")) {
            if (p.instituteId === "inst_cecos_peshawar") return "Private CS/SE track with published merit-waiver tiers (up to 100%).";
            return "Private/public-sector CS/SE option with scholarship or lower-fee route.";
          }
          return null;
        },
      },
      {
        track: "low-fee-public",
        instituteSlugs: ["edwardes-college-peshawar", "government-college-peshawar", "gpgc-hayatabad", "gpgc-mardan", "jahanzeb-college-swat", "frontier-college-for-women-peshawar", "gpgc-abbottabad", "gpgc-mansehra", "gpgc-kohat", "gpgc-bannu", "gpgc-no1-dikhan", "women-university-mardan", "ust-bannu", "kust-kohat", "university-of-swat", "university-of-malakand"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("computer science") || n.includes("software engineering") || n.includes("information technology")) {
            return "Low-fee public/HED route; direct FSc merit for HED colleges (no entry test).";
          }
          return null;
        },
      },
    ],
  },
  {
    slug: "cyber-it",
    tracks: [
      {
        track: "flagship",
        instituteSlugs: ["giki-topi", "imsciences-peshawar", "uet-peshawar", "fast-nuces-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("cyber") || n.includes("data science") || n.includes("artificial intelligence") || n.includes("information technology")) {
            if (n.includes("cyber")) return "Dedicated cyber security programme at a selective KPK campus.";
            if (n.includes("data science")) return "Data science programme with published test-weighted merit.";
            if (n.includes("artificial intelligence")) return "AI programme with strong computing ecosystem.";
            return "IT/data-oriented programme with published merit record.";
          }
          return null;
        },
      },
      {
        track: "private-scholarship",
        instituteSlugs: ["cecos-university-peshawar", "city-university-peshawar", "sarhad-university-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("cyber") || n.includes("data science") || n.includes("artificial intelligence") || n.includes("information technology") || n.includes("software engineering")) {
            return "Private computing option; verify the exact test and waiver eligibility.";
          }
          return null;
        },
      },
      {
        track: "low-fee-public",
        instituteSlugs: ["agriculture-university-peshawar", "kust-kohat", "university-of-swat", "university-of-malakand", "ust-bannu", "awkum-mardan"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("information technology") || n.includes("data science") || n.includes("computer science") || n.includes("software engineering")) {
            if (n.includes("information technology")) return "Public-sector IT programme with lower semester fee.";
            return "Public-sector computing programme relevant to IT/data pathways.";
          }
          return null;
        },
      },
    ],
  },
  {
    slug: "engineering",
    tracks: [
      {
        track: "flagship",
        instituteSlugs: ["uet-peshawar", "giki-topi", "comsats-abbottabad"],
        match: (p) => {
          if (p.category !== "Engineering") return null;
          const n = p.name.toLowerCase();
          if (n.includes("civil") || n.includes("electrical") || n.includes("mechanical") || n.includes("computer systems") || n.includes("chemical") || n.includes("industrial") || n.includes("mechatronics") || n.includes("mining") || n.includes("agricultural")) {
            return "PEC-pathway engineering programme with published ETEA/GIKI/NTS merit.";
          }
          return null;
        },
      },
      {
        track: "private-scholarship",
        instituteSlugs: ["cecos-university-peshawar", "city-university-peshawar", "sarhad-university-peshawar"],
        match: (p) => {
          if (p.category !== "Engineering") return null;
          return "Private engineering option; confirm PEC status and accepted test (ETEA/NTS).";
        },
      },
      {
        track: "low-fee-public",
        instituteSlugs: [],
        match: () => null,
      },
    ],
  },
  {
    slug: "medical-allied",
    tracks: [
      {
        track: "flagship",
        instituteSlugs: ["khyber-medical-university", "university-of-peshawar", "comsats-abbottabad"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("nursing") || n.includes("physical therapy") || n.includes("dpt") || n.includes("medical lab") || n.includes("pharm-d") || n.includes("pharm d") || n.includes("biotechnology")) {
            if (p.instituteId === "inst_kmu_peshawar") return "KMU public health-sciences programme (KMU-CAT, 10/50/40 weightage).";
            if (n.includes("pharm")) return "Pharm-D programme; verify council recognition and test route.";
            return "Health/life-sciences programme with published merit record.";
          }
          return null;
        },
      },
      {
        track: "private-scholarship",
        instituteSlugs: ["cecos-university-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("biotechnology") || n.includes("dpt") || n.includes("medical") || n.includes("pharm") || n.includes("nursing")) {
            return "Private allied-health/biotech option; confirm clinical affiliation and test.";
          }
          return null;
        },
      },
      {
        track: "low-fee-public",
        instituteSlugs: ["awkum-mardan", "kust-kohat", "university-of-swat", "university-of-malakand"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("biotechnology") || n.includes("botany") || n.includes("zoology") || n.includes("microbiology")) {
            return "Public-sector life-science pathway with lower semester fee.";
          }
          return null;
        },
      },
    ],
  },
  {
    slug: "business",
    tracks: [
      {
        track: "flagship",
        instituteSlugs: ["imsciences-peshawar", "university-of-peshawar", "comsats-abbottabad", "awkum-mardan"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("bba") || n.includes("business") || n.includes("economics") || n.includes("accounting") || n.includes("commerce")) {
            if (p.instituteId === "inst_imsciences_peshawar") return "Flagship KPK business school with test/NAT-based admission.";
            return "University BBA/commerce programme with published closing merit.";
          }
          return null;
        },
      },
      {
        track: "private-scholarship",
        instituteSlugs: ["cecos-university-peshawar", "city-university-peshawar", "sarhad-university-peshawar", "edwardes-college-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("bba") || n.includes("business") || n.includes("accounting") || n.includes("commerce")) {
            if (p.instituteId === "inst_edwardes_peshawar") return "Autonomous college BBA with direct FSc merit and need/merit support.";
            return "Private/autonomous business option with published waiver tiers.";
          }
          return null;
        },
      },
      {
        track: "low-fee-public",
        instituteSlugs: ["gcms-peshawar", "gpgc-mansehra", "gpgc-no1-dikhan", "agriculture-university-peshawar", "kust-kohat", "ust-bannu", "gpgc-abbottabad"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("bba") || n.includes("business") || n.includes("accounting") || n.includes("commerce") || n.includes("economics")) {
            if (p.instituteId === "inst_gcms_peshawar") return "Dedicated HED management/commerce college; direct FSc merit, no entry test.";
            return "Low-fee public/HED commerce or economics option.";
          }
          return null;
        },
      },
    ],
  },
  {
    slug: "natural-social",
    tracks: [
      {
        track: "flagship",
        instituteSlugs: ["islamia-college-university-peshawar", "university-of-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          const ok = ["physics", "mathematics", "chemistry", "botany", "zoology", "english", "psychology", "economics", "international relations", "political", "sociology", "statistics", "islamic"].some(k => n.includes(k));
          if (ok) return "Public university BS programme with published merit and low semester fee.";
          return null;
        },
      },
      {
        track: "private-scholarship",
        instituteSlugs: ["edwardes-college-peshawar"],
        match: (p) => {
          const n = p.name.toLowerCase();
          if (n.includes("english") || n.includes("psychology") || n.includes("economics")) return "Autonomous college with direct FSc merit and scholarship support.";
          return null;
        },
      },
      {
        track: "low-fee-public",
        instituteSlugs: ["frontier-college-for-women-peshawar", "government-college-peshawar", "gpgc-hayatabad", "jahanzeb-college-swat", "gpgc-abbottabad", "gpgc-mardan", "gpgc-mansehra", "gpgc-kohat", "gpgc-bannu", "women-university-mardan"],
        match: (p) => {
          const n = p.name.toLowerCase();
          const ok = ["physics", "mathematics", "chemistry", "botany", "zoology", "english", "psychology", "economics", "statistics"].some(k => n.includes(k));
          if (ok) return "HED/public low-fee BS programme; direct FSc merit for HED colleges.";
          return null;
        },
      },
    ],
  },
];

function uniqueTests(programs: readonly ProgramWithMerit[]): string[] {
  return Array.from(new Set(programs.flatMap((p) => p.acceptedTests)));
}

export function resolveFieldGuide(slug: DisciplineSlug, bundles: readonly InstituteBundle[]): FieldGuide | null {
  const discipline = getDiscipline(slug);
  const rule = RULES.find((r) => r.slug === slug);
  if (!discipline || !rule) return null;

  const bySlug = new Map(bundles.map((b) => [b.institute.slug, b]));
  const used = new Set<string>();

  const tracks: FieldTrackGroup[] = rule.tracks.map((trackRule) => {
    const entries: FieldInstituteEntry[] = [];
    for (const instituteSlug of trackRule.instituteSlugs) {
      if (used.has(instituteSlug)) continue;
      const bundle = bySlug.get(instituteSlug);
      if (!bundle) continue;
      const picks: FieldProgrammePick[] = [];
      for (const program of bundle.programs) {
        const why = trackRule.match(program);
        if (why) picks.push({ program, why });
      }
      if (picks.length === 0) continue;
      used.add(instituteSlug);
      const closings = picks.map((p) => p.program.latestMerit?.closingAggregate).filter((v): v is number => typeof v === "number");
      const fees = picks.map((p) => p.program.semesterFee).filter((v): v is number => typeof v === "number");
      const minInters = picks.map((p) => p.program.minInterPercentage).filter((v): v is number => typeof v === "number");
      entries.push({
        bundle,
        track: trackRule.track,
        picks,
        topClosing: closings.length ? Math.max(...closings) : null,
        lowestFee: fees.length ? Math.min(...fees) : null,
        minInter: minInters.length ? Math.min(...minInters) : null,
        tests: uniqueTests(picks.map((p) => p.program)),
        maxWaiver: bundle.scholarships.reduce((m, s) => Math.max(m, s.waiverPercentage), 0),
      });
    }

    // Transparent ordering: highest published closing first, then lowest fee.
    entries.sort((a, b) => {
      const ac = a.topClosing ?? -1;
      const bc = b.topClosing ?? -1;
      if (bc !== ac) return bc - ac;
      return (a.lowestFee ?? Number.MAX_SAFE_INTEGER) - (b.lowestFee ?? Number.MAX_SAFE_INTEGER);
    });

    return { track: TRACKS[trackRule.track], entries };
  }).filter((g) => g.entries.length > 0);

  const allEntries = tracks.flatMap((t) => t.entries);
  const allClosings = allEntries.flatMap((e) => e.picks.map((p) => p.program.latestMerit?.closingAggregate).filter((v): v is number => typeof v === "number"));
  const allFees = allEntries.flatMap((e) => e.picks.map((p) => p.program.semesterFee).filter((v): v is number => typeof v === "number"));

  return {
    discipline,
    tracks,
    totalInstitutes: allEntries.length,
    totalProgrammes: allEntries.reduce((n, e) => n + e.picks.length, 0),
    closingMin: allClosings.length ? Math.min(...allClosings) : null,
    closingMax: allClosings.length ? Math.max(...allClosings) : null,
    feeMin: allFees.length ? Math.min(...allFees) : null,
    feeMax: allFees.length ? Math.max(...allFees) : null,
  };
}

/** Map a free-form bestForFields label / field name to the most relevant discipline slug. */
export function disciplineForFieldLabel(label: string): DisciplineSlug | null {
  const s = label.toLowerCase();
  if (/(cyber|data science|information technology|\bit\b)/.test(s)) return "cyber-it";
  if (/(computer science|software|artificial intelligence|\bai\b|\bcs\b|computing)/.test(s)) return "cs-ai";
  if (/(engineering|civil|electrical|mechanical|mechatronics|chemical|industrial|architecture|urban planning)/.test(s)) return "engineering";
  if (/(nursing|dpt|physical therapy|medical|pharm|allied health|biotech|mbbs|bds)/.test(s)) return "medical-allied";
  if (/(bba|business|commerce|accounting|finance|management|economics)/.test(s)) return "business";
  if (/(physics|math|chemistry|botany|zoology|english|psychology|social science|international relations|humanities|natural science|general science)/.test(s)) return "natural-social";
  // broad fallbacks
  if (s.includes("science")) return "natural-social";
  return null;
}

/** Map home-page category labels to a discipline slug. */
export function disciplineForCategory(category: string): DisciplineSlug | null {
  switch (category) {
    case "CS & IT":
      return "cs-ai";
    case "Engineering":
      return "engineering";
    case "Business":
      return "business";
    case "General Sciences":
      return "natural-social";
    default:
      return disciplineForFieldLabel(category);
  }
}
