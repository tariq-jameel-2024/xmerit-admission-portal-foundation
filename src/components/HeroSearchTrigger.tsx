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
      className="group mt-6 flex h-12 w-full max-w-2xl cursor-pointer items-center justify-between gap-3 rounded-2xl border border-[var(--border-hairline)] bg-white/75 px-4 text-left shadow-[0_1px_2px_rgba(20,23,22,0.04)] backdrop-blur-sm transition-all duration-200 hover:border-[var(--accent)]/45 hover:bg-white dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:border-[var(--accent)]/50 dark:hover:bg-[var(--bg-surface)]"
    >
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <Search
          className="h-4 w-4 shrink-0 text-body transition-colors group-hover:text-[var(--accent)] dark:group-hover:text-[var(--accent)]"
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
            className="inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.01em] text-body transition-colors group-hover:border-[var(--accent)]/20 group-hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:group-hover:border-[var(--accent)]/25 dark:group-hover:text-[var(--text-ink)]"
          >
            {hint}
          </span>
        ))}
      </span>
    </button>
  );
}
