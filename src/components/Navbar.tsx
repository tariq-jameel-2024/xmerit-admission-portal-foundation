"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Bookmark, ChevronDown, ChevronRight, Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

import { AdvisorDrawer } from "@/components/AdvisorDrawer";
import { GlobalSearchModal } from "@/components/GlobalSearchModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { XMeritBrandLogo } from "@/components/XMeritBrandLogo";
import { useShortlist } from "@/context/ShortlistContext";
import { openAdvisorDrawer } from "@/lib/advisor/events";
import { cn } from "@/lib/format";

type NavChild = { href: string; label: string; note?: string };
type NavItem = { href: string; label: string; children?: NavChild[] };

const NAV_ITEMS: NavItem[] = [
  { href: "/", label: "Home" },
  {
    href: "/merit-calculator",
    label: "Calculator",
    children: [
      { href: "/merit-calculator?mode=bs", label: "BS Admissions (After FSc)" },
      { href: "/merit-calculator?mode=bs-part1", label: "1st Year BS Provisional (Part-I /600)" },
      { href: "/merit-calculator?mode=fsc", label: "FSc 1st Year (After Matric /1200)" },
      { href: "/merit-calculator?mode=fsc-part2", label: "FSc 2nd Year Migration & Waivers" },
    ],
  },
  {
    href: "/universities",
    label: "Universities",
    children: [
      { href: "/universities", label: "All 43 KPK Universities" },
      { href: "/universities?sector=PUBLIC", label: "Public Sector Flagships (UET, UOP, KMU, ICP, IMS)" },
      { href: "/universities?sector=PRIVATE", label: "Private + Merit Waivers (CECOS, FAST, GIKI, SUIT)" },
      { href: "/universities?district=Peshawar", label: "Peshawar Campus Hub" },
      { href: "/map", label: "Campus Map (Exact Locations)" },
    ],
  },
  {
    href: "/hed-bs-colleges",
    label: "BS Colleges",
    children: [
      { href: "/hed-bs-colleges", label: "All 13 KPK BS Colleges" },
      { href: "/hed-bs-colleges?sector=PUBLIC", label: "Public HED Colleges (No Entry Test · PKR 5.5k–7.5k/yr)" },
      { href: "/institutes/edwardes-college-peshawar", label: "Autonomous Flagship (Edwardes College Peshawar)" },
      { href: "/map?focus=government-college-peshawar", label: "Campus Map (Exact Locations)" },
    ],
  },
  {
    href: "/fsc-colleges",
    label: "FSc Colleges",
    children: [
      { href: "/fsc-colleges", label: "All FSc 1st & 2nd Year Colleges" },
      { href: "/fsc-colleges?sector=AUTONOMOUS", label: "Historic & Autonomous (Islamia College, Edwardes, JCW)" },
      { href: "/fsc-colleges?sector=PUBLIC", label: "Public HED Govt FSc Colleges (PKR 5,000–7,500/yr)" },
      { href: "/fsc-colleges?sector=PRIVATE", label: "Private Networks + Matric Scholarships (Hadaf, PMDC, Peace)" },
      { href: "/map", label: "Campus Map (Exact Locations)" },
    ],
  },
  {
    href: "/fields",
    label: "Fields",
    children: [
      { href: "/fields?discipline=cs-ai", label: "CS, AI & Software Engineering" },
      { href: "/fields?discipline=cyber-it", label: "Cyber Security & Data Science" },
      { href: "/fields?discipline=engineering", label: "Core Engineering (Civil, Electrical, Mech)" },
      { href: "/fields?discipline=medical-allied", label: "Allied Health, BSN, DPT & Pharm-D" },
      { href: "/fields?discipline=business", label: "Business (BBA), Accounting & Sciences" },
    ],
  },
  {
    href: "/compare",
    label: "Compare",
    children: [
      { href: "/compare", label: "Open Custom Side-by-Side Matrix" },
      { href: "/compare?preset=cs", label: "CECOS vs FAST vs IMSciences (CS)" },
      { href: "/compare?preset=engineering", label: "UET vs GIKI vs CECOS (Engineering)" },
      { href: "/compare?preset=colleges", label: "ICP vs Edwardes vs GC Peshawar" },
    ],
  },
  {
    href: "/deadlines",
    label: "Deadlines",
    children: [
      { href: "/deadlines", label: "All KPK Admission Cycles (Spring / Fall 2027)" },
      { href: "/deadlines?tab=tests", label: "Entrance Tests (ETEA, KMU-CAT, MDCAT, NAT)" },
      { href: "/deadlines?intake=spring", label: "Spring Intake Universities" },
    ],
  },
  {
    href: "/past-papers",
    label: "Past Papers",
    children: [
      { href: "/past-papers", label: "Past Papers Hub (Central & Universities)" },
      { href: "/past-papers/tests/ETEA", label: "ETEA Engineering / Medical Archive" },
      { href: "/past-papers/tests/KMU-CAT", label: "KMU-CAT Nursing & Allied Archive" },
      { href: "/past-papers/tests/MDCAT", label: "MDCAT Medical & Dental Archive" },
      { href: "/past-papers/tests/NTS-NAT", label: "NTS-NAT General Archive" },
    ],
  },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  const base = href.split("?")[0] || href;
  if (base === "/") return pathname === "/";
  return pathname === base || pathname.startsWith(`${base}/`);
}

function DesktopNavItem({
  item,
  pathname,
  hoveredHref,
  setHoveredHref,
  openDropdown,
  setOpenDropdown,
}: {
  item: NavItem;
  pathname: string;
  hoveredHref: string | null;
  setHoveredHref: Dispatch<SetStateAction<string | null>>;
  openDropdown: string | null;
  setOpenDropdown: Dispatch<SetStateAction<string | null>>;
}) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasChildren = !!item.children?.length;
  const active = isActive(pathname, item.href);
  const isOpen = openDropdown === item.href;
  const hovered = hoveredHref === item.href;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const openNow = () => {
    clearTimer();
    setHoveredHref(item.href);
    if (hasChildren) setOpenDropdown(item.href);
  };

  const closeSoon = () => {
    clearTimer();
    timerRef.current = setTimeout(() => {
      setHoveredHref((current) => (current === item.href ? null : current));
      setOpenDropdown((current) => (current === item.href ? null : current));
    }, 120);
  };

  useEffect(() => () => clearTimer(), []);

  return (
    <li
      className="relative flex h-[60px] items-center"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onFocus={openNow}
      onBlur={(e) => {
        const next = e.relatedTarget as Node | null;
        if (next && (e.currentTarget as HTMLElement).contains(next)) return;
        closeSoon();
      }}
    >
      <div className="relative flex items-center">
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          aria-haspopup={hasChildren ? "menu" : undefined}
          aria-expanded={hasChildren ? isOpen : undefined}
          className={cn(
            "relative inline-flex items-center gap-1 whitespace-nowrap rounded-[6px] px-1.5 py-1.5 text-[12px] font-medium transition-colors duration-150 xl:px-2.5 xl:text-[13px]",
            active
              ? "text-[#0B0D10] dark:text-[#F9FAFB]"
              : "text-[#5A6270] hover:text-[#0B0D10] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]",
          )}
          onClick={() => setOpenDropdown(null)}
        >
          {hovered ? (
            <motion.span
              layoutId="nav-hover-tile"
              className="absolute inset-0 -z-10 rounded-[6px] bg-[#DC2626]/[0.07] dark:bg-[#EF4444]/[0.12]"
              transition={{ type: "spring", stiffness: 460, damping: 36 }}
            />
          ) : null}
          <span className="relative z-10 whitespace-nowrap">{item.label}</span>
          {active ? (
            <span
              aria-hidden="true"
              className="relative z-10 h-1.5 w-1.5 rounded-[2px] bg-[#DC2626] dark:bg-[#EF4444]"
            />
          ) : null}
        </Link>

        {hasChildren ? (
          <button
            type="button"
            aria-label={`Open ${item.label} menu`}
            aria-haspopup="menu"
            aria-expanded={isOpen}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              clearTimer();
              setOpenDropdown(isOpen ? null : item.href);
            }}
            className={cn(
              "relative z-10 -ml-1 inline-flex h-6 w-5 cursor-pointer items-center justify-center rounded-[5px] text-[#5A6270] transition-colors hover:text-[#0B0D10] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]",
              isOpen && "text-[#DC2626] dark:text-[#EF4444]",
            )}
          >
            <ChevronDown
              className={cn("h-3 w-3 transition-transform duration-150", isOpen && "rotate-180")}
              strokeWidth={2}
            />
          </button>
        ) : null}
      </div>

      {/* Sharp active bottom hairline indicator */}
      {active ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-2 right-2 h-[2px] bg-[#DC2626] dark:bg-[#EF4444]"
        />
      ) : null}

      <AnimatePresence>
        {hasChildren && isOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "absolute top-[calc(100%+1px)] z-[70] w-[328px]",
              item.label === "Deadlines" ||
              item.label === "Past Papers" ||
              item.label === "Compare" ||
              item.label === "Fields"
                ? "right-0"
                : "left-0",
            )}
          >
            <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] dark:border-[#282C32] dark:bg-[#17191C] dark:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
              <div className="border-b border-[#E2E4E8] px-2.5 pb-1.5 pt-1 dark:border-[#282C32]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5A6270] dark:text-[#9CA3AF]">
                  {item.label}
                </p>
              </div>
              <div className="mt-1 space-y-0.5">
                {item.children!.map((child) => (
                  <Link
                    key={`${item.href}-${child.href}-${child.label}`}
                    href={child.href}
                    role="menuitem"
                    onClick={() => setOpenDropdown(null)}
                    className="group/item flex items-start gap-2.5 rounded-[7px] px-2.5 py-2 text-left transition-colors hover:bg-[#FEF2F2] dark:hover:bg-[rgba(239,68,68,0.10)]"
                  >
                    <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-[2px] bg-[#C6CAD2] transition-colors group-hover/item:bg-[#DC2626] dark:bg-[#3A3F47] dark:group-hover/item:bg-[#EF4444]" />
                    <span className="text-[12.5px] font-medium leading-snug text-[#1F242D] group-hover/item:text-[#B91C1C] dark:text-[#E5E7EB] dark:group-hover/item:text-[#FCA5A5]">
                      {child.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  );
}

export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const { items } = useShortlist();
  const shortlistCount = items.length;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 300, damping: 34, restDelta: 0.001 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        if (openDropdown) {
          setOpenDropdown(null);
          return;
        }
        if (open) {
          setOpen(false);
          return;
        }
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        const typing =
          tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable;
        if (!typing) {
          e.preventDefault();
          setSearchOpen(true);
        }
      }
    };
    const onOpenSearch = () => setSearchOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("xmerit:open-search", onOpenSearch);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("xmerit:open-search", onOpenSearch);
    };
  }, [open, openDropdown]);

  useEffect(() => {
    setOpen(false);
    setOpenDropdown(null);
    setMobileExpanded(null);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = headerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      {/* Top viewport crimson scroll progress bar */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2px] origin-left bg-gradient-to-r from-[#991B1B] via-[#DC2626] to-[#EF4444]"
        style={{ scaleX }}
      />

      {/* Full-width docked enterprise top bar */}
      <header
        ref={headerRef}
        onMouseMove={handleMouseMove}
        className="group sticky top-0 z-50 w-full border-b border-[#E2E4E8] bg-white/95 backdrop-blur-md dark:border-[#282C32] dark:bg-[#141618]/95"
      >
        {/* Subtle Crimson cursor spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{
              background:
                "radial-gradient(240px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(220, 38, 38, 0.07), transparent 72%)",
            }}
          />
        </div>

        <nav className="relative z-10 mx-auto flex h-[60px] w-full max-w-7xl items-center justify-between gap-1.5 px-4 sm:px-5 lg:px-6 xl:px-8">
          <Link
            href="/"
            className="mr-2 flex shrink-0 items-center rounded-[6px] py-1 transition-opacity hover:opacity-85 xl:mr-4"
            aria-label="xMerit home"
          >
            <XMeritBrandLogo iconClassName="h-[26px] w-auto sm:h-[28px]" />
          </Link>

          <ul className="hidden items-center gap-0 lg:flex xl:gap-0.5">
            {NAV_ITEMS.map((item) => (
              <DesktopNavItem
                key={item.href}
                item={item}
                pathname={pathname}
                hoveredHref={hoveredHref}
                setHoveredHref={setHoveredHref}
                openDropdown={openDropdown}
                setOpenDropdown={setOpenDropdown}
              />
            ))}
          </ul>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5 xl:gap-2">
            {/* Desktop Shortlist utility */}
            <Link
              href="/shortlist"
              aria-label={shortlistCount > 0 ? `Saved Shortlist (${shortlistCount})` : "Saved Shortlist"}
              title="Saved Shortlist"
              className="relative hidden h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-[#FFFFFF] text-[#5A6270] transition-colors hover:border-[#C6CAD2] hover:bg-[#F0F1F3] hover:text-[#0B0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#9CA3AF] dark:hover:border-[#3A3F47] dark:hover:bg-[#1F2226] dark:hover:text-[#F9FAFB] lg:inline-flex"
            >
              <Bookmark className="h-[15px] w-[15px]" strokeWidth={1.75} />
              {shortlistCount > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-[4px] bg-[#DC2626] px-1 font-mono text-[9px] font-bold leading-none text-white tabular-nums ring-2 ring-white dark:bg-[#EF4444] dark:ring-[#141618]">
                  {shortlistCount}
                </span>
              ) : null}
            </Link>

            {/* Search utility */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search (Ctrl+K)"
              title="Search (Ctrl+K)"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-[#FFFFFF] text-[#5A6270] transition-colors hover:border-[#C6CAD2] hover:bg-[#F0F1F3] hover:text-[#0B0D10] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DC2626] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#9CA3AF] dark:hover:border-[#3A3F47] dark:hover:bg-[#1F2226] dark:hover:text-[#F9FAFB]"
            >
              <Search className="h-[15px] w-[15px]" strokeWidth={1.75} />
            </button>

            {/* Desktop precision theme toggle */}
            <div className="hidden lg:block">
              <ThemeToggle />
            </div>

            <Link
              href="/merit-calculator"
              className="hidden h-8 shrink-0 items-center whitespace-nowrap rounded-[7px] bg-[#DC2626] px-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C] active:bg-[#991B1B] dark:hover:bg-[#EF4444] lg:inline-flex xl:px-3.5 xl:text-[12.5px]"
            >
              Check Merit
            </Link>

            {/* Crisp 3-line (≡) mobile menu button */}
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="xmerit-mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex h-8 w-9 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-[#FFFFFF] text-[#0B0D10] transition-colors hover:bg-[#F0F1F3] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#F9FAFB] dark:hover:bg-[#1F2226] lg:hidden"
            >
              <span className="relative flex h-4 w-4 flex-col items-center justify-center" aria-hidden="true">
                <motion.span
                  className="absolute h-[1.75px] w-4 bg-current"
                  animate={open ? { y: 0, rotate: 45 } : { y: -5, rotate: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span
                  className="absolute h-[1.75px] w-4 bg-current"
                  animate={open ? { opacity: 0, scaleX: 0.35 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span
                  className="absolute h-[1.75px] w-4 bg-current"
                  animate={open ? { y: 0, rotate: -45 } : { y: 5, rotate: 0 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </button>
          </div>
        </nav>

        <AnimatePresence initial={false}>
          {open ? (
            <>
              <motion.button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 top-[60px] z-40 bg-black/25 backdrop-blur-[2px] dark:bg-black/50 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                onClick={() => setOpen(false)}
              />
              <motion.div
                id="xmerit-mobile-nav"
                key="mobile-nav"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-50 border-t border-[#E2E4E8] bg-white shadow-[0_12px_32px_rgba(0,0,0,0.12)] dark:border-[#282C32] dark:bg-[#17191C] lg:hidden"
              >
                <div className="max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain p-3">
                  <div className="px-2 pb-2 pt-1">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5A6270] dark:text-[#9CA3AF]">
                      Navigation
                    </p>
                  </div>

                  <ul className="space-y-0.5">
                    {NAV_ITEMS.map((item) => {
                      const active = isActive(pathname, item.href);
                      const hasChildren = !!item.children?.length;
                      const expanded = mobileExpanded === item.href;

                      if (!hasChildren) {
                        return (
                          <li key={item.href}>
                            <Link
                              href={item.href}
                              onClick={() => setOpen(false)}
                              className={cn(
                                "flex min-h-[42px] items-center justify-between rounded-[7px] px-3 py-2 text-[14px] font-medium transition-colors",
                                active
                                  ? "bg-[#FEF2F2] text-[#B91C1C] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]"
                                  : "text-[#1F242D] hover:bg-[#F0F1F3] dark:text-[#E5E7EB] dark:hover:bg-[#1F2226]",
                              )}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className={cn(
                                    "h-1.5 w-1.5 rounded-[2px]",
                                    active ? "bg-[#DC2626] dark:bg-[#EF4444]" : "bg-transparent",
                                  )}
                                  aria-hidden="true"
                                />
                                {item.label}
                              </span>
                              <ChevronRight className="h-4 w-4 text-[#5A6270] dark:text-[#9CA3AF]" strokeWidth={1.7} />
                            </Link>
                          </li>
                        );
                      }

                      return (
                        <li key={item.href}>
                          <div
                            className={cn(
                              "flex min-h-[42px] items-center gap-1 rounded-[7px] px-1 transition-colors",
                              active
                                ? "bg-[#FEF2F2] dark:bg-[rgba(239,68,68,0.10)]"
                                : "hover:bg-[#F0F1F3] dark:hover:bg-[#1F2226]",
                            )}
                          >
                            <Link
                              href={item.href}
                              onClick={() => setOpen(false)}
                              className={cn(
                                "flex min-h-[42px] flex-1 items-center gap-2.5 rounded-[6px] px-2 py-2 text-[14px] font-medium",
                                active
                                  ? "text-[#B91C1C] dark:text-[#FCA5A5]"
                                  : "text-[#1F242D] dark:text-[#E5E7EB]",
                              )}
                            >
                              <span
                                className={cn(
                                  "h-1.5 w-1.5 rounded-[2px]",
                                  active ? "bg-[#DC2626] dark:bg-[#EF4444]" : "bg-transparent",
                                )}
                                aria-hidden="true"
                              />
                              {item.label}
                            </Link>
                            <button
                              type="button"
                              aria-label={expanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
                              aria-expanded={expanded}
                              onClick={() => setMobileExpanded(expanded ? null : item.href)}
                              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-[#5A6270] hover:bg-black/[0.05] dark:text-[#9CA3AF] dark:hover:bg-white/[0.06]"
                            >
                              <ChevronDown
                                className={cn("h-4 w-4 transition-transform duration-150", expanded && "rotate-180")}
                                strokeWidth={1.8}
                              />
                            </button>
                          </div>

                          <AnimatePresence initial={false}>
                            {expanded ? (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                                className="overflow-hidden"
                              >
                                <div className="space-y-0.5 pb-1 pl-4 pr-1 pt-1">
                                  {item.children!.map((child) => (
                                    <Link
                                      key={`${item.href}-${child.href}-${child.label}`}
                                      href={child.href}
                                      onClick={() => setOpen(false)}
                                      className="flex min-h-[38px] items-start gap-2.5 rounded-[6px] px-3 py-2 text-[12.5px] leading-snug text-[#5A6270] hover:bg-[#F0F1F3] hover:text-[#0B0D10] dark:text-[#9CA3AF] dark:hover:bg-[#1F2226] dark:hover:text-[#F9FAFB]"
                                    >
                                      <span className="mt-[7px] h-1 w-1 shrink-0 rounded-[1px] bg-[#C6CAD2] dark:bg-[#3A3F47]" aria-hidden="true" />
                                      <span>{child.label}</span>
                                    </Link>
                                  ))}
                                </div>
                              </motion.div>
                            ) : null}
                          </AnimatePresence>
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-3 border-t border-[#E2E4E8] px-2 pb-2 pt-3 dark:border-[#282C32]">
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5A6270] dark:text-[#9CA3AF]">
                      Quick Tools &amp; Appearance
                    </p>
                  </div>

                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        openAdvisorDrawer({ source: "navbar" });
                      }}
                      className="flex min-h-[50px] w-full cursor-pointer items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] bg-[#F8F9FA] px-3 py-2.5 text-left transition-colors hover:border-[#DC2626] dark:border-[#2E3238] dark:bg-[#1E2024] dark:hover:border-[#EF4444]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
                          <span aria-hidden="true" className="h-2 w-2 rounded-[2px] bg-[#DC2626] dark:bg-[#EF4444]" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
                            Ask xMerit Advisor
                          </p>
                          <p className="truncate text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
                            Merits, fees, waivers &amp; BISE guide (EN / Urdu)
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 text-[#5A6270] dark:text-[#9CA3AF]" strokeWidth={1.7} />
                    </button>

                    <Link
                      href="/shortlist"
                      onClick={() => setOpen(false)}
                      className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] px-3 py-2.5 text-left transition-colors hover:border-[#C6CAD2] dark:border-[#282C32] dark:bg-[#1F2226]"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-white text-[#0B0D10] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#F9FAFB]">
                          <Bookmark className="h-4 w-4" strokeWidth={1.7} />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
                            Saved Shortlist
                          </p>
                          <p className="truncate text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
                            {shortlistCount > 0
                              ? `${shortlistCount} saved option${shortlistCount === 1 ? "" : "s"} · Open plan`
                              : "Save programmes and export PDF"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {shortlistCount > 0 ? (
                          <span className="inline-flex min-w-[20px] items-center justify-center rounded-[4px] bg-[#DC2626] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums dark:bg-[#EF4444]">
                            {shortlistCount}
                          </span>
                        ) : null}
                        <ChevronRight className="h-4 w-4 text-[#5A6270] dark:text-[#9CA3AF]" strokeWidth={1.7} />
                      </div>
                    </Link>

                    <div className="flex min-h-[50px] w-full items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] px-3 py-2.5 dark:border-[#282C32] dark:bg-[#1F2226]">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[7px] border border-[#E2E4E8] bg-white text-[#0B0D10] dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#F9FAFB]">
                          <Sun className="h-4 w-4 dark:hidden" strokeWidth={1.7} />
                          <Moon className="hidden h-4 w-4 dark:block" strokeWidth={1.7} />
                        </span>
                        <div>
                          <p className="text-[13px] font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
                            Appearance
                          </p>
                          <p className="text-[11px] text-[#5A6270] dark:text-[#9CA3AF]">
                            <span className="dark:hidden">Swiss Paper Light</span>
                            <span className="hidden dark:inline">Graphite Charcoal Dark</span>
                          </p>
                        </div>
                      </div>
                      <ThemeToggle />
                    </div>
                  </div>

                  <div className="mt-3 pt-1">
                    <Link
                      href="/merit-calculator"
                      onClick={() => setOpen(false)}
                      className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] dark:hover:bg-[#EF4444]"
                    >
                      Check My Merit
                      <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <AdvisorDrawer />
    </>
  );
}

export default Navbar;
