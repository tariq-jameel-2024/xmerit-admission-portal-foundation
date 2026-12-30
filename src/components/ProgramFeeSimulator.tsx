"use client";

import { useMemo, useState } from "react";

import { cn, formatPkr } from "@/lib/format";
import type { ScholarshipRecord } from "@/lib/types";

interface Option {
  key: string;
  label: string;
  waiverPct: number;
  note: string;
}

function buildOptions(scholarships: readonly ScholarshipRecord[]): Option[] {
  const options: Option[] = [
    { key: "standard", label: "Standard fee", waiverPct: 0, note: "No scholarship applied." },
  ];

  const waivers = new Set<number>();
  for (const s of scholarships) {
    if (s.waiverPercentage > 0 && s.waiverPercentage < 100) waivers.add(s.waiverPercentage);
  }
  // Add common FSc tiers if the institute has merit waivers in that neighborhood
  const hasMerit = scholarships.some((s) => s.minFscPercentage != null && s.applicableGender === "ANY");
  if (hasMerit) {
    for (const pct of [25, 50, 75, 100]) {
      if (waivers.has(pct)) {
        const s = scholarships.find((x) => x.waiverPercentage === pct && x.applicableGender === "ANY" && x.minFscPercentage != null);
        options.push({
          key: `merit-${pct}`,
          label: s?.minFscPercentage ? `${s.minFscPercentage}%+ FSc waiver` : `${pct}% waiver`,
          waiverPct: pct,
          note: s?.title ?? `${pct}% tuition waiver.`,
        });
      }
    }
    // ensure we also show 70/80/90 style tiers if present
    for (const pct of Array.from(waivers).sort((a, b) => a - b)) {
      if ([25, 50, 75, 100].includes(pct)) continue;
      const s = scholarships.find((x) => x.waiverPercentage === pct && x.applicableGender === "ANY");
      if (s) {
        options.push({
          key: `merit-${pct}`,
          label: s.minFscPercentage ? `${s.minFscPercentage}%+ FSc waiver` : `${pct}% waiver`,
          waiverPct: pct,
          note: s.title,
        });
      }
    }
  }

  // Female / need aid
  const female = scholarships.find((s) => s.applicableGender === "FEMALE");
  if (female) {
    options.push({
      key: "female",
      label: "Female / need aid",
      waiverPct: female.waiverPercentage,
      note: female.title,
    });
  } else {
    const need = scholarships.find((s) => /need|ehsaas|hafiz|kinship|alumni/i.test(s.title) && s.applicableGender === "ANY" && (s.minFscPercentage == null || s.waiverPercentage >= 100));
    if (need) {
      options.push({ key: "need", label: "Need / support aid", waiverPct: need.waiverPercentage, note: need.title });
    }
  }

  // de-dup by label+waiver
  const seen = new Set<string>();
  return options.filter((o) => {
    const k = `${o.label}|${o.waiverPct}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

export function ProgramFeeSimulator({
  semesterFee,
  admissionFee,
  scholarships,
}: {
  semesterFee: number;
  admissionFee: number;
  scholarships: readonly ScholarshipRecord[];
}) {
  const options = useMemo(() => buildOptions(scholarships), [scholarships]);
  const [active, setActive] = useState(options[0]?.key ?? "standard");
  const selected = options.find((o) => o.key === active) ?? options[0]!;

  const discountedTuition = Math.max(0, Math.round(semesterFee * (1 - selected.waiverPct / 100)));
  const firstSem = discountedTuition + admissionFee;
  const saving = semesterFee - discountedTuition;

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o.key}
            type="button"
            onClick={() => setActive(o.key)}
            className={cn(
              "rounded-full px-3.5 py-2 text-[11px] font-semibold transition-colors",
              active === o.key
                ? "bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                : "border border-[var(--border-hairline)] bg-transparent text-body hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">Per-semester tuition</p>
          <p className="mt-1.5 font-mono text-xl font-bold tracking-[-0.02em] text-ink numeric">{formatPkr(discountedTuition)}</p>
          {saving > 0 ? <p className="mt-1 text-[11px] text-[var(--accent)] dark:text-[var(--accent)]">Save {formatPkr(saving)} / semester</p> : <p className="mt-1 text-[11px] text-body">Full tuition</p>}
        </div>
        <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">1st semester total</p>
          <p className="mt-1.5 font-mono text-xl font-bold tracking-[-0.02em] text-ink numeric">{formatPkr(firstSem)}</p>
          <p className="mt-1 text-[11px] text-body">Tuition + admission fee</p>
        </div>
        <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
          <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-body">Waiver applied</p>
          <p className="mt-1.5 font-mono text-xl font-bold tracking-[-0.02em] text-ink numeric">{selected.waiverPct}%</p>
          <p className="mt-1 text-[11px] text-body">On tuition fee</p>
        </div>
      </div>

      <p className="mt-3 text-[11px] leading-relaxed text-body">{selected.note} Final eligibility and amounts are confirmed by the institute.</p>
    </div>
  );
}
