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
 * Shared 12-column asymmetric Architectural Bento Hero for xMerit's primary routes.
 * Light: crisp white/90 + hairline border + subtle top-right micro-grid & emerald sheen.
 * Dark: matte charcoal var(--bg-surface) + var(--border-hairline) border + subtle inner top highlight.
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
        "relative overflow-hidden rounded-[24px] border border-[var(--border-hairline)] bg-[rgba(255,255,255,0.9)] p-5 sm:rounded-[28px] sm:p-7 lg:p-9",
        "shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_1px_2px_rgba(20,23,22,0.04),0_8px_24px_rgba(20,23,22,0.04)]",
        "dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.05),0_1px_2px_rgba(0,0,0,0.28)]",
        className,
      )}
    >
      {/* Ultra-faint architectural dot/grid texture masked radially at top-right */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.035] dark:opacity-[0.045]"
        style={{
          backgroundImage:
            "radial-gradient(currentColor 1px, transparent 1px), linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
          backgroundSize: "24px 24px, 24px 24px, 24px 24px",
          maskImage: "radial-gradient(ellipse 70% 75% at 92% 10%, black 15%, transparent 74%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 75% at 92% 10%, black 15%, transparent 74%)",
        }}
      />

      {/* Soft var(--accent) ambient top-edge sheen (zero muddy blue/neon glow) */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-24 right-[-6%] h-64 w-[52%] rounded-full bg-[var(--accent)] opacity-[0.07] blur-3xl dark:opacity-[0.08]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--accent)]/30 to-transparent"
      />

      <div className="relative z-10 grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-stretch lg:gap-8">
        <div className="flex min-w-0 flex-col justify-between gap-5 lg:col-span-7">
          <div>
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 px-3 py-1.5 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/80">
              <span className="relative flex h-1.5 w-1.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--accent)] opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              </span>
              <span className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-body dark:text-[var(--text-muted)] sm:text-[11px] sm:tracking-[0.14em]">
                {eyebrow}
              </span>
            </div>

            <h1 className="mt-4 max-w-2xl text-[26px] font-bold leading-[1.12] tracking-[-0.025em] text-ink sm:text-3xl lg:text-[38px]">
              {title}
            </h1>

            <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-body sm:text-[15px]">
              {description}
            </p>
          </div>

          {actions ? <div className="min-w-0 space-y-3">{actions}</div> : null}

          {meta ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[var(--border-hairline)] pt-3.5 text-[11px] text-body dark:border-[var(--border-hairline)]">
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
