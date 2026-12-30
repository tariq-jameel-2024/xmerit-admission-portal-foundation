import { CircleCheck, Target, TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/format";
import { BAND_META, type MeritBand } from "@/lib/merit-engine";

const TONES: Record<MeritBand, { pill: string; icon: LucideIcon }> = {
  SAFE_MATCH: {
    pill: "border border-[var(--accent)]/20 bg-[var(--accent)]/[0.08] text-[var(--accent)] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.1] dark:text-[var(--accent)]",
    icon: CircleCheck,
  },
  COMPETITIVE: {
    pill: "border border-[#8F4912]/15 bg-[#F7E8D8]/70 text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]",
    icon: Target,
  },
  LOW_CHANCE: {
    pill: "border border-[var(--border-hairline)] bg-transparent text-body dark:border-white/[0.12]",
    icon: TriangleAlert,
  },
};

export interface BandBadgeProps {
  band: MeritBand;
  size?: "sm" | "md";
  className?: string;
}

export function BandBadge({ band, size = "md", className }: BandBadgeProps) {
  const meta = BAND_META[band];
  const tone = TONES[band];
  const Icon = tone.icon;

  return (
    <span
      className={cn(
        "pill shrink-0 gap-1.5",
        size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
        tone.pill,
        className,
      )}
      title={meta.description}
    >
      <Icon className={size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4"} strokeWidth={2.4} />
      {meta.label}
    </span>
  );
}

export default BandBadge;
