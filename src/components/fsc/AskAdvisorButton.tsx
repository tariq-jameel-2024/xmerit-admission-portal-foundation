"use client";

import { MessageCircle } from "lucide-react";

import { openAdvisorDrawer } from "@/lib/advisor/events";
import type { AdvisorPrefillContext } from "@/lib/advisor/types";
import { cn } from "@/lib/format";

export function AskAdvisorButton({
  prefill,
  className,
  label = "Ask xMerit Advisor",
}: {
  prefill: AdvisorPrefillContext;
  className?: string;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => openAdvisorDrawer(prefill)}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-[#0B0D10]/25 hover:bg-[#F6F6F4] dark:border-[#3A3F47] dark:bg-[#1F2226] dark:text-[#F9FAFB] dark:hover:border-white/20 dark:hover:bg-[#25282D]",
        className,
      )}
    >
      <MessageCircle className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.8} />
      {label}
    </button>
  );
}
