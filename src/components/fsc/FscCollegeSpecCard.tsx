"use client";

import { ArrowUpRight, Bookmark, BookmarkCheck } from "lucide-react";
import Link from "next/link";

import { useShortlist } from "@/context/ShortlistContext";
import type { FscCollege } from "@/data/kpk-fsc-colleges";
import { formatFscGender, formatFscSector, trackLabel } from "@/data/kpk-fsc-colleges";
import { cn, formatPkr, initialsFor } from "@/lib/format";

function feeLabel(values: number[]): string {
  const valid = values.filter((v) => Number.isFinite(v) && v > 0);
  if (valid.length === 0) return "—";
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  if (min === max) return `${formatPkr(min)}/yr`;
  return `${formatPkr(min)}–${formatPkr(max)}`;
}

function meritSpan(groups: FscCollege["groups"]): string {
  const pcts = groups
    .map((g) => g.firstYearClosingMeritPercent)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (pcts.length === 0) return "See list";
  const min = Math.min(...pcts);
  const max = Math.max(...pcts);
  const fmt = (v: number) =>
    `${v % 1 === 0 ? v.toFixed(0) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}%`;
  if (min === max) return `${fmt(min)} /1200`;
  return `${fmt(min)}–${fmt(max)}`;
}

function waiverTag(college: FscCollege): string | null {
  let maxWaiver = 0;
  for (const g of college.groups) {
    for (const t of [...g.matricScholarships, ...g.part1Scholarships]) {
      if (t.waiverPercent > maxWaiver) maxWaiver = t.waiverPercent;
    }
  }
  const hasPrep = college.groups.some((g) => (g.prepSupport ?? "").trim().length > 0);
  if (maxWaiver >= 100) return "Up to 100% Matric Waiver";
  if (maxWaiver > 0 && hasPrep) return `Up to ${maxWaiver}% Waiver + Prep`;
  if (maxWaiver > 0) return `Up to ${maxWaiver}% Waiver`;
  if (hasPrep) return "ETEA/MDCAT Prep Support";
  return null;
}

export function FscCollegeSpecCard({ college }: { college: FscCollege }) {
  const { isSaved, add, remove, items } = useShortlist();
  const shortlistId = `fsc-college:${college.slug}`;
  const saved = isSaved(shortlistId);

  const firstYear = feeLabel(college.groups.map((g) => g.firstYearFee.totalForYear));
  const secondYear = feeLabel(college.groups.map((g) => g.secondYearFee.totalForYear));
  const merit = meritSpan(college.groups);
  const migrationCount = college.groups.filter((g) => g.acceptsSecondYearMigration).length;
  const allMigration = migrationCount === college.groups.length;
  const tag = waiverTag(college);

  function toggleShortlist() {
    if (saved) {
      remove(shortlistId);
      return;
    }
    if (items.length >= 6) {
      alert("Your shortlist is full (max 6). Remove one item on /shortlist to add another.");
      return;
    }
    const minTotal = Math.min(...college.groups.map((g) => g.twoYearGrandTotal));
    add({
      id: shortlistId,
      kind: "FSC_TRACK",
      title: `${college.shortName} — FSc (all groups)`,
      instituteName: college.name,
      instituteShortName: college.shortName,
      instituteSlug: college.slug,
      detailHref: `/fsc-colleges/${college.slug}`,
      officialUrl: college.applyUrl,
      district: college.district,
      fscYear1Fee: Math.min(...college.groups.map((g) => g.firstYearFee.totalForYear)),
      fscYear2Fee: Math.min(...college.groups.map((g) => g.secondYearFee.totalForYear)),
      fscTotal: minTotal,
      originalFeeLabel: `From ${formatPkr(minTotal)} / 2 years`,
      hostel: college.hasHostel,
      notes: `${college.groups.length} groups · ${college.biseBoard}`,
    });
  }

  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white transition-all duration-200 hover:border-[#0B0D10]/30 dark:border-[#282C32] dark:bg-[#17191C] dark:hover:border-white/30">
      <div
        className="h-[2px] w-full bg-transparent transition-colors duration-200 group-hover:bg-[#DC2626]"
        aria-hidden="true"
      />

      <div className="flex flex-1 flex-col p-4 sm:p-5">
        {/* Zone 1 — Identity & Verification Header */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-[#F4F5F7] font-mono text-[11px] font-bold tracking-[-0.02em] text-[#0B0D10] dark:border-[#3A3F47] dark:bg-[#202328] dark:text-[#F9FAFB]">
            {initialsFor(college.shortName || college.name)}
          </div>
          <div className="min-w-0 flex-1">
            <Link
              href={`/fsc-colleges/${college.slug}`}
              className="block text-[15px] font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-[#DC2626] dark:group-hover:text-[#EF4444]"
            >
              {college.name}
            </Link>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-body">
              {college.district} · {college.biseBoard}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center rounded-[4px] border border-[#E2E4E8] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-body dark:border-[#3A3F47] dark:bg-[#1F2226] dark:text-[#C5CAD3]">
                {formatFscSector(college.sector)}
              </span>
              <span className="inline-flex items-center rounded-[4px] border border-[#E2E4E8] bg-transparent px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-body dark:border-[#3A3F47] dark:text-[#C5CAD3]">
                {formatFscGender(college.gender)}
              </span>
            </div>
          </div>
        </div>

        {/* Zone 2 — 3-Column FSc Telemetry Strip */}
        <div className="my-3.5 grid grid-cols-3 divide-x divide-[#E2E4E8] border-y border-[#E2E4E8] bg-[#FAFAFA] dark:divide-[#2F333B] dark:border-[#2F333B] dark:bg-[#141619]">
          <div className="px-3 py-2.5">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">1st Year Fee</p>
            <p className="mt-1 font-mono text-[13px] font-bold leading-tight tracking-[-0.01em] text-ink tabular-nums">
              {firstYear}
            </p>
          </div>
          <div className="px-3 py-2.5">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">2nd Year Fee</p>
            <p className="mt-1 font-mono text-[13px] font-bold leading-tight tracking-[-0.01em] text-ink tabular-nums">
              {secondYear}
            </p>
          </div>
          <div className="px-3 py-2.5">
            <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">Matric Merit</p>
            <p className="mt-1 font-mono text-[13px] font-bold leading-tight tracking-[-0.01em] text-ink tabular-nums">
              {merit}
            </p>
            <p className="mt-0.5 font-mono text-[9px] tracking-[0.02em] text-body/80">/1200 closing span</p>
          </div>
        </div>

        {/* Zone 3 — Clickable Study Groups & Perks */}
        <div>
          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">Study Groups</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {college.groups.map((g) => (
              <Link
                key={g.id}
                href={`/fsc-colleges/${college.slug}/${g.slug}`}
                className="inline-flex items-center rounded-[5px] border border-[#E2E4E8] bg-white px-2 py-0.5 text-[11.5px] font-medium text-ink transition-colors hover:border-[#DC2626] hover:text-[#DC2626] dark:border-[#3A3F47] dark:bg-[#1A1D21] dark:text-[#E5E7EB] dark:hover:border-[#EF4444] dark:hover:text-[#EF4444]"
                title={`${g.name} — ${trackLabel(g.track)}`}
              >
                {g.name}
              </Link>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-body">
            <span>
              Hostel: <span className="font-semibold text-ink">{college.hasHostel ? "Yes" : "No"}</span>
            </span>
            <span className="text-[#D1D5DB] dark:text-[#3A3F47]" aria-hidden="true">
              |
            </span>
            {migrationCount > 0 ? (
              <Link
                href={`/fsc-colleges/${college.slug}#migration`}
                className="font-medium text-ink underline decoration-[#D1D5DB] underline-offset-2 transition-colors hover:text-[#DC2626] hover:decoration-[#DC2626]/40 dark:decoration-[#4B5563] dark:hover:text-[#EF4444]"
              >
                2nd-Year Migration {allMigration ? "Available" : "Partial"} ↗
              </Link>
            ) : (
              <span className="font-medium text-body">Continuation only</span>
            )}
          </div>

          {tag && (
            <div className="mt-2.5">
              <span className="inline-flex items-center rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-[0.01em] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]">
                {tag}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Zone 4 — Precision Action Footer */}
      <div className="flex flex-col gap-2 border-t border-[#E2E4E8] px-4 py-3 dark:border-[#282C32] sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <button
          type="button"
          onClick={toggleShortlist}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${college.shortName} from shortlist` : `Save ${college.shortName} to shortlist`}
          className={cn(
            "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center self-start rounded-[6px] border transition-colors duration-150",
            saved
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]"
              : "border-[#E2E4E8] bg-white text-body hover:border-[#C6CAD2] hover:bg-[#F0F1F3] hover:text-ink dark:border-[#3A3F47] dark:bg-[#1A1D21] dark:text-[#9CA3AF] dark:hover:border-[#4B5563] dark:hover:bg-[#22252A] dark:hover:text-[#F9FAFB]",
          )}
          title={saved ? "Saved to shortlist" : "Save to shortlist"}
        >
          {saved ? <BookmarkCheck className="h-4 w-4" strokeWidth={1.8} /> : <Bookmark className="h-4 w-4" strokeWidth={1.8} />}
        </button>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
          <Link
            href={`/fsc-colleges/${college.slug}`}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] border border-[#D8DBE1] bg-white px-3.5 py-2 text-[12px] font-semibold text-ink transition-colors hover:border-[#0B0D10]/30 hover:bg-[#F6F6F4] dark:border-[#3A3F47] dark:bg-[#1F2226] dark:text-[#F9FAFB] dark:hover:border-white/20 dark:hover:bg-[#25282D] sm:w-auto"
          >
            View Dossier
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Link>
          <a
            href={college.applyUrl}
            target="_blank"
            rel="noopener"
            title={college.applyDomainLabel}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#DC2626] px-3.5 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:hover:bg-[#B91C1C] sm:w-auto"
          >
            Apply
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </a>
        </div>
      </div>
    </article>
  );
}
