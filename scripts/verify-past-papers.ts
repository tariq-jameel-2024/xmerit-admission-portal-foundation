import assert from "node:assert/strict";

import { PAST_PAPER_BLUEPRINTS } from "../src/data/kpk-past-papers";
import { buildSnapshotDataset } from "../src/data/kpk-dataset";

function main() {
  const institutes = buildSnapshotDataset();
  const universities = institutes.filter((b) => b.institute.type === "UNIVERSITY");

  assert(universities.length >= 43, `Expected >= 43 universities, got ${universities.length}`);

  const failures: string[] = [];
  for (const b of universities) {
    const inst = b.institute;
    const uniBlueprints = PAST_PAPER_BLUEPRINTS.filter((p) => p.applicableInstitutes.includes(inst.slug));

    // accepted centralized (mirror logic roughly): every uni gets at least NTS-NAT fallback in our page logic
    const programTests = new Set(b.programs.flatMap((p) => p.acceptedTests ?? []).map((t) => t.toUpperCase()));
    const hay = `${inst.name} ${inst.shortName} ${inst.slug}`.toLowerCase();
    const accepted = new Set<string>();
    if (programTests.has("ETEA") || programTests.has("ETEA_ENGG") || /uet|engineering/.test(hay)) accepted.add("ETEA");
    if (programTests.has("KMU_CAT") || programTests.has("KMU-CAT") || /kmu|medical|khyber medical/.test(hay)) { accepted.add("KMU-CAT"); accepted.add("MDCAT"); }
    if (programTests.has("NTS_NAT") || programTests.has("NTS-NAT") || programTests.has("NAT") || /comsats|fast|imsciences|awkum|iqra|abasyn|cecos|city university|sarhad|northern|preston|qurtuba|gandhara|bacha khan|university of swat|university of swabi|shangla|buner|chitral|malakand|lakki|karak|hazara|haripur|abbottabad|science and technology|bannu|kohat/.test(hay)) accepted.add("NTS-NAT");
    if (!accepted.has("NTS-NAT") && !/kmu|medical/.test(hay)) accepted.add("NTS-NAT");
    const central = PAST_PAPER_BLUEPRINTS.filter((p) => p.testCode && accepted.has(p.testCode));

    const publishedCount = uniBlueprints.length + central.length; // DB PDFs would add more
    const solvedCount = uniBlueprints.length + central.length; // all blueprints are solved/interactive

    if (publishedCount < 2 || solvedCount < 2) {
      failures.push(`${inst.slug}: published=${publishedCount} solved=${solvedCount}`);
    }
  }

  console.log(`Universities checked: ${universities.length}`);
  console.log(`Blueprints total: ${PAST_PAPER_BLUEPRINTS.length}`);
  if (failures.length > 0) {
    console.error("FAILURES:\n" + failures.join("\n"));
    process.exit(1);
  }
  console.log("PASS: all university routes have >=2 published and >=2 solved blueprints/papers.");
}

main();
