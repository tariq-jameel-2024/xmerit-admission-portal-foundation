import { buildSeedPayload } from "../src/data/kpk-dataset";
import { allKpkFscColleges } from "../src/data/kpk-fsc-colleges";
import { CAMPUS_COORDINATES } from "../src/data/kpk-campus-coordinates";

const payload = buildSeedPayload();
const bsSlugs = payload.institutes.map((i) => ({ slug: i.slug, name: i.name, kind: i.type }));
const fscSlugs = allKpkFscColleges.map((c) => ({ slug: c.slug, name: c.name, kind: "FSC_COLLEGE" as const }));
const all = [...bsSlugs, ...fscSlugs];

let failed = false;
const seen = new Map<string, string>();
for (const item of all) {
  const c = CAMPUS_COORDINATES[item.slug];
  if (!c) {
    console.log(`FAIL missing coordinate: ${item.slug} (${item.name})`);
    failed = true;
    continue;
  }
  if (c.lat < 31.0 || c.lat > 36.9 || c.lng < 69.2 || c.lng > 74.2) {
    console.log(`FAIL out of KPK bounds: ${item.slug} -> ${c.lat},${c.lng}`);
    failed = true;
  }
  if (!c.address || c.address.length < 8) {
    console.log(`FAIL missing address: ${item.slug}`);
    failed = true;
  }
  if (!c.transitNote || c.transitNote.length < 5) {
    console.log(`FAIL missing transit note: ${item.slug}`);
    failed = true;
  }
  const key = `${c.lat.toFixed(5)},${c.lng.toFixed(5)}`;
  const prev = seen.get(key);
  if (prev && prev !== item.slug) {
    // allow same-campus shared coordinates only for explicitly same-location pairs
    const sameCampusPairs = new Set([
      ["university-of-peshawar", "jinnah-college-for-women-peshawar"].sort().join("|"),
      ["islamia-college-university-peshawar", "islamia-college-peshawar-intermediate"].sort().join("|"),
      ["government-college-peshawar", "government-college-peshawar-fsc"].sort().join("|"),
      ["frontier-college-for-women-peshawar", "frontier-college-for-women-peshawar-fsc"].sort().join("|"),
      ["gcms-peshawar", "government-college-of-management-sciences-peshawar"].sort().join("|"),
      ["gpgc-mardan", "gpgc-mardan-fsc"].sort().join("|"),
      ["women-university-mardan", "govt-girls-degree-college-mardan-fsc"].sort().join("|"),
      ["gpgc-no1-abbottabad", "gpgc-no1-abbottabad-fsc"].sort().join("|"),
      ["gpgc-mansehra", "gpgc-mansehra-fsc"].sort().join("|"),
      ["jahanzeb-college-swat", "jahanzeb-college-swat-fsc"].sort().join("|"),
      ["gpgc-kohat", "gpgc-kohat-fsc"].sort().join("|"),
      ["gpgc-bannu", "gpgc-bannu-fsc"].sort().join("|"),
      ["gpgc-no1-dikhan", "gpgc-no1-dikhan-fsc"].sort().join("|"),
      ["gpgc-timergara-lower-dir", "gpgc-timergara-fsc"].sort().join("|"),
    ]);
    const pair = [prev, item.slug].sort().join("|");
    const isFscVariant = prev === `${item.slug}-fsc` || item.slug === `${prev}-fsc`;
    if (!sameCampusPairs.has(pair) && !isFscVariant) {
      console.log(`FAIL duplicate coordinate ${key}: ${prev} and ${item.slug}`);
      failed = true;
    }
  } else {
    seen.set(key, item.slug);
  }
}

console.log(`Checked ${all.length} mapped entries (${bsSlugs.length} BS institutes + ${fscSlugs.length} FSc colleges)`);
if (failed) {
  console.error("CAMPUS COORDINATE VERIFICATION FAILED");
  process.exit(1);
}
console.log("CAMPUS COORDINATE VERIFICATION PASSED");
