"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BookOpen, Building2, Calculator, CalendarDays, GitCompareArrows, GraduationCap, Landmark, Search, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { openAdvisorDrawer } from "@/lib/advisor/events";
import { cn, formatCompactPkr, initialsFor } from "@/lib/format";

type InstituteKind = "institute";
type ProgramKind = "program";

interface InstituteIndexItem {
  kind: InstituteKind;
  id: string;
  slug: string;
  name: string;
  shortName: string;
  type: "UNIVERSITY" | "COLLEGE";
  sector: "PUBLIC" | "PRIVATE" | "SEMI_GOVT";
  district: string;
  bestForFields: string[];
  programCount: number;
  lowestFee: number | null;
}

interface ProgramIndexItem {
  kind: ProgramKind;
  id: string;
  name: string;
  programSlug: string;
  instituteSlug: string;
  instituteName: string;
  instituteShortName: string;
  district: string;
  instituteType: "UNIVERSITY" | "COLLEGE";
  semesterFee: number | null;
  closingMerit: number | null;
  acceptedTests: string[];
  category: string;
}

interface FscIndexItem {
  kind: "fsc";
  id: string;
  collegeSlug: string;
  groupSlug: string;
  collegeName: string;
  collegeShortName: string;
  groupName: string;
  track?: string;
  district: string;
  biseBoard: string;
  sector: "PUBLIC_HED" | "AUTONOMOUS" | "PRIVATE";
  gender: "BOYS" | "GIRLS" | "CO_ED";
  firstYearFee: number;
  secondYearFee: number;
  twoYearTotal: number;
  closingMerit: string | number;
  acceptsSecondYearMigration: boolean;
}

interface SearchIndex {
  institutes: InstituteIndexItem[];
  programs: ProgramIndexItem[];
  fscGroups?: FscIndexItem[];
}

type Tab = "all" | "universities" | "colleges" | "fsc" | "programs";

interface QuickTool {
  kind: "tool";
  id: string;
  label: string;
  hint: string;
  href: string;
  icon: typeof Calculator;
}

const QUICK_TOOLS: QuickTool[] = [
  { kind: "tool", id: "t-calc", label: "Merit Calculator", hint: "Calculate your aggregate and see ranked programmes", href: "/merit-calculator", icon: Calculator },
  { kind: "tool", id: "t-compare", label: "Compare Institutes", hint: "Side-by-side fee, merit, and test comparison", href: "/compare", icon: GitCompareArrows },
  { kind: "tool", id: "t-fields", label: "Fields Guide", hint: "Best KPK options by discipline and career path", href: "/fields", icon: BookOpen },
  { kind: "tool", id: "t-deadlines", label: "Admission Deadlines", hint: "Verified windows and official portal links", href: "/deadlines", icon: CalendarDays },
  { kind: "tool", id: "t-unis", label: "All Universities", hint: "KPK universities with filters and programme data", href: "/universities", icon: Building2 },
  { kind: "tool", id: "t-colleges", label: "HED BS Colleges", hint: "Direct FSc merit, no entry test", href: "/hed-bs-colleges", icon: Landmark },
  { kind: "tool", id: "t-fsc", label: "FSc Colleges (1st & 2nd Year)", hint: "KPK Intermediate colleges, fees, migration & scholarships", href: "/fsc-colleges", icon: GraduationCap },
];

const QUICK_PILLS = [
  "BS Computer Science",
  "FSc Pre-Medical Peshawar",
  "2nd Year Migration",
  "No Entry Test (HED Colleges)",
  "CECOS Scholarships",
  "KMU Allied Health",
  "Under PKR 25k/sem",
] as const;

type ResultRow =
  | { kind: "institute"; item: InstituteIndexItem; href: string }
  | { kind: "program"; item: ProgramIndexItem; href: string }
  | { kind: "fsc"; item: FscIndexItem; href: string }
  | { kind: "tool"; item: QuickTool; href: string };

let cachedIndex: SearchIndex | null = null;
let inflight: Promise<SearchIndex> | null = null;

function loadIndex(): Promise<SearchIndex> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  if (!inflight) {
    inflight = fetch("/api/search-index")
      .then((r) => {
        if (!r.ok) throw new Error("index");
        return r.json() as Promise<SearchIndex>;
      })
      .then((data) => {
        cachedIndex = data;
        inflight = null;
        return data;
      })
      .catch((err) => {
        inflight = null;
        throw err;
      });
  }
  return inflight;
}

function sectorLabel(s: InstituteIndexItem["sector"]) {
  if (s === "SEMI_GOVT") return "Autonomous";
  if (s === "PUBLIC") return "Public";
  return "Private";
}

function instituteBadge(item: InstituteIndexItem) {
  if (item.type === "COLLEGE") return item.sector === "SEMI_GOVT" ? "Autonomous College" : "HED BS College";
  return "University";
}

function normalize(s: string) {
  return s.toLowerCase().trim();
}

function matchesInstitute(item: InstituteIndexItem, q: string) {
  const hay = [
    item.name,
    item.shortName,
    item.district,
    item.sector,
    sectorLabel(item.sector),
    item.type,
    instituteBadge(item),
    ...item.bestForFields,
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
}

function matchesProgram(item: ProgramIndexItem, q: string) {
  const feeHint = item.semesterFee ? `${item.semesterFee} pkr ${Math.round(item.semesterFee / 1000)}k` : "";
  const hay = [
    item.name,
    item.instituteName,
    item.instituteShortName,
    item.district,
    item.category,
    ...item.acceptedTests,
    item.instituteType === "COLLEGE" ? "hed college direct fsc no test" : "university",
    feeHint,
  ]
    .join(" ")
    .toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  // special "under XXk" handling
  const underMatch = q.match(/under\s+(\d+)\s*k/i);
  if (underMatch) {
    const limit = Number(underMatch[1]) * 1000;
    if (item.semesterFee == null || item.semesterFee > limit) return false;
    const rest = tokens.filter((t) => !/^(under|pkr|k|sem|\/sem|\d+k?)$/.test(t));
    return rest.every((tok) => hay.includes(tok));
  }
  if (q.includes("no entry test") || q.includes("no test") || q.includes("direct fsc")) {
    const isDirect = item.acceptedTests.some((t) => /direct|no entry|none/i.test(t));
    if (!isDirect) return false;
    const rest = tokens.filter((t) => !["no", "entry", "test", "direct", "fsc", "(hed", "colleges)", "hed"].includes(t));
    return rest.every((tok) => hay.includes(tok));
  }
  return tokens.every((tok) => hay.includes(tok));
}

function matchesTool(item: QuickTool, q: string) {
  const hay = `${item.label} ${item.hint} ${item.href}`.toLowerCase();
  return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
}

function matchesFsc(item: FscIndexItem, q: string) {
  const hay = [
    item.collegeName,
    item.collegeShortName,
    item.groupName,
    item.track ?? "",
    item.district,
    item.biseBoard,
    item.sector,
    item.gender,
    "fsc intermediate 1st year 2nd year part-i part-ii hssc migration",
    item.acceptsSecondYearMigration ? "migration transfer lateral" : "",
    `${item.firstYearFee} ${item.secondYearFee} ${item.twoYearTotal}`,
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).filter(Boolean).every((tok) => hay.includes(tok));
}

export function GlobalSearchModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState<Tab>("all");
  const [index, setIndex] = useState<SearchIndex | null>(cachedIndex);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setTab("all");
    setActive(0);
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    if (!cachedIndex) {
      setLoading(true);
      loadIndex()
        .then((data) => setIndex(data))
        .catch(() => setIndex({ institutes: [], programs: [] }))
        .finally(() => setLoading(false));
    } else {
      setIndex(cachedIndex);
    }
    return () => clearTimeout(t);
  }, [open]);

  // Close on route change
  useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const q = normalize(query);

  const results = useMemo<ResultRow[]>(() => {
    if (!index) return [];
    const rows: ResultRow[] = [];
    const fsc = index.fscGroups ?? [];

    const showInstitutes = tab === "all" || tab === "universities" || tab === "colleges";
    const showPrograms = tab === "all" || tab === "programs";
    const showFsc = tab === "all" || tab === "fsc";
    const showTools = tab === "all";

    if (q) {
      if (showInstitutes) {
        for (const item of index.institutes) {
          if (tab === "universities" && item.type !== "UNIVERSITY") continue;
          if (tab === "colleges" && item.type !== "COLLEGE") continue;
          if (matchesInstitute(item, q)) {
            rows.push({ kind: "institute", item, href: `/institutes/${item.slug}` });
          }
        }
      }
      if (showFsc) {
        for (const item of fsc) {
          if (matchesFsc(item, q)) {
            rows.push({ kind: "fsc", item, href: `/fsc-colleges/${item.collegeSlug}/${item.groupSlug}` });
          }
        }
      }
      if (showPrograms) {
        for (const item of index.programs) {
          if (matchesProgram(item, q)) {
            rows.push({
              kind: "program",
              item,
              href: `/institutes/${item.instituteSlug}/programs/${item.programSlug}`,
            });
          }
        }
      }
      if (showTools) {
        for (const item of QUICK_TOOLS) {
          if (matchesTool(item, q)) rows.push({ kind: "tool", item, href: item.href });
        }
      }
    } else {
      // Empty query: show tools + a few institutes
      if (tab === "all") {
        for (const item of QUICK_TOOLS) rows.push({ kind: "tool", item, href: item.href });
        for (const item of fsc.slice(0, 4)) {
          rows.push({ kind: "fsc", item, href: `/fsc-colleges/${item.collegeSlug}/${item.groupSlug}` });
        }
      }
      if (showInstitutes) {
        const list = index.institutes.filter((i) => {
          if (tab === "universities") return i.type === "UNIVERSITY";
          if (tab === "colleges") return i.type === "COLLEGE";
          return true;
        });
        for (const item of list.slice(0, tab === "all" ? 4 : 20)) {
          rows.push({ kind: "institute", item, href: `/institutes/${item.slug}` });
        }
      }
      if (tab === "fsc") {
        for (const item of fsc.slice(0, 40)) {
          rows.push({ kind: "fsc", item, href: `/fsc-colleges/${item.collegeSlug}/${item.groupSlug}` });
        }
      }
      if (showPrograms && tab === "programs") {
        for (const item of index.programs.slice(0, 30)) {
          rows.push({ kind: "program", item, href: `/institutes/${item.instituteSlug}/programs/${item.programSlug}` });
        }
      }
    }

    // Cap results for speed
    return rows.slice(0, 80);
  }, [index, q, tab]);

  useEffect(() => {
    setActive(0);
  }, [q, tab]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const go = (href: string) => {
    onClose();
    router.push(href);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(0, results.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === "Enter") {
      const row = results[active];
      if (row) {
        e.preventDefault();
        go(row.href);
      }
    } else if (e.key === "Escape") {
      e.preventDefault();
      onClose();
    }
  };

  const tabs: { key: Tab; label: string }[] = [
    { key: "all", label: "All" },
    { key: "universities", label: "Universities" },
    { key: "colleges", label: "BS Colleges" },
    { key: "fsc", label: "FSc 1st & 2nd Year" },
    { key: "programs", label: "BS Programmes & Fees" },
  ];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-[#09090B]/35 px-3 pt-3  dark:bg-black/55 sm:px-6 sm:pt-[10vh]"
          aria-modal="true"
          role="dialog"
          aria-label="Search xMerit"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="flex w-full max-w-2xl flex-col overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] shadow-[0_20px_60px_rgba(20,23,22,0.18)] dark:border-[#282C32] dark:bg-[#17191C] max-h-[82dvh] sm:max-h-[min(78dvh,760px)]"
          >
            <div className="flex items-center gap-3 border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">
              <Search className="h-4 w-4 shrink-0 text-body" strokeWidth={1.8} />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search universities, BS/FSc programmes, colleges, districts, fees..."
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-body/70"
                aria-label="Search"
                autoComplete="off"
                spellCheck={false}
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => { setQuery(""); inputRef.current?.focus(); }}
                  className="rounded-md p-1 text-body hover:bg-[#09090B]/[0.05] hover:text-ink dark:hover:bg-white/[0.06]"
                  aria-label="Clear search"
                >
                  <X className="h-4 w-4" strokeWidth={1.8} />
                </button>
              ) : null}
              <div
                role="tablist"
                aria-label="Search or Ask Advisor"
                className="inline-flex shrink-0 items-center rounded-[7px] border border-[#E2E4E8] bg-[#F0F1F3] p-0.5 dark:border-[#282C32] dark:bg-[#111214]"
              >
                <span
                  role="tab"
                  aria-selected="true"
                  className="rounded-[5px] bg-white px-2 py-1 text-[11px] font-semibold text-[#0B0D10] shadow-xs dark:bg-[#1F2226] dark:text-[#F9FAFB]"
                >
                  Search
                </span>
                <button
                  type="button"
                  role="tab"
                  aria-selected="false"
                  onClick={() => {
                    const qText = query.trim();
                    onClose();
                    openAdvisorDrawer({
                      source: "search",
                      prompt: qText || undefined,
                    });
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] px-2 py-1 text-[11px] font-medium text-[#5A6270] transition-colors hover:text-[#DC2626] dark:text-[#9CA3AF] dark:hover:text-[#EF4444]"
                >
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-[1px] bg-[#DC2626] dark:bg-[#EF4444]" />
                  Ask Advisor
                </button>
              </div>
              <kbd className="hidden rounded-md border border-[#E2E4E8] bg-white px-1.5 py-0.5 font-mono text-[10px] text-body dark:border-[#282C32] dark:bg-[#1F2226] sm:inline-block">Esc</kbd>
            </div>

            <div className="flex gap-1.5 overflow-x-auto border-b border-[#E2E4E8] px-4 py-2.5 no-scrollbar dark:border-[#282C32] sm:flex-wrap sm:overflow-visible">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={cn(
                    "shrink-0 rounded-[5px] px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap",
                    tab === t.key
                      ? "bg-[#DC2626] text-white dark:bg-[#DC2626] dark:text-white"
                      : "text-body hover:bg-[#09090B]/[0.04] hover:text-ink dark:hover:bg-white/[0.05]",
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
              {loading ? (
                <div className="px-4 py-10 text-center text-sm text-body">Loading search index…</div>
              ) : results.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm font-medium text-ink">No match found</p>
                  <p className="mt-1 text-xs text-body">Try an institute name, programme, FSc group, district, BISE board, or fee like “under 25k”.</p>
                  <button
                    type="button"
                    onClick={() => { setQuery(""); setTab("all"); inputRef.current?.focus(); }}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] px-4 py-2 text-xs font-semibold text-ink hover:bg-[#09090B]/[0.03] dark:border-[#282C32] dark:hover:bg-white/[0.04]"
                  >
                    Clear search
                  </button>
                </div>
              ) : (
                <ul className="space-y-0.5">
                  {results.map((row, i) => {
                    const isActive = i === active;
                    if (row.kind === "tool") {
                      const Icon = row.item.icon;
                      return (
                        <li key={row.item.id} data-idx={i}>
                          <button
                            type="button"
                            onMouseEnter={() => setActive(i)}
                            onClick={() => go(row.href)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors",
                              isActive ? "bg-[#DC2626]/[0.08] dark:bg-[#DC2626]/[0.1]" : "hover:bg-[#09090B]/[0.03] dark:hover:bg-white/[0.04]",
                            )}
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#1F2226]">
                              <Icon className="h-4 w-4" strokeWidth={1.6} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-ink">{row.item.label}</span>
                              <span className="block truncate text-[11px] text-body">{row.item.hint}</span>
                            </span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-body" strokeWidth={1.6} />
                          </button>
                        </li>
                      );
                    }

                    if (row.kind === "institute") {
                      const item = row.item;
                      return (
                        <li key={item.id} data-idx={i}>
                          <button
                            type="button"
                            onMouseEnter={() => setActive(i)}
                            onClick={() => go(row.href)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors",
                              isActive ? "bg-[#DC2626]/[0.08] dark:bg-[#DC2626]/[0.1]" : "hover:bg-[#09090B]/[0.03] dark:hover:bg-white/[0.04]",
                            )}
                          >
                            <span className={cn(
                              "flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border text-[10px] font-bold tracking-[-0.01em]",
                              item.type === "COLLEGE"
                                ? "border-[#E2E4E8] bg-[#F4F5F7] text-[#0B0D10] dark:border-[#2F333B] dark:bg-[#22252A] dark:text-[#F9FAFB]"
                                : "border-[#DC2626]/15 bg-[#DC2626]/[0.07] text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.08] dark:text-[#EF4444]",
                            )}>
                              {initialsFor(item.shortName)}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                <span className="text-sm font-semibold text-ink">{item.shortName}</span>
                                <span className="text-[10px] font-semibold uppercase tracking-[0.05em] text-body">{instituteBadge(item)}</span>
                              </span>
                              <span className="block truncate text-[11px] text-body">{item.name} · {item.district}</span>
                            </span>
                            <span className="hidden shrink-0 text-right sm:block">
                              <span className="block font-mono text-[11px] font-medium text-ink numeric">{item.programCount} programmes</span>
                              <span className="block text-[10px] text-body">{item.lowestFee != null ? `from ${formatCompactPkr(item.lowestFee)}/sem` : "Fee on record"}</span>
                            </span>
                          </button>
                        </li>
                      );
                    }

                    if (row.kind === "fsc") {
                      const item = row.item;
                      return (
                        <li key={item.id} data-idx={i}>
                          <button
                            type="button"
                            onMouseEnter={() => setActive(i)}
                            onClick={() => go(row.href)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors",
                              isActive ? "bg-[#DC2626]/[0.08] dark:bg-[#DC2626]/[0.1]" : "hover:bg-[#09090B]/[0.03] dark:hover:bg-white/[0.04]",
                            )}
                          >
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#DC2626]/15 bg-[#FEF2F2] text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.08] dark:text-[#EF4444]">
                              <BookOpen className="h-4 w-4" strokeWidth={1.6} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-ink">{item.groupName}</span>
                              <span className="block truncate text-[11px] text-body">
                                {item.collegeShortName} · {item.district} · {item.biseBoard}
                                <span className="opacity-60"> · </span>
                                {item.acceptsSecondYearMigration ? "2nd-yr migration" : "1st-yr / continuation"}
                              </span>
                            </span>
                            <span className="shrink-0 text-right">
                              <span className="block font-mono text-[11px] font-semibold text-ink numeric">{formatCompactPkr(item.firstYearFee)}/yr</span>
                              <span className="block font-mono text-[10px] text-body numeric">2yr {formatCompactPkr(item.twoYearTotal)}</span>
                            </span>
                          </button>
                        </li>
                      );
                    }

                    const item = row.item;
                    return (
                      <li key={item.id} data-idx={i}>
                        <button
                          type="button"
                          onMouseEnter={() => setActive(i)}
                          onClick={() => go(row.href)}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-left transition-colors",
                            isActive ? "bg-[#DC2626]/[0.08] dark:bg-[#DC2626]/[0.1]" : "hover:bg-[#09090B]/[0.03] dark:hover:bg-white/[0.04]",
                          )}
                        >
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#1F2226]">
                            <GraduationCap className="h-4 w-4" strokeWidth={1.6} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">{item.name}</span>
                            <span className="block truncate text-[11px] text-body">
                              {item.instituteShortName} · {item.district}
                              <span className="opacity-60"> · </span>
                              {item.acceptedTests.some((t) => /direct|none/i.test(t)) ? "Direct FSc / No test" : item.acceptedTests[0] ?? "Test applies"}
                            </span>
                          </span>
                          <span className="shrink-0 text-right">
                            <span className="block font-mono text-[11px] font-semibold text-ink numeric">{item.semesterFee != null ? `${formatCompactPkr(item.semesterFee)}/sem` : "—"}</span>
                            <span className="block font-mono text-[10px] text-body numeric">{item.closingMerit != null ? `${item.closingMerit.toFixed(1)}% closing` : "Closing N/A"}</span>
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {!q && !loading ? (
              <div className="border-t border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">
                <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Quick KPK searches</p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_PILLS.map((pill) => (
                    <button
                      key={pill}
                      type="button"
                      onClick={() => { setQuery(pill); setTab("all"); inputRef.current?.focus(); }}
                      className="rounded-[5px] border border-[#E2E4E8] bg-[#F6F6F4] px-3 py-1.5 text-[11px] font-medium text-body transition-colors hover:bg-white hover:text-ink dark:border-[#282C32] dark:bg-[#1F2226] dark:hover:bg-[#2A2D30]"
                    >
                      {pill}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => {
                const qText = query.trim();
                onClose();
                openAdvisorDrawer({
                  source: "search",
                  prompt: qText || undefined,
                });
              }}
              className="flex w-full cursor-pointer items-center justify-between gap-2 border-t border-[#E2E4E8] bg-[#F8F9FA] px-4 py-2.5 text-left text-[12px] font-medium text-[#1F242D] transition-colors hover:bg-[#FEF2F2] hover:text-[#B91C1C] dark:border-[#282C32] dark:bg-[#141618] dark:text-[#E5E7EB] dark:hover:bg-[rgba(239,68,68,0.10)] dark:hover:text-[#FCA5A5]"
            >
              <span className="flex min-w-0 items-center gap-2">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-[1px] bg-[#DC2626] dark:bg-[#EF4444]" />
                <span className="truncate">
                  Have marks or budget questions?{" "}
                  <span className="font-semibold text-[#DC2626] dark:text-[#EF4444]">
                    Ask xMerit Advisor →
                  </span>
                </span>
              </span>
              <kbd className="hidden shrink-0 rounded-[4px] border border-[#E2E4E8] bg-white px-1.5 py-0.5 font-mono text-[10px] text-body dark:border-[#282C32] dark:bg-[#1F2226] sm:inline-block">
                Ctrl J
              </kbd>
            </button>

            <div className="flex items-center justify-between gap-3 border-t border-[#E2E4E8] px-4 py-2.5 text-[10px] text-body dark:border-[#282C32]">
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline"><kbd className="font-mono">↑↓</kbd> navigate</span>
                <span className="hidden sm:inline"><kbd className="font-mono">Enter</kbd> open</span>
                <span><kbd className="font-mono">Esc</kbd> close</span>
              </div>
              <span className="font-mono numeric">{results.length} result{results.length === 1 ? "" : "s"}</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
