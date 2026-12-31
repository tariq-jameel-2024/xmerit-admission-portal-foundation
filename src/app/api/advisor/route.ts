import { NextResponse } from "next/server";
import { z } from "zod";

import { parseStudentQueryLocally } from "@/lib/advisor/local-fallback";
import {
  calculateStudentBsOptions,
  compareKpkOptions,
  evaluateFscCollegeOptions,
  getDeadlinesAndTestSchedule,
  lookupInstituteOrProgramme,
  lookupPastPaperBlueprints,
  lookupCampusLocation,
} from "@/lib/advisor/tools";
import type { AdvisorApiResponse, AdvisorCard, AdvisorPrefillContext } from "@/lib/advisor/types";
import { loadLiveLedger, type LiveLedgerSnapshot } from "@/lib/live-ledger";

export const dynamic = "force-dynamic";

// ── Rate Limiter (20 requests / 15 minutes per IP) ──────────────────────────

type Bucket = { count: number; resetAt: number };
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX = 20;
const buckets = new Map<string, Bucket>();

function getIp(request: Request): string {
  const xf = request.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "unknown";
  const xr = request.headers.get("x-real-ip");
  if (xr) return xr.trim();
  return "unknown";
}

function checkRateLimit(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const prev = buckets.get(ip);
  if (!prev || prev.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, retryAfterSec: 0 };
  }
  if (prev.count >= RATE_MAX) {
    return { limited: true, retryAfterSec: Math.max(1, Math.ceil((prev.resetAt - now) / 1000)) };
  }
  prev.count += 1;
  return { limited: false, retryAfterSec: 0 };
}

// ── Request Validation ──────────────────────────────────────────────────────

const MessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1, "Message cannot be empty."),
});

const PrefillSchema = z
  .object({
    source: z.enum(["calculator", "institute", "search", "navbar"]).optional(),
    prompt: z.string().max(600).optional(),
    matricMarks: z.number().finite().optional(),
    matricTotal: z.number().finite().optional(),
    fscMarks: z.number().finite().optional(),
    fscTotal: z.number().finite().optional(),
    studyGroup: z.enum(["Pre-Engineering", "ICS", "Pre-Medical", "Humanities/Commerce"]).optional(),
    gender: z.enum(["MALE", "FEMALE"]).optional(),
    testType: z.string().max(40).optional(),
    testObtained: z.number().finite().optional(),
    testTotal: z.number().finite().optional(),
    quota: z
      .enum(["OPEN_MERIT", "DISTRICT_LOCAL_HED", "MERGED_DISTRICTS_EX_FATA", "BALOCHISTAN_MINORITY_SPORTS"])
      .optional(),
    isHafiz: z.boolean().optional(),
    gapYears: z.number().int().min(0).max(5).optional(),
    instituteSlug: z.string().max(120).optional(),
    instituteName: z.string().max(200).optional(),
  })
  .optional()
  .nullable();

const RequestSchema = z
  .object({
    messages: z.array(MessageSchema).min(1).max(12),
    prefill: PrefillSchema,
  })
  .superRefine((data, ctx) => {
    for (let i = 0; i < data.messages.length; i++) {
      const m = data.messages[i]!;
      if (m.role === "user" && m.content.length > 600) {
        ctx.addIssue({
          code: "custom",
          path: ["messages", i, "content"],
          message: "User prompt cannot exceed 600 characters.",
        });
      }
    }
    const last = data.messages[data.messages.length - 1];
    if (!last || last.role !== "user") {
      ctx.addIssue({
        code: "custom",
        path: ["messages"],
        message: "The final message must come from the user.",
      });
    }
  });

// ── Gemini Tool Declarations ────────────────────────────────────────────────

const GEMINI_SYSTEM_PROMPT = `You are the xMerit Admissions Advisor — a strict, senior KPK university registrar and admissions auditor.

STRICT TONE & ZERO-SUGARCOATING MANDATE:
1. NO FLATTERY OR SOFTENING: Never say "Great effort!", "Don't worry!", "You still have a bright chance!", "Keep your head up!", or any motivational filler. Be blunt, factual, and clinical.
2. IMMEDIATE INELIGIBLE / DEFICIT AUDIT: If a candidate's aggregate is below the closing cutoff (e.g. -8.50 pts deficit), misses a mandatory entry test (KMU-CAT, ETEA, NU Test, GIKI Test), or falls below regulatory minimums (60% FSc for PEC Engineering, 50% FSc Pre-Medical for KMU BSN/Allied Health, 60% FSc Pre-Medical for DPT), state BLUNTLY and IMMEDIATELY why they are INELIGIBLE or LOW CHANCE with the exact deficit in points/percentage — then immediately list realistic KPK universities or HED direct-merit colleges from the tool output where their marks actually clear the cutoff.
3. GUARANTEED CHALLAN FEE vs CONDITIONAL AID: Never claim a student's fee is PKR 0 because of Ehsaas, PEEF, Zakat, or Top-Position awards. Always state the **Guaranteed Payable Semester Fee** (after automatic merit waivers only, where isAutomaticMeritWaiver is true) FIRST, and list **Conditional Need / Quota / Position-Verified Aid** separately.
4. DOMAIN LOCK & BILINGUAL: Strictly scoped to KPK Matric/FSc BISE boards, colleges, BS universities, entry tests, merits, fees, scholarships, hostels, and deadlines. Politely refuse off-topic coding, politics, or trivia in 1–2 sentences. Reply in natural Roman Urdu if the user writes in Roman Urdu, or concise English otherwise.
5. ZERO HALLUCINATION & COMPLETE DIMENSIONS: Always invoke the provided tools and cite ONLY exact numbers from the live PostgreSQL ledger. On every lookup or calculation, include:
   - Exact Eligibility & Required Test
   - Exact Weightage Formula
   - 1st Semester Payable (incl. Admission Fee)
   - Regular Semester Fee
   - Full Degree Cost (8 or 10 Semesters)
   - Latest Closing Merit & Exact Deficit/Surplus
   - Verified Scholarships (Automatic vs Need/Quota-Verified)
   - Hostel / Shift Info
6. VERBATIM NUMBER RULE (MANDATORY): Every PKR fee, admission fee, closing percentage, computed aggregate, MCQ count, duration, and weightage in prose MUST match the tool JSON output character-for-character. Never round/approximate (write "PKR 68,200", never "~PKR 68k" / "around 70,000"). If a figure is not in tool output (unpublished hostel mess menu, unannounced exact test date), state bluntly that it is not published in the verified 2026–27 ledger and give the official applyUrl.
7. FORMAT & DATES: Format fees as "PKR 120,000" and percentages as "81.67%". Pass total=100 for standalone test scores like "ETEA 65" unless a denominator like "/200" or "/800" is explicitly written. Never invent dates for AWAITING_OFFICIAL_NOTICE entries. Zero greeting fluff, zero emojis, zero sparkles.`;

const GEMINI_TOOLS = [
  {
    functionDeclarations: [
      {
        name: "calculateStudentBsOptions",
        description:
          "Compute exact KPK BS university and HED college aggregates, eligibility, chance bands (SAFE_MATCH, COMPETITIVE, LOW_CHANCE, INELIGIBLE), matched scholarships, and net semester fees using xMerit's deterministic merit engine.",
        parameters: {
          type: "OBJECT",
          properties: {
            matricObtained: { type: "NUMBER", description: "Matric obtained marks (optional; inferred from FSc % if omitted)." },
            matricTotal: { type: "NUMBER", description: "Matric total marks (default 1200, or 1100)." },
            fscObtained: { type: "NUMBER", description: "FSc / Inter obtained marks (or Part-I marks)." },
            fscTotal: { type: "NUMBER", description: "FSc total marks: 1200, 1100, or 600/550 for Part-I." },
            studyGroup: { type: "STRING", description: "Pre-Engineering, ICS, Pre-Medical, or Humanities/Commerce." },
            gender: { type: "STRING", description: "MALE or FEMALE." },
            quota: { type: "STRING", description: "OPEN, LOCAL, EX_FATA, or RESERVED." },
            isHafiz: { type: "BOOLEAN", description: "True if Hafiz-e-Quran (+20 FSc marks in HED colleges)." },
            gapYears: { type: "NUMBER", description: "Whole number of gap years (0-5)." },
            tests: {
              type: "ARRAY",
              description: "Entry test scores provided by the student.",
              items: {
                type: "OBJECT",
                properties: {
                  testType: {
                    type: "STRING",
                    description: "ETEA_ENGG, KMU_CAT, MDCAT, NTS_NAT, FAST_NU, GIKI_TEST, or UNI_TEST.",
                  },
                  obtained: { type: "NUMBER" },
                  total: {
                    type: "NUMBER",
                    description:
                      "Total marks. ALWAYS use 100 for standalone scores like 'ETEA 65' or 'NAT 75'. Only pass 200 or 800 if the user explicitly wrote a denominator like 156/200 or 520/800.",
                  },
                },
                required: ["testType", "obtained"],
              },
            },
            maxSemesterFeePkr: { type: "NUMBER", description: "Optional max net semester fee budget in PKR." },
            district: { type: "STRING", description: "Optional district filter e.g. Peshawar, Mardan, Swat, Abbottabad." },
            disciplineQuery: { type: "STRING", description: "Optional field filter e.g. CS, Software Engineering, Civil, Nursing, BBA." },
            instituteQuery: { type: "STRING", description: "Optional institute filter e.g. CECOS, FAST, UET." },
            noTestOnly: { type: "BOOLEAN", description: "Set true if student wants direct FSc merit without any entry test." },
            limit: { type: "NUMBER", description: "Max programmes to return (default 8)." },
          },
          required: ["fscObtained"],
        },
      },
      {
        name: "evaluateFscCollegeOptions",
        description:
          "Evaluate KPK FSc / Intermediate colleges for 1st Year admission (Matric /1200) or 2nd Year migration / continuation (Part-I /600), and return exact KPK BISE 600+600=1200 subject-wise theory + practical breakdown.",
        parameters: {
          type: "OBJECT",
          properties: {
            stage: { type: "STRING", description: "FIRST_YEAR or SECOND_YEAR." },
            marksObtained: { type: "NUMBER", description: "Matric or Part-I obtained marks." },
            marksTotal: { type: "NUMBER", description: "1200/1100 for Matric, 600/550 for Part-I." },
            track: { type: "STRING", description: "PRE_MEDICAL, PRE_ENGINEERING, FCS, FA_HUMANITIES, ICOM, or DCOM_DBA." },
            gender: { type: "STRING", description: "BOYS, GIRLS, or ANY." },
            district: { type: "STRING", description: "Optional district filter." },
            collegeQuery: { type: "STRING", description: "Optional college name filter." },
            includeMarksScheme: { type: "BOOLEAN", description: "True to include KPK BISE 600+600=1200 theory+practical table." },
            limit: { type: "NUMBER" },
          },
        },
      },
      {
        name: "lookupInstituteOrProgramme",
        description:
          "Deep lookup for any KPK university, HED BS college, or FSc college: semester & full-degree fees, admission fee, weightage, scholarships (and exact net fee at a given FSc %), hostel dues, address, and official applyUrl.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: { type: "STRING", description: "Institute or programme name, e.g. 'CECOS', 'UET Peshawar', 'Islamia College', 'FAST'." },
            fscPercent: { type: "NUMBER", description: "Optional FSc percentage (e.g. 82) to calculate exact scholarship waiver & net fee." },
            gender: { type: "STRING", description: "MALE or FEMALE." },
            disciplineQuery: { type: "STRING", description: "Optional programme filter." },
          },
          required: ["query"],
        },
      },
      {
        name: "compareKpkOptions",
        description:
          "Side-by-side comparison of 2 to 3 KPK universities or FSc colleges (sector, district, entry test, closing merit, fees, max scholarship waiver, hostel).",
        parameters: {
          type: "OBJECT",
          properties: {
            slugsOrNames: {
              type: "ARRAY",
              items: { type: "STRING" },
              description: "2 to 3 institute or college names/slugs to compare.",
            },
            targetField: { type: "STRING", description: "Optional field or FSc track e.g. 'CS', 'Engineering', 'Pre-Medical'." },
          },
          required: ["slugsOrNames"],
        },
      },
      {
        name: "getDeadlinesAndTestSchedule",
        description:
          "Query verified PKT (Asia/Karachi) deadlines and schedules for ETEA, KMU-CAT, MDCAT, NTS NAT, FAST-NU, GIKI, HED OCAS, and Spring/Fall 2027 university intakes.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: { type: "STRING", description: "Test or university name, 'spring', or 'all'." },
          },
        },
      },
      {
        name: "lookupPastPaperBlueprints",
        description:
          "Return KPK entrance-test past-paper blueprints: exact subject-wise MCQ distribution, total marks, duration, negative marking rule, and clickable /past-papers/[slug] links. Use for KMU-CAT/ETEA/MDCAT/NTS NAT/FAST/GIKI/UOP/ICP/AUP/AWKUM/BISE paper pattern or syllabus questions.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: { type: "STRING", description: "Test name or question, e.g. 'KMU-CAT syllabus', 'FAST negative marking', 'ETEA MCQ distribution'." },
          },
          required: ["query"],
        },
      },
      {
        name: "lookupCampusLocation",
        description:
          "Return exact campus address, transit note, /map?focus=slug link, and Google Maps directions URL for a KPK university/college from the verified campus coordinate ledger.",
        parameters: {
          type: "OBJECT",
          properties: {
            query: { type: "STRING", description: "Institute name/slug, e.g. 'UET Peshawar location', 'CECOS map'." },
          },
          required: ["query"],
        },
      },
    ],
  },
];

type ToolExecResult = {
  toolOutput: unknown;
  cards: AdvisorCard[];
};

async function executeToolCall(
  name: string,
  args: Record<string, unknown>,
  ledger: LiveLedgerSnapshot,
): Promise<ToolExecResult> {
  switch (name) {
    case "calculateStudentBsOptions": {
      const res = await calculateStudentBsOptions({
        matricObtained: typeof args.matricObtained === "number" ? args.matricObtained : null,
        matricTotal: typeof args.matricTotal === "number" ? args.matricTotal : 1200,
        fscObtained: typeof args.fscObtained === "number" ? args.fscObtained : 900,
        fscTotal: typeof args.fscTotal === "number" ? args.fscTotal : 1200,
        studyGroup: typeof args.studyGroup === "string" ? args.studyGroup : null,
        gender: typeof args.gender === "string" ? args.gender : null,
        quota: typeof args.quota === "string" ? args.quota : null,
        isHafiz: typeof args.isHafiz === "boolean" ? args.isHafiz : false,
        gapYears: typeof args.gapYears === "number" ? args.gapYears : 0,
        tests: Array.isArray(args.tests)
          ? (args.tests as Array<{ testType: string; obtained: number; total?: number }>)
          : null,
        maxSemesterFeePkr: typeof args.maxSemesterFeePkr === "number" ? args.maxSemesterFeePkr : null,
        district: typeof args.district === "string" ? args.district : null,
        disciplineQuery: typeof args.disciplineQuery === "string" ? args.disciplineQuery : null,
        instituteQuery: typeof args.instituteQuery === "string" ? args.instituteQuery : null,
        noTestOnly: typeof args.noTestOnly === "boolean" ? args.noTestOnly : false,
        limit: typeof args.limit === "number" ? args.limit : 8,
      }, ledger);
      const { cards, ...rest } = res;
      return { toolOutput: rest, cards };
    }
    case "evaluateFscCollegeOptions": {
      const res = await evaluateFscCollegeOptions({
        stage:
          args.stage === "SECOND_YEAR" || args.stage === "FIRST_YEAR" || args.stage === "BOTH"
            ? args.stage
            : "FIRST_YEAR",
        marksObtained: typeof args.marksObtained === "number" ? args.marksObtained : null,
        marksTotal: typeof args.marksTotal === "number" ? args.marksTotal : null,
        track: typeof args.track === "string" ? args.track : null,
        gender: typeof args.gender === "string" ? args.gender : null,
        district: typeof args.district === "string" ? args.district : null,
        collegeQuery: typeof args.collegeQuery === "string" ? args.collegeQuery : null,
        includeMarksScheme: typeof args.includeMarksScheme === "boolean" ? args.includeMarksScheme : false,
        limit: typeof args.limit === "number" ? args.limit : 8,
      }, ledger);
      const { cards, ...rest } = res;
      return { toolOutput: rest, cards };
    }
    case "lookupInstituteOrProgramme": {
      const query = typeof args.query === "string" ? args.query : "";
      const res = await lookupInstituteOrProgramme(query, {
        fscPercent: typeof args.fscPercent === "number" ? args.fscPercent : null,
        gender: typeof args.gender === "string" ? args.gender : null,
        disciplineQuery: typeof args.disciplineQuery === "string" ? args.disciplineQuery : null,
      }, ledger);
      const { cards, ...rest } = res;
      return { toolOutput: rest, cards };
    }
    case "compareKpkOptions": {
      const slugsOrNames = Array.isArray(args.slugsOrNames)
        ? args.slugsOrNames.filter((x): x is string => typeof x === "string")
        : [];
      const targetField = typeof args.targetField === "string" ? args.targetField : null;
      const res = await compareKpkOptions(slugsOrNames, targetField, ledger);
      const { cards, ...rest } = res;
      return { toolOutput: rest, cards };
    }
    case "getDeadlinesAndTestSchedule": {
      const query = typeof args.query === "string" ? args.query : "";
      const res = await getDeadlinesAndTestSchedule(query, ledger);
      const { cards, ...rest } = res;
      return { toolOutput: rest, cards };
    }
    case "lookupPastPaperBlueprints": {
      const query = typeof args.query === "string" ? args.query : "";
      const res = await lookupPastPaperBlueprints(query);
      return { toolOutput: { source: res.source, summary: res.summary }, cards: res.cards as unknown as AdvisorCard[] };
    }
    case "lookupCampusLocation": {
      const query = typeof args.query === "string" ? args.query : "";
      const res = await lookupCampusLocation(query, ledger);
      return { toolOutput: { source: res.source, summary: res.summary }, cards: res.cards as unknown as AdvisorCard[] };
    }
    default:
      return { toolOutput: { error: `Unknown tool: ${name}` }, cards: [] };
  }
}

interface GeminiPart {
  text?: string;
  functionCall?: { name: string; args?: Record<string, unknown> };
  functionResponse?: { name: string; response: { result: unknown } };
}

interface GeminiContent {
  role: "user" | "model" | "function";
  parts: GeminiPart[];
}

interface GeminiResponse {
  candidates?: Array<{
    content?: { role?: string; parts?: GeminiPart[] };
  }>;
  error?: { message?: string; code?: number };
}

function formatPrefillNote(prefill?: AdvisorPrefillContext | null): string {
  if (!prefill) return "";
  const bits: string[] = [];
  if (typeof prefill.matricMarks === "number" && prefill.matricTotal) {
    bits.push(`Matric ${prefill.matricMarks}/${prefill.matricTotal}`);
  }
  if (typeof prefill.fscMarks === "number" && prefill.fscTotal) {
    bits.push(`FSc ${prefill.fscMarks}/${prefill.fscTotal}`);
  }
  if (prefill.studyGroup) bits.push(`Group: ${prefill.studyGroup}`);
  if (prefill.gender) bits.push(`Gender: ${prefill.gender}`);
  if (prefill.testType && prefill.testType !== "NONE" && typeof prefill.testObtained === "number") {
    bits.push(`Test: ${prefill.testType} ${prefill.testObtained}/${prefill.testTotal ?? 100}`);
  }
  if (prefill.quota) bits.push(`Quota: ${prefill.quota}`);
  if (prefill.isHafiz) bits.push("Hafiz-e-Quran: yes");
  if (prefill.gapYears) bits.push(`Gap years: ${prefill.gapYears}`);
  if (prefill.instituteName) bits.push(`Active Institute Context: ${prefill.instituteName} (${prefill.instituteSlug ?? ""})`);
  return bits.length > 0 ? `\n\n[ACTIVE USER CONTEXT FROM UI: ${bits.join(" · ")}]` : "";
}

const GEMINI_MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL?.trim(),
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-flash-latest",
].filter((m, idx, arr): m is string => Boolean(m) && arr.indexOf(m) === idx);

async function runGeminiWithModel(
  model: string,
  apiKey: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  ledger: LiveLedgerSnapshot,
  prefill?: AdvisorPrefillContext | null,
): Promise<{ reply: string; toolsUsed: string[]; cards: AdvisorCard[] } | null> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

  const contents: GeminiContent[] = messages.map((m, idx) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [
      {
        text:
          idx === messages.length - 1 && m.role === "user"
            ? `${m.content}${formatPrefillNote(prefill)}`
            : m.content,
      },
    ],
  }));

  const collectedCards: AdvisorCard[] = [];
  const seenCardIds = new Set<string>();
  const toolsUsed: string[] = [];

  for (let step = 0; step < 4; step++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 14_000);
    let resp: Response;
    try {
      resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: GEMINI_SYSTEM_PROMPT }] },
          contents,
          tools: GEMINI_TOOLS,
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
          },
        }),
        signal: controller.signal,
      });
    } finally {
      clearTimeout(timer);
    }

    if (!resp.ok) {
      return null;
    }

    const data = (await resp.json()) as GeminiResponse;
    const candidateParts = data.candidates?.[0]?.content?.parts ?? [];
    if (candidateParts.length === 0) return null;

    const functionCalls = candidateParts.filter((p) => p.functionCall);
    if (functionCalls.length === 0) {
      const replyText = candidateParts
        .map((p) => p.text ?? "")
        .join("\n")
        .trim();
      if (!replyText) return null;
      return {
        reply: replyText,
        toolsUsed,
        cards: collectedCards.slice(0, 8),
      };
    }

    contents.push({ role: "model", parts: candidateParts });

    const responseParts: GeminiPart[] = [];
    for (const part of functionCalls) {
      const fc = part.functionCall!;
      toolsUsed.push(fc.name);
      const exec = await executeToolCall(fc.name, fc.args ?? {}, ledger);
      for (const c of exec.cards) {
        if (!seenCardIds.has(c.id)) {
          seenCardIds.add(c.id);
          collectedCards.push(c);
        }
      }
      responseParts.push({
        functionResponse: {
          name: fc.name,
          response: { result: exec.toolOutput },
        },
      });
    }

    contents.push({ role: "function", parts: responseParts });
  }

  return null;
}

async function runGeminiFunctionCalling(
  apiKey: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  ledger: LiveLedgerSnapshot,
  prefill?: AdvisorPrefillContext | null,
): Promise<{ reply: string; toolsUsed: string[]; cards: AdvisorCard[] } | null> {
  for (const model of GEMINI_MODEL_CANDIDATES) {
    try {
      const out = await runGeminiWithModel(model, apiKey, messages, ledger, prefill);
      if (out) return out;
    } catch {
      // Try next candidate model, then fall back to local deterministic parser
    }
  }
  return null;
}

export async function POST(request: Request) {
  const ip = getIp(request);
  const rl = checkRateLimit(ip);
  if (rl.limited) {
    return NextResponse.json(
      { ok: false, error: "Rate limit exceeded (20 requests per 15 minutes). Please retry shortly." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = RequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const { messages, prefill } = parsed.data;
  const lastUserPrompt = messages[messages.length - 1]!.content;
  const ledger = await loadLiveLedger();
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (apiKey) {
    try {
      const geminiResult = await runGeminiFunctionCalling(apiKey, messages, ledger, prefill);
      if (geminiResult) {
        const payload: AdvisorApiResponse = {
          ok: true,
          reply: geminiResult.reply,
          mode: "gemini",
          ledgerMeta: ledger.meta,
          toolsUsed: Array.from(new Set(geminiResult.toolsUsed)),
          cards: geminiResult.cards,
          followUpSuggestions: [],
        };
        return NextResponse.json(payload);
      }
    } catch {
      // Fall through cleanly to deterministic local parser
    }
  }

  const local = await parseStudentQueryLocally(lastUserPrompt, prefill, ledger);
  const payload: AdvisorApiResponse = {
    ok: true,
    reply: local.reply,
    mode: "local-fallback",
    ledgerMeta: ledger.meta,
    toolsUsed: local.toolsUsed,
    cards: local.cards,
    followUpSuggestions: local.followUpSuggestions,
  };
  return NextResponse.json(payload);
}
