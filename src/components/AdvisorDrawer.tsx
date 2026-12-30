"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  Check,
  CornerDownLeft,
  Loader2,
  RotateCcw,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { useShortlist } from "@/context/ShortlistContext";
import { emitAdvisorState, OPEN_ADVISOR_EVENT } from "@/lib/advisor/events";
import type {
  AdvisorApiMessage,
  AdvisorApiResponse,
  AdvisorCard,
  AdvisorCompareCard,
  AdvisorDeadlineCard,
  AdvisorFscCard,
  AdvisorInstituteCard,
  AdvisorPrefillContext,
  AdvisorProgrammeCard,
  AdvisorStatusTone,
} from "@/lib/advisor/types";
import { cn, formatPkr } from "@/lib/format";

const DIAGNOSTIC_PROMPTS = [
  "FSc Pre-Engg 980/1200 & ETEA 65 — best CS options in Peshawar under PKR 95k/sem?",
  "CECOS mein 82% FSc marks par kitni scholarship milegi aur net fee kya hogi?",
  "Bina entry test ke Peshawar ya Mardan ke kis govt college mein BSCS mil sakta hai?",
  "Matric 1085/1200 Boys Pre-Medical — compare Islamia College, GC Peshawar & Hadaf.",
] as const;

interface ThreadItem {
  id: string;
  role: "user" | "assistant";
  content: string;
  mode?: "gemini" | "local-fallback";
  ledgerLabel?: string;
  toolsUsed?: string[];
  cards?: AdvisorCard[];
  followUps?: string[];
  error?: boolean;
}

function statusBadgeStyle(status: AdvisorStatusTone): string {
  switch (status) {
    case "SAFE_MATCH":
      return "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.32)] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]";
    case "COMPETITIVE":
      return "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-[#92400E]/40 dark:bg-[#2B210B] dark:text-[#FCD34D]";
    case "INELIGIBLE":
      return "border-[#E2E4E8] bg-[#F4F5F7] text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]";
    case "LOW_CHANCE":
    case "INFO":
    default:
      return "border-[#E2E4E8] bg-[#F6F6F4] text-[#1F242D] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#E5E7EB]";
  }
}

function formatInlineText(text: string) {
  // Clean bold (**...**) and inline code (`...`) rendering without unsafe HTML.
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={idx}
          className="rounded-[4px] border border-[#E2E4E8] bg-[#F6F6F4] px-1 py-0.5 font-mono text-[11px] text-[#0B0D10] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#F9FAFB]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function StructuredText({ content }: { content: string }) {
  const lines = content.split("\n");
  const blocks: Array<
    | { type: "spacer" }
    | { type: "heading"; text: string }
    | { type: "bullet"; text: string }
    | { type: "paragraph"; text: string }
    | { type: "table"; headers: string[]; rows: string[][] }
  > = [];

  let i = 0;
  while (i < lines.length) {
    const trimmed = lines[i]!.trim();
    if (!trimmed) {
      blocks.push({ type: "spacer" });
      i += 1;
      continue;
    }

    // Markdown pipe table block
    if (trimmed.startsWith("|") && i + 1 < lines.length && /^\|?[\s:|-]+\|/.test(lines[i + 1]!.trim())) {
      const parseCells = (row: string) =>
        row
          .replace(/^\|/, "")
          .replace(/\|$/, "")
          .split("|")
          .map((c) => c.trim());
      const headers = parseCells(trimmed);
      i += 2; // skip header & separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i]!.trim().startsWith("|")) {
        rows.push(parseCells(lines[i]!.trim()));
        i += 1;
      }
      blocks.push({ type: "table", headers, rows });
      continue;
    }

    if (/^#{1,4}\s+/.test(trimmed)) {
      blocks.push({ type: "heading", text: trimmed.replace(/^#{1,4}\s+/, "") });
      i += 1;
      continue;
    }

    if (/^(?:[-*•]|\d+\.)\s+/.test(trimmed)) {
      blocks.push({ type: "bullet", text: trimmed.replace(/^(?:[-*•]|\d+\.)\s+/, "") });
      i += 1;
      continue;
    }

    blocks.push({ type: "paragraph", text: trimmed });
    i += 1;
  }

  return (
    <div className="space-y-1.5 text-[12.5px] leading-relaxed text-[#1F242D] dark:text-[#E5E7EB]">
      {blocks.map((b, idx) => {
        if (b.type === "spacer") return <div key={idx} className="h-1" />;
        if (b.type === "heading") {
          return (
            <p
              key={idx}
              className="pt-1 font-mono text-[10.5px] font-bold uppercase tracking-[0.08em] text-[#0B0D10] dark:text-[#F9FAFB]"
            >
              {formatInlineText(b.text)}
            </p>
          );
        }
        if (b.type === "bullet") {
          return (
            <div key={idx} className="flex items-start gap-2 pl-0.5">
              <span
                aria-hidden="true"
                className="mt-[7px] h-1 w-1 shrink-0 rounded-[1px] bg-[#DC2626] dark:bg-[#EF4444]"
              />
              <span className="min-w-0 flex-1">{formatInlineText(b.text)}</span>
            </div>
          );
        }
        if (b.type === "table") {
          return (
            <div
              key={idx}
              className="my-1.5 overflow-x-auto rounded-[6px] border border-[#E2E4E8] dark:border-[#282C32]"
            >
              <table className="w-full min-w-[340px] text-left text-[11px]">
                <thead>
                  <tr className="border-b border-[#E2E4E8] bg-[#F6F6F4] font-mono text-[9.5px] uppercase text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]">
                    {b.headers.map((h, hi) => (
                      <th key={hi} className="px-2.5 py-1.5 font-semibold">
                        {formatInlineText(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E4E8] tabular-nums dark:divide-[#282C32]">
                  {b.rows.map((r, ri) => (
                    <tr key={ri}>
                      {r.map((cell, ci) => (
                        <td key={ci} className="px-2.5 py-1.5">
                          {formatInlineText(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        return <p key={idx}>{formatInlineText(b.text)}</p>;
      })}
    </div>
  );
}

function BsProgrammeActionCard({
  card,
  onNavigate,
}: {
  card: AdvisorProgrammeCard;
  onNavigate: () => void;
}) {
  const { isSaved, add, remove } = useShortlist();
  const saved = isSaved(card.id);

  const toggleSave = () => {
    if (saved) {
      remove(card.id);
      return;
    }
    add({
      id: card.id,
      kind: "BS_PROGRAM",
      title: card.programName,
      instituteName: card.instituteName,
      instituteShortName: card.instituteShortName,
      instituteSlug: card.instituteSlug,
      detailHref: card.detailHref,
      officialUrl: card.officialUrl,
      district: card.district,
      yourMerit: card.aggregate,
      closingMerit: card.closingAggregate,
      closingLabel: card.closingLabel ?? undefined,
      chanceLabel: card.statusText,
      quotaLabel: card.quotaLabel,
      semesterFee: card.semesterFee,
      originalFeeLabel: card.semesterFee != null ? `${formatPkr(card.semesterFee)} / sem` : undefined,
      waiverPercent: card.bestWaiverPercentage,
      netFee: card.netSemesterFee,
      netFeeLabel: card.netSemesterFee != null ? `${formatPkr(card.netSemesterFee)} / sem` : undefined,
      hostel: card.hasHostel,
    });
  };

  return (
    <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF] p-3 dark:border-[#282C32] dark:bg-[#17191C]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-[4px] border border-[#E2E4E8] bg-[#F6F6F4] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]">
              {card.sector === "PUBLIC" ? "Public" : card.sector === "SEMI_GOVT" ? "Autonomous" : "Private"} · {card.district}
            </span>
            <span
              className={cn(
                "rounded-[4px] border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.05em]",
                statusBadgeStyle(card.status),
              )}
            >
              {card.statusText}
            </span>
          </div>
          <p className="mt-1.5 truncate text-[13px] font-bold tracking-[-0.01em] text-[#0B0D10] dark:text-[#F9FAFB]">
            {card.programName}
          </p>
          <p className="truncate text-[11px] font-medium text-[#5A6270] dark:text-[#9CA3AF]">
            {card.instituteShortName} · {card.weightageLabel}
          </p>
        </div>
      </div>

      <dl className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-[#E2E4E8] pt-2.5 font-mono text-[11px] tabular-nums dark:border-[#282C32]">
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">
            {card.aggregate != null ? "Your Agg" : "Weight"}
          </dt>
          <dd className="mt-0.5 font-bold text-[#0B0D10] dark:text-[#F9FAFB]">
            {card.aggregate != null ? `${card.aggregate.toFixed(2)}%` : `${card.durationYears}y BS`}
          </dd>
        </div>
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">Closing</dt>
          <dd className="mt-0.5 font-bold text-[#0B0D10] dark:text-[#F9FAFB]">
            {card.closingAggregate != null ? `${card.closingAggregate.toFixed(2)}%` : "—"}
          </dd>
        </div>
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">
            {card.bestWaiverPercentage > 0 ? `Net (-${card.bestWaiverPercentage}%)` : "Sem Fee"}
          </dt>
          <dd className="mt-0.5 font-bold text-[#DC2626] dark:text-[#EF4444]">
            {formatPkr(card.netSemesterFee ?? card.semesterFee)}
          </dd>
        </div>
      </dl>

      {card.bestWaiverPercentage > 0 && card.semesterFee != null ? (
        <p className="mt-1.5 font-mono text-[10px] text-[#5A6270] dark:text-[#9CA3AF]">
          Base {formatPkr(card.semesterFee)}/sem → {card.scholarshipTitle ?? `${card.bestWaiverPercentage}% waiver`}
        </p>
      ) : card.reason ? (
        <p className="mt-1.5 text-[10.5px] leading-snug text-[#5A6270] dark:text-[#9CA3AF]">{card.reason}</p>
      ) : null}

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#E2E4E8] pt-2 dark:border-[#282C32]">
        <Link
          href={card.detailHref}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 rounded-[6px] bg-[#0B0D10] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#F9FAFB] dark:text-[#0B0D10] dark:hover:bg-[#EF4444] dark:hover:text-white"
        >
          Open Programme
          <ArrowRight className="h-3 w-3" strokeWidth={2} />
        </Link>
        <button
          type="button"
          onClick={toggleSave}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded-[6px] border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
            saved
              ? "border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#EF4444] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]"
              : "border-[#E2E4E8] bg-transparent text-[#1F242D] hover:border-[#C6CAD2] dark:border-[#282C32] dark:text-[#E5E7EB]",
          )}
        >
          {saved ? <Check className="h-3 w-3" strokeWidth={2.2} /> : <Bookmark className="h-3 w-3" strokeWidth={1.8} />}
          {saved ? "Saved" : "Save to Shortlist"}
        </button>
        <a
          href={card.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 rounded-[6px] border border-[#E2E4E8] px-2 py-1.5 text-[11px] font-medium text-[#5A6270] transition-colors hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]"
        >
          Portal
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} />
        </a>
      </div>
    </div>
  );
}

function FscActionCard({
  card,
  onNavigate,
}: {
  card: AdvisorFscCard;
  onNavigate: () => void;
}) {
  const { isSaved, add, remove } = useShortlist();
  const saved = isSaved(card.id);

  const toggleSave = () => {
    if (saved) {
      remove(card.id);
      return;
    }
    add({
      id: card.id,
      kind: "FSC_TRACK",
      title: card.groupName,
      instituteName: card.collegeName,
      instituteShortName: card.collegeShortName,
      instituteSlug: card.collegeSlug,
      detailHref: card.detailHref,
      officialUrl: card.officialUrl,
      district: card.district,
      yourMerit: card.yourPercent,
      closingMerit: card.closingPercent,
      chanceLabel: card.statusText,
      waiverPercent: card.bestWaiverPercentage,
      netFee: card.netYearFee,
      netFeeLabel: `${formatPkr(card.netYearFee)} / yr`,
      fscYear1Fee: card.firstYearFee,
      fscYear2Fee: card.secondYearFee,
      fscTotal: card.twoYearTotal,
      fscHostel: card.hasHostel,
      hostel: card.hasHostel,
    });
  };

  return (
    <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF] p-3 dark:border-[#282C32] dark:bg-[#17191C]">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="rounded-[4px] border border-[#E2E4E8] bg-[#F6F6F4] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]">
          {card.biseBoard} · {card.shift}
        </span>
        <span
          className={cn(
            "rounded-[4px] border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.05em]",
            statusBadgeStyle(card.status),
          )}
        >
          {card.statusText}
        </span>
      </div>
      <p className="mt-1.5 truncate text-[13px] font-bold tracking-[-0.01em] text-[#0B0D10] dark:text-[#F9FAFB]">
        {card.groupName}
      </p>
      <p className="truncate text-[11px] font-medium text-[#5A6270] dark:text-[#9CA3AF]">
        {card.collegeShortName} · {card.district}
      </p>

      <dl className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-[#E2E4E8] pt-2.5 font-mono text-[11px] tabular-nums dark:border-[#282C32]">
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">Closing</dt>
          <dd className="mt-0.5 font-bold text-[#0B0D10] dark:text-[#F9FAFB]">
            {card.closingPercent != null ? `${card.closingPercent.toFixed(1)}%` : "—"}
          </dd>
        </div>
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">1st Yr / 2yr</dt>
          <dd className="mt-0.5 font-bold text-[#0B0D10] dark:text-[#F9FAFB]">
            {formatPkr(card.firstYearFee)}
          </dd>
        </div>
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">
            {card.bestWaiverPercentage > 0 ? `Net (-${card.bestWaiverPercentage}%)` : "Net Yr"}
          </dt>
          <dd className="mt-0.5 font-bold text-[#DC2626] dark:text-[#EF4444]">
            {formatPkr(card.netYearFee)}
          </dd>
        </div>
      </dl>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5 border-t border-[#E2E4E8] pt-2 dark:border-[#282C32]">
        <Link
          href={card.detailHref}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 rounded-[6px] bg-[#0B0D10] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#F9FAFB] dark:text-[#0B0D10] dark:hover:bg-[#EF4444] dark:hover:text-white"
        >
          Open Programme
          <ArrowRight className="h-3 w-3" strokeWidth={2} />
        </Link>
        <button
          type="button"
          onClick={toggleSave}
          className={cn(
            "inline-flex cursor-pointer items-center gap-1 rounded-[6px] border px-2.5 py-1.5 text-[11px] font-semibold transition-colors",
            saved
              ? "border-[#DC2626] bg-[#FEF2F2] text-[#B91C1C] dark:border-[#EF4444] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]"
              : "border-[#E2E4E8] bg-transparent text-[#1F242D] hover:border-[#C6CAD2] dark:border-[#282C32] dark:text-[#E5E7EB]",
          )}
        >
          {saved ? <Check className="h-3 w-3" strokeWidth={2.2} /> : <Bookmark className="h-3 w-3" strokeWidth={1.8} />}
          {saved ? "Saved" : "Save to Shortlist"}
        </button>
        <a
          href={card.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 rounded-[6px] border border-[#E2E4E8] px-2 py-1.5 text-[11px] font-medium text-[#5A6270] transition-colors hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]"
        >
          Portal
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} />
        </a>
      </div>
    </div>
  );
}

function InstituteSummaryCard({
  card,
  onNavigate,
}: {
  card: AdvisorInstituteCard;
  onNavigate: () => void;
}) {
  return (
    <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF] p-3 dark:border-[#282C32] dark:bg-[#17191C]">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="rounded-[4px] border border-[#E2E4E8] bg-[#F6F6F4] px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]">
            {card.type} · {card.sector} · {card.district}
          </span>
          <p className="mt-1.5 text-[13px] font-bold text-[#0B0D10] dark:text-[#F9FAFB]">{card.name}</p>
          <p className="mt-0.5 text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
            {card.address} {card.hasHostel ? "· Hostel available" : ""}
          </p>
        </div>
      </div>
      <dl className="mt-2.5 grid grid-cols-3 gap-1.5 border-t border-[#E2E4E8] pt-2.5 font-mono text-[11px] tabular-nums dark:border-[#282C32]">
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase text-[#5A6270] dark:text-[#9CA3AF]">Programmes</dt>
          <dd className="mt-0.5 font-bold text-[#0B0D10] dark:text-[#F9FAFB]">{card.programCount}</dd>
        </div>
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase text-[#5A6270] dark:text-[#9CA3AF]">From Fee</dt>
          <dd className="mt-0.5 font-bold text-[#0B0D10] dark:text-[#F9FAFB]">{formatPkr(card.lowestFee)}</dd>
        </div>
        <div className="rounded-[6px] bg-[#F6F6F4] px-2 py-1.5 dark:bg-[#1F2226]">
          <dt className="text-[9px] uppercase text-[#5A6270] dark:text-[#9CA3AF]">Max Waiver</dt>
          <dd className="mt-0.5 font-bold text-[#DC2626] dark:text-[#EF4444]">{card.maxWaiver}%</dd>
        </div>
      </dl>
      <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#E2E4E8] pt-2 dark:border-[#282C32]">
        <Link
          href={card.detailHref}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 rounded-[6px] bg-[#0B0D10] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#F9FAFB] dark:text-[#0B0D10] dark:hover:bg-[#EF4444] dark:hover:text-white"
        >
          Open Institute
          <ArrowRight className="h-3 w-3" strokeWidth={2} />
        </Link>
        <a
          href={card.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 rounded-[6px] border border-[#E2E4E8] px-2.5 py-1.5 text-[11px] font-medium text-[#5A6270] hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]"
        >
          Apply
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} />
        </a>
      </div>
    </div>
  );
}

function DeadlineCardView({
  card,
  onNavigate,
}: {
  card: AdvisorDeadlineCard;
  onNavigate: () => void;
}) {
  return (
    <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF] p-3 dark:border-[#282C32] dark:bg-[#17191C]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">
          {card.sessionLabel} · {card.conductingOrDistrict}
        </span>
        <span
          className={cn(
            "rounded-[4px] border px-1.5 py-0.5 font-mono text-[9.5px] font-semibold",
            card.status === "VERIFIED_OPEN"
              ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.3)] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]"
              : "border-[#E2E4E8] bg-[#F6F6F4] text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]",
          )}
        >
          {card.statusLabel}
          {card.daysLeft != null && card.status === "VERIFIED_OPEN" ? ` · ${card.daysLeft}d` : ""}
        </span>
      </div>
      <p className="mt-1.5 text-[13px] font-bold text-[#0B0D10] dark:text-[#F9FAFB]">{card.title}</p>
      <p className="mt-1 text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
        {card.closesAtText ? `Closes: ${card.closesAtText} (PKT) · ` : ""}
        Window: {card.typicalWindow}
      </p>
      <div className="mt-2.5 flex items-center gap-1.5 border-t border-[#E2E4E8] pt-2 dark:border-[#282C32]">
        <Link
          href={card.detailHref}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 rounded-[6px] bg-[#0B0D10] px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#DC2626] dark:bg-[#F9FAFB] dark:text-[#0B0D10] dark:hover:bg-[#EF4444] dark:hover:text-white"
        >
          Open Ledger
          <ArrowRight className="h-3 w-3" strokeWidth={2} />
        </Link>
        <a
          href={card.officialUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto inline-flex items-center gap-1 rounded-[6px] border border-[#E2E4E8] px-2.5 py-1.5 text-[11px] font-medium text-[#5A6270] hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]"
        >
          Official Portal
          <ArrowUpRight className="h-3 w-3" strokeWidth={1.8} />
        </a>
      </div>
    </div>
  );
}

function CompareMatrixCard({
  card,
  onNavigate,
}: {
  card: AdvisorCompareCard;
  onNavigate: () => void;
}) {
  return (
    <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF] p-3 dark:border-[#282C32] dark:bg-[#17191C]">
      <div className="flex items-center justify-between gap-2 pb-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#5A6270] dark:text-[#9CA3AF]">
          Side-by-side matrix {card.targetField ? `· ${card.targetField}` : ""}
        </p>
        <Link
          href={card.compareHref}
          onClick={onNavigate}
          className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]"
        >
          Full Matrix
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[380px] text-left text-[11px]">
          <thead>
            <tr className="border-y border-[#E2E4E8] font-mono text-[9.5px] uppercase text-[#5A6270] dark:border-[#282C32] dark:text-[#9CA3AF]">
              <th className="py-1.5 pr-2">Institute</th>
              <th className="py-1.5 px-2">Closing</th>
              <th className="py-1.5 px-2">Fee</th>
              <th className="py-1.5 pl-2 text-right">Waiver</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E4E8] font-mono tabular-nums dark:divide-[#282C32]">
            {card.rows.map((r) => (
              <tr key={r.slug}>
                <td className="py-2 pr-2 font-sans">
                  <Link
                    href={r.detailHref}
                    onClick={onNavigate}
                    className="block font-semibold text-[#0B0D10] hover:text-[#DC2626] dark:text-[#F9FAFB] dark:hover:text-[#EF4444]"
                  >
                    {r.shortName}
                  </Link>
                  <span className="text-[10px] text-[#5A6270] dark:text-[#9CA3AF]">
                    {r.sectorLabel} · {r.hasHostel ? "Hostel" : "Day"}
                  </span>
                </td>
                <td className="py-2 px-2 text-[#0B0D10] dark:text-[#F9FAFB]">{r.closingRange}</td>
                <td className="py-2 px-2 text-[#0B0D10] dark:text-[#F9FAFB]">{r.semesterFeeRange}</td>
                <td className="py-2 pl-2 text-right font-semibold text-[#DC2626] dark:text-[#EF4444]">
                  {r.maxWaiver}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function renderCard(card: AdvisorCard, onNavigate: () => void) {
  switch (card.kind) {
    case "bs_program":
      return <BsProgrammeActionCard key={card.id} card={card} onNavigate={onNavigate} />;
    case "fsc_group":
      return <FscActionCard key={card.id} card={card} onNavigate={onNavigate} />;
    case "institute":
      return <InstituteSummaryCard key={card.id} card={card} onNavigate={onNavigate} />;
    case "deadline":
      return <DeadlineCardView key={card.id} card={card} onNavigate={onNavigate} />;
    case "compare":
      return <CompareMatrixCard key={card.id} card={card} onNavigate={onNavigate} />;
  }
}

export function AdvisorDrawer() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [thread, setThread] = useState<ThreadItem[]>([]);
  const [prefill, setPrefill] = useState<AdvisorPrefillContext | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const sendPrompt = useCallback(
    async (text: string, overridePrefill?: AdvisorPrefillContext | null) => {
      const trimmed = text.trim();
      if (!trimmed || loading) return;

      const userMsg: ThreadItem = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
      };
      const nextThread = [...thread, userMsg];
      setThread(nextThread);
      setInput("");
      setLoading(true);

      const history: AdvisorApiMessage[] = nextThread
        .filter((m) => !m.error)
        .slice(-12)
        .map((m) => ({ role: m.role, content: m.content }));

      try {
        const res = await fetch("/api/advisor", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            messages: history,
            prefill: overridePrefill ?? prefill,
          }),
        });
        const data = (await res.json()) as AdvisorApiResponse | { ok: false; error: string };
        if (!res.ok || !data.ok) {
          const errMsg = "error" in data ? data.error : "Unable to reach advisor service.";
          setThread((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: "assistant",
              content: errMsg,
              error: true,
            },
          ]);
          return;
        }
        setThread((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: data.reply,
            mode: data.mode,
            ledgerLabel: data.ledgerMeta?.label,
            toolsUsed: data.toolsUsed,
            cards: data.cards,
            followUps: data.followUpSuggestions,
          },
        ]);
      } catch {
        setThread((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: "assistant",
            content: "Network error querying the KPK merit & fee ledger. Please retry.",
            error: true,
          },
        ]);
      } finally {
        setLoading(false);
      }
    },
    [loading, prefill, thread],
  );

  // Global keyboard shortcut (Ctrl+J / Cmd+J) and custom open event
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "j") {
        e.preventDefault();
        setOpen((v) => !v);
        return;
      }
      if (e.key === "Escape" && open) {
        setOpen(false);
      }
    };
    const onOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<AdvisorPrefillContext | undefined>).detail;
      setOpen(true);
      if (detail) {
        setPrefill(detail);
        if (detail.prompt) {
          setInput(detail.prompt);
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_ADVISOR_EVENT, onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_ADVISOR_EVENT, onOpenEvent);
    };
  }, [open]);

  useEffect(() => {
    emitAdvisorState(open);
    if (!open) return;
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thread, loading]);

  if (pathname.startsWith("/admin")) return null;

  const prefillLabel = prefill
    ? prefill.instituteName
      ? `Context: ${prefill.instituteName}`
      : prefill.fscMarks && prefill.fscTotal
        ? `Marks: FSc ${prefill.fscMarks}/${prefill.fscTotal}${prefill.testObtained ? ` · ${prefill.testType ?? "Test"} ${prefill.testObtained}/${prefill.testTotal ?? 100}` : ""}`
        : null
    : null;

  return (
    <AnimatePresence>
      {open ? (
        <>
          <motion.button
            type="button"
            aria-label="Close Advisor"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-[69] bg-black/35 backdrop-blur-[1px] dark:bg-black/60"
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="xMerit Admissions Advisor"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-[70] flex h-dvh w-full flex-col border-l border-[#E2E4E8] bg-white shadow-2xl dark:border-[#282C32] dark:bg-[#141618] sm:w-[460px] lg:w-[500px]"
          >
            {/* Header Bar */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#E2E4E8] bg-white px-4 py-3.5 dark:border-[#282C32] dark:bg-[#141618]">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-[2px] bg-[#DC2626] dark:bg-[#EF4444]"
                  />
                  <h2 className="font-mono text-[12px] font-bold tracking-[0.08em] text-[#0B0D10] dark:text-[#F9FAFB]">
                    XMERIT ADVISOR
                  </h2>
                  <span className="rounded-[4px] border border-[#E2E4E8] bg-[#F6F6F4] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#5A6270] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]">
                    EN / ROMAN URDU
                  </span>
                </div>
                <p className="mt-1 font-mono text-[10px] tracking-[0.06em] text-[#5A6270] dark:text-[#9CA3AF]">
                  GROUNDED IN 2026–27 KPK LEDGER
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                {thread.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => setThread([])}
                    className="inline-flex h-8 cursor-pointer items-center gap-1 rounded-[7px] border border-[#E2E4E8] px-2.5 font-mono text-[11px] font-medium text-[#5A6270] transition-colors hover:border-[#C6CAD2] hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:border-[#3A3F47] dark:hover:text-[#F9FAFB]"
                  >
                    <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
                    Clear
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close advisor drawer"
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] border border-[#E2E4E8] text-[#5A6270] transition-colors hover:border-[#C6CAD2] hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:border-[#3A3F47] dark:hover:text-[#F9FAFB]"
                >
                  <X className="h-4 w-4" strokeWidth={1.8} />
                </button>
              </div>
            </div>

            {/* Feed */}
            <div
              ref={scrollRef}
              className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {thread.length === 0 ? (
                <div className="space-y-4">
                  <div className="rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-[#282C32] dark:bg-[#17191C]">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5A6270] dark:text-[#9CA3AF]">
                      Deterministic Query Scope
                    </p>
                    <p className="mt-1.5 text-[12.5px] leading-relaxed text-[#1F242D] dark:text-[#E5E7EB]">
                      Query aggregates, closing merits, CECOS/FAST/UET/HED fees, scholarship net waivers, FSc 1st &amp; 2nd year migration, BISE 1200-mark schemes, and PKT deadlines. Zero guesswork.
                    </p>
                  </div>

                  <div>
                    <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5A6270] dark:text-[#9CA3AF]">
                      Quick Diagnostic Queries
                    </p>
                    <div className="space-y-2">
                      {DIAGNOSTIC_PROMPTS.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => void sendPrompt(q)}
                          className="group flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-[8px] border border-[#E2E4E8] bg-white p-3 text-left transition-colors hover:border-[#DC2626] dark:border-[#282C32] dark:bg-[#17191C] dark:hover:border-[#EF4444]"
                        >
                          <span className="text-[12px] font-medium leading-snug text-[#1F242D] group-hover:text-[#0B0D10] dark:text-[#E5E7EB] dark:group-hover:text-[#F9FAFB]">
                            {q}
                          </span>
                          <ArrowRight
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5A6270] transition-transform group-hover:translate-x-0.5 group-hover:text-[#DC2626] dark:text-[#9CA3AF] dark:group-hover:text-[#EF4444]"
                            strokeWidth={1.8}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                thread.map((msg) => {
                  if (msg.role === "user") {
                    return (
                      <div
                        key={msg.id}
                        className="rounded-r-[8px] border border-[#E2E4E8] border-l-2 border-l-[#DC2626] bg-[#F6F6F4] px-3.5 py-2.5 dark:border-[#282C32] dark:border-l-[#EF4444] dark:bg-[#1B1D21]"
                      >
                        <p className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#5A6270] dark:text-[#9CA3AF]">
                          Query
                        </p>
                        <p className="mt-1 text-[13px] font-medium leading-snug text-[#0B0D10] dark:text-[#F9FAFB]">
                          {msg.content}
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div key={msg.id} className="space-y-2.5">
                      <div
                        className={cn(
                          "rounded-[8px] border p-3.5",
                          msg.error
                            ? "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]"
                            : "border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]",
                        )}
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E4E8] pb-1.5 dark:border-[#282C32]">
                          <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.1em] text-[#DC2626] dark:text-[#EF4444]">
                            {msg.error ? "Error" : "Verified Ledger Output"}
                          </span>
                          {msg.toolsUsed && msg.toolsUsed.length > 0 ? (
                            <span className="font-mono text-[9.5px] text-[#5A6270] dark:text-[#9CA3AF]">
                              {msg.toolsUsed.join(" · ")}
                            </span>
                          ) : null}
                        </div>
                        {msg.ledgerLabel ? (
                          <p className="mb-2 font-mono text-[9.5px] text-[#5A6270] dark:text-[#9CA3AF]">
                            {msg.ledgerLabel}
                          </p>
                        ) : null}
                        <StructuredText content={msg.content} />
                      </div>

                      {msg.cards && msg.cards.length > 0 ? (
                        <div className="space-y-2">
                          {msg.cards.map((card) => renderCard(card, () => setOpen(false)))}
                        </div>
                      ) : null}

                      {msg.followUps && msg.followUps.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {msg.followUps.map((f) => (
                            <button
                              key={f}
                              type="button"
                              onClick={() => void sendPrompt(f)}
                              className="cursor-pointer rounded-[6px] border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-1 text-[11px] font-medium text-[#1F242D] transition-colors hover:border-[#DC2626] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#E5E7EB] dark:hover:border-[#EF4444]"
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })
              )}

              {loading ? (
                <div className="flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] px-3.5 py-2.5 font-mono text-[11px] text-[#5A6270] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#9CA3AF]">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#DC2626] dark:text-[#EF4444]" strokeWidth={2} />
                  Querying KPK merit &amp; fee ledger...
                </div>
              ) : null}
            </div>

            {/* Sticky Bottom Command Input Dock */}
            <div className="shrink-0 border-t border-[#E2E4E8] bg-white p-3.5 dark:border-[#282C32] dark:bg-[#141618]">
              {prefillLabel ? (
                <div className="mb-2 flex items-center justify-between gap-2 rounded-[6px] border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-mono text-[10.5px] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]">
                  <span className="truncate">{prefillLabel}</span>
                  <button
                    type="button"
                    onClick={() => setPrefill(null)}
                    className="shrink-0 cursor-pointer hover:opacity-75"
                    aria-label="Clear active context"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : null}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendPrompt(input);
                }}
                className="flex items-center gap-2"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={600}
                  placeholder="Ask in English or Roman Urdu (e.g. 980/1200 ETEA 65)..."
                  className="h-10 min-w-0 flex-1 rounded-[8px] border border-[#D1D5DB] bg-[#F8F9FA] px-3 text-[16px] text-[#0B0D10] outline-none transition-colors placeholder:text-[#5A6270]/75 focus:border-[#DC2626] dark:border-[#3A3F47] dark:bg-[#1F2226] dark:text-[#F9FAFB] dark:placeholder:text-[#9CA3AF]/70 dark:focus:border-[#EF4444] sm:text-[13px]"
                  aria-label="Advisor prompt"
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send query"
                  className="inline-flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#DC2626] px-3.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-45 dark:bg-[#DC2626] dark:hover:bg-[#EF4444]"
                >
                  <span>Ask</span>
                  <CornerDownLeft className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </form>

              <div className="mt-2 flex items-center justify-between gap-2 font-mono text-[10px] text-[#5A6270] dark:text-[#9CA3AF]">
                <span>Verify official portal before fee deposit</span>
                <span className="hidden sm:inline">Ctrl+J toggle · Esc close</span>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  );
}
