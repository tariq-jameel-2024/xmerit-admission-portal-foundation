"use client";

import {
  CheckCircle2,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Link2,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useMemo, useState, useTransition } from "react";

import {
  createPastPaperAction,
  deletePastPaperAction,
  togglePastPaperPublishAction,
  updatePastPaperAction,
} from "@/app/actions/admin";
import type { AdminInstituteOption } from "@/components/AdminConsole";
import {
  CENTRALIZED_TESTS,
  formatFileSizeBytes,
  pastPaperTypeLabel,
} from "@/data/past-papers-tests";
import { cn } from "@/lib/format";
import { MAX_PAST_PAPER_PDF_BYTES } from "@/lib/past-paper-validation";
import {
  PAST_PAPER_TRACKS,
  PAST_PAPER_TYPES,
  type PastPaperRecord,
  type PastPaperScope,
  type PastPaperType,
} from "@/lib/types";

type SourceMode = "upload" | "external";

interface EditorState {
  mode: "create" | "edit";
  id?: string;
  scope: PastPaperScope;
  testCode: string;
  useCustomTestCode: boolean;
  instituteId: string;
  title: string;
  year: string;
  session: string;
  track: string;
  paperType: PastPaperType;
  sourceMode: SourceMode;
  pdfFile: File | null;
  existingHasStoredPdf: boolean;
  existingFileName: string | null;
  existingFileSizeBytes: number | null;
  externalFileUrl: string;
  isSolved: boolean;
  isOfficialVerified: boolean;
  isPublished: boolean;
}

const DEFAULT_YEAR = String(new Date().getFullYear());

function makeEmptyEditor(institutes: AdminInstituteOption[]): EditorState {
  const firstUni = institutes.find((i) => i.type === "UNIVERSITY") ?? institutes[0];
  return {
    mode: "create",
    scope: "CENTRAL_TEST",
    testCode: CENTRALIZED_TESTS[0]?.testCode ?? "ETEA",
    useCustomTestCode: false,
    instituteId: firstUni?.id ?? "",
    title: "",
    year: DEFAULT_YEAR,
    session: "",
    track: PAST_PAPER_TRACKS[0],
    paperType: "PAST_PAPER",
    sourceMode: "upload",
    pdfFile: null,
    existingHasStoredPdf: false,
    existingFileName: null,
    existingFileSizeBytes: null,
    externalFileUrl: "",
    isSolved: false,
    isOfficialVerified: false,
    isPublished: true,
  };
}

export function AdminPastPapersTab({
  rows: initialRows,
  institutes,
}: {
  rows: PastPaperRecord[];
  institutes: AdminInstituteOption[];
}) {
  const [rows, setRows] = useState<PastPaperRecord[]>(initialRows);
  const [query, setQuery] = useState("");
  const [scopeFilter, setScopeFilter] = useState<"ALL" | PastPaperScope>("ALL");
  const [publishFilter, setPublishFilter] = useState<"ALL" | "PUBLISHED" | "DRAFT">("ALL");
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const sortedInstitutes = useMemo(
    () =>
      [...institutes].sort((a, b) => {
        if (a.type !== b.type) return a.type === "UNIVERSITY" ? -1 : 1;
        return a.name.localeCompare(b.name);
      }),
    [institutes],
  );

  const instById = useMemo(
    () => new Map(institutes.map((i) => [i.id, i])),
    [institutes],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (scopeFilter !== "ALL" && r.scope !== scopeFilter) return false;
      if (publishFilter === "PUBLISHED" && !r.isPublished) return false;
      if (publishFilter === "DRAFT" && r.isPublished) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.track.toLowerCase().includes(q) ||
        (r.testCode ?? "").toLowerCase().includes(q) ||
        (r.instituteName ?? "").toLowerCase().includes(q) ||
        (r.instituteShortName ?? "").toLowerCase().includes(q) ||
        (r.fileName ?? "").toLowerCase().includes(q) ||
        String(r.year).includes(q)
      );
    });
  }, [rows, query, scopeFilter, publishFilter]);

  const openEdit = (r: PastPaperRecord) => {
    const isKnownCentral = CENTRALIZED_TESTS.some((c) => c.testCode === r.testCode);
    setEditor({
      mode: "edit",
      id: r.id,
      scope: r.scope,
      testCode: r.testCode ?? (CENTRALIZED_TESTS[0]?.testCode ?? "ETEA"),
      useCustomTestCode: Boolean(r.testCode && !isKnownCentral),
      instituteId: r.instituteId ?? (sortedInstitutes[0]?.id ?? ""),
      title: r.title,
      year: String(r.year),
      session: r.session ?? "",
      track: r.track,
      paperType: r.paperType,
      sourceMode: r.hasStoredPdf ? "upload" : "external",
      pdfFile: null,
      existingHasStoredPdf: r.hasStoredPdf,
      existingFileName: r.fileName,
      existingFileSizeBytes: r.fileSizeBytes,
      externalFileUrl: r.externalFileUrl ?? "",
      isSolved: r.isSolved,
      isOfficialVerified: r.isOfficialVerified,
      isPublished: r.isPublished,
    });
  };

  const handleSave = async () => {
    if (!editor) return;
    setFeedback(null);

    const parsedYear = Number.parseInt(editor.year, 10);
    if (Number.isNaN(parsedYear)) {
      setFeedback({ ok: false, msg: "Year must be a valid integer between 2000 and 2035." });
      return;
    }

    const cleanTestCode =
      editor.scope === "CENTRAL_TEST" ? editor.testCode.trim().toUpperCase() || null : null;
    const cleanInstituteId =
      editor.scope === "UNIVERSITY_TEST" ? editor.instituteId.trim() || null : null;
    const inst = cleanInstituteId ? instById.get(cleanInstituteId) : undefined;

    // Upload binary PDF directly to PostgreSQL whenever a new PDF file is selected
    if (editor.sourceMode === "upload" && editor.pdfFile) {
      if (editor.pdfFile.size > MAX_PAST_PAPER_PDF_BYTES) {
        setFeedback({ ok: false, msg: "Selected PDF exceeds the 15 MB limit." });
        return;
      }

      const fd = new FormData();
      if (editor.mode === "edit" && editor.id) fd.set("id", editor.id);
      fd.set("scope", editor.scope);
      if (cleanTestCode) fd.set("testCode", cleanTestCode);
      if (cleanInstituteId) fd.set("instituteId", cleanInstituteId);
      fd.set("title", editor.title.trim());
      fd.set("year", String(parsedYear));
      if (editor.session.trim()) fd.set("session", editor.session.trim());
      fd.set("track", editor.track.trim());
      fd.set("paperType", editor.paperType);
      if (editor.externalFileUrl.trim()) fd.set("externalFileUrl", editor.externalFileUrl.trim());
      fd.set("isSolved", String(editor.isSolved));
      fd.set("isOfficialVerified", String(editor.isOfficialVerified));
      fd.set("isPublished", String(editor.isPublished));
      fd.set("file", editor.pdfFile);

      setIsUploading(true);
      try {
        const res = await fetch("/api/admin/past-papers/upload", {
          method: "POST",
          body: fd,
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          id?: string;
          fileName?: string;
          fileSizeBytes?: number;
          error?: string;
          message?: string;
        };

        if (!res.ok || !data.ok) {
          setFeedback({ ok: false, msg: data.error ?? "PDF upload failed." });
          return;
        }

        const nowIso = new Date().toISOString();
        const savedRecord: PastPaperRecord = {
          id: data.id ?? editor.id ?? `pp-${Date.now()}`,
          scope: editor.scope,
          testCode: cleanTestCode,
          instituteId: cleanInstituteId,
          instituteSlug: null,
          instituteName: inst?.name ?? null,
          instituteShortName: inst?.shortName ?? null,
          title: editor.title.trim(),
          year: parsedYear,
          session: editor.session.trim() || null,
          track: editor.track.trim(),
          paperType: editor.paperType,
          externalFileUrl: editor.externalFileUrl.trim() || null,
          fileName: data.fileName ?? editor.pdfFile.name,
          fileSizeBytes: data.fileSizeBytes ?? editor.pdfFile.size,
          hasStoredPdf: true,
          isSolved: editor.isSolved,
          isOfficialVerified: editor.isOfficialVerified,
          isPublished: editor.isPublished,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        setRows((prev) =>
          editor.mode === "edit" && editor.id
            ? prev.map((r) => (r.id === editor.id ? { ...r, ...savedRecord, createdAt: r.createdAt } : r))
            : [savedRecord, ...prev],
        );
        setFeedback({ ok: true, msg: data.message ?? "Past paper PDF stored in PostgreSQL ✓" });
        setEditor(null);
      } catch {
        setFeedback({ ok: false, msg: "Network error while uploading PDF to PostgreSQL." });
      } finally {
        setIsUploading(false);
      }
      return;
    }

    if (editor.mode === "create" && editor.sourceMode === "upload" && !editor.pdfFile) {
      setFeedback({ ok: false, msg: "Select a PDF file (max 15 MB) or switch to External HTTPS URL." });
      return;
    }

    // Metadata update (preserving stored PDF if not cleared) or External URL creation
    const externalUrlTrimmed = editor.externalFileUrl.trim() || null;

    startTransition(async () => {
      if (editor.mode === "create") {
        const res = await createPastPaperAction({
          scope: editor.scope,
          testCode: cleanTestCode,
          instituteId: cleanInstituteId,
          title: editor.title.trim(),
          year: parsedYear,
          session: editor.session.trim() || null,
          track: editor.track.trim(),
          paperType: editor.paperType,
          externalFileUrl: externalUrlTrimmed,
          fileName: null,
          fileSizeBytes: null,
          isSolved: editor.isSolved,
          isOfficialVerified: editor.isOfficialVerified,
          isPublished: editor.isPublished,
        });
        if (!res.ok) {
          setFeedback({ ok: false, msg: res.error ?? "Failed to create past paper." });
          return;
        }
        const nowIso = new Date().toISOString();
        const created: PastPaperRecord = {
          id: res.id ?? `pp-${Date.now()}`,
          scope: editor.scope,
          testCode: cleanTestCode,
          instituteId: cleanInstituteId,
          instituteSlug: null,
          instituteName: inst?.name ?? null,
          instituteShortName: inst?.shortName ?? null,
          title: editor.title.trim(),
          year: parsedYear,
          session: editor.session.trim() || null,
          track: editor.track.trim(),
          paperType: editor.paperType,
          externalFileUrl: externalUrlTrimmed,
          fileName: null,
          fileSizeBytes: null,
          hasStoredPdf: false,
          isSolved: editor.isSolved,
          isOfficialVerified: editor.isOfficialVerified,
          isPublished: editor.isPublished,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        setRows((prev) => [created, ...prev]);
        setFeedback({ ok: true, msg: res.message ?? "Past paper saved to PostgreSQL ✓" });
        setEditor(null);
      } else if (editor.id) {
        const clearStoredPdf = editor.existingHasStoredPdf && editor.sourceMode === "external";
        const res = await updatePastPaperAction({
          id: editor.id,
          scope: editor.scope,
          testCode: cleanTestCode,
          instituteId: cleanInstituteId,
          title: editor.title.trim(),
          year: parsedYear,
          session: editor.session.trim() || null,
          track: editor.track.trim(),
          paperType: editor.paperType,
          externalFileUrl: externalUrlTrimmed,
          clearStoredPdf,
          isSolved: editor.isSolved,
          isOfficialVerified: editor.isOfficialVerified,
          isPublished: editor.isPublished,
        });
        if (!res.ok) {
          setFeedback({ ok: false, msg: res.error ?? "Failed to update past paper." });
          return;
        }
        const nowIso = new Date().toISOString();
        setRows((prev) =>
          prev.map((row) =>
            row.id === editor.id
              ? {
                  ...row,
                  scope: editor.scope,
                  testCode: cleanTestCode,
                  instituteId: cleanInstituteId,
                  instituteName: inst?.name ?? null,
                  instituteShortName: inst?.shortName ?? null,
                  title: editor.title.trim(),
                  year: parsedYear,
                  session: editor.session.trim() || null,
                  track: editor.track.trim(),
                  paperType: editor.paperType,
                  externalFileUrl: externalUrlTrimmed,
                  hasStoredPdf: clearStoredPdf ? false : row.hasStoredPdf,
                  fileName: clearStoredPdf ? null : row.fileName,
                  fileSizeBytes: clearStoredPdf ? null : row.fileSizeBytes,
                  isSolved: editor.isSolved,
                  isOfficialVerified: editor.isOfficialVerified,
                  isPublished: editor.isPublished,
                  updatedAt: nowIso,
                }
              : row,
          ),
        );
        setFeedback({ ok: true, msg: res.message ?? "Past paper updated in PostgreSQL ✓" });
        setEditor(null);
      }
    });
  };

  const handleTogglePublish = (row: PastPaperRecord) => {
    setFeedback(null);
    const nextState = !row.isPublished;
    startTransition(async () => {
      const res = await togglePastPaperPublishAction(row.id, nextState);
      if (!res.ok) {
        setFeedback({ ok: false, msg: res.error ?? "Failed to update publish status." });
        return;
      }
      setRows((prev) =>
        prev.map((r) => (r.id === row.id ? { ...r, isPublished: nextState } : r)),
      );
      setFeedback({ ok: true, msg: res.message ?? "Status updated ✓" });
    });
  };

  const handleDelete = (row: PastPaperRecord) => {
    setFeedback(null);
    startTransition(async () => {
      const res = await deletePastPaperAction(row.id);
      if (!res.ok) {
        setFeedback({ ok: false, msg: res.error ?? "Failed to delete past paper." });
        return;
      }
      setRows((prev) => prev.filter((r) => r.id !== row.id));
      setFeedback({ ok: true, msg: res.message ?? "Past paper deleted from PostgreSQL ✓" });
    });
  };

  const busy = isPending || isUploading;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-body" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, test code, university, filename..."
              className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] py-2 pl-8 pr-3 text-[12px] text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
            />
          </div>

          <select
            value={scopeFilter}
            onChange={(e) => setScopeFilter(e.target.value as "ALL" | PastPaperScope)}
            aria-label="Filter by scope"
            className="rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-[12px] font-medium text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
          >
            <option value="ALL">All Scopes ({rows.length})</option>
            <option value="CENTRAL_TEST">
              Central Tests ({rows.filter((r) => r.scope === "CENTRAL_TEST").length})
            </option>
            <option value="UNIVERSITY_TEST">
              University Tests ({rows.filter((r) => r.scope === "UNIVERSITY_TEST").length})
            </option>
          </select>

          <select
            value={publishFilter}
            onChange={(e) => setPublishFilter(e.target.value as "ALL" | "PUBLISHED" | "DRAFT")}
            aria-label="Filter by publish status"
            className="rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-[12px] font-medium text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
          >
            <option value="ALL">All Status</option>
            <option value="PUBLISHED">Published Only</option>
            <option value="DRAFT">Draft Only</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setFeedback(null);
            setEditor(makeEmptyEditor(sortedInstitutes));
          }}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
        >
          <Plus className="h-3.5 w-3.5" strokeWidth={2.2} />
          Add / Upload PDF
        </button>
      </div>

      {feedback ? (
        <div
          className={cn(
            "rounded-[8px] border px-3.5 py-2.5 text-[12px] font-medium",
            feedback.ok
              ? "border-[#16A34A]/30 bg-[#16A34A]/[0.08] text-[#15803D] dark:text-[#86EFAC]"
              : "border-[#DC2626]/30 bg-[#DC2626]/[0.08] text-[#B91C1C] dark:text-[#FCA5A5]",
          )}
        >
          {feedback.msg}
        </div>
      ) : null}

      <div className="overflow-x-auto rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <table className="w-full min-w-[860px] border-collapse text-left text-[12px]">
          <thead>
            <tr className="border-b border-[#E2E4E8] bg-[#F8F9FA] font-mono text-[10px] uppercase tracking-[0.08em] text-body dark:border-[#282C32] dark:bg-[#111214]">
              <th className="px-4 py-3 font-semibold">Scope / Target</th>
              <th className="px-4 py-3 font-semibold">Paper Title &amp; PDF Source</th>
              <th className="px-4 py-3 font-semibold">Year</th>
              <th className="px-4 py-3 font-semibold">Track / Type</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E4E8] dark:divide-[#282C32]">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-body">
                  <FileText className="mx-auto mb-2 h-6 w-6 opacity-40" />
                  <p className="font-semibold text-ink">No past papers in PostgreSQL yet</p>
                  <p className="mt-0.5 text-[11px]">
                    Click &ldquo;Add / Upload PDF&rdquo; to store a PDF directly in PostgreSQL or link an external HTTPS URL.
                  </p>
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const sizeLabel = formatFileSizeBytes(row.fileSizeBytes);
                return (
                  <tr key={row.id} className="hover:bg-[#F8F9FA]/70 dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3 align-top">
                      <span
                        className={cn(
                          "inline-block rounded-[4px] border px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                          row.scope === "CENTRAL_TEST"
                            ? "border-[#DC2626]/30 bg-[#DC2626]/[0.08] text-[#DC2626] dark:text-[#EF4444]"
                            : "border-[#E2E4E8] bg-[#F8F9FA] text-ink dark:border-[#282C32] dark:bg-[#111214]",
                        )}
                      >
                        {row.scope === "CENTRAL_TEST"
                          ? row.testCode ?? "CENTRAL"
                          : row.instituteShortName ?? "UNIVERSITY"}
                      </span>
                      {row.scope === "UNIVERSITY_TEST" && row.instituteName ? (
                        <p className="mt-1 max-w-[190px] truncate text-[11px] text-body">
                          {row.instituteName}
                        </p>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <p className="font-semibold text-ink">{row.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 font-mono text-[10px] text-body">
                        {row.hasStoredPdf ? (
                          <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#E2E4E8] bg-[#F8F9FA] px-1.5 py-0.5 text-ink dark:border-[#282C32] dark:bg-[#111214]">
                            <Database className="h-2.5 w-2.5 text-[#DC2626]" />
                            PG Binary{sizeLabel ? ` · ${sizeLabel}` : ""}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#E2E4E8] bg-[#F8F9FA] px-1.5 py-0.5 dark:border-[#282C32] dark:bg-[#111214]">
                            <Link2 className="h-2.5 w-2.5" />
                            External URL
                          </span>
                        )}
                        <a
                          href={`/api/past-papers/${row.id}/file?preview=1`}
                          target="_blank"
                          rel="noopener"
                          className="inline-flex items-center gap-1 font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]"
                        >
                          Preview PDF <ExternalLink className="h-2.5 w-2.5" />
                        </a>
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top font-mono tabular-nums">
                      <span className="font-semibold text-ink">{row.year}</span>
                      {row.session ? (
                        <span className="block text-[10px] text-body">{row.session}</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 align-top">
                      <span className="font-medium text-ink">{row.track}</span>
                      <span className="block text-[11px] text-body">
                        {pastPaperTypeLabel(row.paperType)}
                        {row.isSolved ? " · Solved" : ""}
                      </span>
                    </td>
                    <td className="px-4 py-3 align-top">
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleTogglePublish(row)}
                          title="Toggle publish visibility"
                          className={cn(
                            "inline-flex cursor-pointer items-center gap-1 rounded-[5px] border px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors",
                            row.isPublished
                              ? "border-[#16A34A]/30 bg-[#16A34A]/[0.08] text-[#15803D] dark:text-[#86EFAC]"
                              : "border-[#E2E4E8] bg-[#F8F9FA] text-body dark:border-[#282C32] dark:bg-[#111214]",
                          )}
                        >
                          {row.isPublished ? (
                            <>
                              <Eye className="h-2.5 w-2.5" /> Published
                            </>
                          ) : (
                            <>
                              <EyeOff className="h-2.5 w-2.5" /> Draft
                            </>
                          )}
                        </button>
                        {row.isOfficialVerified ? (
                          <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#DC2626]/25 bg-[#DC2626]/[0.06] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#DC2626] dark:text-[#EF4444]">
                            <CheckCircle2 className="h-2.5 w-2.5" /> Verified
                          </span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 align-top text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setFeedback(null);
                            openEdit(row);
                          }}
                          className="inline-flex cursor-pointer items-center gap-1 rounded-[6px] border border-[#E2E4E8] px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#282C32]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleDelete(row)}
                          aria-label={`Delete ${row.title}`}
                          className="inline-flex cursor-pointer items-center justify-center rounded-[6px] border border-[#E2E4E8] p-1.5 text-body hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#282C32]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Slide-Over Modal */}
      {editor ? (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-label={editor.mode === "create" ? "Add Past Paper" : "Edit Past Paper"}
        >
          <div className="flex h-full w-full max-w-lg flex-col border-l border-[#E2E4E8] bg-white shadow-2xl dark:border-[#282C32] dark:bg-[#141618]">
            <div className="flex items-center justify-between border-b border-[#E2E4E8] px-5 py-4 dark:border-[#282C32]">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">
                  PostgreSQL Past Papers Ledger
                </p>
                <h2 className="text-base font-bold text-ink">
                  {editor.mode === "create" ? "Add / Upload Past Paper" : "Edit Past Paper"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setEditor(null)}
                aria-label="Close drawer"
                className="rounded-[7px] border border-[#E2E4E8] p-1.5 text-body hover:text-ink dark:border-[#282C32]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4 text-[12px]">
              {/* Scope Toggle */}
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  Test Scope (Mutually Exclusive)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: "CENTRAL_TEST" as const, label: "Centralized Test (ETEA / KMU-CAT)" },
                      { id: "UNIVERSITY_TEST" as const, label: "University Test (Institute)" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setEditor((prev) => (prev ? { ...prev, scope: opt.id } : prev))
                      }
                      className={cn(
                        "cursor-pointer rounded-[8px] border px-3 py-2 text-left text-[11.5px] font-semibold transition-colors",
                        editor.scope === opt.id
                          ? "border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:text-[#EF4444]"
                          : "border-[#E2E4E8] text-body hover:text-ink dark:border-[#282C32]",
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {editor.scope === "CENTRAL_TEST" ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                      Centralized Test Code
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setEditor((prev) =>
                          prev
                            ? { ...prev, useCustomTestCode: !prev.useCustomTestCode }
                            : prev,
                        )
                      }
                      className="cursor-pointer font-mono text-[10px] font-semibold text-[#DC2626] hover:underline"
                    >
                      {editor.useCustomTestCode ? "Pick preset code" : "Enter custom code"}
                    </button>
                  </div>
                  {editor.useCustomTestCode ? (
                    <input
                      type="text"
                      value={editor.testCode}
                      onChange={(e) =>
                        setEditor((prev) =>
                          prev ? { ...prev, testCode: e.target.value.toUpperCase() } : prev,
                        )
                      }
                      placeholder="e.g. HEC-HAT"
                      className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                    />
                  ) : (
                    <select
                      value={editor.testCode}
                      onChange={(e) =>
                        setEditor((prev) => (prev ? { ...prev, testCode: e.target.value } : prev))
                      }
                      className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                    >
                      {CENTRALIZED_TESTS.map((t) => (
                        <option key={t.testCode} value={t.testCode}>
                          {t.testCode} — {t.title}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    University / Institute (PostgreSQL Institute)
                  </label>
                  <select
                    value={editor.instituteId}
                    onChange={(e) =>
                      setEditor((prev) => (prev ? { ...prev, instituteId: e.target.value } : prev))
                    }
                    className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                  >
                    {sortedInstitutes.map((inst) => (
                      <option key={inst.id} value={inst.id}>
                        [{inst.type}] {inst.shortName} — {inst.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  Paper Title
                </label>
                <input
                  type="text"
                  value={editor.title}
                  onChange={(e) =>
                    setEditor((prev) => (prev ? { ...prev, title: e.target.value } : prev))
                  }
                  placeholder="e.g. ETEA Engineering Entry Test Past Paper 2024"
                  className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    Year (2000–2035)
                  </label>
                  <input
                    type="number"
                    min={2000}
                    max={2035}
                    value={editor.year}
                    onChange={(e) =>
                      setEditor((prev) => (prev ? { ...prev, year: e.target.value } : prev))
                    }
                    className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 font-mono text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    Session (Optional)
                  </label>
                  <input
                    type="text"
                    value={editor.session}
                    onChange={(e) =>
                      setEditor((prev) => (prev ? { ...prev, session: e.target.value } : prev))
                    }
                    placeholder="Annual, Fall, Shift A"
                    className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    Discipline Track
                  </label>
                  <select
                    value={editor.track}
                    onChange={(e) =>
                      setEditor((prev) => (prev ? { ...prev, track: e.target.value } : prev))
                    }
                    className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                  >
                    {PAST_PAPER_TRACKS.map((tr) => (
                      <option key={tr} value={tr}>
                        {tr}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    Paper Type
                  </label>
                  <select
                    value={editor.paperType}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, paperType: e.target.value as PastPaperType } : prev,
                      )
                    }
                    className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                  >
                    {PAST_PAPER_TYPES.map((pt) => (
                      <option key={pt} value={pt}>
                        {pastPaperTypeLabel(pt)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* PDF Source Mode */}
              <div>
                <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  PDF Storage Source
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setEditor((prev) => (prev ? { ...prev, sourceMode: "upload" } : prev))
                    }
                    className={cn(
                      "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border px-3 py-2 text-[11.5px] font-semibold transition-colors",
                      editor.sourceMode === "upload"
                        ? "border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:text-[#EF4444]"
                        : "border-[#E2E4E8] text-body hover:text-ink dark:border-[#282C32]",
                    )}
                  >
                    <FileUp className="h-3.5 w-3.5" />
                    Upload PDF to DB
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditor((prev) => (prev ? { ...prev, sourceMode: "external" } : prev))
                    }
                    className={cn(
                      "inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-[8px] border px-3 py-2 text-[11.5px] font-semibold transition-colors",
                      editor.sourceMode === "external"
                        ? "border-[#DC2626] bg-[#DC2626]/10 text-[#DC2626] dark:text-[#EF4444]"
                        : "border-[#E2E4E8] text-body hover:text-ink dark:border-[#282C32]",
                    )}
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    External HTTPS URL
                  </button>
                </div>
              </div>

              {editor.sourceMode === "upload" ? (
                <div className="space-y-2 rounded-[8px] border border-dashed border-[#E2E4E8] bg-[#F8F9FA] p-3.5 dark:border-[#282C32] dark:bg-[#111214]">
                  {editor.existingHasStoredPdf && !editor.pdfFile ? (
                    <p className="text-[11px] font-medium text-ink">
                      Current PostgreSQL PDF:{" "}
                      <span className="font-mono text-[#DC2626]">
                        {editor.existingFileName ?? "stored.pdf"}
                      </span>
                      {editor.existingFileSizeBytes
                        ? ` (${formatFileSizeBytes(editor.existingFileSizeBytes)})`
                        : ""}
                    </p>
                  ) : null}
                  <label className="block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    {editor.existingHasStoredPdf
                      ? "Replace PDF File (Optional, max 15 MB)"
                      : "Choose PDF File (Max 15 MB, verified %PDF-)"}
                  </label>
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => {
                      const file = e.target.files?.[0] ?? null;
                      setEditor((prev) => (prev ? { ...prev, pdfFile: file } : prev));
                    }}
                    className="block w-full text-[11px] text-ink file:mr-3 file:cursor-pointer file:rounded-[6px] file:border file:border-[#E2E4E8] file:bg-white file:px-3 file:py-1.5 file:text-[11px] file:font-semibold file:text-ink hover:file:border-[#DC2626]/40 dark:file:border-[#282C32] dark:file:bg-[#17191C]"
                  />
                  {editor.pdfFile ? (
                    <p className="font-mono text-[10px] text-body">
                      Selected: {editor.pdfFile.name} ({formatFileSizeBytes(editor.pdfFile.size)})
                    </p>
                  ) : null}
                </div>
              ) : (
                <div>
                  <label className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                    External PDF URL (https:// only)
                  </label>
                  <input
                    type="url"
                    value={editor.externalFileUrl}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, externalFileUrl: e.target.value } : prev,
                      )
                    }
                    placeholder="https://etea.edu.pk/downloads/sample-paper.pdf"
                    className="w-full rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 font-mono text-[11px] text-ink outline-none focus:border-[#DC2626] dark:border-[#282C32] dark:bg-[#111214]"
                  />
                  {editor.existingHasStoredPdf ? (
                    <p className="mt-1.5 text-[11px] text-body">
                      Saving in External URL mode will remove the stored binary PDF from PostgreSQL and link this URL instead.
                    </p>
                  ) : null}
                </div>
              )}

              <div className="grid grid-cols-1 gap-2 rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] p-3 dark:border-[#282C32] dark:bg-[#111214] sm:grid-cols-3">
                <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={editor.isSolved}
                    onChange={(e) =>
                      setEditor((prev) => (prev ? { ...prev, isSolved: e.target.checked } : prev))
                    }
                    className="accent-[#DC2626]"
                  />
                  <span>Solved Paper</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={editor.isOfficialVerified}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, isOfficialVerified: e.target.checked } : prev,
                      )
                    }
                    className="accent-[#DC2626]"
                  />
                  <span>Official Verified</span>
                </label>
                <label className="flex cursor-pointer items-center gap-2 font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={editor.isPublished}
                    onChange={(e) =>
                      setEditor((prev) =>
                        prev ? { ...prev, isPublished: e.target.checked } : prev,
                      )
                    }
                    className="accent-[#DC2626]"
                  />
                  <span>Published Live</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#E2E4E8] px-5 py-3.5 dark:border-[#282C32]">
              <button
                type="button"
                onClick={() => setEditor(null)}
                className="cursor-pointer rounded-[8px] border border-[#E2E4E8] px-4 py-2 text-[12px] font-semibold text-body hover:text-ink dark:border-[#282C32]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={handleSave}
                className="cursor-pointer rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-50"
              >
                {isUploading
                  ? "Uploading to PostgreSQL..."
                  : isPending
                    ? "Saving..."
                    : editor.mode === "create"
                      ? "Save Past Paper"
                      : "Update Past Paper"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
