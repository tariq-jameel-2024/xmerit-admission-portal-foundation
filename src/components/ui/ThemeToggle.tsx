"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "@/lib/format";

const THEME_EVENT = "xmerit-theme-change";

function readTheme(): "light" | "dark" {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function applyTheme(theme: "light" | "dark") {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
  try {
    localStorage.setItem("xmerit-theme", theme);
  } catch {
    // Ignore storage failures.
  }
  window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme } }));
}

/**
 * Tactile segmented hardware theme toggle (Light Paper / Matte Charcoal).
 */
export function ThemeToggle({ className }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const sync = () => setIsDark(readTheme() === "dark");
    sync();
    setMounted(true);

    const onTheme = () => sync();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "xmerit-theme") sync();
    };
    window.addEventListener(THEME_EVENT, onTheme);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(THEME_EVENT, onTheme);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  function setTheme(next: "light" | "dark") {
    setIsDark(next === "dark");
    applyTheme(next);
  }

  const themeIsDark = mounted ? isDark : false;

  return (
    <div
      role="group"
      aria-label="Color theme"
      className={cn(
        "inline-flex h-8 shrink-0 items-center rounded-[7px] border border-[#DCDFE4] bg-[#EFEFEF] p-0.5 dark:border-[#2E3238] dark:bg-[#202327]",
        className,
      )}
    >
      <button
        type="button"
        aria-label="Light mode"
        aria-pressed={!themeIsDark}
        onClick={() => setTheme("light")}
        className={cn(
          "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-all duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#DC2626]",
          !themeIsDark
            ? "bg-white text-[#0B0D10] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
            : "text-[#9CA3AF] hover:text-[#F9FAFB]",
        )}
      >
        <Sun className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
      <button
        type="button"
        aria-label="Dark mode"
        aria-pressed={themeIsDark}
        onClick={() => setTheme("dark")}
        className={cn(
          "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-all duration-150",
          "focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#EF4444]",
          themeIsDark
            ? "border border-white/10 bg-[#111214] text-[#F9FAFB] shadow-[0_1px_2px_rgba(0,0,0,0.3)]"
            : "text-[#5A6270] hover:text-[#0B0D10]",
        )}
      >
        <Moon className="h-3.5 w-3.5" strokeWidth={1.8} />
      </button>
    </div>
  );
}

export default ThemeToggle;
