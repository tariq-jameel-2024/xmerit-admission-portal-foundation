"use client";

import {
  ArrowUpRight,
  Building2,
  Calculator,
  LayoutGrid,
  MapPin,
  Search,
  Table2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

import { InstituteCard } from "@/components/InstituteCard";
import { ProgrammeComparison } from "@/components/ProgrammeComparison";
import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { cn, formatCompactPkr } from "@/lib/format";
import type { InstituteBundle } from "@/lib/types";

type DistrictId =
  | "ALL"
  | "PESHAWAR"
  | "REGIONAL"
  | "MARDAN"
  | "ABBOTTABAD"
  | "SWAT_MALAKAND"
  | "SWABI"
  | "KOHAT_BANNU";

const DISTRICTS: readonly {
  id: DistrictId;
  label: string;
  districts?: readonly string[];
}[] = [
  { id: "ALL", label: "All KPK" },
  { id: "PESHAWAR", label: "Peshawar", districts: ["Peshawar"] },
  { id: "REGIONAL", label: "Regional Campuses" },
  { id: "MARDAN", label: "Mardan", districts: ["Mardan"] },
  { id: "ABBOTTABAD", label: "Abbottabad", districts: ["Abbottabad"] },
  { id: "SWAT_MALAKAND", label: "Swat/Malakand", districts: ["Swat", "Malakand"] },
  { id: "SWABI", label: "Swabi (Topi)", districts: ["Swabi"] },
  { id: "KOHAT_BANNU", label: "Kohat/Bannu", districts: ["Kohat", "Bannu"] },
];

type SectorFilter = "ALL" | "PUBLIC" | "PRIVATE";

const SECTORS: readonly { id: SectorFilter; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "PUBLIC", label: "Public" },
  { id: "PRIVATE", label: "Private" },
];

type ViewMode = "BOTH" | "DIRECTORY" | "PROGRAMMES";

const VIEWS: readonly { id: ViewMode; label: string; icon: typeof LayoutGrid }[] = [
  { id: "BOTH", label: "Both", icon: LayoutGrid },
  { id: "DIRECTORY", label: "Directory", icon: Building2 },
  { id: "PROGRAMMES", label: "Programmes", icon: Table2 },
];

const pillBase =
  "pill px-3 py-1.5 text-[11px] font-semibold tracking-[-0.005em] transition-colors duration-150";
const pillActive =
  "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]";
const pillIdle =
  "border border-[var(--border-hairline)] bg-transparent text-body hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:border-white/[0.09] dark:hover:bg-white/[0.04]";

function matchesDistrict(instituteDistrict: string, selected: DistrictId): boolean {
  if (selected === "ALL") return true;
  if (selected === "REGIONAL") return instituteDistrict !== "Peshawar";
  const entry = DISTRICTS.find((district) => district.id === selected);
  return Boolean(entry?.districts?.includes(instituteDistrict));
}

function matchesSector(
  instituteSector: InstituteBundle["institute"]["sector"],
  selected: SectorFilter,
): boolean {
  if (selected === "ALL") return true;
  if (selected === "PRIVATE") return instituteSector === "PRIVATE";
  // Public-sector filter also includes autonomous semi-government universities (e.g. IMSciences).
  return instituteSector === "PUBLIC" || instituteSector === "SEMI_GOVT";
}

export interface UniversitiesExplorerProps {
  bundles: readonly InstituteBundle[];
}

export function UniversitiesExplorer({ bundles }: UniversitiesExplorerProps) {
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState<DistrictId>("ALL");
  const [sector, setSector] = useState<SectorFilter>("ALL");
  const [view, setView] = useState<ViewMode>("BOTH");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return bundles.flatMap<InstituteBundle>((bundle) => {
      const institute = bundle.institute;
      if (!matchesDistrict(institute.district, district)) return [];
      if (!matchesSector(institute.sector, sector)) return [];

      if (!needle) return [bundle];

      const instituteMatches = [institute.name, institute.shortName, institute.district]
        .join(" ")
        .toLowerCase()
        .includes(needle);
      if (instituteMatches) return [bundle];

      const matchingPrograms = bundle.programs.filter(
        (program) =>
          program.name.toLowerCase().includes(needle) ||
          program.category.toLowerCase().includes(needle),
      );
      return matchingPrograms.length > 0 ? [{ ...bundle, programs: matchingPrograms }] : [];
    });
  }, [bundles, district, query, sector]);

  const totalProgrammes = filtered.reduce((total, bundle) => total + bundle.programs.length, 0);
  const hasActiveFilters = query.trim().length > 0 || district !== "ALL" || sector !== "ALL";

  const heroStats = useMemo(() => {
    const allProgramsCount = bundles.reduce((t, b) => t + b.programs.length, 0);
    const districtsCount = new Set(bundles.map((b) => b.institute.district)).size;
    const publicFees = bundles
      .filter((b) => b.institute.sector !== "PRIVATE")
      .flatMap((b) => b.programs.map((p) => p.semesterFee))
      .filter((v): v is number => typeof v === "number");
    const highestWaiver = bundles.reduce(
      (max, b) => Math.max(max, b.scholarships.reduce((m, s) => Math.max(m, s.waiverPercentage), 0)),
      0,
    );
    return {
      universities: bundles.length,
      programs: allProgramsCount,
      districts: districtsCount,
      publicFeeMin: publicFees.length ? Math.min(...publicFees) : null,
      publicFeeMax: publicFees.length ? Math.max(...publicFees) : null,
      highestWaiver,
    };
  }, [bundles]);

  const resetFilters = () => {
    setQuery("");
    setDistrict("ALL");
    setSector("ALL");
  };

  const quickHeroFilters = [
    {
      id: "all",
      label: `All ${heroStats.universities} Universities`,
      active: district === "ALL" && sector === "ALL" && query.trim() === "",
      onClick: () => resetFilters(),
    },
    {
      id: "public",
      label: "Public Sector",
      active: sector === "PUBLIC" && district === "ALL",
      onClick: () => { setSector("PUBLIC"); setDistrict("ALL"); },
    },
    {
      id: "private",
      label: "Private + Waivers",
      active: sector === "PRIVATE" && district === "ALL",
      onClick: () => { setSector("PRIVATE"); setDistrict("ALL"); },
    },
    {
      id: "peshawar",
      label: "Peshawar Hub",
      active: district === "PESHAWAR" && sector === "ALL",
      onClick: () => { setDistrict("PESHAWAR"); setSector("ALL"); },
    },
    {
      id: "regional",
      label: "Regional Campuses",
      active: district === "REGIONAL" && sector === "ALL",
      onClick: () => { setDistrict("REGIONAL"); setSector("ALL"); },
    },
  ];

  const showDirectory = view === "BOTH" || view === "DIRECTORY";
  const showProgrammes = view === "BOTH" || view === "PROGRAMMES";

  return (
    <div className="space-y-6">
      <PageHeroShell
        eyebrow={`Test-based universities · ${heroStats.districts} KPK districts`}
        title={
          <>
            KPK university{" "}
            <span className="text-[var(--accent)] dark:text-[var(--accent)]">admissions directory</span>
          </>
        }
        description="Public, semi-government, and private universities across Peshawar, Swabi, Abbottabad, Mardan, Swat, Malakand, Kohat, and Bannu. Filter by sector or hub, inspect weightages, and compare closing merits."
        actions={
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Quick university filters">
            {quickHeroFilters.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={f.active}
                onClick={f.onClick}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                  f.active
                    ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                    : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-body hover:border-[var(--accent)]/50 hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:hover:border-[var(--accent)]/50 dark:hover:text-[var(--text-ink)]",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        }
        meta={
          <p className="text-[11px] text-body">
            Source basis: Fall university prospectuses, ETEA/NAT/KMU-CAT criteria, and published merit lists.
          </p>
        }
        rightWidget={
          <div className="grid h-full grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => { resetFilters(); setView("DIRECTORY"); }}
              className="group flex cursor-pointer flex-col justify-between rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 text-left transition-all hover:border-[var(--accent)]/45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 dark:hover:border-[var(--accent)]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  Universities
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-body transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)] dark:group-hover:text-[var(--accent)]" strokeWidth={1.8} />
              </div>
              <p className="mt-2 font-mono text-[26px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">
                {heroStats.universities}
              </p>
              <p className="mt-1.5 text-[11px] text-body">Show all campuses</p>
            </button>

            <button
              type="button"
              onClick={() => setView(view === "PROGRAMMES" ? "BOTH" : "PROGRAMMES")}
              className="group flex cursor-pointer flex-col justify-between rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 text-left transition-all hover:border-[var(--accent)]/45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 dark:hover:border-[var(--accent)]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  BS Programmes
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-body transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)] dark:group-hover:text-[var(--accent)]" strokeWidth={1.8} />
              </div>
              <p className="mt-2 font-mono text-[26px] font-bold leading-none tracking-[-0.03em] text-ink tabular-nums">
                {heroStats.programs}
              </p>
              <p className="mt-1.5 text-[11px] text-body">Toggle programme ledger</p>
            </button>

            <button
              type="button"
              onClick={() => { setSector("PUBLIC"); setDistrict("ALL"); }}
              className="group flex cursor-pointer flex-col justify-between rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 text-left transition-all hover:border-[var(--accent)]/45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 dark:hover:border-[var(--accent)]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  Public Sem. Span
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-body transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)] dark:group-hover:text-[var(--accent)]" strokeWidth={1.8} />
              </div>
              <p className="mt-2 font-mono text-[17px] font-bold leading-tight tracking-[-0.02em] text-ink tabular-nums">
                {heroStats.publicFeeMin !== null && heroStats.publicFeeMax !== null
                  ? `${formatCompactPkr(heroStats.publicFeeMin)}–${formatCompactPkr(heroStats.publicFeeMax).replace("PKR ", "")}`
                  : "—"}
              </p>
              <p className="mt-1.5 text-[11px] text-body">Filter public universities</p>
            </button>

            <button
              type="button"
              onClick={() => { setSector("PRIVATE"); setDistrict("ALL"); }}
              className="group flex cursor-pointer flex-col justify-between rounded-[18px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 text-left transition-all hover:border-[var(--accent)]/45 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 dark:hover:border-[var(--accent)]/45"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  Merit Waiver
                </span>
                <ArrowUpRight className="h-3.5 w-3.5 text-body transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--accent)] dark:group-hover:text-[var(--accent)]" strokeWidth={1.8} />
              </div>
              <p className="mt-2 font-mono text-[22px] font-bold leading-none tracking-[-0.03em] text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">
                Up to {heroStats.highestWaiver}%
              </p>
              <p className="mt-1.5 text-[11px] text-body">FSc merit waiver tiers</p>
            </button>
          </div>
        }
      />
      {/* ── Filter bar & view switcher ───────────────────────────────────── */}
      <section aria-label="University filters" className="glass-shell p-4 sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <label className="relative block w-full lg:max-w-xl">
              <span className="sr-only">Search by university or programme name</span>
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-body"
                strokeWidth={2.4}
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search university or programme (BSCS, Pharm-D, GIKI, KMU)"
                className="w-full rounded-full border border-[var(--border-hairline)] bg-white/60 dark:bg-white/[0.03] py-2.5 pl-10 pr-10 text-sm font-medium text-ink outline-none transition placeholder:text-body/70 focus:border-[var(--accent)]/45 focus:ring-2 focus:ring-[var(--accent)]/10 dark:border-white/[0.12] dark:bg-white/[0.03] dark:focus:border-[var(--accent)]/45 dark:focus:ring-[var(--accent)]/10"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-body transition-colors hover:bg-[var(--text-ink)]/[0.05] hover:text-ink dark:hover:bg-white/[0.06]"
                >
                  <X className="h-3.5 w-3.5" strokeWidth={2.6} />
                </button>
              ) : null}
            </label>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-body">
                View
              </span>
              <div
                role="group"
                aria-label="View switcher"
                className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-white/50 p-1 dark:border-white/[0.09] dark:bg-white/[0.02]"
              >
                {VIEWS.map((item) => {
                  const Icon = item.icon;
                  const active = view === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setView(item.id)}
                      className={cn(
                        "pill px-3 py-1.5 text-xs font-semibold transition-colors duration-150",
                        active
                          ? "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                          : "text-body hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:hover:bg-white/[0.04]",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-[var(--border-hairline)] pt-3.5 dark:border-white/[0.09]">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-body">
                <MapPin className="h-3 w-3" strokeWidth={2.6} />
                District
              </span>
              {DISTRICTS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={district === item.id}
                  onClick={() => setDistrict(item.id)}
                  className={cn(pillBase, district === item.id ? pillActive : pillIdle)}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-body">
                <Building2 className="h-3 w-3" strokeWidth={2.6} />
                Sector
              </span>
              {SECTORS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={sector === item.id}
                  onClick={() => setSector(item.id)}
                  className={cn(pillBase, sector === item.id ? pillActive : pillIdle)}
                >
                  {item.label}
                </button>
              ))}
              <p className="ml-auto text-[11px] text-body">
                Showing <strong className="numeric font-semibold text-ink">{filtered.length}</strong>{" "}
                {filtered.length === 1 ? "university" : "universities"} ·{" "}
                <strong className="numeric font-semibold text-ink">{totalProgrammes}</strong>{" "}
                {totalProgrammes === 1 ? "programme" : "programmes"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {filtered.length === 0 ? (
        <section className="bento-card flex flex-col items-center gap-3 px-6 py-12 text-center">
          <span className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[var(--border-hairline)] bg-white/60 text-ink dark:border-white/[0.09] dark:bg-white/[0.03]">
            <Search className="h-5 w-5" strokeWidth={2.4} />
          </span>
          <h2 className="text-lg font-bold tracking-[-0.02em] text-ink">
            No matching records
          </h2>
          <p className="max-w-md text-xs font-medium leading-relaxed text-body">
            Try a different programme name, district, or sector. You can also clear filters to show the full directory.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
          >
            Reset filters
            <X className="h-3.5 w-3.5" strokeWidth={2.6} />
          </button>
        </section>
      ) : null}

      {/* ── University directory cards grid ──────────────────────────────── */}
      {showDirectory && filtered.length > 0 ? (
        <section aria-label="University directory" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 px-1">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                <Building2 className="h-3 w-3 text-brand" strokeWidth={1.6} />
                University directory
              </span>
              <h2 className="mt-2.5 text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
                Universities at a glance
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm font-medium text-body">
                Closing-merit range, minimum semester fee, and highest recorded waiver for each university. Open a record for full programme details.
              </p>
            </div>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-transparent px-4 py-2 text-xs font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
              >
                Reset filters
                <X className="h-3.5 w-3.5" strokeWidth={2.6} />
              </button>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((bundle, index) => (
              <InstituteCard key={bundle.institute.id} bundle={bundle} delay={index * 0.03} />
            ))}
          </div>
        </section>
      ) : null}

      {/* ── Programmes comparison table ──────────────────────────────────── */}
      {showProgrammes && filtered.length > 0 ? (
        <section aria-label="Programme comparison" className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 px-1">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                <Table2 className="h-3 w-3 text-brand" strokeWidth={1.6} />
                Programme table
              </span>
              <h2 className="mt-2.5 text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
                Programme comparison
              </h2>
              <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-body">
                Weightage, minimum intermediate threshold, accepted test, latest published closing merit, and semester fee across <span className="numeric font-medium text-ink">{filtered.length}</span>{" "}
                {filtered.length === 1 ? "university" : "universities"}.
              </p>
            </div>
            <Link
              href="/merit-calculator"
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
            >
              <Calculator className="h-3.5 w-3.5" strokeWidth={1.6} />
              Calculate aggregate
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>
          </div>
          <ProgrammeComparison bundles={filtered} />
        </section>
      ) : null}
    </div>
  );
}

export default UniversitiesExplorer;
