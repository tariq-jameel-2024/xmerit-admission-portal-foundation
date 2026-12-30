"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Bookmark, ChevronDown, ChevronRight, Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";

import { GlobalSearchModal } from "@/components/GlobalSearchModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { XMeritBrandLogo } from "@/components/XMeritBrandLogo";
import { useShortlist } from "@/context/ShortlistContext";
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
      { href: "/universities", label: "All 17 KPK Universities" },
      { href: "/universities?sector=PUBLIC", label: "Public Sector Flagships (UET, UOP, KMU, ICP, IMS)" },
      { href: "/universities?sector=PRIVATE", label: "Private + Merit Waivers (CECOS, FAST, GIKI, SUIT)" },
      { href: "/universities?district=Peshawar", label: "Peshawar Campus Hub" },
    ],
  },
  {
    href: "/hed-bs-colleges",
    label: "BS Colleges",
    children: [
      { href: "/hed-bs-colleges", label: "All 13 KPK BS Colleges" },
      { href: "/hed-bs-colleges?sector=PUBLIC", label: "Public HED Colleges (No Entry Test · PKR 5.5k–7.5k/yr)" },
      { href: "/institutes/edwardes-college-peshawar", label: "Autonomous Flagship (Edwardes College Peshawar)" },
      { href: "/hed-bs-colleges", label: "Peshawar, Mardan, Swat & Hazara Divisions" },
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
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  // Treat query links as active only when exact path matches; main nav uses base path.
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
      className="relative"
      onMouseEnter={openNow}
      onMouseLeave={closeSoon}
      onFocus={openNow}
      onBlur={(e) => {
        // Close when focus leaves the whole item.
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
            "relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[12.5px] font-medium transition-colors duration-150 xl:px-2.5 xl:text-[13px]",
            active
              ? "text-[#0E7C5B] dark:text-[#34D399]"
              : "text-body hover:text-ink dark:text-[#B0B7C0] dark:hover:text-[#F3F4F6]",
          )}
          onClick={() => {
            // Top label navigates; dropdown can remain closed.
            setOpenDropdown(null);
          }}
        >
          {hovered ? (
            <motion.span
              layoutId="nav-hover-pill"
              className="absolute inset-0 -z-10 rounded-full bg-[#109868]/10 dark:bg-[#109868]/[0.18]"
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            />
          ) : null}
          <span className="relative z-10 whitespace-nowrap">{item.label}</span>
          {active ? (
            <span
              aria-hidden="true"
              className="relative z-10 h-1 w-1 rounded-full bg-[#0E7C5B] dark:bg-[#34D399]"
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
              "relative z-10 -ml-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full text-body/80 transition-colors hover:text-ink dark:text-[#9CA3AF] dark:hover:text-[#F3F4F6]",
              isOpen && "text-[#0E7C5B] dark:text-[#34D399]"
            )}
          >
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform duration-200", isOpen && "rotate-180")} strokeWidth={1.8} />
          </button>
        ) : null}
      </div>

      <AnimatePresence>
        {hasChildren && isOpen ? (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={cn(
              "absolute top-[calc(100%+12px)] z-[70] w-[320px] pt-1",
              item.label === "Deadlines" || item.label === "Compare" || item.label === "Fields"
                ? "right-0"
                : "left-1/2 -translate-x-1/2"
            )}
          >
            <div className="rounded-2xl border border-black/10 bg-white/95 p-2 shadow-xl backdrop-blur-xl dark:border-[#2C3034] dark:bg-[#1A1C1E]/95">
              <div className="px-2 pb-1.5 pt-1">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-body/90 dark:text-[#9CA3AF]">
                  {item.label}
                </p>
              </div>
              <div className="space-y-0.5">
                {item.children!.map((child) => (
                  <Link
                    key={`${item.href}-${child.href}-${child.label}`}
                    href={child.href}
                    role="menuitem"
                    onClick={() => setOpenDropdown(null)}
                    className="group/item flex items-start gap-2.5 rounded-[12px] px-2.5 py-2.5 text-left transition-colors hover:bg-[#0E7C5B]/[0.06] dark:hover:bg-[#15A374]/[0.1]"
                  >
                    <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#141716]/20 transition-colors group-hover/item:bg-[#0E7C5B] dark:bg-[#7E8790] dark:group-hover/item:bg-[#34D399]" />
                    <span className="text-[12.5px] font-medium leading-snug text-ink/90 group-hover/item:text-[#0E7C5B] dark:text-[#E6E8EA] dark:group-hover/item:text-[#34D399]">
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
  const navRef = useRef<HTMLElement>(null);
  const { items } = useShortlist();
  const shortlistCount = items.length;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 280, damping: 32, restDelta: 0.001 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }
      if (e.key === "Escape") {
        if (openDropdown) { setOpenDropdown(null); return; }
        if (open) { setOpen(false); return; }
      }
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        const typing = tag === "input" || tag === "textarea" || tag === "select" || target?.isContentEditable;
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

  // Close menus on route change.
  useEffect(() => {
    setOpen(false);
    setOpenDropdown(null);
    setMobileExpanded(null);
  }, [pathname]);

  // Body scroll lock when mobile drawer is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    const el = navRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
    el.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
  };

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <motion.div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[#0E7C5B] via-[#109868] to-[#22C58B] shadow-[0_0_8px_rgba(16,152,104,0.45)]"
        style={{ scaleX }}
      />

      <header className="sticky top-0 z-50 bg-alabaster/95 px-3 pb-2.5 pt-2.5 backdrop-blur-md dark:bg-[#121314]/[0.88] sm:px-6 sm:pb-3 sm:pt-3">
        <motion.nav
          ref={navRef}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handleMouseMove}
          className="group relative mx-auto flex h-[52px] w-full max-w-6xl items-center justify-between gap-2 rounded-full border border-[#141716]/[0.08] bg-white/82 px-3.5 shadow-[0_1px_2px_rgba(20,23,22,0.04),0_10px_30px_-20px_rgba(20,23,22,0.25)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[#1A1C1E]/92 sm:gap-3 sm:px-4 lg:h-[56px] lg:px-5"
        >
          {/* Cursor spotlight */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full" aria-hidden="true">
            <div
              className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                background:
                  "radial-gradient(180px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(16, 152, 104, 0.13), transparent 75%)",
              }}
            />
            <div
              className="absolute inset-0 rounded-full opacity-0 transition-opacity duration-300 group-hover:opacity-100"
              style={{
                padding: "1px",
                background:
                  "radial-gradient(220px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgba(16, 152, 104, 0.28), transparent 72%)",
                WebkitMask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
                WebkitMaskComposite: "xor",
                maskComposite: "exclude",
              }}
            />
          </div>

          <Link
            href="/"
            className="relative z-10 mr-2 flex shrink-0 items-center rounded-full px-0.5 py-1 transition-opacity hover:opacity-85 sm:px-1 xl:mr-4"
            aria-label="xMerit home"
          >
            <XMeritBrandLogo iconClassName="h-[26px] w-auto sm:h-[30px]" />
          </Link>

          <ul className="relative z-10 hidden items-center gap-0.5 lg:flex xl:gap-1">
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

          <div className="relative z-10 flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Desktop-only: shortlist icon */}
            <Link
              href="/shortlist"
              aria-label={shortlistCount > 0 ? `Saved Shortlist (${shortlistCount})` : "Saved Shortlist"}
              title="Saved Shortlist"
              className="relative hidden h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#161A18]/10 bg-[#F4F5F2] text-[#5A635E] transition-all duration-200 hover:border-[#109868]/45 hover:bg-[#E8ECE9] hover:text-[#0E7C5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C5B] dark:border-[#2C3034] dark:bg-[#222528] dark:text-[#F3F4F6] dark:hover:border-[#15A374]/50 dark:hover:bg-[#2A2E33] dark:hover:text-[#15A374] lg:inline-flex"
            >
              <Bookmark className="h-[15px] w-[15px]" strokeWidth={1.75} />
              {shortlistCount > 0 ? (
                <span className="absolute right-0 top-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#0E7C5B] px-0.5 font-mono text-[9px] font-bold leading-none text-white tabular-nums shadow-sm ring-2 ring-white dark:bg-[#15A374] dark:text-[#121314] dark:ring-[#1A1C1E]">
                  {shortlistCount}
                </span>
              ) : null}
            </Link>

            {/* Search: always visible (mobile top bar + desktop) */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search (Ctrl+K)"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#161A18]/10 bg-[#F4F5F2] text-[#5A635E] transition-all duration-200 hover:border-[#109868]/45 hover:bg-[#E8ECE9] hover:text-[#0E7C5B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0E7C5B] dark:border-[#2C3034] dark:bg-[#222528] dark:text-[#F3F4F6] dark:hover:border-[#15A374]/50 dark:hover:bg-[#2A2E33] dark:hover:text-[#15A374]"
            >
              <Search className="h-[15px] w-[15px]" strokeWidth={1.75} />
            </button>

            {/* Desktop-only: theme toggle */}
            <div className="hidden lg:block">
              <ThemeToggle />
            </div>

            <Link
              href="/merit-calculator"
              className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-[#0E7C5B] px-4 text-[12.5px] font-semibold text-white transition-colors duration-150 hover:bg-[#0B6349] lg:inline-flex dark:bg-[#15A374] dark:text-[#121314] dark:hover:bg-[#129067]"
            >
              Check Merit
            </Link>

            {/* Crisp 3-line (≡) mobile menu button: morphs to × when open */}
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="xmerit-mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white/80 text-ink transition-colors hover:bg-black/[0.03] dark:border-[#2C3034] dark:bg-[#222528] dark:text-[#F3F4F6] dark:hover:bg-[#2A2D30] lg:hidden"
            >
              <span className="relative flex h-4 w-4 flex-col items-center justify-center" aria-hidden="true">
                <motion.span
                  className="absolute h-[1.75px] w-4 rounded-full bg-current"
                  animate={open ? { y: 0, rotate: 45 } : { y: -5, rotate: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span
                  className="absolute h-[1.75px] w-4 rounded-full bg-current"
                  animate={open ? { opacity: 0, scaleX: 0.35 } : { opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.span
                  className="absolute h-[1.75px] w-4 rounded-full bg-current"
                  animate={open ? { y: 0, rotate: -45 } : { y: 5, rotate: 0 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                />
              </span>
            </button>
          </div>
        </motion.nav>

        <AnimatePresence initial={false}>
          {open ? (
            <>
              <motion.button
                type="button"
                aria-label="Close menu"
                className="fixed inset-0 top-[72px] z-40 bg-[#121314]/20 backdrop-blur-[2px] dark:bg-black/35 lg:hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setOpen(false)}
              />
              <motion.div
                id="xmerit-mobile-nav"
                key="mobile-nav"
                initial={{ opacity: 0, y: -8, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="relative z-50 mx-auto mt-2 max-w-6xl overflow-hidden lg:hidden"
              >
                <div className="overflow-hidden rounded-[24px] border border-black/10 bg-[#F7F8F5] shadow-[0_18px_44px_-20px_rgba(20,23,22,0.35)] dark:border-[#2C3034] dark:bg-[#181A1C]">
                  <div className="max-h-[calc(100dvh-96px)] overflow-y-auto overscroll-contain p-3">
                    <div className="px-2 pb-2 pt-1">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body/90 dark:text-[#9CA3AF]">
                        Navigation
                      </p>
                    </div>

                    <ul className="space-y-1">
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
                                  "group flex min-h-[44px] items-center justify-between rounded-[14px] px-3 py-2.5 text-[14px] font-medium transition-colors",
                                  active
                                    ? "bg-[#109868]/10 text-[#0E7C5B] dark:bg-[#109868]/[0.16] dark:text-[#34D399]"
                                    : "text-[#2C3431] hover:bg-black/[0.035] hover:text-ink dark:text-[#D7DCE1] dark:hover:bg-white/[0.05] dark:hover:text-[#F3F4F6]",
                                )}
                              >
                                <span className="flex items-center gap-2.5">
                                  <span className={cn("h-1.5 w-1.5 rounded-full transition-colors", active ? "bg-[#0E7C5B] dark:bg-[#34D399]" : "bg-transparent")} aria-hidden="true" />
                                  {item.label}
                                </span>
                                <ChevronRight className={cn("h-4 w-4 transition-transform group-hover:translate-x-0.5", active ? "text-[#0E7C5B]/70 dark:text-[#34D399]/70" : "text-body/60 dark:text-[#7E8790]")} strokeWidth={1.7} />
                              </Link>
                            </li>
                          );
                        }

                        return (
                          <li key={item.href} className="rounded-[14px] border border-transparent">
                            <div className={cn(
                              "flex min-h-[44px] items-center gap-1 rounded-[14px] px-1 transition-colors",
                              active ? "bg-[#109868]/[0.06] dark:bg-[#109868]/[0.1]" : "hover:bg-black/[0.02] dark:hover:bg-white/[0.03]"
                            )}>
                              <Link
                                href={item.href}
                                onClick={() => setOpen(false)}
                                className={cn(
                                  "flex min-h-[44px] flex-1 items-center gap-2.5 rounded-[12px] px-2.5 py-2.5 text-[14px] font-medium transition-colors",
                                  active ? "text-[#0E7C5B] dark:text-[#34D399]" : "text-[#2C3431] dark:text-[#D7DCE1]"
                                )}
                              >
                                <span className={cn("h-1.5 w-1.5 rounded-full transition-colors", active ? "bg-[#0E7C5B] dark:bg-[#34D399]" : "bg-transparent")} aria-hidden="true" />
                                {item.label}
                              </Link>
                              <button
                                type="button"
                                aria-label={expanded ? `Collapse ${item.label}` : `Expand ${item.label}`}
                                aria-expanded={expanded}
                                onClick={() => setMobileExpanded(expanded ? null : item.href)}
                                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-body transition-colors hover:bg-black/[0.04] hover:text-ink dark:text-[#9CA3AF] dark:hover:bg-white/[0.06] dark:hover:text-[#F3F4F6]"
                              >
                                <ChevronDown className={cn("h-4 w-4 transition-transform duration-200", expanded && "rotate-180")} strokeWidth={1.8} />
                              </button>
                            </div>

                            <AnimatePresence initial={false}>
                              {expanded ? (
                                <motion.div
                                  initial={{ height: 0, opacity: 0 }}
                                  animate={{ height: "auto", opacity: 1 }}
                                  exit={{ height: 0, opacity: 0 }}
                                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                                  className="overflow-hidden"
                                >
                                  <div className="space-y-0.5 pb-1 pl-4 pr-1 pt-1">
                                    {item.children!.map((child) => (
                                      <Link
                                        key={`${item.href}-${child.href}-${child.label}`}
                                        href={child.href}
                                        onClick={() => setOpen(false)}
                                        className="flex min-h-[40px] items-start gap-2.5 rounded-[10px] px-3 py-2 text-[12.5px] leading-snug text-body transition-colors hover:bg-black/[0.035] hover:text-ink dark:text-[#B7BEC6] dark:hover:bg-white/[0.05] dark:hover:text-[#F3F4F6]"
                                      >
                                        <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-[#141716]/20 dark:bg-[#7E8790]" aria-hidden="true" />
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

                    <div className="mt-3 border-t border-black/[0.07] px-2 pb-1 pt-3 dark:border-[#2C3034]">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body/90 dark:text-[#9CA3AF]">
                        Quick Tools &amp; Settings
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <Link
                        href="/shortlist"
                        onClick={() => setOpen(false)}
                        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[16px] border border-black/[0.07] bg-white/70 px-3.5 py-2.5 text-left transition-colors hover:bg-white dark:border-[#2C3034] dark:bg-[#1F2225] dark:hover:bg-[#22262A]"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/[0.07] bg-[#F2F3EF] text-ink dark:border-[#34383C] dark:bg-[#181A1C] dark:text-[#F3F4F6]">
                            <Bookmark className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-ink dark:text-[#F3F4F6]">Saved Shortlist</p>
                            <p className="mt-0.5 truncate text-[11px] text-body dark:text-[#9CA3AF]">
                              {shortlistCount > 0 ? `${shortlistCount} saved option${shortlistCount === 1 ? "" : "s"} · Open your plan` : "Save programmes and compare later"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {shortlistCount > 0 ? (
                            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[#0E7C5B] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums dark:bg-[#15A374] dark:text-[#121314]">
                              {shortlistCount}
                            </span>
                          ) : null}
                          <ChevronRight className="h-4 w-4 shrink-0 text-body/60 dark:text-[#7E8790]" strokeWidth={1.7} />
                        </div>
                      </Link>

                      <div className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[16px] border border-black/[0.07] bg-white/70 px-3.5 py-2.5 text-left transition-colors dark:border-[#2C3034] dark:bg-[#1F2225]">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.07] bg-[#F2F3EF] text-ink dark:border-[#34383C] dark:bg-[#181A1C] dark:text-[#F3F4F6]">
                            <Sun className="h-4 w-4 dark:hidden" strokeWidth={1.7} />
                            <Moon className="hidden h-4 w-4 dark:block" strokeWidth={1.7} />
                          </span>
                          <div>
                            <p className="text-[13px] font-semibold text-ink dark:text-[#F3F4F6]">Appearance</p>
                            <p className="mt-0.5 text-[11px] text-body dark:text-[#9CA3AF]">
                              <span className="dark:hidden">Light Paper</span>
                              <span className="hidden dark:inline">Charcoal Dark</span>
                            </p>
                          </div>
                        </div>
                        <ThemeToggle />
                      </div>
                    </div>

                    <div className="sticky bottom-0 mt-3 bg-gradient-to-t from-[#F7F8F5] via-[#F7F8F5] to-transparent pt-2 dark:from-[#181A1C] dark:via-[#181A1C]">
                      <Link
                        href="/merit-calculator"
                        onClick={() => setOpen(false)}
                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#0E7C5B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B6349] dark:bg-[#15A374] dark:text-[#121314] dark:hover:bg-[#129067]"
                      >
                        Check My Merit
                        <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </>
          ) : null}
        </AnimatePresence>
      </header>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

export default Navbar;
