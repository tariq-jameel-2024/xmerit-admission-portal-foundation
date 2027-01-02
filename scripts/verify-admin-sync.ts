import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import { updateProgrammeAction } from "../src/app/actions/admin";
import { slugifyProgram } from "../src/lib/format";
import { loadLiveLedger } from "../src/lib/live-ledger";
import {
  getInstituteBySlug,
  getInstituteDataset,
  getProgramBySlug,
} from "../src/lib/repository";
import { calculateStudentBsOptions, lookupInstituteOrProgramme } from "../src/lib/advisor/tools";

const INSTITUTE_SLUG = "cecos-university-peshawar";
const PROGRAM_ID = "prog_cecos_bs_cs";
const PROGRAM_NAME = "BS Computer Science";
const PROGRAM_SLUG = slugifyProgram(PROGRAM_NAME);
const TEST_FEE = 99123;
const OVERRIDE_PATH = path.join(process.cwd(), "data", "admin-overrides.json");

type Check = { name: string; pass: boolean; detail: string };
const checks: Check[] = [];

function ok(name: string, cond: boolean, detail: string) {
  checks.push({ name, pass: cond, detail });
  if (!cond) throw new Error(`FAIL: ${name} — ${detail}`);
}

function findProgram(
  bundle: Awaited<ReturnType<typeof getInstituteBySlug>>,
  id: string,
) {
  assert(bundle, `Bundle not found for ${INSTITUTE_SLUG}`);
  const program = bundle.programs.find((p) => p.id === id);
  assert(program, `Program not found: ${id}`);
  return program;
}

async function main() {
  const baselineLedger = await loadLiveLedger();
  const baselineBundle = baselineLedger.institutes.find(
    (b) => b.institute.slug === INSTITUTE_SLUG,
  );
  assert(baselineBundle, `Baseline institute missing: ${INSTITUTE_SLUG}`);
  const baselineProgram = baselineBundle.programs.find((p) => p.id === PROGRAM_ID);
  assert(baselineProgram, `Baseline programme missing: ${PROGRAM_ID}`);

  const originalSemesterFee = baselineProgram.semesterFee;
  const originalAdmissionFee = baselineProgram.admissionFee;
  assert(typeof originalSemesterFee === "number", "Baseline semesterFee is missing");
  assert(typeof originalAdmissionFee === "number", "Baseline admissionFee is missing");

  const original = {
    id: baselineProgram.id,
    semesterFee: originalSemesterFee,
    admissionFee: originalAdmissionFee,
    minInterPercentage: baselineProgram.minInterPercentage,
    matricWeight: baselineProgram.matricWeight,
    interWeight: baselineProgram.interWeight,
    testWeight: baselineProgram.testWeight,
    closingAggregate: baselineProgram.latestMerit?.closingAggregate ?? null,
  };

  ok(
    "Baseline programme fee loaded",
    original.semesterFee !== TEST_FEE,
    `original=${original.semesterFee}`,
  );

  const hadExistingOverride = fs.existsSync(OVERRIDE_PATH);
  const overrideBackup = hadExistingOverride ? fs.readFileSync(OVERRIDE_PATH, "utf8") : null;
  let changed = false;

  try {
    const save = await updateProgrammeAction({ ...original, semesterFee: TEST_FEE });
    changed = save.ok;
    ok("Admin save action succeeded", save.ok, save.error ?? save.message ?? "no message");

    // 1) Unified live ledger
    const ledger = await loadLiveLedger();
    const ledgerBundle = ledger.institutes.find((b) => b.institute.slug === INSTITUTE_SLUG);
    assert(ledgerBundle, "Ledger institute missing after admin save");
    const ledgerProgram = ledgerBundle.programs.find((p) => p.id === PROGRAM_ID);
    assert(ledgerProgram, "Ledger programme missing after admin save");
    ok(
      "loadLiveLedger() reflects updated semesterFee",
      ledgerProgram.semesterFee === TEST_FEE,
      `semesterFee=${ledgerProgram.semesterFee}`,
    );

    // 2) /institutes/[slug] loader
    const instituteBundle = await getInstituteBySlug(INSTITUTE_SLUG);
    const instituteProgram = findProgram(instituteBundle, PROGRAM_ID);
    ok(
      "/institutes/[slug] profile loader reflects updated fee",
      instituteProgram.semesterFee === TEST_FEE,
      `semesterFee=${instituteProgram.semesterFee}`,
    );

    // 3) /institutes/[slug]/programs/[programSlug] loader
    const programDetail = await getProgramBySlug(INSTITUTE_SLUG, PROGRAM_SLUG);
    assert(programDetail, "getProgramBySlug returned null after admin save");
    ok(
      "Programme detail page loader reflects updated fee",
      programDetail.program.semesterFee === TEST_FEE,
      `semesterFee=${programDetail.program.semesterFee}`,
    );

    // 4) /universities directory row (filtered university bundles + programme fee cell)
    const dataset = await getInstituteDataset();
    const universities = dataset.institutes.filter(
      (b) => b.institute.type === "UNIVERSITY",
    );
    const directoryBundle = universities.find((b) => b.institute.slug === INSTITUTE_SLUG);
    assert(directoryBundle, "CECOS missing from /universities directory dataset");
    const directoryProgram = directoryBundle.programs.find((p) => p.id === PROGRAM_ID);
    assert(directoryProgram, "CECOS programme missing from /universities row");
    ok(
      "/universities directory row reflects updated fee",
      directoryProgram.semesterFee === TEST_FEE,
      `semesterFee=${directoryProgram.semesterFee}`,
    );

    // 5) xMerit Advisor tools (fresh loadLiveLedger per tool call)
    const advisorCalc = await calculateStudentBsOptions({
      fscObtained: 900,
      fscTotal: 1200,
      studyGroup: "Pre-Engineering",
      gender: "MALE",
      tests: [{ testType: "NTS_NAT", obtained: 70, total: 100 }],
      instituteQuery: "CECOS",
      disciplineQuery: "Computer Science",
      limit: 200,
    });
    const calcCard = advisorCalc.cards.find(
      (c): c is Extract<typeof c, { kind: "bs_program" }> =>
        c.kind === "bs_program" && c.programId === PROGRAM_ID,
    );
    assert(calcCard, "Advisor calculateStudentBsOptions card missing for programme");
    ok(
      "xMerit Advisor calculateStudentBsOptions reflects updated fee",
      calcCard.semesterFee === TEST_FEE,
      `semesterFee=${calcCard.semesterFee}`,
    );

    const advisorLookup = await lookupInstituteOrProgramme("CECOS", {
      fscPercent: 80,
      disciplineQuery: "Computer Science",
    });
    const lookupInstitute = advisorLookup.bsInstitutes.find(
      (inst) => inst.slug === INSTITUTE_SLUG,
    );
    assert(lookupInstitute, "Advisor lookupInstituteOrProgramme institute missing");
    const lookupProgramme = lookupInstitute.programmes.find(
      (p) => p.programName === PROGRAM_NAME,
    );
    assert(lookupProgramme, "Advisor lookupInstituteOrProgramme programme missing");
    ok(
      "xMerit Advisor lookupInstituteOrProgramme reflects updated fee",
      lookupProgramme.regularSemesterFeePkr === TEST_FEE,
      `semesterFee=${lookupProgramme.regularSemesterFeePkr}`,
    );
  } finally {
    if (changed) {
      try {
        await updateProgrammeAction(original);
      } catch (err) {
        console.error("Failed to restore original programme fee via action", err);
      }
    }
    if (overrideBackup !== null) {
      fs.mkdirSync(path.dirname(OVERRIDE_PATH), { recursive: true });
      fs.writeFileSync(OVERRIDE_PATH, overrideBackup, "utf8");
    } else if (fs.existsSync(OVERRIDE_PATH)) {
      fs.unlinkSync(OVERRIDE_PATH);
    }
  }

  // 6) Post-restore check
  const restored = await getProgramBySlug(INSTITUTE_SLUG, PROGRAM_SLUG);
  assert(restored, "Programme missing after restore");
  ok(
    "Original programme fee restored",
    restored.program.semesterFee === original.semesterFee,
    `fee=${restored.program.semesterFee} original=${original.semesterFee}`,
  );

  console.log(`\nAdmin sync verification: ${checks.filter((c) => c.pass).length}/${checks.length} checks passed`);
  for (const c of checks) {
    console.log(` - ${c.pass ? "PASS" : "FAIL"}: ${c.name} (${c.detail})`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
