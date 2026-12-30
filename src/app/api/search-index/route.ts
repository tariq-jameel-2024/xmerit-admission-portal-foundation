import { NextResponse } from "next/server";

import { getAllFscColleges } from "@/data/kpk-fsc-colleges";
import { slugifyProgram } from "@/lib/format";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  const dataset = await getInstituteDataset();

  const institutes = dataset.institutes.map((b) => {
    const fees = b.programs
      .map((p) => p.semesterFee)
      .filter((v): v is number => typeof v === "number");
    return {
      kind: "institute" as const,
      id: b.institute.id,
      slug: b.institute.slug,
      name: b.institute.name,
      shortName: b.institute.shortName,
      type: b.institute.type,
      sector: b.institute.sector,
      district: b.institute.district,
      bestForFields: b.institute.bestForFields,
      programCount: b.programs.length,
      lowestFee: fees.length ? Math.min(...fees) : null,
    };
  });

  const programs = dataset.institutes.flatMap((b) =>
    b.programs.map((p) => ({
      kind: "program" as const,
      id: p.id,
      name: p.name,
      programSlug: slugifyProgram(p.name),
      instituteSlug: b.institute.slug,
      instituteName: b.institute.name,
      instituteShortName: b.institute.shortName,
      district: b.institute.district,
      instituteType: b.institute.type,
      semesterFee: p.semesterFee,
      closingMerit: p.latestMerit?.closingAggregate ?? null,
      acceptedTests: p.acceptedTests,
      category: p.category,
    })),
  );

  const fscGroups = getAllFscColleges().flatMap((college) =>
    college.groups.map((group) => ({
      kind: "fsc" as const,
      id: group.id,
      collegeSlug: college.slug,
      groupSlug: group.slug,
      collegeName: college.name,
      collegeShortName: college.shortName,
      groupName: group.name,
      district: college.district,
      bise: college.biseBoard,
      sector: college.sector,
      gender: college.gender,
      year1Total: group.firstYearFee.totalForYear,
      year2Total: group.secondYearFee.totalForYear,
      twoYearTotal: group.twoYearGrandTotal,
      closingMeritPercent: group.firstYearClosingMeritPercent ?? 0,
      migrationAccepted: group.acceptsSecondYearMigration,
    })),
  );

  return NextResponse.json(
    { institutes, programs, fscGroups },
    {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    },
  );
}
