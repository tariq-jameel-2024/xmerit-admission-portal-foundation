import type { Metadata } from "next";

import { CompareClient } from "@/components/CompareClient";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Compare Institutes",
  description:
    "Compare up to three KPK universities or HED BS colleges side by side — sector, tests, fees, hostel, fields, waivers, and closing merits.",
};

interface ComparePageProps {
  searchParams: Promise<{ inst?: string | string[] }>;
}

export default async function ComparePage({ searchParams }: ComparePageProps) {
  const dataset = await getInstituteDataset();
  const params = await searchParams;
  const raw = Array.isArray(params.inst) ? params.inst.join(",") : (params.inst ?? "");
  const initialSlugs = raw
    .split(",")
    .map((slug) => slug.trim())
    .filter(Boolean)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <CompareClient bundles={dataset.institutes} initialSlugs={initialSlugs} />
    </div>
  );
}
