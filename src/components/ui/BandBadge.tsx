import { cn } from "@/lib/format";
import { BAND_META, type MeritBand } from "@/lib/merit-engine";

const TONES: Record<MeritBand, { badge: string; dot: string }> = {
  SAFE_MATCH: {
    badge:
      "border-[#D4D4D8] bg-[#F4F5F7] text-[#0B0D10] dark:border-[#32363E] dark:bg-[#202328] dark:text-[#F9FAFB]",
    dot: "bg-[#16A34A]",
  },
  COMPETITIVE: {
    badge:
      "border-[#D4D4D8] bg-[#F4F5F7] text-[#0B0D10] dark:border-[#32363E] dark:bg-[#202328] dark:text-[#F9FAFB]",
    dot: "bg-[#D97706]",
  },
  LOW_CHANCE: {
    badge:
      "border-[#E2E4E8] bg-white text-[#5A6270] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#9CA3AF]",
    dot: "bg-[#9CA3AF]",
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

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-[5px] border font-mono font-semibold uppercase tracking-[0.04em] whitespace-nowrap",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        tone.badge,
        className,
      )}
      title={meta.description}
    >
      <span className={cn("h-1.5 w-1.5 shrink-0 rounded-full", tone.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export default BandBadge;
