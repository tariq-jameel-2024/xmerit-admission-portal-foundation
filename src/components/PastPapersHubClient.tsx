"use client";

import { ArrowRight, ArrowUpRight, BookOpen, Building2, FileText, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { cn, initialsFor } from "@/lib/format";
import type { PastPaperCentralSummary, PastPaperUniversitySummary } from "@/lib/types";

type SectorFilter = "ALL" | "PUBLIC" | "PRIVATE" | "SEMI_GOVT";

export function PastPapersHubClient({
  centralTests,
  universities,
}: {
  centralTests: readonly PastPaperCentralSummary[];
  universities: readonly PastPaperUniversitySummary[];
}) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState<SectorFilter>("ALL");
  const [district, setDistrict] = useState<string>("ALL");

  const districts = useMemo(
    () => ["ALL", ...Array.from(new Set(universities.map((u) => u.institute.district))).sort()],
    [universities],
  );

  const filteredUniversities = useMemo(() => {
    const q = query.trim().toLowerCase();
    return universities.filter((u) => {
      if (sector !== "ALL" && u.institute.sector !== sector) return false;
      if (district !== "ALL" && u.institute.district !== district) return false;
      if (q) {
        const hay = `${u.institute.name} ${u.institute.shortName} ${u.institute.district} ${u.tracks.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [universities, query, sector, district]);

  return (
    <div className="space-y-10">
      {/* SECTION A — CENTRALIZED ENTRY TESTS */}
      <section aria-labelledby="central-tests-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626] dark:text-[#EF4444]">
              Section A · Centralized Entry Tests
            </p>
            <h2
              id="central-tests-heading"
              className="mt-1.5 text-[1.55rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.85rem]"
            >
              ETEA, KMU-CAT, MDCAT &amp; NTS NAT
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-body">
              Dedicated archives for province-wide &amp; national entrance exams — separated from individual university tests.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-body tabular-nums">
            {centralTests.length} centralized categories
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {centralTests.map(({ test, paperCount, solvedCount, latestYear, tracks }) => (
            <Link
              key={test.testCode}
              href={`/past-papers/tests/${test.slug}`}
              className="group bento-card flex flex-col justify-between p-5 transition-colors duration-150 hover:border-[#DC2626]/45 sm:p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#DC2626]/20 bg-[#FEF2F2] font-mono text-[11px] font-bold text-[#DC2626] dark:border-[#EF4444]/25 dark:bg-[rgba(239,68,68,0.10)] dark:text-[#EF4444]">
                      {test.shortTitle}
                    </span>
                    <div>
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                        {test.conductingBody}
                      </p>
                      <h3 className="mt-0.5 text-base font-bold tracking-[-0.02em] text-ink group-hover:text-[#DC2626] dark:group-hover:text-[#EF4444]">
                        {test.title}
                      </h3>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-[5px] border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-1 font-mono text-[11px] font-bold text-ink tabular-nums dark:border-[#282C32] dark:bg-[#1F2226]">
                    {paperCount} {paperCount === 1 ? "paper" : "papers"}
                  </span>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-body">{test.description}</p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {tracks.map((tr) => (
                    <span
                      key={tr}
                      className="rounded-[5px] border border-[#E2E4E8] bg-[#F6F6F4] px-2 py-0.5 font-mono text-[10px] font-medium text-body dark:border-[#282C32] dark:bg-[#1F2226]"
                    >
                      {tr}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#E2E4E8] pt-3 text-[11px] dark:border-[#282C32]">
                <span className="font-mono text-body tabular-nums">
                  {paperCount > 0
                    ? `${solvedCount} solved · Latest ${latestYear ?? "—"}`
                    : "Archive ready · Awaiting PDF uploads"}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  Open {test.shortTitle} Archive
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION B — UNIVERSITY ENTRY TESTS (UNIFIED DIRECTORY) */}
      <section aria-labelledby="university-tests-heading" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">
              Section B · University Entry Tests
            </p>
            <h2
              id="university-tests-heading"
              className="mt-1.5 text-[1.55rem] font-extrabold tracking-[-0.035em] text-ink sm:text-[1.85rem]"
            >
              KPK University Past Papers Directory
            </h2>
            <p className="mt-1 max-w-2xl text-sm text-body">
              Every university shares one unified archive linked directly to its xMerit institute profile.
            </p>
          </div>
          <span className="font-mono text-[11px] font-semibold text-body tabular-nums">
            Showing {filteredUniversities.length} / {universities.length} universities
          </span>
        </div>

        <div className="bento-card p-4">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
            <div className="relative min-w-0">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body"
                strokeWidth={1.7}
              />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search FAST, UET, IMSciences, UoP, CECOS, AWKUM..."
                className="field-input pl-9"
              />
            </div>

            <select
              value={sector}
              onChange={(e) => setSector(e.target.value as SectorFilter)}
              aria-label="Filter by sector"
              className="field-input"
            >
              <option value="ALL">All Sectors</option>
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Private</option>
              <option value="SEMI_GOVT">Autonomous</option>
            </select>

            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label="Filter by district"
              className="field-input"
            >
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d === "ALL" ? "All Districts" : d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {filteredUniversities.length === 0 ? (
          <div className="bento-card px-6 py-10 text-center">
            <p className="text-sm font-semibold text-ink">No universities match these filters</p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSector("ALL");
                setDistrict("ALL");
              }}
              className="mt-2 cursor-pointer text-xs font-semibold text-[#DC2626] hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredUniversities.map(({ institute, paperCount, solvedCount, latestYear, tracks }) => (
              <div
                key={institute.id}
                className="bento-card flex flex-col justify-between p-5 transition-colors hover:border-[#DC2626]/35"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] font-mono text-[10px] font-bold text-ink dark:border-[#282C32] dark:bg-[#1F2226]">
                        {initialsFor(institute.shortName)}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-[10px] uppercase tracking-[0.06em] text-body">
                          {institute.sector === "SEMI_GOVT" ? "Autonomous" : institute.sector} · {institute.district}
                        </p>
                        <h3 className="truncate text-[15px] font-bold tracking-[-0.015em] text-ink">
                          {institute.shortName}
                        </h3>
                      </div>
                    </div>

                    <span
                      className={cn(
                        "shrink-0 rounded-[5px] border px-2 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums",
                        paperCount > 0
                          ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]"
                          : "border-[#E2E4E8] bg-[#F6F6F4] text-body dark:border-[#282C32] dark:bg-[#1F2226]",
                      )}
                    >
                      {paperCount} {paperCount === 1 ? "paper" : "papers"}
                    </span>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-body">
                    {institute.name}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(tracks.length > 0 ? tracks : institute.bestForFields.slice(0, 2)).slice(0, 3).map((t) => (
                      <span
                        key={t}
                        className="rounded-[4px] border border-[#E2E4E8] bg-[#F6F6F4] px-2 py-0.5 font-mono text-[9.5px] text-body dark:border-[#282C32] dark:bg-[#1F2226]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E2E4E8] pt-3 dark:border-[#282C32]">
                  <span className="font-mono text-[10.5px] text-body tabular-nums">
                    {paperCount > 0
                      ? `${solvedCount} solved · ${latestYear ?? "—"}`
                      : "No papers yet"}
                  </span>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/institutes/${institute.slug}`}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-body hover:text-ink"
                      title="Open institute profile"
                    >
                      <Building2 className="h-3 w-3" />
                      Profile
                    </Link>
                    <Link
                      href={`/past-papers/universities/${institute.slug}`}
                      className="inline-flex items-center gap-1 rounded-[6px] bg-[#0B0D10] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#F9FAFB] dark:text-[#0B0D10] dark:hover:bg-[#EF4444] dark:hover:text-white"
                    >
                      Papers
                      <ArrowRight className="h-3 w-3" strokeWidth={2} />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
