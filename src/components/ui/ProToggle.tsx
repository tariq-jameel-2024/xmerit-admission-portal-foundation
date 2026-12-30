"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/format";

type ProToggleVariant = "theme" | "emerald";

export interface ProToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  variant?: ProToggleVariant;
  label?: string;
  description?: string;
  ariaLabel: string;
  className?: string;
  id?: string;
  disabled?: boolean;
}

const SPRING = { type: "spring" as const, stiffness: 500, damping: 30 };

export function ProToggle({
  checked,
  onCheckedChange,
  variant = "emerald",
  label,
  description,
  ariaLabel,
  className,
  id,
  disabled = false,
}: ProToggleProps) {
  const isTheme = variant === "theme";

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <motion.button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.96 }}
        transition={SPRING}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer items-center rounded-full p-[3px] transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-60",
          isTheme
            ? "h-[34px] w-[62px] border border-white/70 bg-white/55 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_8px_20px_rgba(15,23,20,0.08)] dark:border-white/10 dark:bg-white/10"
            : cn(
                "h-[30px] w-[52px] border",
                checked
                  ? "border-[var(--accent)]/30 bg-[var(--accent)] "
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)]/80 dark:border-white/10 dark:bg-white/10",
              ),
        )}
      >
        {isTheme ? (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center justify-between px-2"
            >
              <Sun
                className={cn(
                  "h-3.5 w-3.5 transition-all duration-300",
                  checked ? "scale-75 opacity-35 text-[#EA7A2E]" : "scale-100 opacity-100 text-[#EA7A2E]",
                )}
                strokeWidth={2.2}
              />
              <Moon
                className={cn(
                  "h-3.5 w-3.5 transition-all duration-300",
                  checked ? "scale-100 opacity-100 text-[var(--accent)]" : "scale-75 opacity-35 text-[var(--text-muted)]",
                )}
                strokeWidth={2.2}
              />
            </span>
            <motion.span
              aria-hidden
              layout
              transition={SPRING}
              animate={{ x: checked ? 28 : 0 }}
              className={cn(
                "relative z-10 flex h-[26px] w-[26px] items-center justify-center rounded-full shadow-[0_1px_2px_rgba(20,23,22,0.18)] ring-1 ring-black/5",
                checked ? "bg-[var(--bg-surface)]" : "bg-[#FFFFFF]",
              )}
            >
              <motion.span
                key={checked ? "moon" : "sun"}
                initial={{ scale: 0.6, opacity: 0, rotate: -30 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center justify-center"
              >
                {checked ? (
                  <Moon className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={2.3} />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-[#EA7A2E]" strokeWidth={2.3} />
                )}
              </motion.span>
            </motion.span>
          </>
        ) : (
          <motion.span
            aria-hidden
            layout
            transition={SPRING}
            animate={{ x: checked ? 22 : 0 }}
            className="h-[22px] w-[22px] rounded-full bg-[#FFFFFF] shadow-[0_1px_2px_rgba(20,23,22,0.18)] ring-1 ring-black/5"
          />
        )}
      </motion.button>

      {(label || description) ? (
        <span className="min-w-0">
          {label ? (
            <span className="block text-sm font-semibold leading-tight text-ink">{label}</span>
          ) : null}
          {description ? (
            <span className="mt-0.5 block text-[11px] font-medium leading-snug text-body">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

export default ProToggle;
