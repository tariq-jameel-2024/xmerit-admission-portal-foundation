import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { getCampusCoordinate, googleMapsDirectionsUrl } from "../src/data/kpk-campus-coordinates";
import { PAST_PAPER_BLUEPRINTS } from "../src/data/kpk-past-papers";
import { getAllFscColleges } from "../src/data/kpk-fsc-colleges";
import { loadLiveLedger } from "../src/lib/live-ledger";
import { analyzeMerit } from "../src/lib/merit-engine";
import { calculateStudentBsOptions, lookupPastPaperBlueprints, lookupCampusLocation } from "../src/lib/advisor/tools";

type Check = { name: string; pass: boolean; detail: string };
const checks: Check[] = [];
function ok(name: string, cond: boolean, detail: string) {
  checks.push({ name, pass: cond, detail });
  if (!cond) throw new Error(`FAIL: ${name} — ${detail}`);
}

function findInst(ledger: Awaited<ReturnType<typeof loadLiveLedger>>, slug: string) {
  const b = ledger.institutes.find((x) => x.institute.slug === slug);
  assert(b, `Institute not found: ${slug}`);
  return b;
}
function findProg(bundle: ReturnType<typeof findInst>, nameIncludes: string) {
  const p = bundle.programs.find((x) => x.name.toLowerCase().includes(nameIncludes.toLowerCase()));
  assert(p, `Program not found: ${nameIncludes} in ${bundle.institute.slug}`);
  return p;
}

async function main() {
  const ledger = await loadLiveLedger();

  // 1) Batch 1-3 universities
  const cases1 = [
    { slug: "cecos-university-peshawar", prog: "Civil Engineering", exclude: "Technology" },
    { slug: "paf-iast-haripur", prog: "Computer Science" },
    { slug: "shaheed-benazir-bhutto-women-university-peshawar", prog: "Computer Science" },
    { slug: "fata-university", prog: "Computer Science" },
    { slug: "ueas-swat", prog: "Electrical Engineering" },
  ] as const;
  for (const c of cases1) {
    const b = findInst(ledger, c.slug);
    const p = b.programs.find((x) => x.name.toLowerCase().includes(c.prog.toLowerCase()) && !("exclude" in c && (c as any).exclude && x.name.toLowerCase().includes((c as any).exclude.toLowerCase())));
    assert(p, `Program not found: ${c.prog} in ${c.slug}`);
    const isWomen = /women|sbbwu|wum|wus/i.test(c.slug);
    const adv = await calculateStudentBsOptions({ fscObtained: 900, fscTotal: 1200, studyGroup: "Pre-Engineering", gender: isWomen ? "FEMALE" : "MALE", tests: [{ testType: "ETEA_ENGG", obtained: 65, total: 100 }, { testType: "NTS_NAT", obtained: 70, total: 100 }], instituteQuery: b.institute.shortName, disciplineQuery: c.prog, limit: 200 }, ledger);
    let card: any = adv.cards.find((x: any) => x.programId === p.id);
    if (!card) {
      card = adv.cards.find((x: any) => x.instituteSlug === c.slug && String(x.programName).toLowerCase().includes(c.prog.toLowerCase()) && !("exclude" in c && (c as any).exclude && String(x.programName).toLowerCase().includes(String((c as any).exclude).toLowerCase())));
    }
    assert(card, `Advisor card not found for ${c.slug} ${c.prog} (${p.id}). got ${adv.cards.filter((x:any)=>x.instituteSlug===c.slug).map((x:any)=>x.programName).slice(0,8).join(' | ')}`);
    ok(`${b.institute.shortName} ${p.name} semesterFee parity`, (card as any).semesterFee === p.semesterFee, `ledger=${p.semesterFee} advisor=${(card as any).semesterFee}`);
    ok(`${b.institute.shortName} ${p.name} applyUrl parity`, ((card as any).applyUrl ?? (card as any).officialUrl) === b.institute.applyUrl, `ledger=${b.institute.applyUrl} advisor=${(card as any).applyUrl ?? (card as any).officialUrl}`);
    const ledgerAdmission = p.admissionFee ?? 0;
    const advFirstSem = (card as any).firstSemesterTotalPkr ?? (card as any).firstSemesterTotal ?? null;
    ok(`${b.institute.shortName} ${p.name} admissionFee present`, (card as any).admissionFee === ledgerAdmission || advFirstSem === (p.semesterFee ?? 0) + ledgerAdmission, `ledgerAdmission=${ledgerAdmission} advisorFirstSem=${advFirstSem}`);
  }

  // 2) Batch 4 regional/merged-district HED colleges
  const cases2 = [
    { slug: "gpgc-khar-bajaur", prog: "Computer Science" },
    { slug: "gpgc-haripur", prog: "Computer Science" },
    { slug: "government-college-peshawar", prog: "Computer Science" },
  ];
  for (const c of cases2) {
    const b = findInst(ledger, c.slug);
    const p = findProg(b, c.prog);
    const adv = await calculateStudentBsOptions({ fscObtained: 850, fscTotal: 1200, instituteQuery: b.institute.shortName, disciplineQuery: c.prog, limit: 200 }, ledger);
    const card: any = adv.cards.find((x: any) => x.programId === p.id) ?? adv.cards.find((x: any) => x.instituteSlug === c.slug && String(x.programName).toLowerCase().includes(c.prog.toLowerCase()));
    assert(card, `Advisor card not found for ${c.slug}`);
    ok(`${b.institute.shortName} HED semester fee parity`, (card as any).semesterFee === p.semesterFee, `ledger=${p.semesterFee} advisor=${(card as any).semesterFee}`);
    ok(`${b.institute.shortName} direct-FSc test weight parity`, p.testWeight === 0, `testWeight=${p.testWeight}`);
  }

  // 3) FSc 1st/2nd year + 1200 marks parity
  const fscColleges = ledger.fscColleges;
  const fscCases = ["islamia-college-peshawar-intermediate", "edwardes-college-peshawar", "gpgc-hayatabad-fsc"];
  for (const slug of fscCases) {
    const c = fscColleges.find((x) => x.slug === slug);
    assert(c, `FSc college not found: ${slug}`);
    const g = c.groups[0];
    assert(g, `No group for ${slug}`);
    ok(`${c.shortName} 1st year fee parity`, typeof g.firstYearFee.totalForYear === "number" && g.firstYearFee.totalForYear > 0, `firstYear=${g.firstYearFee.totalForYear}`);
    ok(`${c.shortName} 2nd year fee parity`, typeof g.secondYearFee.totalForYear === "number" && g.secondYearFee.totalForYear > 0, `secondYear=${g.secondYearFee.totalForYear}`);
    ok(`${c.shortName} 1200-mark scheme parity`, g.totalMarks === 1200 && g.part1Marks === 600 && g.part2Marks === 600, `total=${g.totalMarks} p1=${g.part1Marks} p2=${g.part2Marks}`);
  }

  // 4) Merit calculator vs advisor aggregate parity (2 decimals)
  const cecos = findInst(ledger, "cecos-university-peshawar");
  const cecosProg = findProg(cecos, "Civil");
  const input = { matricMarks: 924, matricTotal: 1100, fscMarks: 980, fscTotal: 1200, studyGroup: "Pre-Engineering" as const, testType: "ETEA_ENGG" as const, testScore: null, testObtained: 65, testTotal: 100, tests: [{ testType: "ETEA_ENGG" as const, obtained: 65, total: 100 }], gender: "MALE" as const, isHafiz: false, gapYears: 0, quota: "OPEN_MERIT" as const };
  const engine = analyzeMerit(input, [cecos]);
  const engEval = engine.evaluations.find((e) => e.programId === cecosProg.id);
  assert(engEval?.aggregate != null, "Engine aggregate missing");
  const adv = await calculateStudentBsOptions({ matricObtained: 924, matricTotal: 1100, fscObtained: 980, fscTotal: 1200, studyGroup: "Pre-Engineering", gender: "MALE", quota: "OPEN_MERIT", isHafiz: false, gapYears: 0, tests: [{ testType: "ETEA_ENGG", obtained: 65, total: 100 }], instituteQuery: "CECOS" }, ledger);
  const advCard: any = adv.cards.find((x: any) => x.programId === cecosProg.id);
  assert(advCard?.aggregate != null, "Advisor aggregate missing");
  ok("Aggregate parity (2dp)", Math.abs(engEval.aggregate - advCard.aggregate) < 0.01, `engine=${engEval.aggregate.toFixed(4)} advisor=${advCard.aggregate.toFixed(4)}`);

  // 5) Admin override sync check
  const overridePath = path.join(process.cwd(), "data", "admin-overrides.json");
  const hadExisting = fs.existsSync(overridePath);
  const backup = hadExisting ? fs.readFileSync(overridePath, "utf8") : null;
  try {
    fs.mkdirSync(path.dirname(overridePath), { recursive: true });
    const override = { updatedAt: new Date().toISOString(), institutes: {}, programs: { [cecosProg.id]: { semesterFee: 199999, closingAggregate: 77.77 } }, programsCreated: [], programsDeleted: [], scholarships: {}, scholarshipsCreated: [], scholarshipsDeleted: [], cycles: {}, fsc: {} };
    fs.writeFileSync(overridePath, JSON.stringify(override));
    const ledger2 = await loadLiveLedger();
    const b2 = findInst(ledger2, "cecos-university-peshawar");
    const p2 = findProg(b2, "Civil");
    ok("Admin override updates semesterFee in ledger", p2.semesterFee === 199999, `semesterFee=${p2.semesterFee}`);
    ok("Admin override updates closing merit in ledger", p2.latestMerit?.closingAggregate === 77.77, `closing=${p2.latestMerit?.closingAggregate}`);
  } finally {
    if (backup != null) fs.writeFileSync(overridePath, backup);
    else if (fs.existsSync(overridePath)) fs.unlinkSync(overridePath);
  }

  // 6) Past papers parity
  const kmu = PAST_PAPER_BLUEPRINTS.find((p) => p.slug === "kmu-cat-2025");
  assert(kmu, "KMU-CAT blueprint missing");
  ok("KMU-CAT total MCQs", kmu.totalMcqs === 100, `totalMcqs=${kmu.totalMcqs}`);
  const bio = kmu.sections.find((s) => s.subject === "Biology");
  ok("KMU-CAT Biology 40 MCQs", bio?.mcqs === 40, `biology=${bio?.mcqs}`);
  ok("KMU-CAT no negative marking", /no negative/i.test(kmu.negativeMarking), kmu.negativeMarking);
  const fast = PAST_PAPER_BLUEPRINTS.find((p) => p.slug === "fast-nuces-peshawar-test-2025");
  assert(fast, "FAST blueprint missing");
  ok("FAST negative marking parity", /-1|negative marking applies/i.test(fast.negativeMarking), fast.negativeMarking);
  const advPp = await lookupPastPaperBlueprints("KMU-CAT syllabus MCQ distribution");
  ok("Advisor past-paper lookup returns KMU-CAT", advPp.summary.toLowerCase().includes("kmu-cat") && advPp.summary.includes("Biology 40"), advPp.summary.slice(0, 120));

  // 7) Campus map parity
  const cecosCoord = getCampusCoordinate("cecos-university-peshawar");
  assert(cecosCoord, "CECOS coord missing");
  const advLoc = await lookupCampusLocation("CECOS University location");
  ok("Campus address parity", advLoc.summary.includes(cecosCoord.address), advLoc.summary);
  ok("Campus directions parity", advLoc.summary.includes(googleMapsDirectionsUrl(cecosCoord.lat, cecosCoord.lng)), "directions missing");

  console.log(`\nAdvisor parity: ${checks.filter((c) => c.pass).length}/${checks.length} checks passed`);
  for (const c of checks) console.log(` - ${c.pass ? "PASS" : "FAIL"}: ${c.name} (${c.detail})`);
}

main().catch((e) => { console.error(e); process.exit(1); });
