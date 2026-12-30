"use client";

import { ArrowUpRight, BadgeCheck, Banknote, GraduationCap, Users } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { cn, formatPkr, formatPercent, slugifyProgram } from "@/lib/format";
import type { InstituteRecord, ProgramWithMerit } from "@/lib/types";

const TABS = ["All", "CS & IT", "Engineering", "Medical & Allied", "Business", "Sciences & Humanities"] as const;
type Tab = (typeof TABS)[number];

function matchesTab(program: ProgramWithMerit, tab: Tab): boolean {
  if (tab === "All") return true;
  const c = program.category;
  const n = program.name.toLowerCase();
  if (tab === "CS & IT") return c === "CS & IT" || /(computer|software|data science|artificial intelligence|cyber|information technology)/.test(n);
  if (tab === "Engineering") return c === "Engineering" || /(engineering|architecture)/.test(n);
  if (tab === "Business") return c === "Business" || /(bba|business|commerce|accounting|finance|economics)/.test(n);
  if (tab === "Medical & Allied") return /(pharm|dpt|nursing|medical|radiology|anesthesia|cardiology|dental|nutrition|public health|physiotherapy|mlt|biotechnology|microbiology)/.test(n);
  if (tab === "Sciences & Humanities") return c === "General Sciences" || /(physics|chemistry|math|botany|zoology|english|urdu|psychology|political|international relations|islamic|sociology|law|llb|geology|environmental|agriculture|food science|human nutrition|development studies|social science)/.test(n);
  return true;
}

function tabCount(programs: readonly ProgramWithMerit[], tab: Tab): number {
  return programs.filter((p) => matchesTab(p, tab)).length;
}

export function InstituteProgramsDirectory({
  institute,
  programs,
}: {
  institute: InstituteRecord;
  programs: readonly ProgramWithMerit[];
}) {
  const [tab, setTab] = useState<Tab>("All");
  const visibleTabs = useMemo(() => TABS.filter((t) => t === "All" || tabCount(programs, t) > 0), [programs]);
  const filtered = useMemo(() => programs.filter((p) => matchesTab(p, tab)), [programs, tab]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {visibleTabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={cn(
              "rounded-full px-3.5 py-2 text-[11px] font-semibold transition-colors",
              tab === t
                ? "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                : "border border-[var(--border-hairline)] bg-transparent text-body hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]",
            )}
          >
            {t}
            <span className={cn("ml-1.5 font-mono text-[10px] numeric", tab === t ? "opacity-80" : "opacity-60")}>
              {tabCount(programs, t)}
            </span>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {filtered.map((program) => {
          const totalSems = Math.round((program.durationYears ?? 4) * 2);
          const firstSem = program.semesterFee != null ? program.semesterFee + (program.admissionFee ?? 0) : null;
          return (
            <Link
              key={program.id}
              href={`/institutes/${institute.slug}/programs/${slugifyProgram(program.name)}`}
              className="block h-full"
            >
              <article className="bento-card flex h-full flex-col p-5 transition-colors duration-150 hover:border-[var(--accent)]/35 dark:hover:border-[var(--accent)]/35 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="pill bg-white/60 dark:bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-body ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                      {program.category}
                    </span>
                    <h3 className="mt-2 text-lg font-bold leading-tight tracking-[-0.02em] text-ink">{program.name}</h3>
                    <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-body">
                      <GraduationCap className="h-3.5 w-3.5" strokeWidth={2.4} />
                      {program.durationYears} years ({totalSems} semesters) · min {program.minInterPercentage}% Inter
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-body">Last closing</p>
                    <p className={cn("mt-1 font-mono text-[24px] font-extrabold leading-none tracking-[-0.04em] numeric", institute.type === "COLLEGE" ? "text-[#9A4D14] dark:text-[#F3E6C8]" : "text-[var(--accent)] dark:text-[var(--accent)]")}>
                      {program.latestMerit ? `${program.latestMerit.closingAggregate.toFixed(2)}%` : "—"}
                    </p>
                    {program.latestMerit ? (
                      <p className="mt-1 text-[10px] font-semibold text-body">{program.latestMerit.session} · List {program.latestMerit.listNumber}</p>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded-2xl bg-white/60 dark:bg-white/[0.03] p-3 ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-body">Per semester</p>
                    <p className="mt-1 font-mono text-sm font-bold text-ink numeric">{program.semesterFee != null ? formatPkr(program.semesterFee) : "—"}</p>
                  </div>
                  <div className="rounded-2xl bg-white/60 dark:bg-white/[0.03] p-3 ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-body">1st semester</p>
                    <p className="mt-1 font-mono text-sm font-bold text-ink numeric">{firstSem != null ? formatPkr(firstSem) : "—"}</p>
                  </div>
                  <div className="rounded-2xl bg-white/60 dark:bg-white/[0.03] p-3 ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-body">Entry test</p>
                    <p className="mt-1 text-[11px] font-semibold leading-snug text-ink">{program.acceptedTests[0] ?? "—"}</p>
                  </div>
                  <div className="rounded-2xl bg-white/60 dark:bg-white/[0.03] p-3 ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                    <p className="text-[9px] font-bold uppercase tracking-[0.08em] text-body">Weightage</p>
                    <p className="mt-1 font-mono text-[11px] font-semibold text-ink numeric">{Math.round(program.matricWeight)}/{Math.round(program.interWeight)}/{Math.round(program.testWeight)}</p>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 text-[11px] text-body">
                  <span className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5" strokeWidth={2.2} />
                    {program.requiredGroup.join(" · ")}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand">
                    Full fee &amp; merit details
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </span>
                </div>
              </article>
            </Link>
          );
        })}
      </div>
      {filtered.length === 0 ? <p className="text-sm text-body">No programmes in this category.</p> : null}
    </div>
  );
}
