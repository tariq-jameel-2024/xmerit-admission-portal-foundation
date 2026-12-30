"use client";

import { ArrowUpRight, Award, Ban, Banknote, ChevronDown, Info, Plus, TrendingUp, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { SaveToPlanButton } from "@/components/SaveToPlanButton";
import { BandBadge } from "@/components/ui/BandBadge";
import { cn, formatPkr, formatSigned, slugifyProgram } from "@/lib/format";
import type { ProgramEvaluation } from "@/lib/merit-engine";

const SECTOR_LABELS: Record<ProgramEvaluation["sector"], string> = {
  PUBLIC: "Public",
  PRIVATE: "Private",
  SEMI_GOVT: "Semi-Government",
};

function formulaLabel(evaluation: ProgramEvaluation): string {
  const { weights } = evaluation.breakdown;
  if (weights.test === 0 && weights.matric === 0) {
    return `${Math.round(weights.inter)}% FSc — direct merit, no entry test`;
  }
  const parts: string[] = [];
  if (weights.matric > 0) parts.push(`${Math.round(weights.matric)}% Matric`);
  if (weights.inter > 0) parts.push(`${Math.round(weights.inter)}% FSc`);
  if (weights.test > 0) parts.push(`${Math.round(weights.test)}% Test`);
  return parts.join(" + ");
}

function hedCollegeLabel(e: ProgramEvaluation): string {
  if (e.instituteType !== "COLLEGE") return "University";
  return e.sector === "SEMI_GOVT" ? "Autonomous College" : "HED College";
}

export interface MeritResultCardProps {
  evaluation: ProgramEvaluation;
  highlight?: boolean;
  showHedNote?: boolean;
  compareSelected?: boolean;
  onToggleCompare?: () => void;
}

export function MeritResultCard({ evaluation, highlight = false, compareSelected = false, onToggleCompare }: MeritResultCardProps) {
  const e = evaluation;
  const [openMath, setOpenMath] = useState(false);
  const bestScholarship = e.scholarships[0];
  const extraScholarships = Math.max(0, e.scholarships.length - 1);
  const diffPositive = (e.diff ?? 0) >= 0;
  const b = e.breakdown;

  const meritMath = e.mode === "COLLEGE"
    ? `FSc (${e.collegeAdjustment.adjustedFscMarks.toFixed(0)} adjusted = ${e.collegeAdjustment.adjustedFscMarks.toFixed(0)}/${/* no total shown directly */""}${b.fscPercentageUsed.toFixed(2)}%) => ${b.aggregate.toFixed(2)}% Direct Merit${e.closingAggregate !== null ? ` vs Closing ${e.closingAggregate.toFixed(2)}% (${formatSigned(e.diff ?? 0)} pts)` : ""}`
    : `Matric (${(b.matricPercentage * b.weights.matric / 100).toFixed(2)}) + FSc (${(b.fscPercentageUsed * b.weights.inter / 100).toFixed(2)}) + Test (${(b.contributions.test).toFixed(2)}) = ${b.aggregate.toFixed(2)}%${e.closingAggregate !== null ? ` vs Closing ${e.closingAggregate.toFixed(2)}% (${formatSigned(e.diff ?? 0)} pts)` : ""}`;

  return (
    <article
      className={cn(
        "rounded-[28px] border border-[var(--border-hairline)] bg-white/72 p-4 shadow-sm transition-shadow duration-300 hover:shadow-[0_1px_2px_rgba(20,23,22,0.04)] sm:p-5 dark:border-white/[0.09] dark:bg-[var(--bg-surface)]",
        highlight && "ring-1 ring-[var(--accent)]/25",
        compareSelected && "ring-2 ring-[var(--accent)]/40",
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <Link href={`/institutes/${e.instituteSlug}`} className={cn(
              "pill px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] transition-colors hover:opacity-90",
              e.instituteType === "COLLEGE"
                ? "border border-[#8F4912]/15 bg-[#F7E8D8]/70 text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
                : "bg-[var(--bg-surface)] text-[var(--accent)]",
            )}>
              {hedCollegeLabel(e)}
            </Link>
            <Link href={`/institutes/${e.instituteSlug}`} className="text-xs font-semibold text-body hover:text-ink transition-colors">{e.instituteShortName}</Link>
            <span className="text-[11px] font-medium text-body/70">· {e.district}</span>
            <span className="text-[11px] font-medium text-body/70">· {SECTOR_LABELS[e.sector]}</span>
          </div>
          <h3 className="mt-2 text-lg font-bold leading-tight tracking-[-0.02em] text-ink">
            <Link href={`/institutes/${e.instituteSlug}/programs/${slugifyProgram(e.programName)}`} className="hover:text-[var(--accent)] transition-colors dark:hover:text-[#34D399]">
              {e.programName}
            </Link>
          </h3>
          <p className="mt-1 text-xs font-medium text-body">
            <Link href={`/fields?category=${encodeURIComponent(e.category)}`} className="hover:text-ink underline decoration-[var(--text-ink)]/15 underline-offset-2 dark:decoration-white/15">{e.category}</Link>
            {" · "}{e.durationYears} years · {formulaLabel(e)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <div className="font-mono text-[28px] font-semibold leading-none tracking-[-0.03em] text-ink numeric">
            {e.aggregate.toFixed(2)}
            <span className="ml-0.5 text-base font-medium text-body">%</span>
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-body">Your aggregate</p>
          <div className="flex flex-wrap items-center justify-end gap-1.5">
            {onToggleCompare ? (
              <button type="button" onClick={onToggleCompare} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors", compareSelected ? "border-[var(--accent)] bg-[var(--bg-surface)] text-[var(--accent)] dark:border-[var(--accent)] dark:bg-[var(--bg-surface)] dark:text-[#34D399]" : "border-[var(--border-hairline)] text-body hover:text-ink dark:border-[var(--border-hairline)]")}>
                <Plus className={cn("h-3 w-3", compareSelected && "rotate-45")} /> {compareSelected ? "Added" : "Compare +"}
              </button>
            ) : null}
            <SaveToPlanButton
              compact
              item={{
                id: `bs:${e.programId}`,
                kind: "BS_PROGRAM",
                title: e.programName,
                instituteName: e.instituteName,
                instituteShortName: e.instituteShortName,
                instituteSlug: e.instituteSlug,
                detailHref: `/institutes/${e.instituteSlug}/programs/${slugifyProgram(e.programName)}`,
                officialUrl: e.applyUrl,
                district: e.district,
                yourMerit: e.aggregate,
                closingMerit: e.closingAggregate,
                closingLabel: e.closingYear ? `${e.closingSession ?? e.closingYear}${e.closingListNumber ? ` · List ${e.closingListNumber}` : ""}` : undefined,
                chanceLabel: e.band === "SAFE_MATCH" ? "Safe Match" : e.band === "COMPETITIVE" ? "Competitive" : e.band === "LOW_CHANCE" ? "Low Chance" : e.status === "INELIGIBLE" ? "Ineligible" : "Not Rated",
                quotaLabel: (e as unknown as { quotaLabel?: string | null }).quotaLabel ?? null,
                semesterFee: e.semesterFee,
                originalFeeLabel: e.semesterFee != null ? `PKR ${e.semesterFee.toLocaleString("en-PK")} / semester` : "Not published",
                waiverPercent: e.bestWaiverPercentage || null,
                netFee: e.estimatedFeeAfterWaiver,
                netFeeLabel: e.estimatedFeeAfterWaiver != null ? `PKR ${e.estimatedFeeAfterWaiver.toLocaleString("en-PK")} / semester` : undefined,
                hostel: null,
                notes: e.requiredTestLabel ? `Test: ${e.requiredTestLabel}` : undefined,
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {e.band ? (
          <BandBadge band={e.band} size="sm" />
        ) : e.status === "INELIGIBLE" ? (
          <span className="pill shrink-0 gap-1.5 bg-[#FDE8E4] px-2.5 py-1 text-[11px] font-bold text-[#9B2C1F] ring-1 ring-inset ring-[#E36414]/20" title="This programme is not eligible for your profile — see the notes below.">
            <Ban className="h-3.5 w-3.5" strokeWidth={2.4} />
            Ineligible
          </span>
        ) : e.status === "UNRATED" ? (
          <span className="pill shrink-0 gap-1.5 bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] font-bold text-[var(--text-muted)] ring-1 ring-inset ring-[var(--text-muted)]/10">No closing merit published</span>
        ) : null}
        {e.closingAggregate !== null ? (
          <span className="pill bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-body ring-1 ring-inset ring-[var(--text-ink)]/5 dark:bg-white/[0.03]">
            Closing {(((e as unknown as { quotaAdjusted?: boolean; effectiveClosingAggregate?: number | null }).quotaAdjusted && (e as unknown as { effectiveClosingAggregate?: number | null }).effectiveClosingAggregate != null)
              ? (e as unknown as { effectiveClosingAggregate: number }).effectiveClosingAggregate
              : e.closingAggregate).toFixed(2)}%{(e as unknown as { quotaAdjusted?: boolean }).quotaAdjusted ? " (quota adj.)" : ""}{e.closingYear ? ` · ${e.closingSession ?? e.closingYear}` : ""}{e.closingListNumber ? ` · List ${e.closingListNumber}` : ""}
          </span>
        ) : null}
        {e.diff !== null ? (
          <span className={cn("pill px-2.5 py-1 text-[11px] font-bold", diffPositive ? "bg-[var(--bg-surface)] text-[var(--accent)]" : "bg-[#FBE5CE] text-[#9A4D14]")}>
            {formatSigned(e.diff)} pts vs closing
          </span>
        ) : null}
        {(e as unknown as { quotaAdjusted?: boolean; quotaLabel?: string }).quotaAdjusted ? (
          <span className="pill bg-[#F7E8D8]/80 px-2.5 py-1 text-[11px] font-bold text-[#8F4912] ring-1 ring-inset ring-[#8F4912]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8] dark:ring-[#F3E6C8]/15" title={(e as unknown as { quotaLabel?: string }).quotaLabel || "Quota-adjusted closing benchmark"}>
            Quota Adjusted
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="pill bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-body ring-1 ring-inset ring-[var(--text-ink)]/5 dark:bg-white/[0.03]">Matric {e.breakdown.contributions.matric.toFixed(2)}</span>
        <span className="pill bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-body ring-1 ring-inset ring-[var(--text-ink)]/5 dark:bg-white/[0.03]">FSc {e.breakdown.contributions.inter.toFixed(2)}</span>
        {e.breakdown.weights.test > 0 ? (
          <span className="pill bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-body ring-1 ring-inset ring-[var(--text-ink)]/5 dark:bg-white/[0.03]">Test {e.breakdown.contributions.test.toFixed(2)}{e.breakdown.simulated ? " (est.)" : ""}</span>
        ) : null}
        {e.semesterFee !== null ? (
          <span className="pill bg-white/60 px-2.5 py-1 text-[11px] font-semibold text-body ring-1 ring-inset ring-[var(--text-ink)]/5 dark:bg-white/[0.03]">{formatPkr(e.semesterFee)} / semester</span>
        ) : null}
      </div>

      <button type="button" onClick={() => setOpenMath((v) => !v)} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-[var(--accent)] hover:underline dark:text-[#34D399]">
        Exact Merit Math <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", openMath && "rotate-180")} />
      </button>
      {openMath ? (
        <div className="mt-2 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-[11px] leading-relaxed text-body dark:border-white/[0.08] dark:bg-[var(--bg-canvas)]/60">
          {e.mode === "COLLEGE" ? (
            <div className="space-y-1 font-mono tabular-nums">
              <p>FSc obtained: {e.breakdown.fscPercentageRaw.toFixed(2)}% raw</p>
              <p>Adjusted FSc: ({ /* raw marks not stored separately here; show percentages */}{e.collegeAdjustment.adjustedFscMarks.toFixed(0)} adjusted marks / total) = {e.collegeAdjustment.adjustedFscPercentage.toFixed(2)}%</p>
              <p>Hafiz bonus: +{e.collegeAdjustment.hafizBonus} marks · Gap deduction: -{e.collegeAdjustment.gapDeduction} marks</p>
              <p className="font-semibold text-ink">Direct Merit = {e.aggregate.toFixed(2)}%{e.closingAggregate !== null ? ` vs Fall Closing ${e.closingAggregate.toFixed(2)}% (${formatSigned(e.diff ?? 0)} pts)` : ""}</p>
            </div>
          ) : (
            <div className="space-y-1 font-mono tabular-nums">
              <p>Matric: {b.matricPercentage.toFixed(2)}% × {b.weights.matric}% = {b.contributions.matric.toFixed(2)}</p>
              <p>FSc: {b.fscPercentageUsed.toFixed(2)}% × {b.weights.inter}% = {b.contributions.inter.toFixed(2)}</p>
              {b.weights.test > 0 ? <p>Test: {(b.testPercentageUsed ?? 0).toFixed(2)}% × {b.weights.test}% = {b.contributions.test.toFixed(2)}{b.simulated ? " (estimated)" : ""}{e.resolvedTest ? ` [${e.resolvedTest.label} ${e.resolvedTest.obtained}/${e.resolvedTest.total}]` : ""}</p> : <p>Test: not required (0%)</p>}
              <p className="font-semibold text-ink">Aggregate = {b.aggregate.toFixed(2)}%{e.closingAggregate !== null ? ` vs Closing ${e.closingAggregate.toFixed(2)}% (${formatSigned(e.diff ?? 0)} pts)` : ""}</p>
            </div>
          )}
        </div>
      ) : null}

      {e.meritHistory.length > 1 ? (
        <p className="mt-3 flex items-center gap-1.5 text-[11px] font-semibold text-body">
          <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.4} />
          Closing merit trend: {e.meritHistory.map((record) => `${record.year} · ${record.closingAggregate.toFixed(2)}%`).join("  →  ")}
        </p>
      ) : null}

      {bestScholarship ? (
        <div className="mt-4 rounded-[14px] border border-[#8F4912]/15 bg-[#F7E8D8]/60 p-3.5 dark:border-[#F3E6C8]/15 dark:bg-[#2A2418]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#8F4912] dark:text-[#F3E6C8]">
              <Award className="h-3.5 w-3.5" strokeWidth={1.6} />
              Scholarship eligibility
            </span>
            <span className="data-badge border-[#8F4912]/15 text-[#8F4912] dark:border-[#F3E6C8]/15 dark:text-[#F3E6C8]">{bestScholarship.waiverPercentage}% waiver</span>
          </div>
          <p className="mt-1.5 text-sm font-semibold leading-snug text-ink dark:text-[#F3E6C8]">{bestScholarship.title}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-body dark:text-[#F3E6C8]/80">
            <span className="inline-flex items-center gap-1">
              <Banknote className="h-3.5 w-3.5" strokeWidth={1.6} />
              {bestScholarship.estimatedFeeAfterWaiver !== null
                ? <><span className="mono text-ink dark:text-[#F3E6C8]">{formatPkr(bestScholarship.estimatedFeeAfterWaiver)}</span> / semester after waiver</>
                : "Fee on request"}
            </span>
            {bestScholarship.annualSavings !== null && bestScholarship.annualSavings > 0 ? (
              <span>· saves <span className="mono text-ink dark:text-[#F3E6C8]">{formatPkr(bestScholarship.annualSavings)}</span> / year</span>
            ) : null}
          </p>
          {bestScholarship.isNeedBased ? <p className="mt-1 text-[10px] font-medium text-[#8F4912]/90 dark:text-[#F3E6C8]/80">(Subject to need/household verification)</p> : <p className="mt-1 text-[10px] font-medium text-[#8F4912]/90 dark:text-[#F3E6C8]/80">(Automatic merit waiver if criteria met)</p>}
          {extraScholarships > 0 ? <p className="mt-1 text-[11px] text-body dark:text-[#F3E6C8]/75">+{extraScholarships} more eligible tier{extraScholarships > 1 ? "s" : ""}</p> : null}
        </div>
      ) : null}

      {e.blockers.length > 0 ? (
        <ul className="mt-3 space-y-1.5">
          {e.blockers.map((blocker) => (
            <li key={blocker} className="flex items-start gap-1.5 rounded-2xl border border-[#8F4912]/15 bg-[#F7E8D8]/50 px-3 py-2 text-[11px] leading-snug text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]">
              <TriangleAlert className="mt-[1px] h-3.5 w-3.5 shrink-0" strokeWidth={2.4} />
              <span>{blocker}</span>
            </li>
          ))}
        </ul>
      ) : null}

      {e.flags.length > 0 ? (
        <ul className="mt-2 space-y-1">
          {e.flags.map((flag) => (
            <li key={flag} className="flex items-start gap-1.5 text-[11px] font-medium text-body">
              <Info className="mt-[1px] h-3.5 w-3.5 shrink-0" strokeWidth={2.2} />
              <span>{flag}</span>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-body">{e.eligible ? "Eligible on published criteria." : "Not eligible — see reason above."}</p>
        <a href={e.applyUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-bold text-[var(--accent)] transition-colors hover:text-[var(--accent)] dark:text-[#34D399]">
          Apply on official portal
          <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2.6} />
        </a>
      </div>
    </article>
  );
}

export default MeritResultCard;
