"use client";

import { ArrowRight, Search } from "lucide-react";

import { openAdvisorDrawer } from "@/lib/advisor/events";

const QUICK_HINTS = ["CECOS", "BSCS", "KMU"] as const;

export function HeroSearchTrigger() {
  const openSearch = () => {
    window.dispatchEvent(new Event("xmerit:open-search"));
  };

  return (
    <div className="mt-6 flex h-11 w-full max-w-2xl items-stretch overflow-hidden rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] transition-colors duration-150 hover:border-[#DC2626]/45 dark:border-[#282C32] dark:bg-[#1F2226] dark:hover:border-[#EF4444]/50">
      <button
        type="button"
        onClick={openSearch}
        aria-label="Open search"
        className="group flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-3 px-3.5 text-left transition-colors hover:bg-white dark:hover:bg-[#17191C]"
      >
        <span className="flex min-w-0 flex-1 items-center gap-2.5">
          <Search
            className="h-4 w-4 shrink-0 text-[#5A6270] transition-colors group-hover:text-[#DC2626] dark:text-[#9CA3AF] dark:group-hover:text-[#EF4444]"
            strokeWidth={1.8}
          />
          <span className="min-w-0 flex-1 truncate text-[13px] text-[#5A6270] dark:text-[#9CA3AF] sm:text-sm">
            Search 30+ KPK universities, BS colleges, fields, or semester fees...
          </span>
        </span>

        <span className="hidden shrink-0 items-center gap-1.5 md:flex">
          {QUICK_HINTS.map((hint) => (
            <span
              key={hint}
              className="inline-flex items-center rounded-[4px] border border-[#E2E4E8] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#5A6270] transition-colors group-hover:border-[#C6CAD2] group-hover:text-[#0B0D10] dark:border-[#32363E] dark:bg-[#17191C] dark:text-[#9CA3AF] dark:group-hover:text-[#F9FAFB]"
            >
              {hint}
            </span>
          ))}
          <kbd className="inline-flex items-center rounded-[4px] border border-[#D1D5DB] bg-[#F0F1F3] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#1F242D] dark:border-[#3A3F47] dark:bg-[#111214] dark:text-[#E5E7EB]">
            Ctrl K
          </kbd>
        </span>
      </button>

      <button
        type="button"
        onClick={() => openAdvisorDrawer({ source: "search" })}
        title="Ask xMerit Advisor (Ctrl+J)"
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 border-l border-[#E2E4E8] bg-white px-3 text-[12px] font-semibold text-[#0B0D10] transition-colors hover:bg-[#FEF2F2] hover:text-[#DC2626] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#F9FAFB] dark:hover:bg-[rgba(239,68,68,0.10)] dark:hover:text-[#EF4444] sm:px-3.5"
      >
        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[1px] bg-[#DC2626] dark:bg-[#EF4444]" />
        <span className="whitespace-nowrap">Ask Advisor</span>
        <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.9} />
      </button>
    </div>
  );
}
