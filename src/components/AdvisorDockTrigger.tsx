"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { ADVISOR_STATE_EVENT, openAdvisorDrawer } from "@/lib/advisor/events";

/**
 * Precision bottom-right architectural dock trigger for the xMerit Admissions Advisor.
 * Automatically hides when AdvisorDrawer is open, on /admin routes, or when printing.
 */
export function AdvisorDockTrigger() {
  const pathname = usePathname() ?? "/";
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onState = (e: Event) => {
      const detail = (e as CustomEvent<{ open?: boolean }>).detail;
      setDrawerOpen(Boolean(detail?.open));
    };
    window.addEventListener(ADVISOR_STATE_EVENT, onState);
    return () => window.removeEventListener(ADVISOR_STATE_EVENT, onState);
  }, []);

  if (pathname.startsWith("/admin") || drawerOpen) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 print:hidden">
      <button
        type="button"
        onClick={() => openAdvisorDrawer({ source: "navbar" })}
        aria-label="Ask xMerit Advisor (Ctrl+J)"
        title="Ask xMerit Advisor (Ctrl+J)"
        className="flex h-10 cursor-pointer items-center gap-2.5 rounded-[8px] border border-black bg-[#0B0D10] px-3.5 text-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition-all duration-200 hover:bg-[#1A1D24] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EF4444] dark:border-[#32363E] dark:bg-[#1A1D21] dark:text-[#F9FAFB] dark:shadow-[0_10px_28px_rgba(0,0,0,0.55)] dark:hover:bg-[#22262B]"
      >
        <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#EF4444]" />
        <span className="text-[12.5px] font-medium tracking-[-0.01em] whitespace-nowrap">
          Ask Advisor
        </span>
        <kbd className="hidden border-l border-white/15 pl-2 font-mono text-[10px] text-white/55 dark:text-[#9CA3AF] sm:inline-flex">
          Ctrl J
        </kbd>
      </button>
    </div>
  );
}
