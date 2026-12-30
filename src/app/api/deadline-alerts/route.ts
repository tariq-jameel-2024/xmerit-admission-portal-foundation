import { randomUUID } from "crypto";
import { NextResponse } from "next/server";
import { z } from "zod";

import { deadlineAlerts } from "@/db/schema";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";

const PK_MOBILE_RE = /^\+92[0-9]{10}$/; // +92 followed by 10 digits (e.g. +923001234567)

const BodySchema = z.object({
  instituteSlug: z.string().trim().min(1).max(120),
  instituteName: z.string().trim().min(1).max(200),
  intakeSession: z.string().trim().min(1).max(120),
  contactType: z.enum(["EMAIL", "WHATSAPP"]),
  contactValue: z.string().trim().min(3).max(200),
}).superRefine((v, ctx) => {
  if (v.contactType === "EMAIL") {
    const ok = z.string().email().safeParse(v.contactValue).success;
    if (!ok) ctx.addIssue({ code: "custom", path: ["contactValue"], message: "Enter a valid email address." });
  } else {
    const normalized = v.contactValue.replace(/[\s-]/g, "");
    if (!PK_MOBILE_RE.test(normalized)) {
      ctx.addIssue({
        code: "custom",
        path: ["contactValue"],
        message: "Enter a valid Pakistani WhatsApp number in +92 format (e.g. +923001234567).",
      });
    }
  }
});

type Bucket = { count: number; resetAt: number };
const RATE_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_MAX = 8;
const buckets = new Map<string, Bucket>();

function getIp(request: Request): string {
  const xf = request.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() || "unknown";
  const xr = request.headers.get("x-real-ip");
  if (xr) return xr.trim();
  return "unknown";
}

function rateLimited(ip: string): { limited: boolean; retryAfterSec: number } {
  const now = Date.now();
  const prev = buckets.get(ip);
  if (!prev || prev.resetAt <= now) {
    buckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { limited: false, retryAfterSec: 0 };
  }
  if (prev.count >= RATE_MAX) {
    return { limited: true, retryAfterSec: Math.max(1, Math.ceil((prev.resetAt - now) / 1000)) };
  }
  prev.count += 1;
  return { limited: false, retryAfterSec: 0 };
}

function normalizeContact(type: "EMAIL" | "WHATSAPP", value: string): string {
  if (type === "EMAIL") return value.trim().toLowerCase();
  return value.replace(/[\s-]/g, "");
}

export async function POST(request: Request) {
  const ip = getIp(request);
  const rl = rateLimited(ip);
  if (rl.limited) {
    return NextResponse.json(
      { ok: false, error: "Too many requests. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = BodySchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }

  const data = parsed.data;
  const contactValue = normalizeContact(data.contactType, data.contactValue);

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, error: "Reminders are not available right now (database not configured). Please check the official portal directly." },
      { status: 503 },
    );
  }

  const db = getDatabase();
  if (!db) {
    return NextResponse.json(
      { ok: false, error: "Reminders are not available right now. Please try again later." },
      { status: 503 },
    );
  }

  try {
    await db.insert(deadlineAlerts).values({
      id: randomUUID(),
      instituteSlug: data.instituteSlug,
      instituteName: data.instituteName,
      intakeSession: data.intakeSession,
      contactType: data.contactType,
      contactValue,
    });
    return NextResponse.json({ ok: true, message: "Reminder saved. We’ll notify you when this intake opens." });
  } catch (err: unknown) {
    // Duplicate prevention: unique constraint violation (Postgres 23505)
    const code = typeof err === "object" && err !== null && "code" in err ? (err as { code?: string }).code : undefined;
    const msg = err instanceof Error ? err.message : String(err);
    if (code === "23505" || /unique|duplicate/i.test(msg)) {
      return NextResponse.json({ ok: true, message: "You’re already subscribed for this intake reminder." });
    }
    console.error("deadline-alerts POST error", err);
    return NextResponse.json({ ok: false, error: "Could not save reminder. Please try again." }, { status: 500 });
  }
}
