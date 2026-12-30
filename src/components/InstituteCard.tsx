import { ArrowUpRight, GraduationCap, MapPin } from "lucide-react";
import Link from "next/link";

import { HoverLift } from "@/components/ui/motion";
import { cn, formatCompactPkr, initialsFor } from "@/lib/format";
import type { InstituteBundle } from "@/lib/types";

const SECTOR_LABELS: Record<InstituteBundle["institute"]["sector"], string> = {
  PUBLIC: "Public",
  PRIVATE: "Private",
  SEMI_GOVT: "Semi-government",
};

export interface InstituteCardProps {
  bundle: InstituteBundle;
  delay?: number;
}

export function InstituteCard({ bundle, delay = 0 }: InstituteCardProps) {
  const { institute, programs, scholarships } = bundle;
  const closings = programs
    .map((program) => program.latestMerit?.closingAggregate)
    .filter((value): value is number => typeof value === "number");
  const fees = programs
    .map((program) => program.semesterFee)
    .filter((value): value is number => typeof value === "number");
  const bestWaiver = scholarships.reduce(
    (max, scholarship) => Math.max(max, scholarship.waiverPercentage),
    0,
  );

  return (
    <HoverLift delay={delay} className="h-full">
      <Link
        href={`/institutes/${institute.slug}`}
        className="bento-card group flex h-full flex-col p-5 transition-colors duration-150 hover:bg-white dark:hover:bg-[var(--bg-surface)]"
      >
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
            <h3 className="text-[15px] font-semibold leading-tight tracking-[-0.02em] text-ink">
              {institute.name}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-body">
              <MapPin className="h-3 w-3" strokeWidth={1.6} />
              {institute.district}
              <span className="opacity-50">·</span>
              {SECTOR_LABELS[institute.sector]}
            </p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="pill border border-[var(--border-hairline)] bg-transparent px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body dark:border-white/[0.09]">
            {institute.type === "COLLEGE"
              ? institute.sector === "SEMI_GOVT"
                ? "Autonomous college"
                : "HED college"
              : "University"}
          </span>
          {institute.hasHostel ? (
            <span className="pill border border-[var(--border-hairline)] bg-transparent px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body dark:border-white/[0.09]">
              Hostel
            </span>
          ) : null}
          {bestWaiver > 0 ? (
            <span className="pill border border-[#8F4912]/15 bg-[#F7E8D8]/70 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]">
              Up to <span className="numeric">{bestWaiver}%</span> waiver
            </span>
          ) : null}
        </div>

        <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-body">
          {institute.tagline}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {institute.bestForFields.slice(0, 2).map((field) => (
            <span
              key={field}
              className="pill border border-[var(--border-hairline)] bg-white/50 px-2.5 py-1 text-[10px] font-medium text-body dark:border-white/[0.08] dark:bg-white/[0.02]"
            >
              {field}
            </span>
          ))}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <dl className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-body">
            <div className="flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5" strokeWidth={1.6} />
              <span><span className="numeric font-medium text-ink">{programs.length}</span> programmes</span>
            </div>
            {closings.length > 0 ? (
              <div>
                Closing <span className="mono text-ink">{Math.min(...closings).toFixed(1)}–{Math.max(...closings).toFixed(1)}%</span>
              </div>
            ) : null}
            {fees.length > 0 ? <div>from <span className="mono text-ink">{formatCompactPkr(Math.min(...fees))}</span>/sem</div> : null}
          </dl>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand transition-transform duration-150 group-hover:translate-x-0.5">
            Details
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </span>
        </div>
      </Link>
    </HoverLift>
  );
}

export default InstituteCard;
