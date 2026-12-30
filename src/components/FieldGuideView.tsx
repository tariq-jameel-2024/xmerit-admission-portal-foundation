import { ArrowUpRight, Calculator, MapPin } from "lucide-react";
import Link from "next/link";

import type { FieldGuide, FieldInstituteEntry } from "@/data/field-guides";
import { cn, formatCompactPkr, initialsFor } from "@/lib/format";

const SECTOR_LABELS: Record<string, string> = {
  PUBLIC: "Public",
  PRIVATE: "Private",
  SEMI_GOVT: "Semi-govt / autonomous",
};

function formatClosing(value: number | null): string {
  if (value === null) return "—";
  return `${value.toFixed(2)}%`;
}

function formatFee(value: number | null): string {
  if (value === null) return "—";
  return formatCompactPkr(value);
}

function EntryRow({ entry }: { entry: FieldInstituteEntry }) {
  const { bundle, picks, topClosing, lowestFee, minInter, tests, maxWaiver } = entry;
  const { institute } = bundle;
  const programmeNames = picks.map((p) => p.program.name);
  // show up to 3 programme names, summarize rest
  const shown = programmeNames.slice(0, 3);
  const rest = programmeNames.length - shown.length;
  const why = picks[0]?.why ?? "";

  return (
    <article className="rounded-[18px] border border-[var(--border-hairline)] bg-white/60 p-4 transition-colors duration-150 hover:bg-white dark:border-white/[0.09] dark:bg-white/[0.02] dark:hover:bg-[var(--bg-surface)] sm:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] border text-[11px] font-bold tracking-[-0.01em]",
                institute.type === "COLLEGE"
                  ? "border-[#8F4912]/15 bg-[#F7E8D8] text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
                  : "border-[var(--accent)]/15 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]",
              )}
            >
              {initialsFor(institute.shortName)}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-[15px] font-semibold leading-tight tracking-[-0.02em] text-ink">
                  {institute.name}
                </h3>
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-body">
                <MapPin className="h-3 w-3" strokeWidth={1.6} />
                {institute.district}
                <span className="opacity-50">·</span>
                {SECTOR_LABELS[institute.sector] ?? institute.sector}
                {institute.type === "COLLEGE" ? (
                  <>
                    <span className="opacity-50">·</span>
                    {institute.sector === "SEMI_GOVT" ? "Autonomous college" : "HED college"}
                  </>
                ) : null}
              </p>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {shown.map((name) => (
              <span
                key={name}
                className="pill border border-[var(--border-hairline)] bg-white/70 px-2.5 py-1 text-[10px] font-medium text-ink dark:border-white/[0.08] dark:bg-white/[0.03]"
              >
                {name}
              </span>
            ))}
            {rest > 0 ? (
              <span className="pill border border-[var(--border-hairline)] bg-transparent px-2.5 py-1 text-[10px] font-medium text-body dark:border-white/[0.08]">
                +{rest} more
              </span>
            ) : null}
          </div>

          <p className="mt-3 text-xs leading-relaxed text-body">
            <span className="font-medium text-ink">Field note:</span> {why}
          </p>

          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-body">
            <span>
              <span className="font-semibold text-body">Test:</span>{" "}
              <span className="text-ink">{tests.length ? tests.join(" / ") : "—"}</span>
            </span>
            <span>
              <span className="font-semibold text-body">Min Inter:</span>{" "}
              <span className="mono numeric text-ink">{minInter != null ? `${minInter}%` : "—"}</span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:w-[340px] lg:shrink-0">
          <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-3 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">Closing merit</p>
            <p className="mt-1.5 font-mono text-lg font-semibold tracking-[-0.02em] text-ink numeric">
              {formatClosing(topClosing)}
            </p>
            <p className="mt-1 text-[10px] leading-snug text-body">Latest published</p>
          </div>
          <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-3 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
            <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">Semester fee</p>
            <p className="mt-1.5 font-mono text-lg font-semibold tracking-[-0.02em] text-ink numeric">
              {formatFee(lowestFee)}
            </p>
            <p className="mt-1 text-[10px] leading-snug text-body">
              {maxWaiver > 0 ? <span>Max waiver <span className="font-medium text-[#8F4912] dark:text-[#F3E6C8]">{maxWaiver}%</span></span> : "No waiver recorded"}
            </p>
          </div>
          <div className="col-span-2 flex flex-row gap-2 sm:col-span-1 sm:flex-col lg:col-span-1">
            <Link
              href={`/institutes/${institute.slug}`}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-transparent px-3 py-2 text-[11px] font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
            >
              View profile
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>
            <Link
              href="/merit-calculator"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-3 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
            >
              <Calculator className="h-3.5 w-3.5" strokeWidth={1.8} />
              Check my chance
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function FieldGuideView({ guide }: { guide: FieldGuide }) {
  return (
    <div className="space-y-6">
      {guide.tracks.map((group) => (
        <section key={group.track.key} className="space-y-3">
          <div className="flex flex-col gap-1 px-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-white/60 px-2 font-mono text-[10px] font-semibold text-body dark:border-white/[0.1] dark:bg-white/[0.03]">
                  {group.entries.length}
                </span>
                <h2 className="text-[1.2rem] font-extrabold leading-tight tracking-[-0.03em] text-ink">
                  {group.track.label}
                </h2>
              </div>
              <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-body">
                {group.track.description}
              </p>
            </div>
            <p className="text-[11px] text-body">
              Ordered by published closing merit (highest first)
            </p>
          </div>

          <div className="space-y-3">
            {group.entries.map((entry) => (
              <EntryRow key={`${group.track.key}-${entry.bundle.institute.id}`} entry={entry} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
