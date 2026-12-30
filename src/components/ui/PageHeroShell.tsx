import type { ReactNode } from "react";

import { cn } from "@/lib/format";

export interface PageHeroShellProps {
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
  rightWidget: ReactNode;
  className?: string;
}

/**
 * Shared 12-column asymmetric Swiss-Architectural Bento Hero.
 * Light: pure flat #FFFFFF + #E2E4E8 hairline border + top-right micro-grid.
 * Dark: matte graphite #17191C + #282C32 hairline border + crisp top hairline.
 */
export function PageHeroShell({
  eyebrow,
  title,
  description,
  actions,
  meta,
  rightWidget,
  className,
}: PageHeroShellProps) {
  return (
    <section
      className={cn(
        "relative overflow-hidden rounded-[12px] border border-[#E2E4E8] bg-white p-5 sm:p-7 lg:p-9",
        "shadow-[0_1px_2px_rgba(0,0,0,0.03)]",
        "dark:border-[#282C32] dark:bg-[#17191C] dark:shadow-[0_1px_2px_rgba(0,0,0,0.28)]",
        className,
      )}
    >
      {/* Ultra-faint architectural hairline grid masked radially at top-right */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035] dark:opacity-[0.045]"
        style={{
          backgroundImage:
            "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "radial-gradient(ellipse 68% 72% at 92% 8%, black 12%, transparent 72%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 68% 72% at 92% 8%, black 12%, transparent 72%)",
        }}
      />

      {/* Crisp crimson top accent hairline */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#DC2626]/45 to-transparent dark:via-[#EF4444]/45"
      />

      <div className="relative z-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch lg:gap-8">
        <div className="flex min-w-0 flex-col justify-between gap-5 lg:col-span-7">
          <div>
            <div className="inline-flex max-w-full items-center gap-2 rounded-[5px] border border-[#E2E4E8] bg-[#F0F1F3] px-2.5 py-1 dark:border-[#282C32] dark:bg-[#1F2226]">
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626] dark:bg-[#EF4444]" />
              <span className="truncate font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5A6270] dark:text-[#9CA3AF] sm:text-[11px]">
                {eyebrow}
              </span>
            </div>

            <h1 className="mt-4 max-w-2xl text-[26px] font-bold leading-[1.12] tracking-[-0.03em] text-[#0B0D10] dark:text-[#F9FAFB] sm:text-3xl lg:text-[38px]">
              {title}
            </h1>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#5A6270] dark:text-[#9CA3AF] sm:text-[15px]">
              {description}
            </p>
          </div>

          {actions ? <div className="min-w-0 space-y-3">{actions}</div> : null}

          {meta ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#E2E4E8] pt-3.5 text-[11px] text-[#5A6270] dark:border-[#282C32] dark:text-[#9CA3AF]">
              {meta}
            </div>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col justify-center lg:col-span-5">{rightWidget}</div>
      </div>
    </section>
  );
}

export default PageHeroShell;
