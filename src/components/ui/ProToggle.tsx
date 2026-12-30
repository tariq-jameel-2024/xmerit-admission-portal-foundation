"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";

import { cn } from "@/lib/format";

type ProToggleVariant = "theme" | "emerald" | "crimson";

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

const SPRING = { type: "spring" as const, stiffness: 520, damping: 34 };

export function ProToggle({
  checked,
  onCheckedChange,
  variant = "crimson",
  label,
  description,
  ariaLabel,
  className,
  id,
  disabled = false,
}: ProToggleProps) {
  const isTheme = variant === "theme";

  if (isTheme) {
    return (
      <div
        className={cn(
          "inline-flex h-8 shrink-0 items-center rounded-[7px] border border-[#DCDFE4] bg-[#EFEFEF] p-0.5 dark:border-[#2E3238] dark:bg-[#202327]",
          className,
        )}
      >
        <button
          id={id}
          type="button"
          aria-label={ariaLabel}
          aria-pressed={!checked}
          disabled={disabled}
          onClick={() => onCheckedChange(false)}
          className={cn(
            "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors",
            !checked
              ? "bg-white text-[#0B0D10] shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              : "text-[#9CA3AF] hover:text-[#F9FAFB]",
          )}
        >
          <Sun className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          aria-label="Dark mode"
          aria-pressed={checked}
          disabled={disabled}
          onClick={() => onCheckedChange(true)}
          className={cn(
            "inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-[5px] transition-colors",
            checked
              ? "border border-white/10 bg-[#111214] text-[#F9FAFB]"
              : "text-[#5A6270] hover:text-[#0B0D10]",
          )}
        >
          <Moon className="h-3.5 w-3.5" strokeWidth={1.8} />
        </button>
      </div>
    );
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <motion.button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        disabled={disabled}
        whileTap={disabled ? undefined : { scale: 0.97 }}
        transition={SPRING}
        onClick={() => onCheckedChange(!checked)}
        className={cn(
          "relative inline-flex h-[24px] w-[42px] shrink-0 cursor-pointer items-center rounded-[6px] border p-[2px] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] disabled:cursor-not-allowed disabled:opacity-55",
          checked
            ? "border-[#DC2626] bg-[#DC2626] dark:border-[#EF4444] dark:bg-[#DC2626]"
            : "border-[#D1D5DB] bg-[#E5E7EB] dark:border-[#3A3F47] dark:bg-[#22252A]",
        )}
      >
        <motion.span
          aria-hidden
          layout
          transition={SPRING}
          animate={{ x: checked ? 18 : 0 }}
          className="h-[18px] w-[18px] rounded-[4px] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.18)]"
        />
      </motion.button>

      {label || description ? (
        <span className="min-w-0">
          {label ? (
            <span className="block text-[13px] font-semibold leading-tight text-[#0B0D10] dark:text-[#F9FAFB]">
              {label}
            </span>
          ) : null}
          {description ? (
            <span className="mt-0.5 block text-[11px] leading-snug text-[#5A6270] dark:text-[#9CA3AF]">
              {description}
            </span>
          ) : null}
        </span>
      ) : null}
    </div>
  );
}

export default ProToggle;
