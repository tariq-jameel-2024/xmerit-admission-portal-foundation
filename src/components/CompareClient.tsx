"use client";

import {
  ArrowLeftRight,
  ArrowUpRight,
  BedDouble,
  Building2,
  Check,
  GitCompareArrows,
  GraduationCap,
  MapPin,
  Scale,
  Search,
  Wallet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { cn, formatCompactPkr, initialsFor } from "@/lib/format";
import type { InstituteBundle, InstituteRecord, ProgramWithMerit } from "@/lib/types";

const SECTOR_LABELS: Record<InstituteRecord["sector"], string> = {
  PUBLIC: "Public",
  PRIVATE: "Private",
  SEMI_GOVT: "Semi-Government",
};

const PRESETS: readonly {
  id: string;
  label: string;
  hint: string;
  slugs: readonly string[];
}[] = [
  {
    id: "cs",
    label: "CECOS vs FAST vs IMSciences",
    hint: "Computing · Peshawar",
    slugs: ["cecos-university-peshawar", "fast-nuces-peshawar", "imsciences-peshawar"],
  },
  {
    id: "engineering",
    label: "UET vs GIKI vs CECOS",
    hint: "Engineering · Public vs Private",
    slugs: ["uet-peshawar", "giki-topi", "cecos-university-peshawar"],
  },
  {
    id: "classics",
    label: "ICP vs Edwardes vs GC Peshawar",
    hint: "Peshawar classics · Test vs direct merit",
    slugs: [
      "islamia-college-university-peshawar",
      "edwardes-college-peshawar",
      "government-college-peshawar",
    ],
  },
  {
    id: "health",
    label: "KMU vs UOP vs COMSATS",
    hint: "Health, Sciences & Computing",
    slugs: ["khyber-medical-university", "university-of-peshawar", "comsats-abbottabad"],
  },
];

interface ClosingSummary {
  min: number;
  max: number;
  count: number;
  topProgramme: string;
  detail: string;
}

interface CompareMetrics {
  bundle: InstituteBundle;
  monogram: string;
  acceptedTests: readonly string[];
  feeMin: number | null;
  feeMax: number | null;
  maxWaiver: number;
  scholarshipCount: number;
  programmeCount: number;
  bscs: ClosingSummary | null;
  engineering: ClosingSummary | null;
  bba: ClosingSummary | null;
}

function summarizeClosing(
  programs: readonly ProgramWithMerit[],
  predicate: (program: ProgramWithMerit) => boolean,
): ClosingSummary | null {
  const matches = programs.filter(
    (program) => predicate(program) && program.latestMerit !== null,
  );
  if (matches.length === 0) return null;

  const closings = matches.map((program) => program.latestMerit!.closingAggregate);
  const top = [...matches].sort(
    (a, b) => b.latestMerit!.closingAggregate - a.latestMerit!.closingAggregate,
  )[0]!;
  const latest = top.latestMerit!;

  return {
    min: Math.min(...closings),
    max: Math.max(...closings),
    count: matches.length,
    topProgramme: top.name,
    detail: `${latest.session ?? latest.year} · List ${latest.listNumber}`,
  };
}

function buildMetrics(bundle: InstituteBundle): CompareMetrics {
  const { institute, programs, scholarships } = bundle;
  const fees = programs
    .map((program) => program.semesterFee)
    .filter((fee): fee is number => typeof fee === "number");
  const acceptedTests = Array.from(new Set(programs.flatMap((program) => program.acceptedTests)));

  return {
    bundle,
    monogram: initialsFor(institute.shortName),
    acceptedTests,
    feeMin: fees.length > 0 ? Math.min(...fees) : null,
    feeMax: fees.length > 0 ? Math.max(...fees) : null,
    maxWaiver: scholarships.reduce(
      (max, scholarship) => Math.max(max, scholarship.waiverPercentage),
      0,
    ),
    scholarshipCount: scholarships.length,
    programmeCount: programs.length,
    bscs: summarizeClosing(
      programs,
      (program) => program.name.toLowerCase() === "bs computer science",
    ),
    engineering: summarizeClosing(programs, (program) => program.category === "Engineering"),
    bba: summarizeClosing(programs, (program) => /bba/i.test(program.name)),
  };
}

function closingValue(summary: ClosingSummary): string {
  if (summary.min === summary.max) return `${summary.max.toFixed(2)}%`;
  return `${summary.min.toFixed(2)}–${summary.max.toFixed(2)}%`;
}

function closingDetail(summary: ClosingSummary): string {
  if (summary.count === 1) return `${summary.topProgramme} · ${summary.detail}`;
  return `${summary.count} programmes · top ${summary.topProgramme} (${summary.max.toFixed(2)}%)`;
}

function sameSelection(selected: readonly string[], target: readonly string[]): boolean {
  if (selected.length !== target.length) return false;
  const set = new Set(selected);
  return target.every((slug) => set.has(slug));
}

function monogramTone(institute: InstituteRecord): string {
  return institute.type === "COLLEGE"
    ? "border-[#8F4912]/15 bg-[#F7E8D8] text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
    : "border-[var(--accent)]/15 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]";
}

function Monogram({
  institute,
  monogram,
  size = "md",
}: {
  institute: InstituteRecord;
  monogram: string;
  size?: "sm" | "md" | "lg";
}) {
  const box =
    size === "sm"
      ? "h-9 w-9 rounded-xl"
      : size === "lg"
        ? "h-12 w-12 rounded-[18px]"
        : "h-10 w-10 rounded-2xl";
  const text =
    monogram.length >= 4
      ? size === "sm"
        ? "text-[9px]"
        : "text-[10px]"
      : size === "sm"
        ? "text-[10px]"
        : "text-xs";
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center border font-bold tracking-[-0.01em]",
        box,
        text,
        monogramTone(institute),
      )}
    >
      {monogram}
    </span>
  );
}

function ClosingCell({ summary }: { summary: ClosingSummary | null }) {
  if (!summary) {
    return (
      <span className="pill border border-[var(--border-hairline)] bg-transparent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body dark:border-white/[0.09]">
        Not offered
      </span>
    );
  }
  return (
    <>
      <p className="font-mono text-base font-semibold leading-none tracking-[-0.02em] text-ink numeric">
        {closingValue(summary)}
      </p>
      <p className="mt-1.5 text-[10px] leading-snug text-body">
        {closingDetail(summary)}
      </p>
    </>
  );
}

export interface CompareClientProps {
  bundles: readonly InstituteBundle[];
  initialSlugs?: readonly string[];
}

export function CompareClient({ bundles, initialSlugs = [] }: CompareClientProps) {
  const bySlug = useMemo(() => {
    const map = new Map<string, InstituteBundle>();
    for (const bundle of bundles) map.set(bundle.institute.slug, bundle);
    return map;
  }, [bundles]);

  const [selected, setSelected] = useState<string[]>(() => {
    const unique = Array.from(new Set(initialSlugs)).filter((slug) => bySlug.has(slug));
    if (unique.length >= 2) return unique.slice(0, 3);
    return PRESETS[0]!.slugs.filter((slug) => bySlug.has(slug));
  });
  const [query, setQuery] = useState("");

  const selectedMetrics = useMemo(
    () =>
      selected
        .map((slug) => bySlug.get(slug))
        .filter((bundle): bundle is InstituteBundle => Boolean(bundle))
        .map(buildMetrics),
    [bySlug, selected],
  );

  const selectorBundles = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return bundles;
    return bundles.filter((bundle) => {
      const institute = bundle.institute;
      return [institute.name, institute.shortName, institute.district, institute.sector]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [bundles, query]);

  const toggle = (slug: string) => {
    setSelected((current) => {
      if (current.includes(slug)) return current.filter((item) => item !== slug);
      if (current.length >= 3) return current;
      return [...current, slug];
    });
  };

  const swapOrder = () => {
    setSelected((current) => {
      if (current.length < 2) return current;
      const [first, ...rest] = current;
      return [...rest, first!];
    });
  };

  const lowestFeeMatch = useMemo(() => {
    const candidates = selectedMetrics
      .filter((m) => m.feeMin !== null)
      .sort((a, b) => (a.feeMin ?? Infinity) - (b.feeMin ?? Infinity));
    return candidates[0] ?? null;
  }, [selectedMetrics]);

  const rowLabelClass =
    "sticky left-0 border-t border-[var(--border-hairline)] dark:border-white/[0.09] bg-white/90 px-4 py-3.5 text-left align-top text-[10px] font-bold uppercase tracking-[0.1em] text-body";
  const cellClass = "border-t border-[var(--border-hairline)] dark:border-white/[0.09] px-4 py-3.5 align-top";

  return (
    <div className="space-y-6">
      <PageHeroShell
        eyebrow={`Side-by-side comparison · ${bundles.length} KPK institutes`}
        title={
          <>
            Compare KPK{" "}
            <span className="text-[var(--accent)] dark:text-[var(--accent)]">institutes head-to-head</span>
          </>
        }
        description="Pick up to three universities or HED BS colleges. Inspect sector, accepted entry tests, semester fee spans, hostel availability, scholarships, and published closing merits side by side."
        actions={
          <div className="space-y-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              Popular KPK matchups
            </p>
            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Popular comparison matchups">
              {PRESETS.map((preset) => {
                const active = sameSelection(selected, preset.slugs);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelected([...preset.slugs])}
                    className={cn(
                      "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-body hover:border-[var(--accent)]/50 hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:hover:border-[var(--accent)]/50 dark:hover:text-[var(--text-ink)]",
                    )}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        }
        meta={
          <p className="text-[11px] text-body">
            Mix universities and HED direct-merit colleges in the same matrix.
          </p>
        }
        rightWidget={
          <div className="flex h-full flex-col justify-between rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 sm:p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                  Live matchup VS dock
                </p>
                <p className="mt-0.5 text-xs font-medium text-body">
                  <span className="font-mono font-semibold text-ink tabular-nums">{selectedMetrics.length}/3</span>{" "}
                  slots active
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={selectedMetrics.length < 2}
                  onClick={swapOrder}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-[var(--accent)]/45 disabled:cursor-not-allowed disabled:opacity-45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]"
                >
                  <ArrowLeftRight className="h-3 w-3" strokeWidth={1.8} />
                  Swap
                </button>
                <button
                  type="button"
                  disabled={selectedMetrics.length === 0}
                  onClick={() => setSelected([])}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-white/80 px-2.5 py-1 text-[11px] font-semibold text-body transition-colors hover:text-ink disabled:cursor-not-allowed disabled:opacity-45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]"
                >
                  <X className="h-3 w-3" strokeWidth={1.8} />
                  Clear
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {selectedMetrics.length > 0 ? (
                selectedMetrics.map(({ bundle, monogram }, idx) => (
                  <div key={bundle.institute.id} className="flex items-center gap-2">
                    <div className="relative flex flex-col items-center rounded-[14px] border border-[var(--border-hairline)] bg-white/85 px-3 py-2.5 text-center dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                      <button
                        type="button"
                        onClick={() => toggle(bundle.institute.slug)}
                        aria-label={`Remove ${bundle.institute.shortName}`}
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white text-body shadow-sm hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]"
                      >
                        <X className="h-2.5 w-2.5" strokeWidth={2} />
                      </button>
                      <Monogram institute={bundle.institute} monogram={monogram} size="sm" />
                      <span className="mt-1.5 max-w-[78px] truncate text-[11px] font-semibold text-ink">
                        {bundle.institute.shortName}
                      </span>
                    </div>
                    {idx < selectedMetrics.length - 1 ? (
                      <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">
                        VS
                      </span>
                    ) : null}
                  </div>
                ))
              ) : (
                <p className="rounded-[12px] border border-dashed border-[var(--border-hairline)] px-4 py-5 text-center text-xs text-body dark:border-[var(--border-hairline)]">
                  Select 2 or 3 institutes from a matchup pill or below.
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-[12px] border border-[var(--border-hairline)] bg-white/80 px-3 py-2.5 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                Lowest semester fee
              </span>
              <span className="font-mono text-xs font-bold text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">
                {lowestFeeMatch && lowestFeeMatch.feeMin !== null
                  ? `${lowestFeeMatch.bundle.institute.shortName} · ${formatCompactPkr(lowestFeeMatch.feeMin)}`
                  : "—"}
              </span>
            </div>
          </div>
        }
      />

      {/* ── Institute selector ────────────────────────────────────────────── */}
      <section aria-label="Choose institutes to compare" className="glass-shell p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              <GitCompareArrows className="h-3 w-3 text-brand" strokeWidth={1.6} />
              Selection
            </p>
            <h2 className="mt-2 text-lg font-extrabold tracking-[-0.03em] text-ink">
              Select 2 or 3 institutes
            </h2>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-body">
              Mix universities and HED BS colleges. Add or remove records from the matrix below.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                "pill px-3 py-1.5 text-[11px] font-bold",
                selected.length === 3
                  ? "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                  : selected.length >= 2
                    ? "border border-[var(--accent)]/20 bg-[var(--accent)]/[0.06] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]"
                    : "border border-[var(--border-hairline)] bg-transparent text-body dark:border-white/[0.09]",
              )}
            >
              {selected.length} of 3 selected
            </span>
            {selected.length > 0 ? (
              <button
                type="button"
                onClick={() => setSelected([])}
                className="pill border border-[var(--border-hairline)] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-body transition-colors hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:border-white/[0.09] dark:hover:bg-white/[0.04]"
              >
                Clear
                <X className="h-3 w-3" strokeWidth={1.6} />
              </button>
            ) : null}
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {selectedMetrics.length > 0 ? (
            selectedMetrics.map(({ bundle, monogram }) => {
              const institute = bundle.institute;
              return (
                <span
                  key={institute.id}
                  className="pill gap-2 border border-[var(--border-hairline)] bg-white/60 py-1.5 pl-1.5 pr-2 text-xs font-semibold text-ink dark:border-white/[0.09] dark:bg-white/[0.03]"
                >
                  <Monogram institute={institute} monogram={monogram} size="sm" />
                  {institute.shortName}
                  <button
                    type="button"
                    onClick={() => toggle(institute.slug)}
                    aria-label={`Remove ${institute.shortName}`}
                    className="ml-0.5 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[var(--border-hairline)] text-body transition-colors hover:bg-[var(--text-ink)]/[0.05] hover:text-ink dark:border-white/[0.09] dark:hover:bg-white/[0.06]"
                  >
                    <X className="h-3 w-3" strokeWidth={1.8} />
                  </button>
                </span>
              );
            })
          ) : (
            <p className="rounded-[12px] border border-[var(--border-hairline)] bg-white/50 px-3.5 py-2 text-xs text-body dark:border-white/[0.09] dark:bg-white/[0.02]">
              No institutes selected. Choose a preset or pick from the list.
            </p>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2.5 border-t border-[var(--border-hairline)] pt-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/[0.09]">
          <label className="relative block w-full sm:max-w-sm">
            <span className="sr-only">Search institutes to compare</span>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-body"
              strokeWidth={2.4}
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search institute, district, or sector"
              className="w-full rounded-full border border-[var(--border-hairline)] bg-white/60 dark:bg-white/[0.03] py-2.5 pl-10 pr-4 text-xs font-medium text-ink outline-none transition placeholder:text-body/70 focus:border-[var(--accent)]/45 focus:ring-2 focus:ring-[var(--accent)]/10 dark:border-white/[0.12] dark:bg-white/[0.03] dark:focus:border-[var(--accent)]/45 dark:focus:ring-[var(--accent)]/10"
            />
          </label>
          <p className="text-[11px] text-body">
            Showing <strong className="numeric font-semibold text-ink">{selectorBundles.length}</strong> of <span className="numeric">{bundles.length}</span>{" "}
            institutes
            {selected.length >= 3 ? " · remove one to add another" : ""}
          </p>
        </div>

        <div className="mt-3 max-h-[18rem] overflow-y-auto pr-1">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {selectorBundles.map((bundle) => {
              const institute = bundle.institute;
              const isSelected = selected.includes(institute.slug);
              const atLimit = selected.length >= 3 && !isSelected;
              return (
                <button
                  key={institute.id}
                  type="button"
                  aria-pressed={isSelected}
                  disabled={atLimit}
                  onClick={() => toggle(institute.slug)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-[14px] border p-2.5 text-left transition-colors duration-150",
                    isSelected
                      ? "border-[var(--accent)]/30 bg-[var(--accent)]/[0.05] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.07]"
                      : atLimit
                        ? "cursor-not-allowed border-[var(--border-hairline)] bg-transparent opacity-50 dark:border-white/[0.06]"
                        : "border-[var(--border-hairline)] bg-white/50 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.02] dark:hover:bg-white/[0.04]",
                  )}
                >
                  <Monogram institute={institute} monogram={initialsFor(institute.shortName)} size="sm" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-ink">
                      {institute.shortName}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] text-body">
                      {institute.district} · {SECTOR_LABELS[institute.sector]} ·{" "}
                      {institute.type === "COLLEGE" ? "College" : "University"}
                    </span>
                  </span>
                  <span
                    className={cn(
                      "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                        : "border-[var(--border-hairline)] bg-transparent dark:border-white/[0.14]",
                    )}
                  >
                    {isSelected ? (
                      <Check className="h-3 w-3" strokeWidth={3} />
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-body/30" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
          {selectorBundles.length === 0 ? (
            <p className="rounded-[20px] bg-white/60 dark:bg-white/[0.03] p-6 text-center text-xs font-semibold text-body">
              No institutes match “{query}”.
            </p>
          ) : null}
        </div>
      </section>

      {/* ── Side-by-side comparison matrix ────────────────────────────────── */}
      <section aria-label="Side-by-side comparison matrix" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              <Scale className="h-3 w-3 text-brand" strokeWidth={1.6} />
              Comparison matrix
            </p>
            <h2 className="mt-2.5 text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              Side-by-side record
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-body">
              Sector, accepted entry tests, fee range, hostel, fields, waivers, and published BSCS / Engineering / BBA closing merits.
            </p>
          </div>
          <Link
            href="/merit-calculator"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
          >
            Calculate aggregate
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </Link>
        </div>

        {selectedMetrics.length >= 2 ? (
          <div className="bento-card overflow-hidden p-0">
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr>
                    <th
                      scope="col"
                      className="w-[170px] border-b border-[var(--border-hairline)] px-4 py-4 align-bottom text-[10px] font-semibold uppercase tracking-[0.1em] text-body dark:border-white/[0.09]"
                    >
                      Criteria
                    </th>
                    {selectedMetrics.map(({ bundle, monogram }) => {
                      const institute = bundle.institute;
                      return (
                        <th
                          key={institute.id}
                          scope="col"
                          className="min-w-[190px] px-4 py-4 align-top"
                        >
                          <div className="flex items-start gap-3">
                            <Monogram institute={institute} monogram={monogram} size="lg" />
                            <div className="min-w-0">
                              <Link
                                href={`/institutes/${institute.slug}`}
                                className="block text-sm font-bold leading-tight tracking-[-0.02em] text-ink transition-colors hover:text-[var(--accent)]"
                              >
                                {institute.name}
                              </Link>
                              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] font-bold uppercase tracking-[0.08em] text-body">
                                <span>{institute.shortName}</span>
                              </p>
                            </div>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {/* Sector & District */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      Sector &amp; District
                    </th>
                    {selectedMetrics.map(({ bundle }) => {
                      const institute = bundle.institute;
                      return (
                        <td key={institute.id} className={cellClass}>
                          <span className="pill bg-white/60 dark:bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-body ring-1 ring-inset ring-[var(--text-ink)]/5">
                            {institute.type === "COLLEGE" ? "HED College" : "University"} ·{" "}
                            {SECTOR_LABELS[institute.sector]}
                          </span>
                          <p className="mt-2 flex items-center gap-1.5 text-sm font-bold text-ink">
                            <MapPin className="h-3.5 w-3.5 text-body" strokeWidth={2.4} />
                            {institute.district}
                          </p>
                          <p className="mt-1 text-[10px] font-medium leading-snug text-body">
                            {institute.address}
                          </p>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Accepted Entry Tests */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      Accepted Entry Tests
                    </th>
                    {selectedMetrics.map(({ bundle, acceptedTests }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <div className="flex flex-wrap gap-1.5">
                          {acceptedTests.map((test) => (
                            <span
                              key={test}
                              className="pill bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-bold text-[var(--accent)]"
                            >
                              {test}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Semester Fee Range */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <Wallet className="h-3 w-3" strokeWidth={2.6} />
                        Semester Fee Range
                      </span>
                    </th>
                    {selectedMetrics.map(({ bundle, feeMin, feeMax, programmeCount }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <p className="text-base font-extrabold leading-none tracking-[-0.03em] text-ink">
                          {feeMin === null || feeMax === null
                            ? "—"
                            : feeMin === feeMax
                              ? formatCompactPkr(feeMin)
                              : `${formatCompactPkr(feeMin)}–${formatCompactPkr(feeMax)}`}
                        </p>
                        <p className="mt-1.5 text-[10px] font-semibold text-body">
                          per semester · {programmeCount} BS programmes
                        </p>
                      </td>
                    ))}
                  </tr>

                  {/* Hostel Availability */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <BedDouble className="h-3 w-3" strokeWidth={2.6} />
                        Hostel Availability
                      </span>
                    </th>
                    {selectedMetrics.map(({ bundle }) => {
                      const hasHostel = bundle.institute.hasHostel;
                      return (
                        <td key={bundle.institute.id} className={cellClass}>
                          <span
                            className={cn(
                              "pill px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em]",
                              hasHostel
                                ? "bg-[var(--bg-surface)] text-[var(--accent)]"
                                : "bg-[var(--bg-surface)] text-[var(--text-muted)] ring-1 ring-inset ring-[var(--text-muted)]/10",
                            )}
                          >
                            {hasHostel ? "Hostel available" : "No hostel"}
                          </span>
                          <p className="mt-1.5 text-[10px] font-medium leading-snug text-body">
                            {hasHostel
                              ? "On-campus / attached accommodation for enrolled students."
                              : "Day scholars only — arrange private accommodation nearby."}
                          </p>
                        </td>
                      );
                    })}
                  </tr>

                  {/* Top Best For Fields */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      Top &ldquo;Best For&rdquo; Fields
                    </th>
                    {selectedMetrics.map(({ bundle }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <div className="flex flex-wrap gap-1.5">
                          {bundle.institute.bestForFields.map((field) => (
                            <span
                              key={field}
                              className="pill bg-[#F9E8D9] px-2.5 py-1 text-[10px] font-bold text-[#9A4D14]"
                            >
                              {field}
                            </span>
                          ))}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Max Scholarship Waiver */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      Max Scholarship Waiver %
                    </th>
                    {selectedMetrics.map(({ bundle, maxWaiver, scholarshipCount }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <p className="flex items-baseline gap-1">
                          <span className="text-2xl font-extrabold leading-none tracking-[-0.04em] text-[var(--accent)]">
                            {maxWaiver}%
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-body">
                            max waiver
                          </span>
                        </p>
                        <p className="mt-1.5 text-[10px] font-semibold text-body">
                          across {scholarshipCount} scholarship tiers
                        </p>
                      </td>
                    ))}
                  </tr>

                  {/* BSCS closing merit */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <GraduationCap className="h-3 w-3" strokeWidth={2.6} />
                        BSCS Closing Merit
                      </span>
                    </th>
                    {selectedMetrics.map(({ bundle, bscs }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <ClosingCell summary={bscs} />
                      </td>
                    ))}
                  </tr>

                  {/* Engineering closing merit */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3 w-3" strokeWidth={2.6} />
                        Engineering Closing Merit
                      </span>
                    </th>
                    {selectedMetrics.map(({ bundle, engineering }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <ClosingCell summary={engineering} />
                      </td>
                    ))}
                  </tr>

                  {/* BBA closing merit */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      <span className="inline-flex items-center gap-1.5">
                        <Building2 className="h-3 w-3" strokeWidth={2.6} />
                        BBA Closing Merit
                      </span>
                    </th>
                    {selectedMetrics.map(({ bundle, bba }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <ClosingCell summary={bba} />
                      </td>
                    ))}
                  </tr>

                  {/* Action row */}
                  <tr>
                    <th scope="row" className={rowLabelClass}>
                      Explore
                    </th>
                    {selectedMetrics.map(({ bundle }) => (
                      <td key={bundle.institute.id} className={cellClass}>
                        <Link
                          href={`/institutes/${bundle.institute.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3.5 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
                        >
                          View record
                          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <div className="bento-card flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-white/60 text-ink dark:border-white/[0.09] dark:bg-white/[0.03]">
              <GitCompareArrows className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <h3 className="text-lg font-semibold tracking-[-0.02em] text-ink">
              Select at least 2 institutes
            </h3>
            <p className="max-w-md text-xs leading-relaxed text-body">
              Pick up to 3 universities or HED BS colleges to compare fees, entry tests, hostels, waivers, and closing merits.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

export default CompareClient;
