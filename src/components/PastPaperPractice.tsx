"use client";

import { useState } from "react";
import { CheckCircle2, ChevronDown, XCircle } from "lucide-react";

import type { PastPaperSampleMcq } from "@/data/kpk-past-papers";
import { cn } from "@/lib/format";

export function PastPaperPractice({ mcqs }: { mcqs: readonly PastPaperSampleMcq[] }) {
  const [selected, setSelected] = useState<Record<number, number | null>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  return (
    <div className="space-y-3">
      {mcqs.map((m, idx) => {
        const pick = selected[idx] ?? null;
        const show = revealed[idx] ?? false;
        return (
          <div key={idx} className="rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[13px] font-medium leading-relaxed text-ink">
                <span className="mr-2 font-mono text-[11px] text-[#DC2626] dark:text-[#EF4444]">Q{idx + 1}.</span>
                {m.question}
              </p>
              <span className="shrink-0 rounded-[5px] border border-[#E2E4E8] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-body dark:border-[#282C32]">{m.subject}</span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {m.options.map((opt, oi) => {
                const isAnswer = oi === m.answerIndex;
                const isPick = pick === oi;
                return (
                  <button
                    key={oi}
                    type="button"
                    onClick={() => {
                      setSelected((p) => ({ ...p, [idx]: oi }));
                      setRevealed((p) => ({ ...p, [idx]: true }));
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-[8px] border px-3 py-2 text-left text-[12px] transition-colors",
                      show && isAnswer
                        ? "border-[#86EFAC] bg-[#F0FDF4] text-[#166534] dark:border-[#14532D] dark:bg-[#052e16]/30 dark:text-[#86EFAC]"
                        : show && isPick && !isAnswer
                          ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]"
                          : "border-[#E2E4E8] bg-[#FAFAFA] text-body hover:border-[#DC2626]/30 hover:text-ink dark:border-[#282C32] dark:bg-[#111214] dark:hover:border-[#DC2626]/30",
                    )}
                  >
                    <span className="font-mono text-[10px] font-semibold">{String.fromCharCode(65 + oi)}.</span>
                    <span className="flex-1">{opt}</span>
                    {show && isAnswer ? <CheckCircle2 className="h-3.5 w-3.5 shrink-0" /> : null}
                    {show && isPick && !isAnswer ? <XCircle className="h-3.5 w-3.5 shrink-0" /> : null}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 flex items-center justify-between gap-3">
              <button type="button" onClick={() => setRevealed((p) => ({ ...p, [idx]: !show }))} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]">
                {show ? "Hide explanation" : "Reveal answer & explanation"}
                <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", show && "rotate-180")} />
              </button>
              {pick != null ? <span className="font-mono text-[10px] text-body">Your answer: {String.fromCharCode(65 + pick)}</span> : null}
            </div>
            {show ? (
              <div className="mt-2 rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2 text-[12px] leading-relaxed text-body dark:border-[#282C32] dark:bg-[#1A1C1F]">
                <span className="font-semibold text-ink">Correct: {String.fromCharCode(65 + m.answerIndex)}.</span> {m.explanation}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
