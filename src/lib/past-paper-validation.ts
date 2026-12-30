import { z } from "zod";

import { normalizeCentralTestCode } from "@/data/past-papers-tests";
import { PAST_PAPER_SCOPES, PAST_PAPER_TYPES } from "@/lib/types";

export const MAX_PAST_PAPER_PDF_BYTES = 15 * 1024 * 1024; // 15 MB

export function isSafeExternalPdfUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /[\s\u0000-\u001F]/.test(trimmed)) return false;
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function isPdfMagicHeader(bytes: Uint8Array): boolean {
  // "%PDF-" in ASCII: 0x25 0x50 0x44 0x46 0x2D
  return (
    bytes.byteLength >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  );
}

export function sanitizeDownloadFilename(raw: string | null | undefined, fallbackId: string): string {
  const cleaned = (raw ?? "")
    .replace(/[/\\?%*:|"<>]/g, "-")
    .replace(/[^\x20-\x7E]/g, "")
    .trim();
  if (!cleaned) return `xmerit-past-paper-${fallbackId}.pdf`;
  return cleaned.toLowerCase().endsWith(".pdf") ? cleaned : `${cleaned}.pdf`;
}

export const PastPaperMetadataBaseSchema = z.object({
  scope: z.enum(PAST_PAPER_SCOPES),
  testCode: z.string().trim().max(40).nullable().optional(),
  instituteId: z.string().trim().max(120).nullable().optional(),
  title: z.string().trim().min(3, "Title must be at least 3 characters.").max(200),
  year: z.number().int().min(2000, "Year must be 2000 or later.").max(2035, "Year cannot exceed 2035."),
  session: z.string().trim().max(60).nullable().optional(),
  track: z.string().trim().min(2, "Track is required.").max(80),
  paperType: z.enum(PAST_PAPER_TYPES).default("PAST_PAPER"),
  externalFileUrl: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional()
    .refine(
      (val) => !val || isSafeExternalPdfUrl(val),
      "External URL must start with https:// (javascript:, data:, and insecure links are blocked).",
    ),
  fileName: z.string().trim().max(260).nullable().optional(),
  fileSizeBytes: z.number().int().min(1).max(MAX_PAST_PAPER_PDF_BYTES).nullable().optional(),
  isSolved: z.boolean().default(false),
  isOfficialVerified: z.boolean().default(false),
  isPublished: z.boolean().default(true),
});

export function validatePastPaperScope(
  v: z.infer<typeof PastPaperMetadataBaseSchema>,
  ctx: z.RefinementCtx,
) {
  const testCode = v.testCode?.trim() ? normalizeCentralTestCode(v.testCode) : null;
  const instituteId = v.instituteId?.trim() || null;

  if (v.scope === "CENTRAL_TEST") {
    if (!testCode) {
      ctx.addIssue({
        code: "custom",
        path: ["testCode"],
        message: "Centralized test code (e.g. ETEA, KMU-CAT) is required for CENTRAL_TEST.",
      });
    }
    if (instituteId !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["instituteId"],
        message: "instituteId must be null when scope is CENTRAL_TEST.",
      });
    }
  } else {
    if (!instituteId) {
      ctx.addIssue({
        code: "custom",
        path: ["instituteId"],
        message: "University / Institute is required for UNIVERSITY_TEST.",
      });
    }
    if (testCode !== null) {
      ctx.addIssue({
        code: "custom",
        path: ["testCode"],
        message: "testCode must be null when scope is UNIVERSITY_TEST.",
      });
    }
  }
}

export const PastPaperCreateExternalSchema = PastPaperMetadataBaseSchema.superRefine((v, ctx) => {
  validatePastPaperScope(v, ctx);
  if (!v.externalFileUrl?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["externalFileUrl"],
      message: "Provide either a PDF upload or a valid https:// external PDF URL.",
    });
  }
});

export const PastPaperUpdateSchema = PastPaperMetadataBaseSchema.extend({
  id: z.string().trim().min(1, "Past paper ID is required."),
  clearStoredPdf: z.boolean().optional().default(false),
}).superRefine(validatePastPaperScope);

export const PastPaperUploadMetadataSchema = PastPaperMetadataBaseSchema.extend({
  id: z.string().trim().max(120).nullable().optional(),
}).superRefine(validatePastPaperScope);
