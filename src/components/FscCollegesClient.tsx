"use client";

import { ArrowUpRight, Building2, Calculator, GraduationCap, Landmark, MapPin, School, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { cn, formatPkr } from "@/lib/format";
import {
  KPK_BISE_BOARDS,
  genderLabel,
  sectorLabel,
  trackLabel,
  type CollegeSector,
  type FscCollege,
  type FscTrack,
} from "@/data/kpk-fsc-colleges";

type FilterId = "all" | "1st-year" | "2nd-year-migration" | "pre-medical" | "pre-engineering" | "fcs" | "boys" | "girls";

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

function meritLabel(merit: string, pct: number | null): string {
  // ensure no leading "~" and show explicit value
  const clean = merit.replace(/^~\s*/,"").trim();
  return clean || (pct ? `${pct.toFixed(2)}%` : "—");
}

export function FscCollegesClient({ colleges }: { colleges: readonly FscCollege[] }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterId>("all");
  const [board, setBoard] = useState<string>("ALL");
  const [sector, setSector] = useState<CollegeSector | "ALL">("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return colleges
      .filter((c) => (board === "ALL" ? true : c.biseBoard === board))
      .filter((c) => (sector === "ALL" ? true : c.sector === sector))
      .filter((c) => collegeMatchesFilter(c, filter))
      .map((c) => {
        const groups = c.groups.filter((g) => groupMatchesFilter(g.track, filter));
        return { ...c, groups: groups.length ? groups : c.groups };
      })
      .filter((c) => {
        if (!q) return true;
        const hay = [c.name, c.shortName, c.city, c.district, c.biseBoard, c.sector, sectorLabel(c.sector), ...c.groups.map((g) => g.name), ...c.groups.map((g) => trackLabel(g.track))].join(" ").toLowerCase();
        return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
      });
  }, [colleges, query, filter, board, sector]);

  const totalGroups = filtered.reduce((n, c) => n + c.groups.length, 0);
  const publicHedTotals = colleges
    .filter((c) => c.sector === "PUBLIC_HED")
    .flatMap((c) => c.groups.map((g) => g.twoYearGrandTotal))
    .filter((v): v is number => Number.isFinite(v) && v > 0);
  const lowestPublicTwoYearFee =
    publicHedTotals.length > 0 ? Math.min(...publicHedTotals) : null;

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
                <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={cn("inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all", filter === f.id ? "border-[#DC2626] bg-[#DC2626] text-white shadow-sm dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white" : "border-[#E2E4E8] bg-[#FFFFFF]/85 text-body hover:border-[#DC2626]/50 hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF] dark:hover:border-[#DC2626]/50 dark:hover:text-[#F9FAFB]")}>
                  {f.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-body">Program track:</span>
              <div className="inline-flex rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/80 p-1 dark:border-[#282C32] dark:bg-[#111214]/70">
                <Link href="/hed-bs-colleges" className="rounded-[5px] px-3 py-1.5 text-[11px] font-semibold text-body hover:text-ink dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]">BS (4-Year)</Link>
                <span className="rounded-[5px] bg-[#DC2626] px-3 py-1.5 text-[11px] font-semibold text-white dark:bg-[#DC2626] dark:text-white">FSc (1st &amp; 2nd Year)</span>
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

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative block min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.8} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search FSc college, city, board, group..." className="field-input pl-10" />
        </label>
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-body" strokeWidth={1.7} />
          <select value={board} onChange={(e) => setBoard(e.target.value)} className="field-input w-full sm:w-auto sm:min-w-[190px]">
            <option value="ALL">All BISE Boards</option>
            {KPK_BISE_BOARDS.map((b) => <option key={b} value={b}>{b}</option>)}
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
        <p className="text-[11px] text-body whitespace-nowrap"><span className="font-mono font-semibold text-ink tabular-nums">{filtered.length}</span> colleges</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map((college) => (
          <article key={college.id} className="bento-card p-5 sm:p-6">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => setSector(college.sector)} className="pill cursor-pointer border border-[#E2E4E8] bg-[#FFFFFF]/85 px-2.5 py-1 text-[10px] font-semibold text-body transition-colors hover:border-[#DC2626]/40 hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF] dark:hover:border-[#DC2626]/40 dark:hover:text-[#F9FAFB]">{sectorLabel(college.sector)}</button>
                  <span className="pill border border-[#E2E4E8] bg-transparent px-2.5 py-1 text-[10px] font-semibold text-body dark:border-[#282C32]">{genderLabel(college.gender)}</span>
                  <button type="button" onClick={() => setBoard(college.biseBoard)} className="pill cursor-pointer border border-[#E2E4E8] bg-transparent px-2.5 py-1 text-[10px] font-semibold text-body transition-colors hover:border-[#DC2626]/40 hover:text-ink dark:border-[#282C32] dark:hover:border-[#DC2626]/40 dark:hover:text-[#F9FAFB]">{college.biseBoard}</button>
                </div>
                <h2 className="mt-3 text-lg font-bold tracking-[-0.02em] text-ink sm:text-xl">
                  <Link href={`/fsc-colleges/${college.slug}`} className="transition-colors hover:text-[#DC2626] dark:hover:text-[#DC2626]">{college.name}</Link>
                </h2>
                <p className="mt-1 text-sm text-body">{college.district} · {college.biseBoard} · {genderLabel(college.gender)}</p>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-body">{college.tagline}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Link href={`/merit-calculator?mode=fsc&college=${encodeURIComponent(college.slug)}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#DC2626]/25 bg-[#FEF2F2]/70 px-3.5 py-2 text-[12px] font-semibold text-[#DC2626] transition-all hover:bg-[#FEF2F2] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]">
                    <Calculator className="h-3.5 w-3.5" /> Check Matric merit
                  </Link>
                  <Link href={`/fsc-colleges/${college.slug}`} className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-3.5 py-2 text-[12px] font-semibold text-ink transition-all hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#282C32] dark:bg-[#1F2226] dark:hover:border-[#DC2626]/40 dark:hover:text-[#DC2626]">
                    <School className="h-3.5 w-3.5" /> College profile <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                  {college.sector === "PUBLIC_HED" && college.meritListUrl && (
                    <a href={college.meritListUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-3.5 py-2 text-[12px] font-semibold text-body transition-all hover:border-[#DC2626]/40 hover:text-ink dark:border-[#282C32] dark:hover:border-[#DC2626]/40 dark:hover:text-[#F9FAFB]">
                      HED Merit List <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>

              <div className="shrink-0 w-full lg:w-[260px] space-y-3">
                <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/70 px-4 py-3 dark:border-[#282C32] dark:bg-[#111214]/70">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">2-Year Total Range</p>
                  <p className="mt-1 font-mono text-lg font-bold text-ink tabular-nums">
                    {formatPkr(Math.min(...college.groups.map(g => g.twoYearGrandTotal)))} – {formatPkr(Math.max(...college.groups.map(g => g.twoYearGrandTotal)))}
                  </p>
                  <p className="mt-1 text-[11px] text-body">1st Year + 2nd Year total</p>
                </div>
                <div className="flex flex-col items-stretch sm:items-start lg:items-stretch">
                  <a href={college.applyUrl} target="_blank" rel="noopener" className="inline-flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white dark:hover:bg-[#B91C1C] sm:w-auto">
                    Apply on official portal <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                  <p className="mt-1.5 font-mono text-[10px] tracking-[0.01em] text-body/80 dark:text-[#9CA3AF] text-center sm:text-left lg:text-center">{college.applyDomainLabel}</p>
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              {college.groups.map((group) => (
                <Link key={group.id} href={`/fsc-colleges/${college.slug}/${group.slug}`} className="group rounded-[10px] border border-[#E2E4E8] bg-white p-4 transition-all hover:border-[#DC2626]/40 hover:bg-white dark:border-[#282C32] dark:bg-[#17191C] dark:hover:border-[#DC2626]/40 dark:hover:bg-[#202325]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#DC2626] dark:text-[#EF4444]">{trackLabel(group.track)}</p>
                      <h3 className="mt-1 text-sm font-bold leading-snug text-ink">{group.name}</h3>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-body transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#DC2626] dark:group-hover:text-[#DC2626]" strokeWidth={1.8} />
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                    <div className="rounded-[10px] bg-[#FFFFFF]/80 px-2.5 py-2 dark:bg-[#111214]/70">
                      <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-body">1st Year</p>
                      <p className="mt-0.5 font-mono font-semibold text-ink tabular-nums">{formatPkr(group.firstYearFee.totalForYear)}</p>
                    </div>
                    <div className="rounded-[10px] bg-[#FFFFFF]/80 px-2.5 py-2 dark:bg-[#111214]/70">
                      <p className="font-mono text-[9px] uppercase tracking-[0.08em] text-body">2nd Year</p>
                      <p className="mt-0.5 font-mono font-semibold text-ink tabular-nums">{formatPkr(group.secondYearFee.totalForYear)}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-body">
                    <span>Merit: <span className="font-mono font-medium text-ink tabular-nums">{meritLabel(group.firstYearClosingMerit, group.firstYearClosingMeritPercent)}</span></span>
                    {group.acceptsSecondYearMigration ? (
                      <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); router.push(`/fsc-colleges/${college.slug}/${group.slug}#migration`); }} className="inline-flex cursor-pointer items-center rounded-[5px] border border-[#DC2626]/25 bg-[#FEF2F2]/70 px-2 py-0.5 text-[10px] font-semibold text-[#DC2626] hover:bg-[#FEF2F2] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]">
                        2nd-Year Migration ↗
                      </button>
                    ) : (
                      <span className="inline-flex items-center rounded-[5px] border border-[#E2E4E8] px-2 py-0.5 text-[10px] font-medium text-body dark:border-[#282C32]">Continuation only</span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
