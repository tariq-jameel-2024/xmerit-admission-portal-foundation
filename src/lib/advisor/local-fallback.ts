import { formatPkr } from "@/lib/format";
import { loadLiveLedger, type LiveLedgerSnapshot } from "@/lib/live-ledger";
import { percentage } from "@/lib/merit-engine";

import {
  calculateStudentBsOptions,
  compareKpkOptions,
  evaluateFscCollegeOptions,
  getDeadlinesAndTestSchedule,
  lookupInstituteOrProgramme,
} from "./tools";
import type { AdvisorCard, AdvisorPrefillContext, AdvisorProgrammeCard } from "./types";

export interface LocalAdvisorResult {
  reply: string;
  toolsUsed: string[];
  cards: AdvisorCard[];
  followUpSuggestions: string[];
}

function isRomanUrdu(text: string): boolean {
  return /\b(mere|mera|meri|mai|mein|kitni|kitna|milegi|milega|mil|sakta|sakti|kya|hogi|hoga|bina|ke|ka|ki|aur|awr|chahiye|kahan|konsa|kaunsa|hai|hain|par|pe|se|sy|batao|bataen|yr|yaar|masla|karna|karo|bhai)\b/i.test(
    text,
  );
}

function isOffTopic(text: string): boolean {
  const educationDomain =
    /\b(merit|aggregate|fsc|matric|ssc|hssc|bs|bscs|bsse|bba|dpt|nursing|pharm|etea|kmu|mdcat|nat|nts|fast|giki|cecos|uet|imsciences|uop|icp|islamia|edwardes|awkum|comsats|kust|swat|malakand|bannu|hed|ocas|hadaf|pmdc|peace|concordia|mec|jcw|college|university|admission|deadline|fee|fees|scholarship|waiver|hostel|migration|part-?1|part-?2|1st\s*year|2nd\s*year|bise|peshawar|mardan|abbottabad|kohat|mansehra|dikhan|d\.i\.khan|quota|fata|hafiz|marks|percent|%|compare|engineering|medical|computer|cs|ai|cyber|data|it|subject|practical|theory|quran|passing|grade|xmerit)\b/i.test(
      text,
    );
  if (educationDomain) return false;

  return /\b(python|javascript|react\s+code|sql\s+query|prime\s+minister|election|politics|cricket|ipl|psl|bitcoin|crypto|recipe|biryani|movie|song|weather|poem|joke|translate\s+to\s+french)\b/i.test(
    text,
  );
}

const KNOWN_INSTITUTE_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: "CECOS", pattern: /\bcecos\b/i },
  { label: "FAST", pattern: /\bfast\b|\bnuces\b/i },
  { label: "UET Peshawar", pattern: /\buetp\b|\buet\s*peshawar\b|\buet\b/i },
  { label: "UET Mardan", pattern: /\buetm\b|\buet\s*mardan\b/i },
  { label: "IMSciences", pattern: /\bims\b|\bimsciences\b/i },
  { label: "Islamia College", pattern: /\bicp\b|\bislamia\b/i },
  { label: "Edwardes", pattern: /\bedwardes\b|\becp\b/i },
  { label: "GIKI", pattern: /\bgiki\b/i },
  { label: "KMU", pattern: /\bkmu\b|\bkhyber medical\b/i },
  { label: "UoP", pattern: /\buop\b|\buniversity of peshawar\b|\bpeshawar university\b/i },
  { label: "AUP", pattern: /\baup\b|\bagriculture university\b/i },
  { label: "CUSIT", pattern: /\bcusit\b|\bcity university\b/i },
  { label: "SUIT", pattern: /\bsuit\b|\bsarhad university\b/i },
  { label: "COMSATS", pattern: /\bcomsats\b/i },
  { label: "AWKUM", pattern: /\bawkum\b|\babdul wali khan\b/i },
  { label: "KUST", pattern: /\bkust\b|\bkohat university of science\b/i },
  { label: "SBBWU", pattern: /\bsbbwu\b|\bshaheed benazir bhutto women university\b/i },
  { label: "WUM", pattern: /\bwum\b|\bwomen university mardan\b/i },
  { label: "WUS", pattern: /\bwus\b|\bwomen university swabi\b/i },
  { label: "INU", pattern: /\binu\b|\biqra national university\b/i },
  { label: "PAF-IAST", pattern: /\bpaf[-\s]?iast\b|\bpaf iast\b/i },
  { label: "UEAS Swat", pattern: /\bueas\b|\buniversity of engineering and applied sciences\b/i },
  { label: "SBBU Sheringal", pattern: /\bsbbu\b|\bbenazir bhutto university sheringal\b/i },
  { label: "KKKUK", pattern: /\bkkkuk\b|\bkhushal khan khattak university\b/i },
  { label: "ULM", pattern: /\bulm\b|\buniversity of lakki marwat\b/i },
  { label: "UAD", pattern: /\buad\b|\bagriculture university d\.?i\.?\s*khan\b/i },
  { label: "FATA University", pattern: /\bfata university\b|\bfu\b|\bfata uni\b/i },
  { label: "GC Peshawar", pattern: /\bgc\s*peshawar\b|\bgcms\b|\bgovt\.?\s*college peshawar\b|\bgovernment college peshawar\b/i },
  { label: "GPGC Hayatabad", pattern: /\bgpgc\s*hayatabad\b/i },
  { label: "GPGC Mardan", pattern: /\bgpgc\s*mardan\b/i },
  { label: "Jahanzeb Swat", pattern: /\bjahanzeb\b/i },
  { label: "Frontier College", pattern: /\bfrontier college\b|\bfcw\b/i },
  { label: "Hadaf", pattern: /\bhadaf\b|\bpgc\b/i },
  { label: "PMDC", pattern: /\bpmdc\b|\bpeshawar model\b/i },
  { label: "Peace", pattern: /\bpeace\b/i },
  { label: "Concordia", pattern: /\bconcordia\b/i },
  { label: "MEC", pattern: /\bmec\b|\bmuslim educational\b/i },
  { label: "JCW", pattern: /\bjcw\b|\bjinnah college\b/i },
  { label: "GPGC Haripur", pattern: /\bgpgc\s*haripur\b/i },
  { label: "GPGC Charsadda", pattern: /\bgpgc\s*charsadda\b/i },
  { label: "GPGC Nowshera", pattern: /\bgpgc\s*nowshera\b/i },
  { label: "GPGC Khar Bajaur", pattern: /\bgpgc\s*khar\b|\bkhar\s*bajaur\b|\bbajaur college\b/i },
  { label: "GPGC Jamrud", pattern: /\bgpgc\s*jamrud\b|\bjamrud college\b/i },
  { label: "GPGC Parachinar", pattern: /\bgpgc\s*parachinar\b|\bparachinar college\b/i },
  { label: "GPGC Lakki Marwat", pattern: /\bgpgc\s*lakki\b|\blakki marwat college\b/i },
  { label: "GPGC Buner", pattern: /\bgpgc\s*buner\b/i },
];

function extractInstitutes(text: string): string[] {
  const hits: string[] = [];
  for (const entry of KNOWN_INSTITUTE_PATTERNS) {
    if (entry.pattern.test(text) && !hits.includes(entry.label)) {
      hits.push(entry.label);
    }
  }
  return hits;
}

function extractDistricts(text: string): string[] {
  const map: Array<[RegExp, string]> = [
    [/\bpeshawar\b/i, "Peshawar"],
    [/\bmardan\b/i, "Mardan"],
    [/\babbottabad\b/i, "Abbottabad"],
    [/\bswat\b/i, "Swat"],
    [/\bkohat\b/i, "Kohat"],
    [/\bbannu\b/i, "Bannu"],
    [/\bmansehra\b/i, "Mansehra"],
    [/\bd\.?\s*i\.?\s*khan\b/i, "D.I. Khan"],
    [/\bmalakand\b|\bchakdara\b/i, "Malakand"],
    [/\btopi\b|\bswabi\b/i, "Swabi"],
  ];
  const out: string[] = [];
  for (const [re, name] of map) {
    if (re.test(text)) out.push(name);
  }
  return out;
}

function extractBudgetPkr(text: string): number | null {
  const m = text.match(/(?:under|below|max|less than|within|<=?)\s*(?:pkr|rs\.?)?\s*(\d+(?:\.\d+)?)\s*(k|thousand|hazar|lakh)?/i);
  if (m) {
    const val = Number(m[1]);
    const unit = (m[2] ?? "").toLowerCase();
    if (unit === "lakh") return Math.round(val * 100_000);
    if (unit === "k" || unit === "thousand" || unit === "hazar" || val < 500) {
      return Math.round(val * 1000);
    }
    return Math.round(val);
  }
  const slashSem = text.match(/(\d+(?:\.\d+)?)\s*k\s*\/\s*sem/i);
  if (slashSem) return Math.round(Number(slashSem[1]) * 1000);
  return null;
}

function extractDiscipline(text: string): string | null {
  if (/\b(bscs|cs|computer science|computing)\b/i.test(text)) return "CS";
  if (/\b(software engineering|bsse)\b/i.test(text)) return "Software Engineering";
  if (/\b(artificial intelligence|\bai\b)\b/i.test(text)) return "Artificial Intelligence";
  if (/\b(cyber\s*security)\b/i.test(text)) return "Cyber Security";
  if (/\b(data science)\b/i.test(text)) return "Data Science";
  if (/\b(engineering|civil|electrical|mechanical|chemical|mechatronics)\b/i.test(text)) return "Engineering";
  if (/\b(nursing|bsn|dpt|physical therapy|pharm-?d|allied health|mlt)\b/i.test(text)) return "Allied Health";
  if (/\b(bba|business|commerce|accounting|finance)\b/i.test(text)) return "Business";
  return null;
}

function extractTests(text: string): Record<string, number | { obtained: number; total: number }> {
  const tests: Record<string, number | { obtained: number; total: number }> = {};
  const patterns: Array<[RegExp, string]> = [
    [/\betea(?:\s+engg?)?\s*(?:score|marks|:|=)?\s*(\d{1,3})(?:\s*\/\s*(\d{2,3}))?/i, "ETEA_ENGG"],
    [/\bkmu[-\s]*cat\s*(?:score|marks|:|=)?\s*(\d{1,3})(?:\s*\/\s*(\d{2,3}))?/i, "KMU_CAT"],
    [/\bmdcat\s*(?:score|marks|:|=)?\s*(\d{1,3})(?:\s*\/\s*(\d{2,3}))?/i, "MDCAT"],
    [/\b(?:nts\s*)?nat\s*(?:score|marks|:|=)?\s*(\d{1,3})(?:\s*\/\s*(\d{2,3}))?/i, "NTS_NAT"],
    [/\bfast(?:\s*nu)?\s*(?:test)?\s*(?:score|marks|:|=)?\s*(\d{1,3})(?:\s*\/\s*(\d{2,3}))?/i, "FAST_NU"],
    [/\bgiki\s*(?:test)?\s*(?:score|marks|:|=)?\s*(\d{1,3})(?:\s*\/\s*(\d{2,3}))?/i, "GIKI_TEST"],
  ];
  for (const [re, key] of patterns) {
    const m = text.match(re);
    if (m) {
      const obtained = Number(m[1]);
      const total = m[2] ? Number(m[2]) : key === "MDCAT" && obtained > 100 ? 200 : 100;
      tests[key] = { obtained, total };
    }
  }
  return tests;
}

export async function parseStudentQueryLocally(
  query: string,
  prefill?: AdvisorPrefillContext | null,
  ledgerOverride?: LiveLedgerSnapshot,
): Promise<LocalAdvisorResult> {
  const ledger = ledgerOverride ?? (await loadLiveLedger());
  const ru = isRomanUrdu(query);

  if (isOffTopic(query)) {
    return {
      reply: ru
        ? "Main sirf **xMerit KPK Admissions Advisor** hoon — main KPK Matric/FSc BISE marks, FSc colleges, BS university merits, entry tests (ETEA, KMU-CAT, NAT, FAST, GIKI), fees, scholarships aur admission deadlines ke mutalliq madad kar sakta hoon."
        : "I am the **xMerit KPK Admissions Advisor** — strictly scoped to KPK Matric/FSc BISE boards, college/university admissions, entry tests (ETEA, KMU-CAT, NAT, FAST, GIKI), fees, scholarships, and verified deadlines.",
      toolsUsed: [],
      cards: [],
      followUpSuggestions: [
        "FSc Pre-Engg 980/1200 & ETEA 65 — best CS options in Peshawar under PKR 95k/sem?",
        "CECOS mein 82% FSc marks par kitni scholarship milegi aur net fee kya hogi?",
      ],
    };
  }

  const institutes = extractInstitutes(query);
  const districts = extractDistricts(query);
  const budget = extractBudgetPkr(query);
  const discipline = extractDiscipline(query);
  const tests = extractTests(query);
  const noTestOnly = /\b(no\s*entry\s*test|no\s*test|bina\s*entry\s*test|bina\s*test|without\s*test|direct\s*fsc|direct\s*merit)\b/i.test(query);

  // Past paper / blueprint / syllabus / negative marking queries
  if (/\b(past\s*paper|paper\s*pattern|mcq|syllabus|negative\s*marking|blueprint|solved\s*paper|sample\s*paper)\b/i.test(query)) {
    const { lookupPastPaperBlueprints } = await import("./tools");
    const res = await lookupPastPaperBlueprints(query);
    return {
      reply: res.summary,
      toolsUsed: ["lookupPastPaperBlueprints"],
      cards: res.cards as unknown as AdvisorCard[],
      followUpSuggestions: ["ETEA MCQ distribution", "KMU-CAT negative marking?", "FAST test pattern"],
    };
  }

  // Campus map / location / directions queries
  if (/\b(map|location|address|directions|where\s+is|kahan|route|campus)\b/i.test(query)) {
    const { getCampusCoordinate } = await import("@/data/kpk-campus-coordinates");
    const q = query.toLowerCase();
    const inst = ledger.institutes.find((b) => {
      const hay = `${b.institute.slug} ${b.institute.name} ${b.institute.shortName}`.toLowerCase();
      return institutes.some((name) => hay.includes(name.toLowerCase())) || q.includes(b.institute.slug) || q.includes(b.institute.shortName.toLowerCase());
    }) ?? (institutes.length > 0 ? ledger.institutes.find((b) => query.toLowerCase().includes(b.institute.shortName.toLowerCase().split(" ")[0]!)) : null);
    if (inst) {
      const c = getCampusCoordinate(inst.institute.slug);
      if (c) {
        const gmaps = `https://www.google.com/maps/dir/?api=1&destination=${c.lat},${c.lng}`;
        return {
          reply: ru
            ? `**${inst.institute.name}** ka campus: ${c.address}. Transit: ${c.transitNote}. Map: /map?focus=${inst.institute.slug} · Directions: ${gmaps}`
            : `**${inst.institute.name}** campus: ${c.address}. Transit: ${c.transitNote}. Map: /map?focus=${inst.institute.slug} · Directions: ${gmaps}`,
          toolsUsed: ["campusLocationLookup"],
          cards: [],
          followUpSuggestions: [`${inst.institute.shortName} fees`, `${inst.institute.shortName} deadlines`],
        };
      }
    }
  }

  // Extract Matric / FSc / Part-I / Percentage numbers
  const matricFrac = query.match(/\bmatric[^0-9]{0,20}(\d{3,4})\s*\/\s*(\d{3,4})/i);
  const fscFrac = query.match(/\b(?:fsc|inter|hssc|pre[-\s]*engg?|pre[-\s]*med(?:ical)?|ics|fcs)[^0-9]{0,24}(\d{3,4})\s*\/\s*(\d{3,4})/i);
  const part1Frac = query.match(/\b(?:part[-\s]*1|part[-\s]*i|1st\s*year)[^0-9]{0,20}(\d{3,4})\s*\/\s*(\d{3,4})/i);
  const genericFrac = query.match(/\b(\d{3,4})\s*\/\s*(1200|1100|600|550)\b/);
  const pctMatch = query.match(/\b(\d{2}(?:\.\d{1,2})?)\s*%/);

  const studyGroup =
    /\bpre[-\s]*med/i.test(query)
      ? "Pre-Medical"
      : /\b(ics|fcs)\b/i.test(query)
        ? "ICS"
        : /\b(fa|humanities|i\.?com|commerce|d\.?com)\b/i.test(query)
          ? "Humanities/Commerce"
          : /\bpre[-\s]*eng/i.test(query)
            ? "Pre-Engineering"
            : prefill?.studyGroup ?? "Pre-Engineering";

  const gender = /\b(female|girls?|women|woman)\b/i.test(query)
    ? "FEMALE"
    : /\b(male|boys?)\b/i.test(query)
      ? "MALE"
      : prefill?.gender ?? "MALE";

  const quota = /\b(ex[-\s]*fata|merged\s*district|fata)\b/i.test(query)
    ? "EX_FATA"
    : /\b(local|district)\b/i.test(query)
      ? "LOCAL"
      : prefill?.quota ?? "OPEN";

  const isHafiz = /\bhafiz\b/i.test(query) || Boolean(prefill?.isHafiz);

  // 1. Compare flow (explicit compare/vs, or 2+ institutes mentioned without BS eligibility-check cues)
  const isEligibilityAsk = /\b(mil\s*sakta|mil\s*sakti|eligible|eligibility|chance|admission\s*ho)\b/i.test(query);
  if (/\bcompare|vs|versus\b/i.test(query) || (institutes.length >= 2 && !isEligibilityAsk)) {
    const targetNames = institutes.length >= 2 ? institutes : ["CECOS", "FAST", "IMSciences"];
    const matricObtained = matricFrac ? Number(matricFrac[1]) : null;
    const matricTotal = matricFrac ? Number(matricFrac[2]) : 1200;
    const isFscCompare =
      Boolean(matricFrac) ||
      /\bfsc|matric|1st\s*year|2nd\s*year|boys|girls|hadaf|pmdc|peace|concordia|mec|jcw\b/i.test(query);

    const cmp = await compareKpkOptions(
      targetNames,
      isFscCompare ? studyGroup : discipline,
      ledger,
    );

    let fscEval: Awaited<ReturnType<typeof evaluateFscCollegeOptions>> | null = null;
    if (isFscCompare && matricObtained !== null) {
      fscEval = await evaluateFscCollegeOptions({
        stage: "FIRST_YEAR",
        marksObtained: matricObtained,
        marksTotal: matricTotal,
        track: studyGroup,
        gender: gender === "FEMALE" ? "GIRLS" : "BOYS",
        district: districts[0] ?? null,
        limit: 50,
      }, ledger);
    }

    const activeRows = cmp.cards[0]?.rows ?? [];
    const lines: string[] = [];
    if (fscEval && fscEval.percentage !== null) {
      lines.push(
        ru
          ? `Aap ke **${matricObtained}/${matricTotal} (${fscEval.percentage.toFixed(2)}%)** Matric marks aur **${studyGroup}** (${gender === "FEMALE" ? "Girls" : "Boys"}) ke hisaab se comparison:`
          : `Comparison for **${matricObtained}/${matricTotal} (${fscEval.percentage.toFixed(2)}%)** Matric (${studyGroup}, ${gender === "FEMALE" ? "Girls" : "Boys"}):`,
      );
    } else {
      lines.push(
        ru
          ? `**${targetNames.join(" vs ")}** ka side-by-side comparison:`
          : `Side-by-side comparison of **${targetNames.join(" vs ")}**:`,
      );
    }

    for (const r of activeRows) {
      lines.push(
        `- **${r.shortName}** (${r.sectorLabel}, ${r.district}): Closing **${r.closingRange}** · Fee **${r.semesterFeeRange}** · Max Waiver **${r.maxWaiver}%** · Hostel: ${r.hasHostel ? "Yes" : "No"}`,
      );
    }

    if (fscEval && fscEval.percentage !== null) {
      const relevantCards = fscEval.cards.filter((c) =>
        targetNames.some((n) => {
          const ln = n.toLowerCase();
          return (
            c.collegeShortName.toLowerCase().includes(ln) ||
            c.collegeName.toLowerCase().includes(ln) ||
            (ln.includes("islamia") && c.collegeSlug.includes("islamia")) ||
            (ln.includes("gc peshawar") && c.collegeSlug.includes("government-college-peshawar"))
          );
        }),
      );
      for (const c of relevantCards) {
        lines.push(
          `  • **${c.collegeShortName} (${c.groupName})**: ${c.statusText} (Closing ${c.closingPercent ?? "—"}%) · Net 1st-Yr Fee **${formatPkr(c.netYearFee)}**${c.scholarshipLabel ? ` via ${c.scholarshipLabel}` : ""}`,
        );
      }
      return {
        reply: lines.join("\n"),
        toolsUsed: ["compareKpkOptions", "evaluateFscCollegeOptions"],
        cards: [...cmp.cards, ...relevantCards.slice(0, 4)],
        followUpSuggestions: [
          "Show KPK BISE 1200 marks theory + practical breakdown",
          "2nd year migration rules & Part-I scholarships in Peshawar",
        ],
      };
    }

    return {
      reply: lines.join("\n"),
      toolsUsed: ["compareKpkOptions"],
      cards: cmp.cards,
      followUpSuggestions: [
        "Open full comparison matrix",
        "Check verified deadlines & entry test windows",
      ],
    };
  }

  // 2. Deadlines / Schedule query
  if (/\b(deadline|last\s*date|schedule|when|open|spring\s*2027|fall\s*2027|kab\s*open|test\s*date)\b/i.test(query) && !fscFrac && !matricFrac && !pctMatch) {
    const dl = await getDeadlinesAndTestSchedule(query, ledger);
    const lines = [
      ru
        ? `**Verified PKT Status (${dl.checkedAtPkt}):** xMerit sirf official notice se verified exact dates dikhata hai; unannounced portals **Awaiting official notice** rehte hain.`
        : `**Verified PKT Status (${dl.checkedAtPkt}):** Exact dates appear only when verified from an official notice; unannounced portals remain **Awaiting official notice**.`,
    ];
    for (const t of dl.entranceTests.slice(0, 4)) {
      lines.push(`- **${t.title}**: ${t.statusLabel} · Window: ${t.typicalScheduleWindow}`);
    }
    for (const c of dl.admissionCycles.slice(0, 4)) {
      lines.push(`- **${c.instituteName}** (${c.intakeSession}): ${c.statusLabel} · ${c.typicalAnnualWindow}`);
    }
    return {
      reply: lines.join("\n"),
      toolsUsed: ["getDeadlinesAndTestSchedule"],
      cards: dl.cards,
      followUpSuggestions: [
        "Which KPK universities offer Spring 2027 intake?",
        "ETEA & KMU-CAT weightage rules",
      ],
    };
  }

  // 3. BISE marks scheme / FSc 1st or 2nd year query
  const asksBiseScheme = /\b(bise|subject|theory|practical|mutala|passing\s*rule|600\s*\+\s*600|1200\s*marks)\b/i.test(query);
  const isFscCollegeQuery =
    Boolean(matricFrac) ||
    Boolean(part1Frac) ||
    asksBiseScheme ||
    /\b(1st\s*year|2nd\s*year|fsc\s*college|fsc\s*admission|migration|hadaf|pmdc|peace|concordia|mec|jcw)\b/i.test(query);

  if (isFscCollegeQuery && !/\bbs\b|bscs|bsse|bba|engineering\s*test|etea/i.test(query)) {
    const stage: "FIRST_YEAR" | "SECOND_YEAR" =
      part1Frac || /\b(2nd\s*year|migration|part[-\s]*1|part[-\s]*i)\b/i.test(query)
        ? "SECOND_YEAR"
        : "FIRST_YEAR";
    const marksObtained = part1Frac
      ? Number(part1Frac[1])
      : matricFrac
        ? Number(matricFrac[1])
        : genericFrac
          ? Number(genericFrac[1])
          : pctMatch
            ? Math.round((Number(pctMatch[1]) / 100) * (stage === "SECOND_YEAR" ? 600 : 1200))
            : null;
    const marksTotal = part1Frac
      ? Number(part1Frac[2])
      : matricFrac
        ? Number(matricFrac[2])
        : genericFrac
          ? Number(genericFrac[2])
          : stage === "SECOND_YEAR"
            ? 600
            : 1200;

    const fscRes = await evaluateFscCollegeOptions({
      stage,
      marksObtained,
      marksTotal,
      track: studyGroup,
      gender: gender === "FEMALE" ? "GIRLS" : "BOYS",
      district: districts[0] ?? null,
      collegeQuery: institutes[0] ?? null,
      includeMarksScheme: true,
      limit: 6,
    }, ledger);

    const lines: string[] = [];
    if (fscRes.percentage !== null) {
      lines.push(
        ru
          ? `**${stage === "SECOND_YEAR" ? "2nd Year Migration / Part-I" : "1st Year FSc"}** (${marksObtained}/${marksTotal} = **${fscRes.percentage.toFixed(2)}%**):`
          : `**${stage === "SECOND_YEAR" ? "2nd Year Migration / Part-I" : "1st Year FSc"}** (${marksObtained}/${marksTotal} = **${fscRes.percentage.toFixed(2)}%**):`,
      );
    } else {
      lines.push(
        ru
          ? `KPK **${stage === "SECOND_YEAR" ? "2nd Year Migration" : "FSc Colleges"}** aur **BISE 600 + 600 = 1200** scheme:`
          : `KPK **${stage === "SECOND_YEAR" ? "2nd Year Migration" : "FSc Colleges"}** & **BISE 600 + 600 = 1200** scheme:`,
      );
    }

    for (const o of fscRes.options.slice(0, 5)) {
      lines.push(
        `- **${o.collegeShortName} — ${o.groupName}**: ${o.status} · 1st Yr **${formatPkr(o.firstYearFeePkr)}** · 2nd Yr **${formatPkr(o.secondYearFeePkr)}** (Net: **${formatPkr(o.netYearFeePkr)}**${o.bestWaiverPercentage > 0 ? `, ${o.bestWaiverPercentage}% waiver` : ""})`,
      );
    }

    if (asksBiseScheme && fscRes.biseMarksScheme) {
      const hssc = fscRes.biseMarksScheme.hssc;
      lines.push(
        `\n**${hssc.system} (${hssc.grandTotal} = 600 Part-I + 600 Part-II):**`,
        `- Part-I: ${hssc.part1.subjects.map((s) => `${s.subject} (${s.theory} Th${s.practical ? `+${s.practical} Pr` : ""})`).join(", ")}`,
        `- Passing rule: ${hssc.passingRule}`,
      );
    }

    return {
      reply: lines.join("\n"),
      toolsUsed: ["evaluateFscCollegeOptions"],
      cards: fscRes.cards.slice(0, 6),
      followUpSuggestions: [
        "Compare Islamia College, GC Peshawar & Hadaf for Pre-Medical",
        "Check 2nd year lateral migration NOC & BISE fee",
      ],
    };
  }

  // 4. Institute scholarship / fee / deep lookup (e.g. "CECOS mein 82% FSc marks par kitni scholarship milegi aur net fee kya hogi?")
  if (institutes.length === 1 && Object.keys(tests).length === 0 && !fscFrac && !part1Frac) {
    const fscPercent = pctMatch
      ? Number(pctMatch[1])
      : prefill?.fscMarks && prefill?.fscTotal
        ? percentage(prefill.fscMarks, prefill.fscTotal)
        : null;
    const lookup = await lookupInstituteOrProgramme(institutes[0]!, {
      fscPercent,
      gender,
      disciplineQuery: discipline,
    }, ledger);

    const bs = lookup.bsInstitutes[0];
    if (bs) {
      const lines: string[] = [];
      lines.push(
        ru
          ? `**${bs.name}** (${bs.sector}, ${bs.district}) — ${bs.address}${bs.hasHostel ? " · Hostel available" : " · No hostel"}:`
          : `**${bs.name}** (${bs.sector}, ${bs.district}) — ${bs.address}${bs.hasHostel ? " · Hostel available" : " · No hostel"}:`,
      );

      if (fscPercent !== null) {
        const autoSchols = bs.scholarships.filter((s) => s.minFscPercentage !== null && fscPercent >= s.minFscPercentage);
        const matched = bs.programmes.slice(0, 5);
        const topAutoWaiver = matched[0]?.matchedWaiverPercent ?? 0;
        const conditionalOnly = topAutoWaiver === 0 && autoSchols.length > 0;
        lines.push(
          ru
            ? topAutoWaiver > 0
              ? `**${fscPercent.toFixed(2)}% FSc** par automatic challan waiver: **${topAutoWaiver}%** (guaranteed fee deduction).`
              : conditionalOnly
                ? `**${fscPercent.toFixed(2)}% FSc** par koi **automatic** blanket fee waiver nahi milta. Neeche di gayi fees full guaranteed challan hain; sirf conditional need/quota/position-holder aid ke liye scrutiny apply hoti hai.`
                : `**${fscPercent.toFixed(2)}% FSc** par koi automatic merit waiver eligible nahi — full published fee lagu hogi.`
            : topAutoWaiver > 0
              ? `At **${fscPercent.toFixed(2)}% FSc**, automatic challan waiver: **${topAutoWaiver}%**.`
              : `At **${fscPercent.toFixed(2)}% FSc**, there is **no automatic fee-challan discount** — full published semester fee applies (conditional need/quota/top-position aid requires separate verification).`,
        );
        for (const p of matched) {
          lines.push(
            `- **${p.programName}** (${p.weightage} · Tests: ${p.acceptedTests.join("/")}): Regular **${formatPkr(p.regularSemesterFeePkr)}/sem** · Guaranteed Net **${formatPkr(p.netSemesterFeeAfterWaiverPkr)}/sem** · 1st Sem Payable **${formatPkr(p.firstSemesterTotalPkr)}** · ${p.totalSemesters}-Sem Cost **${formatPkr(p.fullDegreeCostPkr)}**`,
          );
        }
      } else {
        for (const p of bs.programmes.slice(0, 5)) {
          lines.push(
            `- **${p.programName}** (${p.weightage} · Tests: ${p.acceptedTests.join("/")}): Regular **${formatPkr(p.regularSemesterFeePkr)}/sem** · 1st Sem Payable **${formatPkr(p.firstSemesterTotalPkr)}** · ${p.totalSemesters}-Sem Total **${formatPkr(p.fullDegreeCostPkr)}** · Closing **${p.latestClosingMerit != null ? `${p.latestClosingMerit.toFixed(2)}%` : "—"}**`,
          );
        }
      }
      if (bs.scholarships.length > 0) {
        lines.push(
          `Scholarships / Aid: ${bs.scholarships.map((s) => `${s.title} (${s.waiverPercentage}%)`).join(" · ")}`,
        );
      }

      return {
        reply: lines.join("\n"),
        toolsUsed: ["lookupInstituteOrProgramme"],
        cards: lookup.cards.slice(0, 6),
        followUpSuggestions: [
          `Compare ${bs.shortName} with FAST & IMSciences`,
          `When do ${bs.shortName} admissions open?`,
        ],
      };
    }
  }

  // 5. "No entry test" BS options (with or without explicit marks)
  if (noTestOnly && !fscFrac && !part1Frac && !pctMatch && !prefill?.fscMarks) {
    const targetDistricts = districts.length > 0 ? districts : [];
    const matchedCards: AdvisorProgrammeCard[] = [];

    for (const bundle of ledger.institutes) {
      const inst = bundle.institute;
      if (targetDistricts.length > 0 && !targetDistricts.some((d) => inst.district.toLowerCase() === d.toLowerCase())) {
        continue;
      }
      if (gender === "MALE" && /women|girls|frontier-college/i.test(inst.slug)) continue;
      for (const p of bundle.programs) {
        const isNoTest =
          inst.type === "COLLEGE" ||
          p.testWeight === 0 ||
          p.acceptedTests.some((t) => /direct|none|no entry/i.test(t));
        if (!isNoTest) continue;
        if (discipline) {
          const n = p.name.toLowerCase();
          if (discipline === "CS" && !/(computer|software|artificial|data|cyber|information technology)/.test(n)) continue;
        }
        const totalSems = Math.max(2, Math.round((p.durationYears ?? 4) * 2));
        matchedCards.push({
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
          closingLabel: p.latestMerit ? `${p.latestMerit.session} · List ${p.latestMerit.listNumber}` : null,
          diff: null,
          band: null,
          status: "INFO",
          statusText: "Direct FSc Merit · No Test",
          reason: inst.slug === "edwardes-college-peshawar" ? "Autonomous FSc + interview" : "HED KPK OCAS Direct FSc Merit (Hafiz +20 / Gap -10 applies)",
          semesterFee: p.semesterFee,
          admissionFee: p.admissionFee,
          firstSemesterTotal: p.semesterFee != null ? p.semesterFee + (p.admissionFee ?? 0) : null,
          fullDegreeCost: p.semesterFee != null ? p.semesterFee * totalSems + (p.admissionFee ?? 0) : null,
          bestWaiverPercentage: 0,
          netSemesterFee: p.semesterFee,
          scholarshipTitle: bundle.scholarships[0]?.title ?? null,
          acceptedTests: [...p.acceptedTests],
          weightageLabel: "100% Adjusted FSc (No Test)",
          quotaLabel: "Open / District Local",
          detailHref: `/institutes/${inst.slug}/programs/${encodeURIComponent(p.name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))}`,
          officialUrl: inst.applyUrl,
        });
      }
    }

    // Prioritize PUBLIC HED colleges first when user asks for "govt college"
    const govtOnly = /\b(govt|government|sarkari|hed|public)\b/i.test(query);
    const filteredCards = govtOnly
      ? matchedCards.filter((c) => c.sector === "PUBLIC")
      : matchedCards;
    filteredCards.sort((a, b) => (a.semesterFee ?? 999_999) - (b.semesterFee ?? 999_999));

    const lines = [
      ru
        ? `Bina entry test ke (${govtOnly ? "Public HED Govt Colleges" : "Direct FSc Merit"})${targetDistricts.length ? ` **${targetDistricts.join(" / ")}** mein` : ""} ye options maujood hain (100% Adjusted FSc merit par, Hafiz +20 / Gap -10 ke saath):`
        : `Direct FSc merit options with no entry test${targetDistricts.length ? ` in **${targetDistricts.join(" / ")}**` : ""} (100% Adjusted FSc):`,
    ];
    for (const c of filteredCards.slice(0, 6)) {
      lines.push(
        `- **${c.instituteShortName}** (${c.district}) — ${c.programName}: Last closing **${c.closingAggregate != null ? `${c.closingAggregate.toFixed(2)}%` : "—"}** · Fee **${formatPkr(c.semesterFee)}/sem**`,
      );
    }
    if (filteredCards.length === 0) {
      lines.push(
        ru
          ? "Is exact filter par koi direct-merit govt college record nahi mila — district ya gender filter hata kar check karein."
          : "No direct-merit college matched that exact filter; try widening the district or programme.",
      );
    }

    return {
      reply: lines.join("\n"),
      toolsUsed: ["calculateStudentBsOptions"],
      cards: filteredCards.slice(0, 6),
      followUpSuggestions: [
        "Apne FSc marks batayen (e.g. 900/1200) to main aapka exact chance calculate karoon",
        "Show HED KPK admission portal deadlines",
      ],
    };
  }

  // 6. General BS merit calculation (with user marks or prefill context)
  const fscObtained = fscFrac
    ? Number(fscFrac[1])
    : part1Frac
      ? Number(part1Frac[1])
      : genericFrac
        ? Number(genericFrac[1])
        : pctMatch
          ? Math.round((Number(pctMatch[1]) / 100) * 1200)
          : prefill?.fscMarks ?? 960;
  const fscTotal = fscFrac
    ? Number(fscFrac[2])
    : part1Frac
      ? Number(part1Frac[2])
      : genericFrac
        ? Number(genericFrac[2])
        : pctMatch
          ? 1200
          : prefill?.fscTotal ?? 1200;

  const matricObtained = matricFrac
    ? Number(matricFrac[1])
    : prefill?.matricMarks ?? null;
  const matricTotal = matricFrac
    ? Number(matricFrac[2])
    : prefill?.matricTotal ?? 1200;

  const mergedTests = { ...tests };
  if (Object.keys(mergedTests).length === 0 && prefill?.testType && prefill.testType !== "NONE" && prefill.testType !== "DIRECT_HED_FSC" && typeof prefill.testObtained === "number") {
    mergedTests[prefill.testType] = {
      obtained: prefill.testObtained,
      total: prefill.testTotal ?? 100,
    };
  }

  const bsRes = await calculateStudentBsOptions({
    matricObtained,
    matricTotal,
    fscObtained,
    fscTotal,
    studyGroup,
    gender,
    quota,
    isHafiz,
    gapYears: prefill?.gapYears ?? 0,
    tests: mergedTests,
    maxSemesterFeePkr: budget,
    district: districts[0] ?? null,
    disciplineQuery: discipline,
    instituteQuery: institutes[0] ?? null,
    noTestOnly,
    limit: 6,
  }, ledger);

  const p = bsRes.studentProfile;
  const lines: string[] = [];
  lines.push(
    ru
      ? `**Audit Summary:** FSc **${p.fscObtained}/${p.fscTotal} (${p.fscPercentage.toFixed(2)}%)** (${p.studyGroup})${p.matricInferred ? " · Matric assumed equal %" : ` · Matric **${p.matricPercentage.toFixed(2)}%**`}${p.testsProvided.length > 0 ? ` · ${p.testsProvided.map((t) => `${t.testType} ${t.percent.toFixed(1)}%`).join(", ")}` : " · Entry Test: NONE provided"}${budget ? ` · Budget <= ${formatPkr(budget)}/sem` : ""}`
      : `**Audit Summary:** FSc **${p.fscObtained}/${p.fscTotal} (${p.fscPercentage.toFixed(2)}%)** (${p.studyGroup})${p.matricInferred ? " · Matric matched to FSc %" : ` · Matric **${p.matricPercentage.toFixed(2)}%**`}${p.testsProvided.length > 0 ? ` · ${p.testsProvided.map((t) => `${t.testType} ${t.percent.toFixed(1)}%`).join(", ")}` : " · Entry Test: NONE provided"}${budget ? ` · Budget <= ${formatPkr(budget)}/sem` : ""}`,
  );
  lines.push(
    ru
      ? `Result: **${bsRes.counts.eligible}** eligible (**${bsRes.counts.highChance}** High Chance, **${bsRes.counts.competitive}** Competitive, **${bsRes.counts.lowChance}** Low Chance), **${bsRes.counts.ineligible}** Ineligible.`
      : `Audit Result: **${bsRes.counts.eligible}** eligible (**${bsRes.counts.highChance}** High Chance, **${bsRes.counts.competitive}** Competitive, **${bsRes.counts.lowChance}** Low Chance), **${bsRes.counts.ineligible}** Ineligible.`,
  );

  for (const m of bsRes.matches.slice(0, 6)) {
    const gapText =
      m.deficitOrSurplusPts != null
        ? ` (${m.deficitOrSurplusPts >= 0 ? "+" : ""}${m.deficitOrSurplusPts.toFixed(2)} pts)`
        : "";
    const feeStr =
      m.guaranteedNetSemesterFeePkr != null
        ? `Payable ${formatPkr(m.guaranteedNetSemesterFeePkr)}/sem (1st Sem: ${formatPkr(m.firstSemesterPayablePkr)} · ${m.totalSemesters}-Sem Total: ${formatPkr(m.fullDegreeCostPkr)})`
        : "Fee —";
    const blockerStr = m.blockers.length > 0 ? ` · BLOCKER: ${m.blockers[0]}` : "";
    const aidStr =
      m.automaticMeritWaiverPercent > 0
        ? ` [${m.automaticMeritWaiverPercent}% auto waiver]`
        : m.conditionalAidNote
          ? ` [No auto waiver; conditional aid: ${m.conditionalAidNote}]`
          : "";
    lines.push(
      `- **${m.instituteShortName} — ${m.programName}** (${m.weightageLabel} · ${m.hostelAvailable ? "Hostel" : "Day"}): Agg **${m.aggregate.toFixed(2)}%** vs Closing **${m.closingAggregate != null ? `${m.closingAggregate.toFixed(2)}%` : "—"}**${gapText} → **${m.status}** · ${feeStr}${aidStr}${blockerStr}`,
    );
  }

  if (bsRes.counts.highChance === 0 && bsRes.realisticAlternatives.length > 0) {
    lines.push(
      ru ? "\n**Realistic KPK Options jahan aapki eligibility banti hai:**" : "\n**Realistic KPK Alternatives Clearing Eligibility:**",
    );
    for (const alt of bsRes.realisticAlternatives.slice(0, 3)) {
      lines.push(
        `- **${alt.instituteShortName} — ${alt.programName}**: Agg **${alt.aggregate.toFixed(2)}%** vs Closing **${alt.closingAggregate != null ? `${alt.closingAggregate.toFixed(2)}%` : "—"}** · Regular **${formatPkr(alt.regularSemesterFeePkr)}/sem**`,
      );
    }
  }

  return {
    reply: lines.join("\n"),
    toolsUsed: ["calculateStudentBsOptions"],
    cards: bsRes.cards,
    followUpSuggestions: [
      "Bina entry test ke government college options dikhao",
      "Check 2027 admission deadlines & test schedules",
    ],
  };
}
