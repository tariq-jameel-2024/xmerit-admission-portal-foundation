import { fscCollegeCount, fscGroupCount, getAllFscGroups, allKpkFscColleges } from "../src/data/kpk-fsc-colleges";

const groups = getAllFscGroups();
console.log(`FSc colleges: ${fscCollegeCount}`);
console.log(`FSc groups: ${fscGroupCount}`);
console.log(`Boards: ${new Set(allKpkFscColleges.map((c) => c.biseBoard)).size}`);
for (const ref of groups.slice(0, 5)) {
  console.log(`- ${ref.college.shortName} / ${ref.group.name} => /fsc-colleges/${ref.college.slug}/${ref.group.slug}`);
}
if (groups.length !== fscGroupCount) throw new Error("count mismatch");
console.log("ok");
