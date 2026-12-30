import Link from "next/link";

import { cn, formatCompactPkr, slugifyProgram } from "@/lib/format";
import type { InstituteBundle } from "@/lib/types";

function weightageLabel(bundle: InstituteBundle, programIndex: number): string {
  const program = bundle.programs[programIndex];
  if (!program) return "—";
  if (program.testWeight === 0 && program.matricWeight === 0) {
    return `${Math.round(program.interWeight)}% FSc`;
  }
  const parts: string[] = [];
  if (program.matricWeight > 0) parts.push(`${Math.round(program.matricWeight)}% Matric`);
  if (program.interWeight > 0) parts.push(`${Math.round(program.interWeight)}% FSc`);
  if (program.testWeight > 0) parts.push(`${Math.round(program.testWeight)}% Test`);
  return parts.join(" + ");
}

export interface ProgrammeComparisonProps {
  bundles: readonly InstituteBundle[];
}

/** Comparison matrix of programmes in the supplied bundles. */
export function ProgrammeComparison({ bundles }: ProgrammeComparisonProps) {
  return (
    <div className="bento-card overflow-hidden p-0">
      <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
        <table className="w-full min-w-[920px] border-separate border-spacing-0 text-left">
          <thead>
            <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Programme</th>
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Institute</th>
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Weightage</th>
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Min. inter</th>
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Accepted test</th>
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 text-right dark:border-white/[0.09]">Closing merit</th>
              <th className="border-b border-[var(--border-hairline)] px-4 py-3 text-right dark:border-white/[0.09]">Semester fee</th>
            </tr>
          </thead>
          <tbody>
            {bundles.flatMap((bundle) =>
              bundle.programs.map((program, index) => (
                <tr
                  key={program.id}
                  className="text-xs text-ink transition-colors hover:bg-[var(--text-ink)]/[0.02] dark:hover:bg-white/[0.02]"
                >
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-white/[0.07]">
                    <Link href={`/institutes/${bundle.institute.slug}/programs/${slugifyProgram(program.name)}`} className="block font-semibold text-ink hover:text-brand">
                      {program.name}
                    </Link>
                    <span className="mt-0.5 block text-[11px] text-body">
                      {program.category}
                    </span>
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-white/[0.07]">
                    <span className="block font-medium">{bundle.institute.shortName}</span>
                    <span className="mt-0.5 block text-[11px] text-body">
                      {bundle.institute.district}
                    </span>
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] text-body dark:border-white/[0.07]">
                    {weightageLabel(bundle, index)}
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] text-ink dark:border-white/[0.07]">
                    {program.minInterPercentage}%
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top text-[11px] text-body dark:border-white/[0.07]">
                    {program.acceptedTests.join(" · ")}
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 text-right align-top dark:border-white/[0.07]">
                    {program.latestMerit ? (
                      <span
                        className={cn(
                          "inline-flex rounded-md border px-2 py-1 font-mono text-[11px] font-medium",
                          bundle.institute.type === "COLLEGE"
                            ? "border-[#8F4912]/15 bg-[#F7E8D8]/60 text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
                            : "border-[var(--accent)]/15 bg-[var(--accent)]/[0.05] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]",
                        )}
                      >
                        {program.latestMerit.closingAggregate.toFixed(2)}%
                      </span>
                    ) : (
                      <span className="text-body">—</span>
                    )}
                    {program.latestMerit ? (
                      <span className="mt-1 block text-[10px] text-body">
                        {program.latestMerit.session} · List {program.latestMerit.listNumber}
                      </span>
                    ) : null}
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 text-right align-top dark:border-white/[0.07]">
                    <span className="font-mono text-[11px] text-ink">
                      {program.semesterFee !== null ? formatCompactPkr(program.semesterFee) : "—"}
                    </span>
                    {program.admissionFee !== null ? (
                      <span className="mt-1 block text-[10px] text-body">
                        + {formatCompactPkr(program.admissionFee)} one-time
                      </span>
                    ) : null}
                  </td>
                </tr>
              )),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ProgrammeComparison;
