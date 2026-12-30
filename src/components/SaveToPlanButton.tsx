"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useState } from "react";

import { useShortlist, type ShortlistItem } from "@/context/ShortlistContext";
import { cn } from "@/lib/format";

type ItemInput = Omit<ShortlistItem, "savedAt">;

export function SaveToPlanButton({
  item,
  className,
  compact = false,
}: {
  item: ItemInput;
  className?: string;
  compact?: boolean;
}) {
  const { isSaved, add, remove, items } = useShortlist();
  const saved = isSaved(item.id);
  const [justAdded, setJustAdded] = useState(false);

  function toggle() {
    if (saved) {
      remove(item.id);
      setJustAdded(false);
      return;
    }
    if (items.length >= 6) {
      // Replace oldest? Or just block. We'll block with a tiny inline message.
      setJustAdded(false);
      alert("Your shortlist is full (max 6). Remove one item on /shortlist to add another.");
      return;
    }
    add(item);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${item.title} from plan` : `Save ${item.title} to plan`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-semibold transition-all duration-150",
        saved
          ? "border-[#109868]/30 bg-[#0E7C5B]/[0.08] text-[#0E7C5B] dark:border-[#15A374]/25 dark:bg-[#15A374]/[0.1] dark:text-[#15A374]"
          : "border-[#141716]/[0.1] bg-white/70 text-body hover:border-[#109868]/45 hover:text-[#0E7C5B] dark:border-[#2C3034] dark:bg-[#1A1C1E] dark:text-[#9CA3AF] dark:hover:border-[#15A374]/45 dark:hover:text-[#15A374]",
        compact ? "px-2.5 py-1.5 text-[10px]" : "w-full justify-center sm:w-auto",
        className,
      )}
      title={saved ? "Saved to your plan" : "Save to plan"}
    >
      {saved ? <BookmarkCheck className="h-3.5 w-3.5" strokeWidth={1.8} /> : <Bookmark className="h-3.5 w-3.5" strokeWidth={1.8} />}
      <span>{saved ? (justAdded ? "Saved ✓" : "Saved ✓") : "Save to Plan"}</span>
    </button>
  );
}
