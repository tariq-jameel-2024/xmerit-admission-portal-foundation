import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

import * as schema from "@/db/schema";

/**
 * xMerit database singleton (PostgreSQL via Drizzle ORM).
 *
 * One lazily-created pool per process, cached on `globalThis` so hot reloads and
 * serverless invocations reuse a single connection. When `DATABASE_URL` is not
 * configured the accessor returns `null` and every consumer transparently falls
 * back to the bundled KPK snapshot dataset.
 */

export type XMeritDatabase = NodePgDatabase<typeof schema>;

const globalForXMerit = globalThis as typeof globalThis & {
  __xmeritPool?: Pool;
  __xmeritDatabase?: XMeritDatabase;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getDatabase(): XMeritDatabase | null {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  if (globalForXMerit.__xmeritDatabase) return globalForXMerit.__xmeritDatabase;

  const pool =
    globalForXMerit.__xmeritPool ??
    new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });

  globalForXMerit.__xmeritPool = pool;
  globalForXMerit.__xmeritDatabase = drizzle(pool, { schema });
  return globalForXMerit.__xmeritDatabase;
}

export { schema };
