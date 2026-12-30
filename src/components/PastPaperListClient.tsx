"use client";

import { BadgeCheck, Download, ExternalLink, FileText, Search } from "lucide-react";
import { useMemo, useState } from "react";

import { formatFileSizeBytes, pastPaperTypeLabel } from "@/data/past-papers-tests";
import { cn } from "@/lib/format";
import { PAST_PAPER_TYPES, type PastPaperRecord, type PastPaperType } from "@/lib/types";

export function PastPaperListClient({
  papers,
  emptyTitle = "No past papers uploaded yet — check back soon",
  emptySubtitle = "Once verified PDFs are uploaded in the admin ledger, they will appear here for viewing and download.",
}: {
  papers: readonly PastPaperRecord[];
  emptyTitle?: string;
  emptySubtitle?: string;
}) {
  const [query, setQuery] = useState("");
  const [yearFilter, setYearFilter] = useState<string>("ALL");
  const [trackFilter, setTrackFilter] = useState<string>("ALL");
  const [typeFilter, setTypeFilter] = useState<"ALL" | PastPaperType>("ALL");
  const [solvedOnly, setSolvedOnly] = useState(false);

  const years = useMemo(
    () => Array.from(new Set(papers.map((p) => p.year))).sort((a, b) => b - a),
    [papers],
  );
  const tracks = useMemo(
    () => Array.from(new Set(papers.map((p) => p.track))).sort((a, b) => a.localeCompare(b)),
    [papers],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return papers.filter((p) => {
      if (yearFilter !== "ALL" && p.year !== Number(yearFilter)) return false;
      if (trackFilter !== "ALL" && p.track !== trackFilter) return false;
      if (typeFilter !== "ALL" && p.paperType !== typeFilter) return false;
      if (solvedOnly && !p.isSolved && p.paperType !== "SOLVED_PAPER") return false;
      if (q) {
        const hay = `${p.title} ${p.track} ${p.session ?? ""} ${p.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [papers, query, yearFilter, trackFilter, typeFilter, solvedOnly]);

  if (papers.length === 0) {
    return (
      <div className="bento-card flex flex-col items-center justify-center px-6 py-14 text-center">
        <span className="flex h-11 w-11 items-center justify-center rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]">
          <FileText className="h-5 w-5" strokeWidth={1.7} />
        </span>
        <p className="mt-4 text-sm font-bold text-ink">{emptyTitle}</p>
        <p className="mt-1.5 max-w-md text-xs leading-relaxed text-body">{emptySubtitle}</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="bento-card p-4">
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_130px_170px_165px_auto] lg:items-center">
          <div className="relative min-w-0">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body"
              strokeWidth={1.7}
            />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search paper title, session, track..."
              className="field-input pl-9"
            />
          </div>

          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            aria-label="Filter by year"
            className="field-input"
          >
            <option value="ALL">All Years</option>
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>

          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            aria-label="Filter by track"
            className="field-input"
          >
            <option value="ALL">All Tracks</option>
            {tracks.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as "ALL" | PastPaperType)}
            aria-label="Filter by paper type"
            className="field-input"
          >
            <option value="ALL">All Types</option>
            {PAST_PAPER_TYPES.map((t) => (
              <option key={t} value={t}>
                {pastPaperTypeLabel(t)}
              </option>
            ))}
          </select>

          <button
            type="button"
            aria-pressed={solvedOnly}
            onClick={() => setSolvedOnly((v) => !v)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center justify-center rounded-[8px] border px-3.5 text-[12px] font-semibold whitespace-nowrap transition-colors",
              solvedOnly
                ? "border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#EF4444] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]"
                : "border-[#E2E4E8] bg-white text-body hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]",
            )}
          >
            Solved only
          </button>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E2E4E8] pt-2.5 text-[11px] text-body dark:border-[#282C32]">
          <span className="font-mono tabular-nums">
            Showing <span className="font-semibold text-ink">{filtered.length}</span> of {papers.length} papers
          </span>
          {(query || yearFilter !== "ALL" || trackFilter !== "ALL" || typeFilter !== "ALL" || solvedOnly) ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setYearFilter("ALL");
                setTrackFilter("ALL");
                setTypeFilter("ALL");
                setSolvedOnly(false);
              }}
              className="cursor-pointer text-[11px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bento-card px-6 py-10 text-center">
          <p className="text-sm font-semibold text-ink">No past papers match these filters</p>
          <p className="mt-1 text-xs text-body">Try clearing the year, track, type, or solved-only filters.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {filtered.map((paper) => {
            const sizeText = formatFileSizeBytes(paper.fileSizeBytes);
            const solved = paper.isSolved || paper.paperType === "SOLVED_PAPER";
            return (
              <li
                key={paper.id}
                className="bento-card flex flex-col gap-4 p-4 transition-colors hover:border-[#DC2626]/35 sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded-[5px] border border-[#E2E4E8] bg-[#F6F6F4] px-2 py-0.5 font-mono text-[10px] font-bold text-ink tabular-nums dark:border-[#282C32] dark:bg-[#1F2226]">
                      {paper.year}
                    </span>
                    <span className="rounded-[5px] border border-[#E2E4E8] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-body dark:border-[#282C32] dark:bg-[#17191C]">
                      {paper.track}
                    </span>
                    <span className="rounded-[5px] border border-[#E2E4E8] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-[#17191C]">
                      {pastPaperTypeLabel(paper.paperType)}
                    </span>
                    {solved ? (
                      <span className="rounded-[5px] border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#B91C1C] dark:border-[rgba(239,68,68,0.3)] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]">
                        Solved
                      </span>
                    ) : null}
                    {paper.isOfficialVerified ? (
                      <span className="inline-flex items-center gap-1 rounded-[5px] border border-[#E2E4E8] bg-[#F0F1F3] px-2 py-0.5 font-mono text-[10px] font-semibold text-ink dark:border-[#282C32] dark:bg-[#1F2226]">
                        <BadgeCheck className="h-3 w-3 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={2} />
                        Verified
                      </span>
                    ) : null}
                  </div>

                  <h3 className="mt-2 text-[15px] font-bold tracking-[-0.015em] text-ink">{paper.title}</h3>

                  <p className="mt-1 font-mono text-[11px] text-body">
                    {paper.session ? `${paper.session} session` : "Annual / General"}
                    {paper.hasStoredPdf ? " · Hosted PDF" : " · External PDF"}
                    {sizeText ? ` · ${sizeText}` : ""}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={`/api/past-papers/${paper.id}/file`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[7px] bg-[#DC2626] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C] dark:hover:bg-[#EF4444]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.9} />
                    View PDF
                  </a>
                  <a
                    href={`/api/past-papers/${paper.id}/file?download=1`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center gap-1.5 rounded-[7px] border border-[#E2E4E8] bg-white px-3.5 text-[12px] font-semibold text-ink transition-colors hover:bg-[#F0F1F3] dark:border-[#282C32] dark:bg-[#1F2226] dark:hover:bg-[#282C32]"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                    Download
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
