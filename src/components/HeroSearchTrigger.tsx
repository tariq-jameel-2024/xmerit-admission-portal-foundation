"use client";

import { Search } from "lucide-react";

const QUICK_HINTS = ["CECOS", "BSCS", "KMU"] as const;

export function HeroSearchTrigger() {
  const openSearch = () => {
    window.dispatchEvent(new Event("xmerit:open-search"));
  };

  return (
    <button
      type="button"
      onClick={openSearch}
      aria-label="Open search"
      className="group mt-6 flex h-11 w-full max-w-2xl cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] px-3.5 text-left transition-colors duration-150 hover:border-[#DC2626]/45 hover:bg-white dark:border-[#282C32] dark:bg-[#1F2226] dark:hover:border-[#EF4444]/50 dark:hover:bg-[#17191C]"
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
  );
}
