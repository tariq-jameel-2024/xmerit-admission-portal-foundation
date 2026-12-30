"use client";

import { ArrowRight } from "lucide-react";

import { openAdvisorDrawer } from "@/lib/advisor/events";
import type { AdvisorPrefillContext } from "@/lib/advisor/types";
import { cn } from "@/lib/format";

export function InstituteAdvisorTrigger({
  prefill,
  label = "Analyze options in Advisor",
  className,
}: {
  prefill: AdvisorPrefillContext;
  label?: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openAdvisorDrawer(prefill)}
      className={cn(
        "inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-[#DCDFE4] bg-[#F8F9FA] px-4 py-2.5 text-[12.5px] font-semibold text-[#0B0D10] transition-colors hover:border-[#DC2626] dark:border-[#2E3238] dark:bg-[#1E2024] dark:text-[#F9FAFB] dark:hover:border-[#EF4444]",
        className,
      )}
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[1px] bg-[#DC2626] dark:bg-[#EF4444]" />
      <span>{label}</span>
      <ArrowRight className="h-3.5 w-3.5" strokeWidth={2} />
    </button>
  );
}
