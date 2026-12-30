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
        "inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] border px-3 py-2 text-[11.5px] font-medium transition-colors duration-150",
        saved
          ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]"
          : "border-[#E2E4E8] bg-white text-[#1F242D] hover:border-[#C6CAD2] hover:bg-[#F0F1F3] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#E5E7EB] dark:hover:border-[#3A3F47] dark:hover:bg-[#1F2226]",
        compact ? "rounded-[6px] px-2.5 py-1.5 text-[11px]" : "w-full justify-center sm:w-auto",
        className,
      )}
      title={saved ? "Saved to your plan" : "Save to plan"}
    >
      {saved ? (
        <BookmarkCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
      ) : (
        <Bookmark className="h-3.5 w-3.5" strokeWidth={1.8} />
      )}
      <span>{saved ? (justAdded ? "Saved" : "Saved") : "Save to Plan"}</span>
    </button>
  );
}
