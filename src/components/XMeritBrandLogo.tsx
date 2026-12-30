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
 * Charcoal peaks form the M of the KPK highlands while the ascending emerald
 * stroke cuts the X through them. Colours and paths are fixed by the brand
 * system: no underline stripes, no drop shadows.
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
        className={cn("h-8 w-auto shrink-0 text-[#141716] dark:text-[#F3F4F6]", iconClassName)}
        role="img"
        aria-label="xMerit"
        focusable="false"
      >
        <path d="M4 40L23 10L30 21L25.5 28L23 24L13 40H4Z" fill="currentColor" />
        <path d="M39 22L51 40H42.5L34.5 28L39 22Z" fill="currentColor" />
        <path d="M20 40L44 4H53.5L29.5 40H20Z" fill="#109868" />
        <path d="M25 10H33.5L40 20L35.5 26.5L25 10Z" fill="#109868" />
        <path d="M32 31L36.5 24.5L41 39.8H33L32 31Z" fill="#109868" />
      </svg>

      <span
        aria-hidden="true"
        className={cn(
          "whitespace-nowrap text-[1.4rem] font-extrabold leading-none tracking-[-0.01em] text-[#141716] dark:text-[#F3F4F6]",
          wordmarkClassName,
        )}
      >
        <span className="text-[#109868]">x</span>
        <span>mer</span>
        <span className="relative inline-block ml-[1.5px] mr-[0.5px]">
          <span>ı</span>
          <span className="absolute left-1/2 top-[-2px] h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-[#109868]" />
        </span>
        <span>t</span>
      </span>

      {showBadge ? (
        <span
          aria-hidden="true"
          className="mt-0.5 rounded-[5px] border border-[#141716]/[0.12] bg-[#141716]/[0.05] px-1.5 py-[2px] font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.12em] text-[#4B524E] dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-[#9CA3AF]"
        >
          KP
        </span>
      ) : null}
    </span>
  );
}

export default XMeritBrandLogo;
