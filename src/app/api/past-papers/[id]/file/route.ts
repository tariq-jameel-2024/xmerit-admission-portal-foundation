import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { pastPaperFiles, pastPapers } from "@/db/schema";
import {
  applyOverridesToPastPapers,
  localOverridesEnabled,
  readAdminOverrides,
} from "@/lib/admin-overrides";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import { readLocalPastPaperFile } from "@/lib/local-past-paper-store";
import { isSafeExternalPdfUrl, sanitizeDownloadFilename } from "@/lib/past-paper-validation";

export const runtime = "nodejs";

interface PastPaperFileMeta {
  id: string;
  title: string;
  fileName: string | null;
  externalFileUrl: string | null;
  hasStoredPdf: boolean;
  isPublished: boolean;
}

function respondWithPdf(
  bytes: Uint8Array,
  mimeType: string,
  fileName: string | null,
  title: string,
  id: string,
  isPublished: boolean,
  isDownload: boolean,
): Response {
  const safeName = sanitizeDownloadFilename(fileName || title, id);
  return new Response(new Uint8Array(bytes), {
    status: 200,
    headers: {
      "Content-Type": mimeType || "application/pdf",
      "Content-Length": String(bytes.byteLength),
      "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${safeName}"`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": isPublished
        ? "public, max-age=3600, stale-while-revalidate=86400"
        : "no-store",
    },
  });
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Past paper ID is required." }, { status: 400 });
  }
  const paperId = id.trim();

  const db = getDatabase();
  if (!db && !localOverridesEnabled()) {
    return NextResponse.json(
      {
        error: isDatabaseConfigured()
          ? "Database connection unavailable."
          : "Database is not configured.",
      },
      { status: 503 },
    );
  }

  let paper: PastPaperFileMeta | undefined;

  if (db) {
    try {
      const [row] = await db
        .select({
          id: pastPapers.id,
          title: pastPapers.title,
          fileName: pastPapers.fileName,
          externalFileUrl: pastPapers.externalFileUrl,
          hasStoredPdf: pastPapers.hasStoredPdf,
          isPublished: pastPapers.isPublished,
        })
        .from(pastPapers)
        .where(eq(pastPapers.id, paperId))
        .limit(1);
      paper = row;
    } catch (err) {
      console.error("GET /api/past-papers/[id]/file DB read failed", err);
      if (!localOverridesEnabled()) {
        return NextResponse.json({ error: "Failed to load past paper PDF." }, { status: 500 });
      }
    }
  }

  if (!paper && localOverridesEnabled()) {
    try {
      const ov = await readAdminOverrides();
      const records = applyOverridesToPastPapers([], ov);
      const rec = records.find((r) => r.id === paperId);
      if (rec) {
        paper = {
          id: rec.id,
          title: rec.title,
          fileName: rec.fileName,
          externalFileUrl: rec.externalFileUrl,
          hasStoredPdf: rec.hasStoredPdf,
          isPublished: rec.isPublished,
        };
      }
    } catch {
      // Ignore malformed local override ledger.
    }
  }

  if (!paper) {
    return NextResponse.json({ error: "Past paper not found." }, { status: 404 });
  }

  const wantsPreview = request.nextUrl.searchParams.get("preview") === "1";
  const referer = request.headers.get("referer") ?? "";
  const isAdminPreview =
    wantsPreview &&
    (referer.includes("/admin") || request.headers.get("x-admin-preview") === "1");

  if (!paper.isPublished && !isAdminPreview) {
    return NextResponse.json({ error: "Past paper is not published." }, { status: 404 });
  }

  const isDownload = request.nextUrl.searchParams.get("download") === "1";

  if (paper.hasStoredPdf) {
    if (db) {
      try {
        const [fileRow] = await db
          .select({
            mimeType: pastPaperFiles.mimeType,
            data: pastPaperFiles.data,
          })
          .from(pastPaperFiles)
          .where(eq(pastPaperFiles.paperId, paper.id))
          .limit(1);

        if (fileRow) {
          return respondWithPdf(
            new Uint8Array(fileRow.data),
            fileRow.mimeType || "application/pdf",
            paper.fileName,
            paper.title,
            paper.id,
            paper.isPublished,
            isDownload,
          );
        }
      } catch (err) {
        console.error("GET /api/past-papers/[id]/file DB binary read failed", err);
        if (!localOverridesEnabled()) {
          return NextResponse.json({ error: "Failed to load past paper PDF." }, { status: 500 });
        }
      }
    }

    if (localOverridesEnabled()) {
      const localBytes = await readLocalPastPaperFile(paper.id);
      if (localBytes) {
        return respondWithPdf(
          localBytes,
          "application/pdf",
          paper.fileName,
          paper.title,
          paper.id,
          paper.isPublished,
          isDownload,
        );
      }
    }

    return NextResponse.json({ error: "Stored PDF binary missing." }, { status: 404 });
  }

  if (paper.externalFileUrl && isSafeExternalPdfUrl(paper.externalFileUrl)) {
    return NextResponse.redirect(paper.externalFileUrl, {
      status: 302,
      headers: {
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-store",
      },
    });
  }

  return NextResponse.json({ error: "No PDF file or external URL attached." }, { status: 404 });
}
