import { computePlatformStats, getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

/**
 * Public read API for the xMerit knowledge base.
 * Returns every mapped institute with its programmes, latest closing merits and scholarship tiers.
 */
export async function GET() {
  try {
    const dataset = await getInstituteDataset();
    return Response.json({
      ok: true,
      source: dataset.source,
      stats: computePlatformStats(dataset.institutes),
      institutes: dataset.institutes,
    });
  } catch {
    return Response.json({ ok: false, error: "Dataset unavailable" }, { status: 500 });
  }
}
