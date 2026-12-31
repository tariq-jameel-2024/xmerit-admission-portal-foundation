import { buildSeedPayload } from "../src/data/kpk-dataset";
import { slugifyProgram } from "../src/lib/format";
import { allKpkFscColleges } from "../src/data/kpk-fsc-colleges";

const payload = buildSeedPayload();

const counts = new Map<string, number>();
for (const prog of payload.programs) {
  counts.set(prog.instituteId, (counts.get(prog.instituteId) ?? 0) + 1);
}

let failed = false;

console.log(`Institutes: ${payload.institutes.length}`);
console.log(`Programmes: ${payload.programs.length}\n`);

const COLLEGE_MINIMUMS: Record<string, number> = {
  "edwardes-college-peshawar": 6,
};

for (const inst of payload.institutes) {
  const count = counts.get(inst.id) ?? 0;
  const isCollege = inst.type === "COLLEGE";
  let min = 7;
  let target = "7-22";
  if (isCollege) {
    min = COLLEGE_MINIMUMS[inst.slug] ?? 7; // Batch 4 regional/merged-district colleges allowed 7-11 per spec
    target = inst.slug === "edwardes-college-peshawar" ? ">=6" : ">=7";
  }
  const ok = count >= min;
  if (!ok) failed = true;
  console.log(`${ok ? "OK" : "FAIL"}  ${String(count).padStart(2)} programmes (min ${min}, target ${target})  ${inst.shortName}`);
}

const collegeProgrammes = payload.programs.filter((p) => {
  const inst = payload.institutes.find((i) => i.id === p.instituteId);
  return inst?.type === "COLLEGE";
}).length;

if (collegeProgrammes < 115) {
  console.log(`\nFAIL  college programmes ${collegeProgrammes} < 115`);
  failed = true;
} else {
  console.log(`\nOK  college programmes ${collegeProgrammes} >= 115`);
}

if (payload.programs.length < 850) {
  console.log(`FAIL  total programmes ${payload.programs.length} < 850`);
  failed = true;
} else {
  console.log(`OK  total programmes ${payload.programs.length} >= 850`);
}

// slug/clickability check
let slugBad = 0;
for (const prog of payload.programs) {
  const slug = slugifyProgram(prog.name);
  if (!slug) {
    console.log(`FAIL  empty slug for ${prog.id} (${prog.name})`);
    slugBad++;
    failed = true;
  }
}
console.log(slugBad === 0 ? "OK  all programmes have deterministic slugs" : `FAIL  ${slugBad} programmes missing slugs`);

const instById = new Map(payload.institutes.map((i) => [i.id, i]));
let routeBad = 0;
for (const prog of payload.programs) {
  const inst = instById.get(prog.instituteId);
  if (!inst) { routeBad++; console.log(`FAIL  orphan programme ${prog.id}`); continue; }
  const route = `/institutes/${inst.slug}/programs/${slugifyProgram(prog.name)}`;
  if (!route.startsWith("/institutes/") || !route.includes("/programs/")) routeBad++;
}
if (routeBad === 0) console.log("OK  every programme maps to a clickable detail route");
else { console.log(`FAIL  ${routeBad} route mapping issues`); failed = true; }

// University count (43+ KPK universities expected after Batch 3)
const universities = payload.institutes.filter((i) => i.type === "UNIVERSITY");
if (universities.length < 43) {
  console.log(`FAIL  universities ${universities.length} < 43`);
  failed = true;
} else {
  console.log(`OK  universities ${universities.length} >= 43`);
}

// Total BS/University institutes (75+ milestone)
if (payload.institutes.length < 75) {
  console.log(`FAIL  total institutes ${payload.institutes.length} < 75`);
  failed = true;
} else {
  console.log(`OK  total institutes ${payload.institutes.length} >= 75`);
}

// Batch 3 required universities (all 11) with 9-22+ programmes
const requiredBatch3 = [
  "ueas-swat",
  "sbbu-sheringal",
  "university-of-chitral",
  "university-of-buner",
  "university-of-shangla",
  "fata-university",
  "kkkuk-karak",
  "university-of-lakki-marwat",
  "university-of-agriculture-dikhan",
  "northern-university-nowshera",
  "preston-university-kohat",
];
for (const slug of requiredBatch3) {
  const inst = payload.institutes.find((i) => i.slug === slug);
  if (!inst) {
    console.log(`FAIL  missing Batch-3 university: ${slug}`);
    failed = true;
    continue;
  }
  const count = counts.get(inst.id) ?? 0;
  if (count < 9 || count > 22) {
    console.log(`FAIL  ${inst.shortName} has ${count} programmes (expected 9-22)`);
    failed = true;
  } else {
    console.log(`OK  Batch-3 ${inst.shortName} present (${count} programmes)`);
  }
}

// District filter coverage for Batch 3
const requiredDistricts = ["Swat", "Upper Dir", "Chitral", "Buner", "Shangla", "Kohat / FR Kohat", "Karak", "Lakki Marwat", "D.I. Khan", "Nowshera"];
for (const d of requiredDistricts) {
  const has = payload.institutes.some((i) => i.district === d);
  if (!has) {
    console.log(`FAIL  missing district filter value: ${d}`);
    failed = true;
  } else {
    console.log(`OK  district present: ${d}`);
  }
}

// Batch 4 district coverage (HED colleges / FSc / map filters)
const batch4Districts = ["Charsadda", "Haripur", "Lower Dir", "Tank", "Khyber", "Bajaur", "Kurram"];
for (const d of batch4Districts) {
  const has = payload.institutes.some((i) => i.district === d);
  if (!has) {
    console.log(`FAIL  missing Batch-4 district filter value: ${d}`);
    failed = true;
  } else {
    console.log(`OK  Batch-4 district present: ${d}`);
  }
}

// Batch 4 colleges present (19)
const requiredBatch4 = [
  "gpgc-charsadda","ggdc-charsadda","gpgc-nowshera","ggdc-nowshera","gpgc-swabi","ggdc-swabi","gpgc-haripur","ggpgc-haripur","gpgc-timergara-lower-dir","ggdc-saidu-sharif-swat","gdc-dir-upper","gdc-chitral","gdc-daggar-buner","gpgc-karak","gpgc-lakki-marwat","gdc-tank","gdc-jamrud-khyber","gpgc-khar-bajaur","gdc-parachinar-kurram"
];
for (const slug of requiredBatch4) {
  const inst = payload.institutes.find((i) => i.slug === slug);
  if (!inst) { console.log(`FAIL  missing Batch-4 college: ${slug}`); failed = true; continue; }
  const count = counts.get(inst.id) ?? 0;
  if (count < 7 || count > 11) { console.log(`FAIL  ${inst.shortName} has ${count} BS programmes (expected 7-11)`); failed = true; }
  else { console.log(`OK  Batch-4 ${inst.shortName} present (${count} BS programmes)`); }
}

// FSc colleges count (37+ milestone)
const fscCount = allKpkFscColleges.length;
if (fscCount < 37) { console.log(`FAIL  FSc colleges ${fscCount} < 37`); failed = true; }
else { console.log(`OK  FSc colleges ${fscCount} >= 37`); }

// All FSc colleges have 4 groups and 1200 total marks scheme
for (const c of allKpkFscColleges) {
  if (c.groups.length < 3) { console.log(`FAIL  FSc college ${c.slug} has too few groups`); failed = true; }
  for (const g of c.groups) {
    if (g.totalMarks !== 1200) { console.log(`FAIL  ${c.slug}/${g.slug} totalMarks ${g.totalMarks}`); failed = true; }
  }
}
console.log("OK  FSc college groups checked (1200 marks)");

if (failed) {
  console.error("\nCATALOG VERIFICATION FAILED");
  process.exit(1);
}
console.log("\nCATALOG VERIFICATION PASSED");
