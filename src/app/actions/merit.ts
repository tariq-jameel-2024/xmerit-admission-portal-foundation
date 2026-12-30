"use server";

import { analyzeMerit, validateStudentMarks } from "@/lib/merit-engine";
import type { MeritActionResult } from "@/lib/merit-contracts";
import { getInstituteDataset } from "@/lib/repository";

/**
 * Authoritative merit calculation.
 *
 * Every submission is re-validated with the zod schema on the server (never
 * trusting the client) and recomputed against the live PostgreSQL rows so the
 * closing merits and scholarship tiers are always current.
 */
export async function calculateMeritAction(payload: unknown): Promise<MeritActionResult> {
  const validation = validateStudentMarks(payload);
  if (!validation.success || !validation.data) {
    return { ok: false, errors: validation.errors };
  }

  const dataset = await getInstituteDataset();
  const analysis = analyzeMerit(validation.data, dataset.institutes);

  return {
    ok: true,
    analysis,
    source: dataset.source,
    verifiedAt: new Date().toISOString(),
  };
}
