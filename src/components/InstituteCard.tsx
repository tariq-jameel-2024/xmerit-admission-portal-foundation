import { ArrowRight, GraduationCap, MapPin } from "lucide-react";
import Link from "next/link";

import { HoverLift } from "@/components/ui/motion";
import { formatCompactPkr, initialsFor } from "@/lib/format";
import type { InstituteBundle } from "@/lib/types";

const SECTOR_LABELS: Record<InstituteBundle["institute"]["sector"], string> = {
  PUBLIC: "Public",
  PRIVATE: "Private",
  SEMI_GOVT: "Semi-govt",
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
        className="group flex h-full flex-col rounded-[10px] border border-[#E2E4E8] bg-white p-5 shadow-[0_1px_2px_rgba(0,0,0,0.03)] transition-colors duration-150 hover:border-[#0B0D10]/25 dark:border-[#282C32] dark:bg-[#17191C] dark:hover:border-white/25"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E4E8] bg-[#F4F5F7] font-mono text-[11px] font-bold tracking-[-0.01em] text-[#0B0D10] dark:border-[#2F333B] dark:bg-[#22252A] dark:text-[#F9FAFB]">
            {initialsFor(institute.shortName)}
          </span>
          <div className="min-w-0">
            <h3 className="text-[15px] font-semibold leading-tight tracking-[-0.02em] text-[#0B0D10] dark:text-[#F9FAFB]">
              {institute.name}
            </h3>
            <p className="mt-1 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.6} />
              <span>{institute.district}</span>
              <span className="opacity-40">·</span>
              <span>{SECTOR_LABELS[institute.sector]}</span>
            </p>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-[5px] border border-[#E2E4E8] bg-[#F4F5F7] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#374151] dark:border-[#2E3238] dark:bg-[#202328] dark:text-[#D1D5DB]">
            {institute.type === "COLLEGE"
              ? institute.sector === "SEMI_GOVT"
                ? "Autonomous"
                : "HED College"
              : "University"}
          </span>
          {institute.hasHostel ? (
            <span className="inline-flex items-center rounded-[5px] border border-[#E2E4E8] bg-[#F4F5F7] px-2 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.04em] text-[#374151] dark:border-[#2E3238] dark:bg-[#202328] dark:text-[#D1D5DB]">
              Hostel
            </span>
          ) : null}
          {bestWaiver > 0 ? (
            <span className="inline-flex items-center rounded-[5px] border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.04em] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]">
              Up to <span className="ml-1 tabular-nums">{bestWaiver}%</span>&nbsp;Waiver
            </span>
          ) : null}
        </div>

        <p className="mt-3 line-clamp-2 text-[12.5px] leading-relaxed text-[#5A6270] dark:text-[#9CA3AF]">
          {institute.tagline}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {institute.bestForFields.slice(0, 2).map((field) => (
            <span
              key={field}
              className="inline-flex items-center rounded-[5px] border border-[#E2E4E8] bg-white px-2 py-0.5 text-[11px] font-medium text-[#1F242D] dark:border-[#282C32] dark:bg-[#111214] dark:text-[#E5E7EB]"
            >
              {field}
            </span>
          ))}
        </div>

        {/* Swiss Grid Card Footer */}
        <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#E2E4E8] pt-3 dark:border-[#282C32] mt-4">
          <dl className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
            <div className="flex items-center gap-1">
              <GraduationCap className="h-3.5 w-3.5 shrink-0" strokeWidth={1.6} />
              <span className="font-mono tabular-nums">
                <span className="font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">{programs.length}</span> progs
              </span>
            </div>
            {closings.length > 0 ? (
              <div className="font-mono tabular-nums">
                <span className="text-[#5A6270] dark:text-[#9CA3AF]">Merit </span>
                <span className="font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
                  {Math.min(...closings).toFixed(1)}–{Math.max(...closings).toFixed(1)}%
                </span>
              </div>
            ) : null}
            {fees.length > 0 ? (
              <div className="font-mono tabular-nums">
                from{" "}
                <span className="font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
                  {formatCompactPkr(Math.min(...fees))}
                </span>
                /sem
              </div>
            ) : null}
          </dl>
          <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] font-semibold text-[#0B0D10] transition-colors group-hover:text-[#DC2626] dark:text-[#F9FAFB] dark:group-hover:text-[#EF4444]">
            Details
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" strokeWidth={1.8} />
          </span>
        </div>
      </Link>
    </HoverLift>
  );
}

export default InstituteCard;
