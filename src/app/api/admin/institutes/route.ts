import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { institutes } from "@/db/schema";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import { revalidateAllPublicPaths } from "@/lib/revalidate-paths";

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

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "DATABASE_URL is not configured." }, { status: 503 });
  }
  const db = getDatabase();
  if (!db) {
    return NextResponse.json({ ok: false, error: "Database connection unavailable." }, { status: 503 });
  }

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
    console.error("GET /api/admin/institutes error", err);
    return NextResponse.json({ ok: false, error: "Failed to load institutes." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "DATABASE_URL is not configured." }, { status: 503 });
  }
  const db = getDatabase();
  if (!db) {
    return NextResponse.json({ ok: false, error: "Database connection unavailable." }, { status: 503 });
  }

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
  const slug = (v.slug && v.slug.trim()) ? slugify(v.slug) : slugify(v.name);
  if (!slug) {
    return NextResponse.json({ ok: false, error: "A valid slug could not be generated." }, { status: 400 });
  }
  const id = `inst-admin-${slug}`;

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

    revalidateAllPublicPaths();
    return NextResponse.json({ ok: true, id, slug, message: "Institute created." }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/institutes error", err);
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("duplicate") || msg.includes("unique")) {
      return NextResponse.json({ ok: false, error: "An institute with this slug/id already exists." }, { status: 409 });
    }
    return NextResponse.json({ ok: false, error: "Failed to create institute." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: false, error: "DATABASE_URL is not configured." }, { status: 503 });
  }
  const db = getDatabase();
  if (!db) {
    return NextResponse.json({ ok: false, error: "Database connection unavailable." }, { status: 503 });
  }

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
      return NextResponse.json({ ok: false, error: "Institute not found." }, { status: 404 });
    }

    revalidateAllPublicPaths();
    return NextResponse.json({ ok: true, message: "Institute updated." });
  } catch (err) {
    console.error("PATCH /api/admin/institutes error", err);
    return NextResponse.json({ ok: false, error: "Failed to update institute." }, { status: 500 });
  }
}
