import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { institutes } from "@/db/schema";
import {
  localOverridesEnabled,
  readAdminOverrides,
  writeAdminOverrides,
  type AdminInstituteOverride,
} from "@/lib/admin-overrides";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import { loadLiveLedger } from "@/lib/live-ledger";
import { revalidateAllPublicPaths } from "@/lib/revalidate-paths";
import type { InstituteRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

const InstituteUpdateSchema = z.object({
  id: z.string().min(1),
  name: z.string().trim().min(2).max(200),
  sector: z.enum(["PUBLIC", "PRIVATE", "SEMI_GOVT"]),
  district: z.string().trim().min(2).max(120),
  hasHostel: z.boolean(),
  bestForFields: z.array(z.string().trim().min(1)).max(20),
  applyUrl: z.string().trim().url().max(500),
});

const InstituteCreateSchema = z.object({
  name: z.string().trim().min(2).max(200),
  shortName: z.string().trim().min(2).max(80),
  slug: z.string().trim().max(200).optional(),
  type: z.enum(["UNIVERSITY", "COLLEGE"]),
  sector: z.enum(["PUBLIC", "PRIVATE", "SEMI_GOVT"]),
  district: z.string().trim().min(2).max(120),
  address: z.string().trim().min(2).max(300),
  tagline: z.string().trim().min(2).max(240),
  bestForFields: z.array(z.string().trim().min(1)).max(20),
  hasHostel: z.boolean(),
  applyUrl: z.string().trim().url().max(500),
});

async function mirrorInstituteCreate(record: InstituteRecord): Promise<void> {
  if (!localOverridesEnabled()) return;
  try {
    const ov = await readAdminOverrides();
    ov.institutesCreated = [
      ...ov.institutesCreated.filter((inst) => inst.id !== record.id && inst.slug !== record.slug),
      record,
    ];
    await writeAdminOverrides(ov);
  } catch (err) {
    console.error("API institute local mirror (create) failed", err);
  }
}

async function applyInstituteUpdateLocally(
  id: string,
  slug: string | undefined,
  patch: AdminInstituteOverride,
  name: string,
): Promise<void> {
  const ov = await readAdminOverrides();
  ov.institutes[id] = { ...(ov.institutes[id] ?? {}), ...patch, ...(slug ? { slug } : {}) };
  if (slug) {
    ov.institutes[slug] = { ...(ov.institutes[slug] ?? {}), ...patch, slug };
  }
  ov.institutesCreated = ov.institutesCreated.map((inst) =>
    inst.id === id
      ? {
          ...inst,
          name,
          sector: patch.sector ?? inst.sector,
          district: patch.district ?? inst.district,
          hasHostel: patch.hasHostel ?? inst.hasHostel,
          bestForFields: patch.bestForFields ?? inst.bestForFields,
          applyUrl: patch.applyUrl ?? inst.applyUrl,
        }
      : inst,
  );
  await writeAdminOverrides(ov);
}

export async function GET() {
  const db = getDatabase();
  if (db) {
    try {
      const rows = await db
        .select({
          id: institutes.id,
          name: institutes.name,
          slug: institutes.slug,
          shortName: institutes.shortName,
          type: institutes.type,
          sector: institutes.sector,
          district: institutes.district,
          address: institutes.address,
          tagline: institutes.tagline,
          bestForFields: institutes.bestForFields,
          hasHostel: institutes.hasHostel,
          applyUrl: institutes.applyUrl,
          updatedAt: institutes.updatedAt,
        })
        .from(institutes)
        .orderBy(desc(institutes.updatedAt), institutes.name);

      return NextResponse.json({ ok: true, institutes: rows });
    } catch (err) {
      console.error("GET /api/admin/institutes DB read failed; trying local ledger", err);
      if (!localOverridesEnabled()) {
        return NextResponse.json({ ok: false, error: "Failed to load institutes." }, { status: 500 });
      }
    }
  }

  if (!localOverridesEnabled()) {
    return NextResponse.json(
      {
        ok: false,
        error: isDatabaseConfigured()
          ? "Database connection unavailable."
          : "DATABASE_URL is not configured.",
      },
      { status: 503 },
    );
  }

  try {
    const [ledger, ov] = await Promise.all([loadLiveLedger(), readAdminOverrides()]);
    const updatedAt = ov.updatedAt ?? new Date().toISOString();
    const rows = ledger.institutes
      .map(({ institute }) => ({
        id: institute.id,
        name: institute.name,
        slug: institute.slug,
        shortName: institute.shortName,
        type: institute.type,
        sector: institute.sector,
        district: institute.district,
        address: institute.address,
        tagline: institute.tagline,
        bestForFields: institute.bestForFields,
        hasHostel: institute.hasHostel,
        applyUrl: institute.applyUrl,
        updatedAt,
      }))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.name.localeCompare(b.name));

    return NextResponse.json({ ok: true, institutes: rows });
  } catch (err) {
    console.error("GET /api/admin/institutes local fallback error", err);
    return NextResponse.json({ ok: false, error: "Failed to load institutes." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = InstituteCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const v = parsed.data;
  const slug = v.slug && v.slug.trim() ? slugify(v.slug) : slugify(v.name);
  if (!slug) {
    return NextResponse.json({ ok: false, error: "A valid slug could not be generated." }, { status: 400 });
  }
  const id = `inst-admin-${slug}`;

  const record: InstituteRecord = {
    id,
    name: v.name,
    shortName: v.shortName,
    slug,
    type: v.type,
    sector: v.sector,
    district: v.district,
    address: v.address,
    bestForFields: v.bestForFields,
    hasHostel: v.hasHostel,
    applyUrl: v.applyUrl,
    tagline: v.tagline,
  };

  const db = getDatabase();
  if (db) {
    try {
      await db.insert(institutes).values({
        id,
        name: v.name,
        slug,
        type: v.type,
        sector: v.sector,
        district: v.district,
        address: v.address,
        bestForFields: v.bestForFields,
        hasHostel: v.hasHostel,
        applyUrl: v.applyUrl,
        shortName: v.shortName,
        tagline: v.tagline,
        updatedAt: new Date(),
      });

      await mirrorInstituteCreate(record);
      revalidateAllPublicPaths();
      return NextResponse.json({ ok: true, id, slug, message: "Institute created." }, { status: 201 });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.includes("duplicate") || msg.includes("unique")) {
        return NextResponse.json(
          { ok: false, error: "An institute with this slug/id already exists." },
          { status: 409 },
        );
      }
      console.error("POST /api/admin/institutes DB write failed; trying local fallback", err);
      if (!localOverridesEnabled()) {
        return NextResponse.json({ ok: false, error: "Failed to create institute." }, { status: 500 });
      }
    }
  }

  if (!localOverridesEnabled()) {
    return NextResponse.json(
      {
        ok: false,
        error: isDatabaseConfigured()
          ? "Database connection unavailable."
          : "DATABASE_URL is not configured.",
      },
      { status: 503 },
    );
  }

  try {
    const ledger = await loadLiveLedger();
    if (
      ledger.institutes.some(
        (b) => b.institute.slug === slug || b.institute.id === id,
      )
    ) {
      return NextResponse.json(
        { ok: false, error: "An institute with this slug/id already exists." },
        { status: 409 },
      );
    }
    const ov = await readAdminOverrides();
    ov.institutesCreated = [
      ...ov.institutesCreated.filter((inst) => inst.id !== id && inst.slug !== slug),
      record,
    ];
    await writeAdminOverrides(ov);
    revalidateAllPublicPaths();
    return NextResponse.json(
      { ok: true, id, slug, message: "Institute created in local override ledger ✓" },
      { status: 201 },
    );
  } catch (err) {
    console.error("POST /api/admin/institutes local fallback error", err);
    return NextResponse.json({ ok: false, error: "Failed to create institute." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = InstituteUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." },
      { status: 400 },
    );
  }

  const v = parsed.data;
  const patch: AdminInstituteOverride = {
    name: v.name,
    sector: v.sector,
    district: v.district,
    hasHostel: v.hasHostel,
    bestForFields: v.bestForFields,
    applyUrl: v.applyUrl,
  };

  let slug: string | undefined;
  let existsInLedger = false;
  try {
    const ledger = await loadLiveLedger();
    const bundle = ledger.institutes.find((b) => b.institute.id === v.id);
    if (bundle) {
      slug = bundle.institute.slug;
      existsInLedger = true;
    }
  } catch {
    // Ignore ledger lookup failures; local override may still hold the record.
  }

  const db = getDatabase();
  if (db) {
    try {
      const updated = await db
        .update(institutes)
        .set({
          name: v.name,
          sector: v.sector,
          district: v.district,
          hasHostel: v.hasHostel,
          bestForFields: v.bestForFields,
          applyUrl: v.applyUrl,
          updatedAt: new Date(),
        })
        .where(eq(institutes.id, v.id))
        .returning({ id: institutes.id });

      if (updated.length === 0) {
        throw new Error("INSTITUTE_NOT_FOUND");
      }

      if (localOverridesEnabled()) {
        try {
          await applyInstituteUpdateLocally(v.id, slug, patch, v.name);
        } catch (err) {
          console.error("API institute local mirror (update) failed", err);
        }
      }
      revalidateAllPublicPaths();
      return NextResponse.json({ ok: true, message: "Institute updated." });
    } catch (err) {
      if (err instanceof Error && err.message === "INSTITUTE_NOT_FOUND" && !localOverridesEnabled()) {
        return NextResponse.json({ ok: false, error: "Institute not found." }, { status: 404 });
      }
      console.error("PATCH /api/admin/institutes DB write failed; trying local fallback", err);
      if (!localOverridesEnabled()) {
        return NextResponse.json({ ok: false, error: "Failed to update institute." }, { status: 500 });
      }
    }
  }

  if (!localOverridesEnabled()) {
    return NextResponse.json(
      {
        ok: false,
        error: isDatabaseConfigured()
          ? "Database connection unavailable."
          : "DATABASE_URL is not configured.",
      },
      { status: 503 },
    );
  }

  try {
    const ov = await readAdminOverrides();
    const existingOverride = ov.institutes[v.id];
    const createdMatch = ov.institutesCreated.find((inst) => inst.id === v.id);
    if (!existsInLedger && !existingOverride && !createdMatch) {
      return NextResponse.json({ ok: false, error: "Institute not found." }, { status: 404 });
    }
    await applyInstituteUpdateLocally(v.id, slug, patch, v.name);
    revalidateAllPublicPaths();
    return NextResponse.json({ ok: true, message: "Institute updated in local override ledger ✓" });
  } catch (err) {
    console.error("PATCH /api/admin/institutes local fallback error", err);
    return NextResponse.json({ ok: false, error: "Failed to update institute." }, { status: 500 });
  }
}
