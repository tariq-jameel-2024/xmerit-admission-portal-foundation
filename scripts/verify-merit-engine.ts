/**
 * Engine smoke test — run with `npm run verify:engine`.
 *
 * Asserts the dual-system merit maths against hand-computed reference values
 * so a refactor can never silently change an aggregate.
 */
import assert from "node:assert/strict";

import { buildSnapshotDataset } from "../src/data/kpk-dataset";
import {
  analyzeMerit,
  bandForDiff,
  evaluateProgram,
  validateStudentMarks,
  type StudentMarks,
} from "../src/lib/merit-engine";

const bundles = buildSnapshotDataset();

function looks(name: string) {
  console.log(`  • ${name}`);
}

function findBundle(slug: string) {
  const bundle = bundles.find((item) => item.institute.slug === slug);
  assert.ok(bundle, `missing bundle ${slug}`);
  return bundle;
}

function evaluate(slug: string, programId: string, marks: StudentMarks) {
  const bundle = findBundle(slug);
  const program = bundle.programs.find((item) => item.id === programId);
  assert.ok(program, `missing program ${programId}`);
  return evaluateProgram({
    input: marks,
    program,
    institute: bundle.institute,
    latestMerit: program.latestMerit,
    meritHistory: program.meritHistory,
    scholarships: bundle.scholarships,
  });
}

function parse(payload: Record<string, unknown>): StudentMarks {
  const result = validateStudentMarks(payload);
  assert.ok(result.success && result.data, `payload should validate: ${JSON.stringify(result.errors)}`);
  return result.data;
}

const BASE = {
  matricMarks: 890,
  matricTotal: 1100,
  fscMarks: 905,
  fscTotal: 1100,
  studyGroup: "Pre-Engineering",
  testType: "ETEA_ENGG",
  testScore: 72,
  gender: "MALE",
  isHafiz: false,
  gapYears: 0,
};

console.log("xMerit engine verification");

// 1. University weightage: 10% Matric + 40% FSc + 50% ETEA.
{
  const marks = parse(BASE);
  const evaluation = evaluate("uet-peshawar", "prog_uet_bsc_cse", marks);
  // 80.91 * 0.1 + 82.27 * 0.4 + 72 * 0.5 = 8.09 + 32.91 + 36.00
  assert.equal(evaluation.breakdown.matricPercentage, 80.91);
  assert.equal(evaluation.breakdown.fscPercentageRaw, 82.27);
  assert.equal(evaluation.aggregate, 77);
  assert.equal(evaluation.band, "LOW_CHANCE"); // 77.0 vs 81.4 closing
  assert.equal(evaluation.diff, -4.4);
  looks("university aggregate = 77.00 (10/40/50)");
}

// 2. Missing entry test → simulated aggregate stays visible but status is INELIGIBLE.
{
  const marks = parse({ ...BASE, testType: "NONE", testScore: null });
  const evaluation = evaluate("cecos-university-peshawar", "prog_cecos_bs_cs", marks);
  assert.equal(evaluation.breakdown.estimatedTestPercentage, 81.59);
  assert.equal(evaluation.aggregate, 81.8);
  assert.ok(evaluation.flags.includes("Entry Test Required"));
  assert.equal(evaluation.eligible, false);
  assert.equal(evaluation.isEligible, false);
  assert.equal(evaluation.status, "INELIGIBLE");
  assert.equal(evaluation.band, null);
  assert.ok(evaluation.blockers.some((blocker) => blocker.toLowerCase().includes("entry test")));
  looks("entry test missing → INELIGIBLE (simulated aggregate 81.80 kept for reference)");
}

// 3. HED college mode: Hafiz +20, gap years −10 each, no entry test.
{
  const plain = parse({ ...BASE, testType: "NONE", testScore: null });
  const plainEval = evaluate("government-college-peshawar", "prog_gcp_bs_cs", plain);
  assert.equal(plainEval.aggregate, 82.27); // 905 / 1100
  assert.equal(plainEval.breakdown.weights.test, 0);

  const hafiz = parse({ ...BASE, testType: "NONE", testScore: null, isHafiz: true });
  const hafizEval = evaluate("government-college-peshawar", "prog_gcp_bs_cs", hafiz);
  assert.equal(hafizEval.collegeAdjustment.adjustedFscMarks, 925);
  assert.equal(hafizEval.aggregate, 84.09); // 925 / 1100

  // Hafiz +20 and 2 gap years (−20) cancel out exactly: 905 → 905.
  const offset = parse({ ...BASE, testType: "NONE", testScore: null, isHafiz: true, gapYears: 2 });
  const offsetEval = evaluate("government-college-peshawar", "prog_gcp_bs_cs", offset);
  assert.equal(offsetEval.collegeAdjustment.adjustedFscMarks, 905);
  assert.equal(offsetEval.aggregate, 82.27); // 905 / 1100
  assert.equal(offsetEval.band, "COMPETITIVE"); // 82.27 vs 83.5 closing = −1.23

  // A third gap year tips the same profile into low chance: 905 + 20 − 30 = 895.
  const gapped = parse({ ...BASE, testType: "NONE", testScore: null, isHafiz: true, gapYears: 3 });
  const gappedEval = evaluate("government-college-peshawar", "prog_gcp_bs_cs", gapped);
  assert.equal(gappedEval.collegeAdjustment.adjustedFscMarks, 895);
  assert.equal(gappedEval.aggregate, 81.36); // 895 / 1100
  assert.equal(gappedEval.band, "LOW_CHANCE"); // 81.36 vs 83.5 closing = −2.14
  looks("HED adjusted FSc: 905 → 925 (Hafiz) → 905 (Hafiz + 2 gaps) → 895 (Hafiz + 3 gaps)");
}

// 4. Probability bands.
assert.equal(bandForDiff(2), "SAFE_MATCH");
assert.equal(bandForDiff(1.99), "COMPETITIVE");
assert.equal(bandForDiff(-1.5), "COMPETITIVE");
assert.equal(bandForDiff(-1.51), "LOW_CHANCE");
looks("probability bands: +2.0 safe · −1.5 competitive · below low");

// 5. Programme eligibility blocks: group + minimum intermediate threshold.
{
  const humanities = parse({ ...BASE, studyGroup: "Humanities/Commerce" });
  const civil = evaluate("cecos-university-peshawar", "prog_cecos_bsc_civil", humanities);
  assert.equal(civil.eligible, false);
  assert.equal(civil.isEligible, false);
  assert.equal(civil.status, "INELIGIBLE");
  assert.equal(civil.band, null);
  assert.equal(civil.blockers.length, 1); // group mismatch only — marks clear the 60% bar and ETEA is valid

  const lowMarks = parse({ ...BASE, fscMarks: 600 }); // 54.55%
  const lowEval = evaluate("uet-peshawar", "prog_uet_bsc_cse", lowMarks);
  assert.equal(lowEval.eligible, false);
  assert.equal(lowEval.status, "INELIGIBLE");
  assert.equal(lowEval.band, null);
  assert.ok(lowEval.blockers.some((blocker) => blocker.includes("60% minimum")));
  looks("group + minimum-intermediate blockers enforced → status INELIGIBLE");
}

// 6. Test mismatch: NAT score cannot be used for UET engineering.
{
  const nat = parse({ ...BASE, testType: "NAT_UNIVERSITY", testScore: 80 });
  const uet = evaluate("uet-peshawar", "prog_uet_bsc_cse", nat);
  assert.equal(uet.eligible, false);
  assert.equal(uet.status, "INELIGIBLE");
  assert.equal(uet.band, null);
  assert.ok(uet.blockers.some((blocker) => blocker.includes("ETEA")));

  const cecos = evaluate("cecos-university-peshawar", "prog_cecos_bs_cs", nat);
  assert.equal(cecos.eligible, true);
  assert.equal(cecos.isEligible, true);
  assert.notEqual(cecos.status, "INELIGIBLE");
  looks("ETEA-only programmes reject NAT scores (INELIGIBLE, no chance band)");
}

// 7. Scholarship matching: FSc percentage + gender + fee maths.
{
  const top = parse({ ...BASE, fscMarks: 1012, matricMarks: 1012 }); // 92%
  const cecosTop = evaluate("cecos-university-peshawar", "prog_cecos_bs_cs", top);
  assert.equal(cecosTop.bestWaiverPercentage, 100);
  assert.equal(cecosTop.estimatedFeeAfterWaiver, 0);
  assert.equal(cecosTop.annualSavings, 240000); // 120000 * 100% * 2

  const mid = parse({ ...BASE, fscMarks: 935 }); // 85%
  const cecosMid = evaluate("cecos-university-peshawar", "prog_cecos_bs_cs", mid);
  assert.equal(cecosMid.bestWaiverPercentage, 50);
  assert.equal(cecosMid.estimatedFeeAfterWaiver, 60000); // 120000 * 50%

  const female = parse({ ...BASE, fscMarks: 660, gender: "FEMALE" }); // 60%
  const cecosFemale = evaluate("cecos-university-peshawar", "prog_cecos_bs_cs", female);
  assert.equal(cecosFemale.bestWaiverPercentage, 20);
  assert.equal(cecosFemale.estimatedFeeAfterWaiver, 96000); // 120000 * 20% waived

  const male = parse({ ...BASE, fscMarks: 660, gender: "MALE" });
  const cecosMale = evaluate("cecos-university-peshawar", "prog_cecos_bs_cs", male);
  assert.equal(cecosMale.bestWaiverPercentage, 0);
  looks("scholarship tiers: 92% → 100% waiver, 85% → 50%, 60% female → 20%");
}

// 8. Strict bounds validation.
{
  const overMarks = validateStudentMarks({ ...BASE, matricMarks: 1500 });
  assert.equal(overMarks.success, false);
  assert.ok(overMarks.errors.matricMarks);

  const negative = validateStudentMarks({ ...BASE, fscMarks: -5 });
  assert.equal(negative.success, false);

  const overTest = validateStudentMarks({ ...BASE, testScore: 120 });
  assert.equal(overTest.success, false);

  const gap = validateStudentMarks({ ...BASE, gapYears: 6 });
  assert.equal(gap.success, false);

  const fractionalGap = validateStudentMarks({ ...BASE, gapYears: 1.5 });
  assert.equal(fractionalGap.success, false);
  looks("zod bounds: marks ≤ total, no negatives, test ≤ 100, gap 0–5 integer");
}

// 9. Ranking & summary buckets: only eligible programmes are counted in chance bands.
{
  const marks = parse(BASE);
  const analysis = analyzeMerit(marks, bundles);
  assert.equal(
    analysis.stats.total,
    bundles.reduce((total, bundle) => total + bundle.programs.length, 0),
  );
  const eligible = analysis.evaluations.filter((item) => item.isEligible);
  const ineligible = analysis.evaluations.filter((item) => !item.isEligible);

  assert.equal(analysis.stats.eligible, eligible.length);
  assert.equal(analysis.stats.ineligible, ineligible.length);
  assert.equal(analysis.stats.eligible + analysis.stats.ineligible, analysis.stats.total);
  assert.equal(
    analysis.stats.safeMatches + analysis.stats.competitive + analysis.stats.lowChance,
    analysis.stats.eligible,
  );
  assert.equal((analysis.stats.unrated ?? 0), 0);
  assert.ok(
    ineligible.every((item) => item.status === "INELIGIBLE" && item.band === null),
    "every ineligible programme must be INELIGIBLE with no chance band",
  );
  assert.ok(
    eligible.every(
      (item) => item.status !== "INELIGIBLE" && item.band === null ? item.status === "UNRATED" : true,
    ),
  );
  assert.equal(analysis.evaluations[0]?.isEligible, true);
  assert.equal(analysis.evaluations[0]?.band, "SAFE_MATCH");
  assert.ok(analysis.stats.safeMatches > 0);
  looks(
    `ranking: ${analysis.stats.eligible}/${analysis.stats.total} eligible (${analysis.stats.ineligible} ineligible) · ${analysis.stats.safeMatches} safe · ${analysis.stats.competitive} competitive · ${analysis.stats.lowChance} low`,
  );

  // A no-test candidate: only test-free HED colleges remain eligible.
  const noTest = parse({ ...BASE, testType: "NONE", testScore: null });
  const noTestAnalysis = analyzeMerit(noTest, bundles);
  assert.ok(noTestAnalysis.stats.ineligible > 0);
  assert.equal(
    noTestAnalysis.stats.safeMatches + noTestAnalysis.stats.competitive + noTestAnalysis.stats.lowChance,
    noTestAnalysis.stats.eligible,
  );
  assert.equal(noTestAnalysis.stats.ineligible, noTestAnalysis.stats.total - noTestAnalysis.stats.eligible);
  looks(
    `no-test candidate: ${noTestAnalysis.stats.safeMatches} safe · ${noTestAnalysis.stats.competitive} competitive · ${noTestAnalysis.stats.lowChance} low · ${noTestAnalysis.stats.ineligible} INELIGIBLE`,
  );

  const collegesOnly = analyzeMerit(marks, bundles, { instituteType: "COLLEGE" });
  assert.ok(collegesOnly.evaluations.every((item) => item.instituteType === "COLLEGE"));
  looks("filters: instituteType = COLLEGE");
}

console.log("✓ all engine assertions passed");
