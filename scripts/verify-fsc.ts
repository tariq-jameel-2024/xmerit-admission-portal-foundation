import { getAllFscColleges, getAllFscGroups } from "../src/data/kpk-fsc-colleges";

const colleges = getAllFscColleges();
const groups = getAllFscGroups();

let bad = 0;
for (const g of groups) {
  const texts = [g.group.firstYearClosingMerit, g.group.migrationPolicy, g.group.bsReadiness, g.college.officialSourceNote, g.group.firstYearFee.scholarshipNote ?? "", g.group.secondYearFee.scholarshipNote ?? ""];
  for (const t of texts) {
    if (t.includes("~")) { console.error("TILDE", g.college.slug, g.group.slug, t.slice(0, 80)); bad++; }
    if (t.includes("2nd-Yearmigration") || t.includes("Yearmigration")) { console.error("TYPO", g.college.slug, g.group.slug); bad++; }
  }
  if (!g.college.applyUrl.startsWith("http")) { console.error("BAD URL", g.college.slug); bad++; }

  // marks scheme checks
  const s = g.group.marksScheme;
  const p1 = s.part1.subjects.reduce((n, x) => n + x.total, 0);
  const p2 = s.part2.subjects.reduce((n, x) => n + x.total, 0);
  if (p1 !== 600) { console.error("PART1 SUM", g.college.slug, g.group.slug, p1); bad++; }
  if (p2 !== 600) { console.error("PART2 SUM", g.college.slug, g.group.slug, p2); bad++; }
  if (s.grandTotal !== 1200) { console.error("TOTAL", g.college.slug, g.group.slug, s.grandTotal); bad++; }
  if (g.group.part1Marks !== 600 || g.group.part2Marks !== 600 || g.group.totalMarks !== 1200) {
    console.error("GROUP MARKS", g.college.slug, g.group.slug, g.group.part1Marks, g.group.part2Marks, g.group.totalMarks); bad++;
  }
  // subject-level integrity
  for (const sub of [...s.part1.subjects, ...s.part2.subjects]) {
    if (sub.theory + sub.practical !== sub.total) { console.error("SUBJECT SUM", g.college.slug, g.group.slug, sub.subject); bad++; }
  }
}

const routes = [
  "/fsc-colleges",
  ...colleges.map((c) => `/fsc-colleges/${c.slug}`),
  ...groups.slice(0, 10).map((g) => `/fsc-colleges/${g.college.slug}/${g.group.slug}`),
  "/merit-calculator?mode=fsc",
];
console.log(`colleges=${colleges.length} groups=${groups.length} routes_sample=${routes.length} bad=${bad}`);
for (const r of routes.slice(0, 8)) console.log("ROUTE", r);
if (bad > 0) process.exit(1);
