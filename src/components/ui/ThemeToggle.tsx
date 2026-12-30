"use client";

import { AnimatePresence, motion } from "framer-motion";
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

  function toggle() {
    const next = readTheme() === "dark" ? "light" : "dark";
    setIsDark(next === "dark");
    applyTheme(next);
  }

  // Avoid hydration mismatch by rendering a stable, same-size placeholder until mounted.
  const themeIsDark = mounted ? isDark : false;

  return (
    <button
      type="button"
      aria-label={themeIsDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={themeIsDark}
      onClick={toggle}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors duration-200",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]",
        themeIsDark
          ? "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-ink)] hover:border-[var(--accent)]/50 hover:bg-[var(--bg-surface)]"
          : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[#D97706] hover:border-[var(--accent)]/45 hover:bg-[var(--bg-surface)] hover:text-[var(--accent)]",
        className,
      )}
    >
      <span className="sr-only">{themeIsDark ? "Dark mode" : "Light mode"}</span>
      <AnimatePresence mode="wait" initial={false}>
        {themeIsDark ? (
          <motion.span
            key="moon"
            initial={{ opacity: 0, rotate: -35, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 35, scale: 0.6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
            aria-hidden="true"
          >
            <Moon className="h-[15px] w-[15px]" strokeWidth={1.75} />
          </motion.span>
        ) : (
          <motion.span
            key="sun"
            initial={{ opacity: 0, rotate: 35, scale: 0.6 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: -35, scale: 0.6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="flex items-center justify-center"
            aria-hidden="true"
          >
            <Sun className="h-[15px] w-[15px]" strokeWidth={1.75} />
          </motion.span>
        )}
      </AnimatePresence>
    </button>
  );
}

export default ThemeToggle;
