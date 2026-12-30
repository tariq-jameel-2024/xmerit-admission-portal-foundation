import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";

import { pastPaperFiles, pastPapers } from "@/db/schema";
import { getDatabase } from "@/lib/db";
import { isSafeExternalPdfUrl, sanitizeDownloadFilename } from "@/lib/past-paper-validation";

export const runtime = "nodejs";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  if (!id?.trim()) {
    return NextResponse.json({ error: "Past paper ID is required." }, { status: 400 });
  }

  const db = getDatabase();
  if (!db) {
    return NextResponse.json({ error: "Database is not configured." }, { status: 503 });
  }

  try {
    const [paper] = await db
      .select({
        id: pastPapers.id,
        title: pastPapers.title,
        fileName: pastPapers.fileName,
        externalFileUrl: pastPapers.externalFileUrl,
        hasStoredPdf: pastPapers.hasStoredPdf,
        isPublished: pastPapers.isPublished,
      })
      .from(pastPapers)
      .where(eq(pastPapers.id, id.trim()))
      .limit(1);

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

    if (paper.hasStoredPdf) {
      const [fileRow] = await db
        .select({
          mimeType: pastPaperFiles.mimeType,
          data: pastPaperFiles.data,
        })
        .from(pastPaperFiles)
        .where(eq(pastPaperFiles.paperId, paper.id))
        .limit(1);

      if (!fileRow) {
        return NextResponse.json({ error: "Stored PDF binary missing." }, { status: 404 });
      }

      const isDownload = request.nextUrl.searchParams.get("download") === "1";
      const safeName = sanitizeDownloadFilename(paper.fileName || paper.title, paper.id);
      const bytes = new Uint8Array(fileRow.data);

      return new Response(bytes, {
        status: 200,
        headers: {
          "Content-Type": fileRow.mimeType || "application/pdf",
          "Content-Length": String(bytes.byteLength),
          "Content-Disposition": `${isDownload ? "attachment" : "inline"}; filename="${safeName}"`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": paper.isPublished
            ? "public, max-age=3600, stale-while-revalidate=86400"
            : "no-store",
        },
      });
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
  } catch (err) {
    console.error("GET /api/past-papers/[id]/file error", err);
    return NextResponse.json({ error: "Failed to load past paper PDF." }, { status: 500 });
  }
}
