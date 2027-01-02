import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { normalizeCentralTestCode } from "@/data/past-papers-tests";
import { pastPaperFiles, pastPapers } from "@/db/schema";
import {
  localOverridesEnabled,
  readAdminOverrides,
  writeAdminOverrides,
  type AdminPastPaperOverride,
} from "@/lib/admin-overrides";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import { writeLocalPastPaperFile } from "@/lib/local-past-paper-store";
import {
  MAX_PAST_PAPER_PDF_BYTES,
  PastPaperUploadMetadataSchema,
  isPdfMagicHeader,
  sanitizeDownloadFilename,
} from "@/lib/past-paper-validation";
import { revalidateAllPublicPaths } from "@/lib/revalidate-paths";
import type { PastPaperRecord, PastPaperType } from "@/lib/types";

export const runtime = "nodejs";

function parseBool(value: FormDataEntryValue | null, defaultValue: boolean): boolean {
  if (typeof value !== "string") return defaultValue;
  const v = value.trim().toLowerCase();
  if (v === "true" || v === "1" || v === "on") return true;
  if (v === "false" || v === "0" || v === "off") return false;
  return defaultValue;
}

function getString(formData: FormData, key: string): string {
  const val = formData.get(key);
  return typeof val === "string" ? val : "";
}

function buildMetadataPatch(params: {
  v: {
    scope: "CENTRAL_TEST" | "UNIVERSITY_TEST";
    title: string;
    year: number;
    session?: string | null;
    track: string;
    paperType: PastPaperType;
    externalFileUrl?: string | null;
    isSolved: boolean;
    isOfficialVerified: boolean;
    isPublished: boolean;
  };
  normalizedTestCode: string | null;
  normalizedInstituteId: string | null;
  safeFileName: string;
  fileSizeBytes: number;
  nowIso: string;
}): AdminPastPaperOverride {
  const { v, normalizedTestCode, normalizedInstituteId, safeFileName, fileSizeBytes, nowIso } = params;
  return {
    scope: v.scope,
    testCode: normalizedTestCode,
    instituteId: normalizedInstituteId,
    title: v.title,
    year: v.year,
    session: v.session?.trim() || null,
    track: v.track,
    paperType: v.paperType,
    externalFileUrl: v.externalFileUrl?.trim() || null,
    fileName: safeFileName,
    fileSizeBytes,
    hasStoredPdf: true,
    isSolved: v.isSolved,
    isOfficialVerified: v.isOfficialVerified,
    isPublished: v.isPublished,
    updatedAt: nowIso,
  };
}

async function applyLocalUpload(params: {
  paperId: string;
  v: {
    id?: string | null;
    scope: "CENTRAL_TEST" | "UNIVERSITY_TEST";
    title: string;
    year: number;
    session?: string | null;
    track: string;
    paperType: PastPaperType;
    externalFileUrl?: string | null;
    isSolved: boolean;
    isOfficialVerified: boolean;
    isPublished: boolean;
  };
  normalizedTestCode: string | null;
  normalizedInstituteId: string | null;
  safeFileName: string;
  bytes: Uint8Array;
  nowIso: string;
  requireExisting: boolean;
}): Promise<void> {
  const { paperId, v, normalizedTestCode, normalizedInstituteId, safeFileName, bytes, nowIso, requireExisting } =
    params;
  const ov = await readAdminOverrides();
  const patch = buildMetadataPatch({
    v,
    normalizedTestCode,
    normalizedInstituteId,
    safeFileName,
    fileSizeBytes: bytes.byteLength,
    nowIso,
  });

  const createdIdx = ov.pastPapersCreated.findIndex((p) => p.id === paperId);
  const hasExistingOverride = Boolean(ov.pastPapers[paperId]);
  if (requireExisting && createdIdx === -1 && !hasExistingOverride) {
    throw new Error("PAST_PAPER_NOT_FOUND");
  }

  if (createdIdx >= 0) {
    ov.pastPapersCreated = ov.pastPapersCreated.map((rec) =>
      rec.id === paperId ? { ...rec, ...patch, updatedAt: nowIso } : rec,
    );
  } else if (!v.id) {
    const record: PastPaperRecord = {
      id: paperId,
      scope: v.scope,
      testCode: normalizedTestCode,
      instituteId: normalizedInstituteId,
      instituteName: null,
      instituteShortName: null,
      instituteSlug: null,
      title: v.title,
      year: v.year,
      session: v.session?.trim() || null,
      track: v.track,
      paperType: v.paperType,
      externalFileUrl: v.externalFileUrl?.trim() || null,
      fileName: safeFileName,
      fileSizeBytes: bytes.byteLength,
      hasStoredPdf: true,
      isSolved: v.isSolved,
      isOfficialVerified: v.isOfficialVerified,
      isPublished: v.isPublished,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    ov.pastPapersCreated = [...ov.pastPapersCreated.filter((p) => p.id !== paperId), record];
  }

  ov.pastPapers[paperId] = { ...(ov.pastPapers[paperId] ?? {}), ...patch };
  await writeLocalPastPaperFile(paperId, bytes);
  await writeAdminOverrides(ov);
}

export async function POST(request: NextRequest) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Expected multipart/form-data upload payload." },
      { status: 400 },
    );
  }

  const uploaded = formData.get("file");
  if (!(uploaded instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "PDF file is required in 'file' form field." },
      { status: 400 },
    );
  }

  if (uploaded.size <= 0) {
    return NextResponse.json(
      { ok: false, error: "Uploaded PDF file is empty." },
      { status: 400 },
    );
  }

  if (uploaded.size > MAX_PAST_PAPER_PDF_BYTES) {
    return NextResponse.json(
      { ok: false, error: "PDF file exceeds the 15 MB PostgreSQL storage cap." },
      { status: 413 },
    );
  }

  if (uploaded.type !== "application/pdf") {
    return NextResponse.json(
      { ok: false, error: "Only application/pdf files are allowed." },
      { status: 400 },
    );
  }

  const arrayBuffer = await uploaded.arrayBuffer();
  const bytes = new Uint8Array(arrayBuffer);
  if (!isPdfMagicHeader(bytes)) {
    return NextResponse.json(
      { ok: false, error: "Invalid PDF signature (%PDF- header missing)." },
      { status: 400 },
    );
  }

  const rawId = getString(formData, "id").trim();
  const rawScope = getString(formData, "scope").trim();
  const rawTestCode = getString(formData, "testCode").trim();
  const rawInstituteId = getString(formData, "instituteId").trim();
  const rawYear = Number.parseInt(getString(formData, "year").trim(), 10);
  const rawSession = getString(formData, "session").trim();
  const rawExternalUrl = getString(formData, "externalFileUrl").trim();

  const parsedMeta = PastPaperUploadMetadataSchema.safeParse({
    id: rawId || null,
    scope: rawScope,
    testCode: rawScope === "CENTRAL_TEST" ? rawTestCode || null : null,
    instituteId: rawScope === "UNIVERSITY_TEST" ? rawInstituteId || null : null,
    title: getString(formData, "title").trim(),
    year: rawYear,
    session: rawSession || null,
    track: getString(formData, "track").trim(),
    paperType: getString(formData, "paperType").trim() || "PAST_PAPER",
    externalFileUrl: rawExternalUrl || null,
    fileName: uploaded.name || null,
    fileSizeBytes: bytes.byteLength,
    isSolved: parseBool(formData.get("isSolved"), false),
    isOfficialVerified: parseBool(formData.get("isOfficialVerified"), false),
    isPublished: parseBool(formData.get("isPublished"), true),
  });

  if (!parsedMeta.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsedMeta.error.issues[0]?.message ?? "Invalid past paper metadata.",
      },
      { status: 400 },
    );
  }

  const v = parsedMeta.data;
  const paperId = v.id || `pp-${randomUUID().slice(0, 10)}`;
  const normalizedTestCode =
    v.scope === "CENTRAL_TEST" && v.testCode ? normalizeCentralTestCode(v.testCode) : null;
  const normalizedInstituteId = v.scope === "UNIVERSITY_TEST" ? v.instituteId ?? null : null;
  const safeFileName = sanitizeDownloadFilename(uploaded.name, paperId);
  const pdfBuffer = Buffer.from(arrayBuffer);
  const nowIso = new Date().toISOString();

  const db = getDatabase();
  if (db) {
    try {
      await db.transaction(async (tx) => {
        if (v.id) {
          const existing = await tx
            .select({ id: pastPapers.id })
            .from(pastPapers)
            .where(eq(pastPapers.id, v.id))
            .limit(1);

          if (existing.length === 0) {
            throw new Error("PAST_PAPER_NOT_FOUND");
          }

          await tx
            .update(pastPapers)
            .set({
              scope: v.scope,
              testCode: normalizedTestCode,
              instituteId: normalizedInstituteId,
              title: v.title,
              year: v.year,
              session: v.session?.trim() || null,
              track: v.track,
              paperType: v.paperType,
              externalFileUrl: v.externalFileUrl?.trim() || null,
              fileName: safeFileName,
              fileSizeBytes: bytes.byteLength,
              hasStoredPdf: true,
              isSolved: v.isSolved,
              isOfficialVerified: v.isOfficialVerified,
              isPublished: v.isPublished,
              updatedAt: new Date(),
            })
            .where(eq(pastPapers.id, v.id));

          await tx
            .insert(pastPaperFiles)
            .values({
              paperId: v.id,
              mimeType: "application/pdf",
              data: pdfBuffer,
            })
            .onConflictDoUpdate({
              target: pastPaperFiles.paperId,
              set: {
                mimeType: "application/pdf",
                data: pdfBuffer,
                createdAt: new Date(),
              },
            });
        } else {
          await tx.insert(pastPapers).values({
            id: paperId,
            scope: v.scope,
            testCode: normalizedTestCode,
            instituteId: normalizedInstituteId,
            title: v.title,
            year: v.year,
            session: v.session?.trim() || null,
            track: v.track,
            paperType: v.paperType,
            externalFileUrl: v.externalFileUrl?.trim() || null,
            fileName: safeFileName,
            fileSizeBytes: bytes.byteLength,
            hasStoredPdf: true,
            isSolved: v.isSolved,
            isOfficialVerified: v.isOfficialVerified,
            isPublished: v.isPublished,
          });

          await tx.insert(pastPaperFiles).values({
            paperId,
            mimeType: "application/pdf",
            data: pdfBuffer,
          });
        }
      });

      if (localOverridesEnabled()) {
        try {
          await applyLocalUpload({
            paperId,
            v,
            normalizedTestCode,
            normalizedInstituteId,
            safeFileName,
            bytes,
            nowIso,
            requireExisting: false,
          });
        } catch (mirrorErr) {
          console.error("Past paper upload local mirror failed", mirrorErr);
        }
      }

      revalidateAllPublicPaths();

      return NextResponse.json({
        ok: true,
        id: paperId,
        fileName: safeFileName,
        fileSizeBytes: bytes.byteLength,
        hasStoredPdf: true,
        message: v.id
          ? "Past paper PDF & metadata updated in PostgreSQL ✓"
          : "Past paper PDF stored in PostgreSQL ✓",
      });
    } catch (err) {
      console.error("POST /api/admin/past-papers/upload DB write failed; trying local fallback", err);
      if (!localOverridesEnabled()) {
        if (err instanceof Error && err.message === "PAST_PAPER_NOT_FOUND") {
          return NextResponse.json(
            { ok: false, error: "Past paper record not found." },
            { status: 404 },
          );
        }
        return NextResponse.json(
          { ok: false, error: "Failed to store PDF in PostgreSQL (ensure db:push has created PastPaper & PastPaperFile)." },
          { status: 500 },
        );
      }
    }
  }

  if (!localOverridesEnabled()) {
    return NextResponse.json(
      {
        ok: false,
        error: isDatabaseConfigured()
          ? "PostgreSQL client is unavailable."
          : "PostgreSQL database is not configured (missing DATABASE_URL).",
      },
      { status: 503 },
    );
  }

  try {
    await applyLocalUpload({
      paperId,
      v,
      normalizedTestCode,
      normalizedInstituteId,
      safeFileName,
      bytes,
      nowIso,
      requireExisting: Boolean(v.id),
    });
    revalidateAllPublicPaths();

    return NextResponse.json({
      ok: true,
      id: paperId,
      fileName: safeFileName,
      fileSizeBytes: bytes.byteLength,
      hasStoredPdf: true,
      message: v.id
        ? "Past paper PDF & metadata updated in local override ledger ✓"
        : "Past paper PDF stored in local override ledger ✓",
    });
  } catch (err) {
    if (err instanceof Error && err.message === "PAST_PAPER_NOT_FOUND") {
      return NextResponse.json(
        { ok: false, error: "Past paper record not found." },
        { status: 404 },
      );
    }
    console.error("POST /api/admin/past-papers/upload local fallback error", err);
    return NextResponse.json(
      { ok: false, error: "Failed to store past paper PDF locally." },
      { status: 500 },
    );
  }
}
