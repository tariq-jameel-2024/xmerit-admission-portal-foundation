"use client";

import {
  ArrowUpRight,
  Building2,
  GraduationCap,
  Landmark,
  LayoutGrid,
  MapPin,
  Rows3,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { FscCollegeSpecCard } from "@/components/fsc/FscCollegeSpecCard";
import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { cn, formatPkr } from "@/lib/format";
import {
  KPK_BISE_BOARDS,
  formatFscGender,
  formatFscSector,
  type CollegeSector,
  type FscCollege,
  type FscTrack,
} from "@/data/kpk-fsc-colleges";

type FilterId = "all" | "1st-year" | "2nd-year-migration" | "pre-medical" | "pre-engineering" | "fcs" | "boys" | "girls";
type ViewMode = "grid" | "table";

const FILTERS: { id: FilterId; label: string }[] = [
  { id: "all", label: "All KPK FSc" },
  { id: "1st-year", label: "1st Year Admission" },
  { id: "2nd-year-migration", label: "2nd Year Migration & Scholarships" },
  { id: "pre-medical", label: "Pre-Medical" },
  { id: "pre-engineering", label: "Pre-Engineering" },
  { id: "fcs", label: "FCS / CS" },
  { id: "boys", label: "Boys" },
  { id: "girls", label: "Girls" },
];

function trackMatches(track: FscTrack, filter: FilterId): boolean {
  if (filter === "pre-medical") return track === "PRE_MEDICAL";
  if (filter === "pre-engineering") return track === "PRE_ENGINEERING";
  if (filter === "fcs") return track === "FCS";
  return true;
}

function collegeMatchesFilter(college: FscCollege, filter: FilterId): boolean {
  if (filter === "all" || filter === "1st-year") return true;
  if (filter === "2nd-year-migration") return college.groups.some((g) => g.acceptsSecondYearMigration);
  if (filter === "boys") return college.gender === "BOYS" || college.gender === "CO_ED";
  if (filter === "girls") return college.gender === "GIRLS" || college.gender === "CO_ED";
  return college.groups.some((g) => trackMatches(g.track, filter));
}

function groupMatchesFilter(track: FscTrack, filter: FilterId): boolean {
  if (filter === "all" || filter === "1st-year" || filter === "2nd-year-migration" || filter === "boys" || filter === "girls") return true;
  return trackMatches(track, filter);
}

function meritSpan(groups: FscCollege["groups"]): string {
  const pcts = groups
    .map((g) => g.firstYearClosingMeritPercent)
    .filter((v): v is number => typeof v === "number" && Number.isFinite(v));
  if (pcts.length === 0) return "See list";
  const min = Math.min(...pcts);
  const max = Math.max(...pcts);
  const fmt = (v: number) => `${v % 1 === 0 ? v.toFixed(0) : v.toFixed(2).replace(/0+$/, "").replace(/\.$/, "")}%`;
  if (min === max) return `${fmt(min)}%`;
  return `${fmt(min)}–${fmt(max)}%`;
}

function feeRange(groups: FscCollege["groups"], key: "firstYearFee" | "secondYearFee"): string {
  const vals = groups.map((g) => g[key].totalForYear).filter((v) => Number.isFinite(v) && v > 0);
  if (vals.length === 0) return "—";
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  if (min === max) return formatPkr(min);
  return `${formatPkr(min)}–${formatPkr(max)}`;
}

export function FscCollegesClient({ colleges }: { colleges: readonly FscCollege[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [board, setBoard] = useState<string>("ALL");
  const [sector, setSector] = useState<CollegeSector | "ALL">("ALL");
  const [view, setView] = useState<ViewMode>("grid");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges
      .filter((c) => (board === "ALL" ? true : c.biseBoard === board))
      .filter((c) => (sector === "ALL" ? true : c.sector === sector))
      .filter((c) => collegeMatchesFilter(c, filter))
      .map((c) => {
        const groups = c.groups.filter((g) => groupMatchesFilter(g.track, filter));
        return { ...c, groups: groups.length ? groups : c.groups } as FscCollege;
      })
      .filter((c) => {
        if (!q) return true;
        const hay = [
          c.name,
          c.shortName,
          c.city,
          c.district,
          c.biseBoard,
          c.sector,
          formatFscSector(c.sector),
          ...c.groups.map((g) => g.name),
        ]
          .join(" ")
          .toLowerCase();
        return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
      });
  }, [colleges, query, filter, board, sector]);

  const totalGroups = filtered.reduce((n, c) => n + c.groups.length, 0);
  const publicHedTotals = colleges
    .filter((c) => c.sector === "PUBLIC_HED")
    .flatMap((c) => c.groups.map((g) => g.twoYearGrandTotal))
    .filter((v): v is number => Number.isFinite(v) && v > 0);
  const lowestPublicTwoYearFee = publicHedTotals.length > 0 ? Math.min(...publicHedTotals) : null;

  return (
    <div className="space-y-6">
      <PageHeroShell
        eyebrow={`KPK FSc / Intermediate · ${KPK_BISE_BOARDS.length} BISE Boards`}
        title={
          <>
            KPK FSc colleges.{" "}
            <span className="text-[#DC2626] dark:text-[#EF4444]">1st Year to 2nd Year, mapped.</span>
          </>
        }
        description="Explore 1st Year (HSSC Part-I) admissions and 2nd Year (Part-II) migration, exact published fees, scholarships, and BISE board coverage across public HED, autonomous, and private KPK colleges."
        actions={
          <div className="space-y-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
              {FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                    filter === f.id
                      ? "border-[#DC2626] bg-[#DC2626] text-white shadow-sm dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white"
                      : "border-[#E2E4E8] bg-[#FFFFFF]/85 text-body hover:border-[#DC2626]/50 hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF] dark:hover:border-[#DC2626]/50 dark:hover:text-[#F9FAFB]",
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-body">Program track:</span>
              <div className="inline-flex rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/80 p-1 dark:border-[#282C32] dark:bg-[#111214]/70">
                <Link href="/hed-bs-colleges" className="rounded-[5px] px-3 py-1.5 text-[11px] font-semibold text-body hover:text-ink dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]">
                  BS (4-Year)
                </Link>
                <span className="rounded-[5px] bg-[#DC2626] px-3 py-1.5 text-[11px] font-semibold text-white dark:bg-[#DC2626] dark:text-white">
                  FSc (1st &amp; 2nd Year)
                </span>
              </div>
            </div>
          </div>
        }
        meta={<p className="text-[11px] text-body">Exact published fee schedules shown where available (2026-27). Verify latest notice on the official college/BISE/HED portal before applying.</p>}
        rightWidget={
          <div className="grid h-full grid-cols-2 gap-2.5">
            {[
              { label: "1st & 2nd Year Coverage", value: `${colleges.length} colleges`, hint: `${totalGroups} FSc groups indexed`, icon: Building2 },
              { label: "KPK BISE Boards", value: "8 Boards", hint: "Peshawar to D.I. Khan", icon: Landmark },
              { label: "HED 2-Yr Total", value: formatPkr(lowestPublicTwoYearFee), hint: "Lowest HED govt college (FSc, 2 years)", icon: GraduationCap },
              { label: "Merit Waivers", value: "Up to 100%", hint: "Matric + Part-I scholarship ladders", icon: SlidersHorizontal },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className="flex flex-col justify-between rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/80 p-4 dark:border-[#282C32] dark:bg-[#111214]/85">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">{s.label}</span>
                    <Icon className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.8} />
                  </div>
                  <p className="mt-2 font-mono text-[22px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">{s.value}</p>
                  <p className="mt-1.5 text-[11px] leading-snug text-body">{s.hint}</p>
                </div>
              );
            })}
          </div>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative block min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.8} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FSc college, city, board, group..."
            className="field-input pl-10"
          />
        </label>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-body" strokeWidth={1.7} />
          <select value={board} onChange={(e) => setBoard(e.target.value)} className="field-input w-full sm:w-auto sm:min-w-[190px]">
            <option value="ALL">All BISE Boards</option>
            {KPK_BISE_BOARDS.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <select value={sector} onChange={(e) => setSector(e.target.value as CollegeSector | "ALL")} className="field-input w-full sm:w-auto sm:min-w-[170px]">
            <option value="ALL">All Sectors</option>
            <option value="PUBLIC_HED">HED Govt (Public)</option>
            <option value="AUTONOMOUS">Autonomous / Constituent</option>
            <option value="PRIVATE">Private Network</option>
          </select>
        </div>

        <div className="flex items-center justify-between gap-3 lg:justify-end">
          <p className="text-[11px] text-body whitespace-nowrap">
            <span className="font-mono font-semibold text-ink tabular-nums">{filtered.length}</span> colleges
          </p>
          <div className="inline-flex rounded-[8px] border border-[#E2E4E8] bg-white p-1 dark:border-[#282C32] dark:bg-[#17191C]">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-pressed={view === "grid"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                view === "grid"
                  ? "bg-[#0B0D10] text-white dark:bg-[#F4F5F7] dark:text-[#0B0D10]"
                  : "text-body hover:text-ink",
              )}
            >
              <LayoutGrid className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">Card Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setView("table")}
              aria-pressed={view === "table"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
                view === "table"
                  ? "bg-[#0B0D10] text-white dark:bg-[#F4F5F7] dark:text-[#0B0D10]"
                  : "text-body hover:text-ink",
              )}
            >
              <Rows3 className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">Ledger Table</span>
            </button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-10 text-center dark:border-[#282C32] dark:bg-[#17191C]">
          <p className="text-sm font-semibold text-ink">No colleges match this filter.</p>
          <p className="mt-1 text-[12px] text-body">Clear a filter or broaden your search.</p>
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((college) => (
            <FscCollegeSpecCard key={college.id} college={college} />
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
          <table className="w-full min-w-[980px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E4E8] bg-[#FAFAFA] text-[10px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32] dark:bg-[#141619]">
                <th className="px-4 py-3">College</th>
                <th className="px-4 py-3">Board / District</th>
                <th className="px-4 py-3">Sector</th>
                <th className="px-4 py-3">1st Year Fee</th>
                <th className="px-4 py-3">2nd Year Fee</th>
                <th className="px-4 py-3">Matric Merit (/1200)</th>
                <th className="px-4 py-3">Groups</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E4E8] dark:divide-[#262A30]">
              {filtered.map((college) => (
                <tr key={college.id} className="align-top transition-colors hover:bg-[#FAFAFA] dark:hover:bg-[#1B1E22]">
                  <td className="px-4 py-3">
                    <Link href={`/fsc-colleges/${college.slug}`} className="font-semibold text-ink hover:text-[#DC2626] dark:hover:text-[#EF4444]">
                      {college.name}
                    </Link>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.04em] text-body">
                      {formatFscGender(college.gender)} · {college.hasHostel ? "Hostel" : "Day Scholar"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-[12px] text-body">
                    <p className="font-medium text-ink">{college.biseBoard}</p>
                    <p className="mt-0.5">{college.district}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex rounded-[4px] border border-[#E2E4E8] px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.03em] text-body dark:border-[#3A3F47]">
                      {formatFscSector(college.sector)}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] font-semibold text-ink tabular-nums">
                    {feeRange(college.groups, "firstYearFee")}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] font-semibold text-ink tabular-nums">
                    {feeRange(college.groups, "secondYearFee")}
                  </td>
                  <td className="px-4 py-3 font-mono text-[12px] text-ink tabular-nums">{meritSpan(college.groups)}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {college.groups.slice(0, 4).map((g) => (
                        <Link
                          key={g.id}
                          href={`/fsc-colleges/${college.slug}/${g.slug}`}
                          className="inline-flex rounded-[4px] border border-[#E2E4E8] px-1.5 py-0.5 text-[10px] font-medium text-body hover:border-[#DC2626] hover:text-[#DC2626] dark:border-[#3A3F47] dark:hover:border-[#EF4444] dark:hover:text-[#EF4444]"
                        >
                          {g.name.replace("FSc ", "").replace(" (Computer Science)", "")}
                        </Link>
                      ))}
                      {college.groups.length > 4 && (
                        <span className="inline-flex rounded-[4px] border border-[#E2E4E8] px-1.5 py-0.5 text-[10px] font-medium text-body dark:border-[#3A3F47]">
                          +{college.groups.length - 4}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-col items-end gap-1.5">
                      <Link
                        href={`/fsc-colleges/${college.slug}`}
                        className="inline-flex items-center gap-1 rounded-[6px] border border-[#D8DBE1] px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#3A3F47] dark:hover:border-[#EF4444]/40 dark:hover:text-[#EF4444]"
                      >
                        View Dossier <ArrowUpRight className="h-3 w-3" />
                      </Link>
                      <a
                        href={college.applyUrl}
                        target="_blank"
                        rel="noopener"
                        title={college.applyDomainLabel}
                        className="font-mono text-[10px] text-body underline decoration-[#D1D5DB] underline-offset-2 hover:text-[#DC2626] dark:decoration-[#4B5563] dark:hover:text-[#EF4444]"
                      >
                        Apply ↗
                      </a>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
