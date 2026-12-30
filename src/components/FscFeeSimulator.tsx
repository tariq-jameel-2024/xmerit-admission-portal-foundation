"use client";

import { useMemo, useState } from "react";

import type { FscGroup } from "@/data/kpk-fsc-colleges";
import { cn, formatPkr } from "@/lib/format";

type Basis = "MATRIC" | "HSSC_PART_I";

export function FscFeeSimulator({ group }: { group: FscGroup }) {
  const [basis, setBasis] = useState<Basis>("MATRIC");
  const [percent, setPercent] = useState<number>(85);

  function switchBasis(next: Basis) {
    setBasis(next);
    setPercent(next === "MATRIC" ? 85 : 80);
  }

  const result = useMemo(() => {
    const pool = basis === "MATRIC" ? group.matricScholarships : group.part1Scholarships;
    const applicable = [...pool]
      .filter((s) => percent >= s.minPercent)
      .sort((a, b) => b.waiverPercent - a.waiverPercent || b.minPercent - a.minPercent);
    const best = applicable[0] ?? null;
    const waiver = best?.waiverPercent ?? 0;
    const year1Tuition = group.firstYearFee.annualTuition;
    const year2Tuition = group.secondYearFee.annualTuition;
    const year1Discount = basis === "MATRIC" ? Math.round((year1Tuition * waiver) / 100) : 0;
    const year2Discount = basis === "HSSC_PART_I" ? Math.round((year2Tuition * waiver) / 100) : 0;
    const year1Net = group.firstYearFee.totalForYear - year1Discount;
    const year2Net = group.secondYearFee.totalForYear - year2Discount;
    return { best, waiver, year1Discount, year2Discount, year1Net, year2Net, twoYearNet: year1Net + year2Net, applicable };
  }, [group, basis, percent]);

  return (
    <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-4 dark:border-[#282C32] dark:bg-[#111214]/60 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Interactive Scholarship Simulator</p>
          <p className="mt-1 text-xs leading-relaxed text-body">Test waivers using <span className="font-medium text-ink">Matric marks</span> (1st Year) or <span className="font-medium text-ink">1st Year Part-I marks</span> (2nd Year).</p>
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => switchBasis("MATRIC")} className={cn("rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold transition-all", basis === "MATRIC" ? "border-[#DC2626] bg-[#DC2626] text-white dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white" : "border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#17191C]")}>Matric % (1st Year)</button>
          <button type="button" onClick={() => switchBasis("HSSC_PART_I")} className={cn("rounded-[5px] border px-3 py-1.5 text-[11px] font-semibold transition-all", basis === "HSSC_PART_I" ? "border-[#DC2626] bg-[#DC2626] text-white dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white" : "border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#17191C]")}>Part-I % (2nd Year)</button>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <label className="field-label" htmlFor="fsc-sim-percent">{basis === "MATRIC" ? "Matric percentage" : "HSSC Part-I percentage"}</label>
          <div className="mt-2 flex items-center gap-3">
            <input id="fsc-sim-percent" type="range" min={40} max={100} step={0.5} value={percent} onChange={(e) => setPercent(Number(e.target.value))} className="w-full accent-[#DC2626]" />
            <span className="w-16 rounded-[10px] border border-[#E2E4E8] bg-white px-2 py-1.5 text-center font-mono text-sm font-bold text-ink tabular-nums dark:border-[#282C32] dark:bg-[#17191C]">{percent.toFixed(1)}%</span>
          </div>
          <p className="mt-2 text-[11px] text-body">
            {result.best ? (
              <>Best match: <span className="font-semibold text-[#DC2626] dark:text-[#EF4444]">{result.best.label}</span> ({result.best.waiverPercent}% tuition waiver).</>
            ) : (
              <>No automatic waiver matched at {percent.toFixed(1)}%. Try a higher percentage or check need-based concessions.</>
            )}
          </p>
          {result.applicable.length > 1 && (
            <p className="mt-1 text-[10px] text-body">Also qualifies: {result.applicable.slice(1).map((s) => s.label).join("; ")}</p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-[8px] border border-[#E2E4E8] bg-white p-3 dark:border-[#282C32] dark:bg-[#17191C]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-body">1st Year Net</p>
            <p className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(result.year1Net)}</p>
            <p className="mt-0.5 text-[10px] text-[#DC2626] dark:text-[#EF4444]">{result.year1Discount > 0 ? `- ${formatPkr(result.year1Discount)}` : "No 1st-yr waiver"}</p>
          </div>
          <div className="rounded-[8px] border border-[#E2E4E8] bg-white p-3 dark:border-[#282C32] dark:bg-[#17191C]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-body">2nd Year Net</p>
            <p className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(result.year2Net)}</p>
            <p className="mt-0.5 text-[10px] text-[#DC2626] dark:text-[#EF4444]">{result.year2Discount > 0 ? `- ${formatPkr(result.year2Discount)}` : "No 2nd-yr waiver"}</p>
          </div>
          <div className="rounded-[8px] border border-[#DC2626]/20 bg-[#FEF2F2]/60 p-3 dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.08]">
            <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-body">2-Year Net</p>
            <p className="mt-1 font-mono text-sm font-bold text-[#DC2626] tabular-nums dark:text-[#EF4444]">{formatPkr(result.twoYearNet)}</p>
            <p className="mt-0.5 text-[10px] text-body">After selected waiver</p>
          </div>
        </div>
      </div>
      <p className="mt-3 text-[10px] leading-relaxed text-body">Simulation is indicative. Waivers apply to tuition components as published by the college; admission/security/BISE dues may remain payable. Confirm on the official portal.</p>
    </div>
  );
}
