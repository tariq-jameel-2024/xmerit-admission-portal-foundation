import { cn } from "@/lib/format";

export interface XMeritBrandLogoProps {
  /** Renders the `KP` micro-tag next to the wordmark. */
  showBadge?: boolean;
  className?: string;
  iconClassName?: string;
  wordmarkClassName?: string;
}

/**
 * xMerit brand identity — the "M + X Mountain Peak" monogram.
 *
 * Strict monochrome + crimson polarity:
 *   Light Mode → Obsidian Black "M" peaks + Crimson Red "X" slash
 *   Dark Mode  → Pure White "M" peaks + Crimson Red "X" slash
 */
export function XMeritBrandLogo({
  showBadge = true,
  className,
  iconClassName,
  wordmarkClassName,
}: XMeritBrandLogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        viewBox="0 0 64 44"
        className={cn("h-7 w-auto shrink-0", iconClassName)}
        role="img"
        aria-label="xMerit"
        focusable="false"
      >
        <path
          d="M4 40L23 10L30 21L25.5 28L23 24L13 40H4Z"
          className="fill-[#0B0D10] transition-colors dark:fill-[#F9FAFB]"
        />
        <path
          d="M39 22L51 40H42.5L34.5 28L39 22Z"
          className="fill-[#0B0D10] transition-colors dark:fill-[#F9FAFB]"
        />
        <path
          d="M20 40L44 4H53.5L29.5 40H20Z"
          className="fill-[#DC2626] transition-colors dark:fill-[#EF4444]"
        />
        <path
          d="M25 10H33.5L40 20L35.5 26.5L25 10Z"
          className="fill-[#DC2626] transition-colors dark:fill-[#EF4444]"
        />
        <path
          d="M32 31L36.5 24.5L41 39.8H33L32 31Z"
          className="fill-[#DC2626] transition-colors dark:fill-[#EF4444]"
        />
      </svg>

      <span
        aria-hidden="true"
        className={cn(
          "whitespace-nowrap text-[1.35rem] font-extrabold leading-none tracking-[-0.025em] text-[#0B0D10] transition-colors dark:text-[#F9FAFB]",
          wordmarkClassName,
        )}
      >
        <span className="text-[#DC2626] dark:text-[#EF4444]">x</span>
        <span>mer</span>
        <span className="relative ml-[1.5px] mr-[0.5px] inline-block">
          <span>ı</span>
          <span className="absolute left-1/2 top-[-2px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#DC2626] dark:bg-[#EF4444]" />
        </span>
        <span>t</span>
      </span>

      {showBadge ? (
        <span
          aria-hidden="true"
          className="mt-0.5 rounded-[4px] border border-[#D1D5DB] bg-[#F3F4F6] px-1.5 py-[2px] font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.12em] text-[#111827] dark:border-[#32363E] dark:bg-[#202328] dark:text-[#E5E7EB]"
        >
          KP
        </span>
      ) : null}
    </span>
  );
}

export default XMeritBrandLogo;
