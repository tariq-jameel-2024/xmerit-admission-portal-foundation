/**
 * xMerit production seed entry point.
 *
 * Usage:
 *   npm run db:seed          → tsx prisma/seed.ts
 *   npx prisma db seed       → configured via package.json "prisma.seed"
 *
 * The pipeline is idempotent: every row is upserted on a deterministic primary
 * key, so it can be re-run against the same database without duplicating data.
 */
import "dotenv/config";

import { seedDatabase } from "../src/db/seed";
import { getDatabase } from "../src/lib/db";

async function main(): Promise<void> {
  const db = getDatabase();
  if (!db) {
    throw new Error("DATABASE_URL is not configured — cannot seed the xMerit database.");
  }

  const summary = await seedDatabase(db);
  console.log(
    [
      "xMerit seed complete:",
      `  institutes    ${summary.institutes}`,
      `  programs      ${summary.programs}`,
      `  merit records ${summary.meritRecords}`,
      `  scholarships  ${summary.scholarships}`,
    ].join("\n"),
  );
  process.exit(0);
}

main().catch((error: unknown) => {
  console.error("xMerit seed failed:", error instanceof Error ? error.message : error);
  process.exit(1);
});
