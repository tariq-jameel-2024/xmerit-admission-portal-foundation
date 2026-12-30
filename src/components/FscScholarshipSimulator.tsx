"use client";

import { useMemo, useState } from "react";
import { Calculator, Sparkles } from "lucide-react";

import { cn, formatPkr } from "@/lib/format";
import type { FscGroup } from "@/data/kpk-fsc-colleges";

type Mode = "MATRIC_FOR_1ST_YEAR" | "PART1_FOR_2ND_YEAR";

export function FscScholarshipSimulator({ group }: { group: FscGroup }) {
  const [mode, setMode] = useState<Mode>("MATRIC_FOR_1ST_YEAR");
  const [obtained, setObtained] = useState("1020");
  const [total, setTotal] = useState("1200");

  // keep defaults sensible when switching
  function switchMode(next: Mode) {
    setMode(next);
    if (next === "MATRIC_FOR_1ST_YEAR") {
      setObtained("1020");
      setTotal("1200");
    } else {
      const t = group.part1Marks >= 600 ? 600 : 550;
      setObtained(String(Math.round(t * 0.85)));
      setTotal(String(t));
    }
  }

  const result = useMemo(() => {
    const o = Number(obtained);
    const t = Number(total);
    const pct = t > 0 && o >= 0 && o <= t ? (o / t) * 100 : null;
    const tiers = mode === "MATRIC_FOR_1ST_YEAR" ? group.matricScholarships : group.part1Scholarships;
    const matched = pct == null ? [] : tiers.filter((tier) => pct >= tier.minPercent).sort((a, b) => b.waiverPercent - a.waiverPercent);
    const best = matched[0] ?? null;
    const base = mode === "MATRIC_FOR_1ST_YEAR" ? group.firstYearFee.totalForYear : group.secondYearFee.totalForYear;
    const waiverAmount = best ? Math.round((base * best.waiverPercent) / 100) : 0;
    const payable = Math.max(0, base - waiverAmount);
    return { pct, best, base, waiverAmount, payable, tiers };
  }, [obtained, total, mode, group]);

  return (
    <section className="bento-card p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Interactive Scholarship Simulator</p>
          <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">Estimate your waiver</h2>
          <p className="mt-1 text-sm text-body">Test waivers using Matric (1st Year) or Part-I marks (2nd Year migration/continuation).</p>
        </div>
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--accent)]/20 bg-[var(--bg-surface)] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)] dark:text-[var(--accent)]">
          <Calculator className="h-4 w-4" strokeWidth={1.8} />
        </span>
      </div>

      <div className="mt-4 inline-flex w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-1 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/70">
        <button type="button" onClick={() => switchMode("MATRIC_FOR_1ST_YEAR")} className={cn("flex-1 rounded-full px-3 py-2 text-[11px] font-semibold transition-colors", mode === "MATRIC_FOR_1ST_YEAR" ? "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]" : "text-body hover:text-ink")}>Matric → 1st Year</button>
        <button type="button" onClick={() => switchMode("PART1_FOR_2ND_YEAR")} className={cn("flex-1 rounded-full px-3 py-2 text-[11px] font-semibold transition-colors", mode === "PART1_FOR_2ND_YEAR" ? "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]" : "text-body hover:text-ink")}>Part-I → 2nd Year</button>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="block">
          <span className="field-label">{mode === "MATRIC_FOR_1ST_YEAR" ? "Matric obtained" : "1st Year (Part-I) obtained"}</span>
          <input type="number" inputMode="numeric" value={obtained} onChange={(e) => setObtained(e.target.value)} className="field-input mt-1.5" />
        </label>
        <label className="block">
          <span className="field-label">Total marks</span>
          <select value={total} onChange={(e) => setTotal(e.target.value)} className="field-input mt-1.5">
            {mode === "MATRIC_FOR_1ST_YEAR" ? (
              <>
                <option value="1200">1200 (KPK BISE / current)</option>
                <option value="1100">1100 (legacy / other board)</option>
              </>
            ) : (
              <>
                <option value="600">600 (Part-I / 1200 scheme)</option>
                <option value="550">550 (legacy Part-I)</option>
              </>
            )}
          </select>
        </label>
      </div>

      <div className="mt-4 rounded-[16px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/60">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-body">Your percentage</p>
            <p className="mt-1 font-mono text-2xl font-bold text-ink tabular-nums">{result.pct == null ? "—" : `${result.pct.toFixed(2)}%`}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] text-body">Best matched waiver</p>
            <p className={cn("mt-1 font-mono text-2xl font-bold tabular-nums", result.best ? "text-[var(--accent)] dark:text-[var(--accent)]" : "text-ink")}>{result.best ? `${result.best.waiverPercent}%` : "0%"}</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[var(--border-hairline)] pt-3 dark:border-[var(--border-hairline)]">
          <div><p className="text-[10px] uppercase tracking-[0.08em] text-body">Base fee</p><p className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">{formatPkr(result.base)}</p></div>
          <div><p className="text-[10px] uppercase tracking-[0.08em] text-body">Waiver</p><p className="mt-1 font-mono text-sm font-semibold text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">-{formatPkr(result.waiverAmount)}</p></div>
          <div><p className="text-[10px] uppercase tracking-[0.08em] text-body">Payable</p><p className="mt-1 font-mono text-sm font-semibold text-ink tabular-nums">{formatPkr(result.payable)}</p></div>
        </div>
        {result.best ? (
          <p className="mt-3 flex items-start gap-2 text-[11px] leading-relaxed text-body"><Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent)] dark:text-[var(--accent)]" strokeWidth={1.8} /><span><span className="font-semibold text-ink">{result.best.label}:</span> {result.best.note ?? "Waiver applies as per college policy and seat availability."}</span></p>
        ) : (
          <p className="mt-3 text-[11px] leading-relaxed text-body">No listed waiver tier matched. You can still apply on open merit/self-finance where available.</p>
        )}
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-semibold text-ink">Waiver tiers ({mode === "MATRIC_FOR_1ST_YEAR" ? "Matric-based" : "Part-I based"})</p>
        <div className="mt-2 space-y-1.5">
          {result.tiers.map((tier) => {
            const active = result.pct != null && result.pct >= tier.minPercent && result.best?.label === tier.label && result.best?.waiverPercent === tier.waiverPercent;
            return (
              <div key={`${tier.label}-${tier.minPercent}-${tier.waiverPercent}`} className={cn("flex items-center justify-between gap-3 rounded-[10px] border px-3 py-2 text-[11px]", active ? "border-[var(--accent)]/25 bg-[var(--bg-surface)] dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)]" : "border-[var(--border-hairline)] bg-white/60 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]")}>
                <span className="text-body"><span className="font-medium text-ink">{tier.label}</span> <span className="text-body/80">({tier.minPercent}%+)</span></span>
                <span className="font-mono font-semibold text-ink tabular-nums">{tier.waiverPercent}%</span>
              </div>
            );
          })}
          {result.tiers.length === 0 ? <p className="text-[11px] text-body">No published waiver tiers for this mode. Confirm with college.</p> : null}
        </div>
      </div>
    </section>
  );
}
