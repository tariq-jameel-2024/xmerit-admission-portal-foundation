"use client";

import { ArrowUpRight, BookOpen, Calculator, Landmark, Percent } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { InstituteCard } from "@/components/InstituteCard";
import { ProgrammeComparison } from "@/components/ProgrammeComparison";
import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { HoverLift, Reveal } from "@/components/ui/motion";
import { cn, formatCompactPkr } from "@/lib/format";
import type { InstituteBundle, ScholarshipRecord } from "@/lib/types";

type DivisionId = "ALL" | "PESHAWAR" | "MARDAN" | "SWAT" | "HAZARA" | "SOUTH_KP";

const DIVISIONS: readonly {
  id: DivisionId;
  label: string;
  districts?: readonly string[];
}[] = [
  { id: "ALL", label: "All KPK" },
  { id: "PESHAWAR", label: "Peshawar", districts: ["Peshawar"] },
  { id: "MARDAN", label: "Mardan", districts: ["Mardan"] },
  { id: "SWAT", label: "Swat", districts: ["Swat"] },
  { id: "HAZARA", label: "Hazara", districts: ["Abbottabad", "Mansehra"] },
  { id: "SOUTH_KP", label: "South KP", districts: ["Kohat", "Bannu", "D.I. Khan"] },
];

const MODIFIERS = [
  {
    title: "Adjusted FSc marks",
    body: "Adjusted marks = FSc marks + 20 (Hafiz-e-Quran, where applicable) − 10 × gap years. Aggregate = adjusted marks / FSc total × 100.",
    icon: BookOpen,
  },
  {
    title: "No entry test",
    body: "HED KPK colleges admit on intermediate marks. ETEA/NAT scores are not used in the college aggregate.",
    icon: Landmark,
  },
  {
    title: "Need-based support",
    body: "Ehsaas Undergraduate Scholarships cover tuition (and stipend where applicable) for verified low-income households. Girls-only concessions may apply by college.",
    icon: Percent,
  },
] as const;

function tierLabel(scholarship: ScholarshipRecord): string {
  if (scholarship.applicableGender === "FEMALE") return "Girls-only concession";
  if (scholarship.minFscPercentage === null) return "Open to eligible applicants";
  return `${scholarship.minFscPercentage}%+ in FSc`;
}

function matchesDivision(district: string, division: DivisionId): boolean {
  if (division === "ALL") return true;
  const entry = DIVISIONS.find((d) => d.id === division);
  return Boolean(entry?.districts?.includes(district));
}

export function HedCollegesClient({ colleges }: { colleges: readonly InstituteBundle[] }) {
  const [division, setDivision] = useState<DivisionId>("ALL");
  const [rulePreview, setRulePreview] = useState<"HAFIZ" | "GAP">("HAFIZ");

  const filtered = useMemo(
    () => colleges.filter((b) => matchesDivision(b.institute.district, division)),
    [colleges, division],
  );

  const scholarships = useMemo(
    () =>
      filtered.flatMap((bundle) =>
        bundle.scholarships.map((scholarship) => ({
          scholarship,
          instituteName: bundle.institute.shortName,
        })),
      ),
    [filtered],
  );

  const costStats = useMemo(() => {
    const publicColleges = colleges.filter((c) => c.institute.sector === "PUBLIC");
    const edwardes = colleges.find((c) => c.institute.slug === "edwardes-college-peshawar");
    const pubFees = publicColleges
      .flatMap((c) => c.programs.map((p) => p.semesterFee))
      .filter((v): v is number => typeof v === "number");
    const edFees = (edwardes?.programs ?? [])
      .map((p) => p.semesterFee)
      .filter((v): v is number => typeof v === "number");

    const pubMin8 = pubFees.length ? Math.min(...pubFees) * 8 : null;
    const pubMax8 = pubFees.length ? Math.max(...pubFees) * 8 : null;
    const edMin = edFees.length ? Math.min(...edFees) : null;
    const edMax = edFees.length ? Math.max(...edFees) : null;

    return {
      totalColleges: colleges.length,
      totalPrograms: colleges.reduce((n, b) => n + b.programs.length, 0),
      pubMin8,
      pubMax8,
      edMin,
      edMax,
    };
  }, [colleges]);

  return (
    <div className="space-y-6">
      <PageHeroShell
        eyebrow={`HED KPK · ${costStats.totalColleges} Government & Autonomous BS Colleges`}
        title={
          <>
            Direct FSc merit.{" "}
            <span className="text-[var(--accent)] dark:text-[var(--accent)]">No entry test.</span>
          </>
        }
        description={
          <>
            Higher Education Department BS colleges admit directly on intermediate marks across{" "}
            <span className="font-mono font-semibold text-ink tabular-nums">
              {costStats.totalPrograms}
            </span>{" "}
            programmes. xMerit automatically applies HED&apos;s{" "}
            <span className="font-mono text-ink">+20</span> Hafiz-e-Quran bonus and{" "}
            <span className="font-mono text-ink">−10</span> marks per gap year.
          </>
        }
        actions={
          <div className="space-y-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Filter colleges by KPK division">
              {DIVISIONS.map((div) => {
                const active = division === div.id;
                const count = colleges.filter((c) => matchesDivision(c.institute.district, div.id)).length;
                return (
                  <button
                    key={div.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDivision(div.id)}
                    className={cn(
                      "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-body hover:border-[var(--accent)]/50 hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:hover:border-[var(--accent)]/50 dark:hover:text-[var(--text-ink)]",
                    )}
                  >
                    {div.label}
                    <span className={cn("font-mono text-[10px] tabular-nums", active ? "opacity-85" : "opacity-65")}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-medium text-body">Program track:</span>
              <div className="inline-flex rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-1 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/70">
                <span className="rounded-full bg-[var(--accent)] px-3 py-1.5 text-[11px] font-semibold text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]">BS (4-Year)</span>
                <Link href="/fsc-colleges" className="rounded-full px-3 py-1.5 text-[11px] font-semibold text-body hover:text-ink dark:text-[var(--text-muted)] dark:hover:text-[var(--text-ink)]">FSc (1st &amp; 2nd Year)</Link>
              </div>
            </div>
          </div>
        }
        meta={
          <p className="text-[11px] text-body">
            Source basis: HED KPK Online College Admission System (OCAS) &amp; autonomous college notices.
          </p>
        }
        rightWidget={
          <div className="flex h-full flex-col justify-between rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                  4-year cost &amp; merit rules
                </p>
                <h2 className="mt-1 text-base font-bold tracking-[-0.02em] text-ink">
                  Public HED vs Autonomous
                </h2>
              </div>
              <Link
                href="/merit-calculator"
                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-full border border-[var(--accent)]/25 bg-[var(--accent)]/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/15 dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/15 dark:text-[#34D399]"
              >
                Test marks
                <ArrowUpRight className="h-3 w-3" strokeWidth={2} />
              </Link>
            </div>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[14px] border border-[var(--border-hairline)] bg-white/80 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  HED Public (8 Sem)
                </p>
                <p className="mt-1.5 font-mono text-base font-bold text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">
                  ~PKR 45k–60k
                </p>
                <p className="mt-1 text-[10px] leading-snug text-body">
                  Full BS degree (range {formatCompactPkr(costStats.pubMin8).replace("PKR ", "")}–{formatCompactPkr(costStats.pubMax8).replace("PKR ", "")})
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--border-hairline)] bg-white/80 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  Edwardes (Auton.)
                </p>
                <p className="mt-1.5 font-mono text-base font-bold text-ink tabular-nums">
                  {costStats.edMin && costStats.edMax
                    ? `${formatCompactPkr(costStats.edMin)}–${formatCompactPkr(costStats.edMax).replace("PKR ", "")}`
                    : "—"}
                </p>
                <p className="mt-1 text-[10px] leading-snug text-body">Per semester · merit + interview</p>
              </div>
            </div>

            <div className="mt-3.5 space-y-2 border-t border-[var(--border-hairline)] pt-3 dark:border-[var(--border-hairline)]">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  aria-pressed={rulePreview === "HAFIZ"}
                  onClick={() => setRulePreview("HAFIZ")}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all",
                    rulePreview === "HAFIZ"
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                      : "border-[var(--border-hairline)] bg-white/75 text-ink hover:border-[var(--accent)]/45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)]",
                  )}
                >
                  +20 Hafiz-e-Quran
                </button>
                <button
                  type="button"
                  aria-pressed={rulePreview === "GAP"}
                  onClick={() => setRulePreview("GAP")}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-1 font-mono text-[11px] font-semibold transition-all",
                    rulePreview === "GAP"
                      ? "border-[#8F4912] bg-[#8F4912] text-white dark:border-[#D98836] dark:bg-[#D98836] dark:text-[var(--bg-canvas)]"
                      : "border-[var(--border-hairline)] bg-white/75 text-ink hover:border-[#8F4912]/45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)]",
                  )}
                >
                  −10 / gap year
                </button>
              </div>
              <p className="font-mono text-[11px] text-body tabular-nums">
                {rulePreview === "HAFIZ"
                  ? "Example: 905/1100 FSc + 20 = 925/1100 (84.09% HED merit)"
                  : "Example: 905/1100 FSc − 10 (1 gap) = 895/1100 (81.36% HED merit)"}
              </p>
            </div>
          </div>
        }
      />

      <section aria-label="How HED merit works" className="grid gap-4 md:grid-cols-3">
        {MODIFIERS.map((item, index) => {
          const Icon = item.icon;
          return (
            <HoverLift key={item.title} delay={index * 0.04}>
              <div className="bento-card h-full p-5">
                <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-white/60 text-ink dark:border-white/[0.09] dark:bg-white/[0.03]">
                  <Icon className="h-4 w-4" strokeWidth={1.6} />
                </span>
                <h2 className="mt-3 text-sm font-semibold tracking-[-0.01em] text-ink">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-body">{item.body}</p>
              </div>
            </HoverLift>
          );
        })}
      </section>

      <section aria-label="HED colleges" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <p className="text-xs font-semibold text-body">
            Showing <span className="font-mono text-ink tabular-nums">{filtered.length}</span> of{" "}
            <span className="font-mono text-ink tabular-nums">{colleges.length}</span> colleges
          </p>
          {division !== "ALL" ? (
            <button
              type="button"
              onClick={() => setDivision("ALL")}
              className="cursor-pointer text-xs font-semibold text-[var(--accent)] hover:underline dark:text-[var(--accent)]"
            >
              Reset division filter
            </button>
          ) : null}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((bundle, index) => (
            <InstituteCard key={bundle.institute.id} bundle={bundle} delay={index * 0.04} />
          ))}
        </div>
      </section>

      <Reveal className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <h2 className="text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              Closing merits (direct FSc)
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-body">
              Government College Peshawar BS Computer Science closed at{" "}
              <span className="mono font-medium text-ink">83.50%</span> in the published list used by this dataset.
              Direct-merit colleges can show higher closing percentages because no test component dilutes the FSc score.
            </p>
          </div>
          <Link
            href="/merit-calculator"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
          >
            <Calculator className="h-3.5 w-3.5" strokeWidth={1.7} />
            Calculate aggregate
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </Link>
        </div>
        <ProgrammeComparison bundles={filtered} />
      </Reveal>

      <section className="glass-shell p-6 sm:p-8">
        <h2 className="text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
          Scholarships recorded for {division === "ALL" ? "HED colleges" : DIVISIONS.find((d) => d.id === division)?.label}
        </h2>
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {scholarships.map(({ scholarship, instituteName }) => (
            <li
              key={scholarship.id}
              className="rounded-[16px] border border-[var(--border-hairline)] bg-white/60 p-4 dark:border-white/[0.09] dark:bg-white/[0.02]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                    {instituteName} · {tierLabel(scholarship)}
                  </p>
                  <h3 className="mt-1.5 text-sm font-semibold leading-snug tracking-[-0.01em] text-ink">
                    {scholarship.title}
                  </h3>
                </div>
                <span className="data-badge shrink-0 text-[#8F4912] dark:text-[#F3E6C8]">
                  {scholarship.waiverPercentage}%
                </span>
              </div>
              {scholarship.conditions ? (
                <p className="mt-2 text-xs leading-relaxed text-body">
                  {scholarship.conditions}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
export default HedCollegesClient;
