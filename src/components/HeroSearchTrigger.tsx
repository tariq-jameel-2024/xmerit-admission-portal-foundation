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
      className="group mt-6 flex h-12 w-full max-w-2xl cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[#161A18]/[0.12] bg-white/75 px-4 text-left shadow-[0_1px_2px_rgba(20,23,22,0.04)] backdrop-blur-sm transition-all duration-200 hover:border-[#109868]/45 hover:bg-white dark:border-[#2C3034] dark:bg-[#1A1C1E] dark:hover:border-[#15A374]/50 dark:hover:bg-[#222528]"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <Search
          className="h-4 w-4 shrink-0 text-body transition-colors group-hover:text-[#0E7C5B] dark:group-hover:text-[#15A374]"
          strokeWidth={1.8}
        />
        <span className="min-w-0 flex-1 truncate text-[13px] text-body/85 sm:text-sm">
          Search 30 KPK universities, BS colleges, fields, or semester fees...
        </span>
      </span>

      <span className="hidden shrink-0 items-center gap-1.5 md:flex">
        {QUICK_HINTS.map((hint) => (
          <span
            key={hint}
            className="inline-flex items-center rounded-full border border-[#161A18]/[0.08] bg-[#F2F3EF]/90 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.01em] text-body transition-colors group-hover:border-[#109868]/20 group-hover:text-ink dark:border-[#3A3F44] dark:bg-[#222528] dark:text-[#B7BFC7] dark:group-hover:border-[#15A374]/25 dark:group-hover:text-[#F3F4F6]"
          >
            {hint}
          </span>
        ))}
      </span>
    </button>
  );
}
