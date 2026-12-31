import { buildSeedPayload } from "../src/data/kpk-dataset";
import { slugifyProgram } from "../src/lib/format";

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
  "gcms-peshawar": 8,
};

for (const inst of payload.institutes) {
  const count = counts.get(inst.id) ?? 0;
  const isCollege = inst.type === "COLLEGE";
  let min = 7;
  let target = "10-16";
  if (isCollege) {
    min = COLLEGE_MINIMUMS[inst.slug] ?? 9; // all 11 general HED colleges >= 9
    target = inst.slug === "edwardes-college-peshawar" ? ">=6" : inst.slug === "gcms-peshawar" ? ">=8" : ">=9";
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

if (payload.programs.length < 300) {
  console.log(`FAIL  total programmes ${payload.programs.length} < 300`);
  failed = true;
} else {
  console.log(`OK  total programmes ${payload.programs.length} >= 300`);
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

if (failed) {
  console.error("\nCATALOG VERIFICATION FAILED");
  process.exit(1);
}
console.log("\nCATALOG VERIFICATION PASSED");
