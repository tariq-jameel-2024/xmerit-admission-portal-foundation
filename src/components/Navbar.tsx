"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight, Bookmark, ChevronRight, Moon, Search, Sun } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { GlobalSearchModal } from "@/components/GlobalSearchModal";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { XMeritBrandLogo } from "@/components/XMeritBrandLogo";
import { useShortlist } from "@/context/ShortlistContext";
import { cn } from "@/lib/format";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/merit-calculator", label: "Calculator" },
  { href: "/universities", label: "Universities" },
  { href: "/hed-bs-colleges", label: "BS Colleges" },
  { href: "/fsc-colleges", label: "FSc Colleges" },
  { href: "/fields", label: "Fields" },
  { href: "/compare", label: "Compare" },
  { href: "/deadlines", label: "Deadlines" },
] as const;

function isActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}


export function Navbar() {
  const pathname = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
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
      if (e.key === "Escape" && open) {
        setOpen(false);
        return;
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
    const onOpen = () => setSearchOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("xmerit:open-search", onOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("xmerit:open-search", onOpen);
    };
  }, [open]);

  // Close mobile drawer on route change.
  useEffect(() => {
    setOpen(false);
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
        className="pointer-events-none fixed left-0 right-0 top-0 z-[60] h-[2.5px] origin-left bg-gradient-to-r from-[var(--accent)] via-[var(--accent)] to-[#22C58B] shadow-[0_0_8px_rgba(16,152,104,0.45)]"
        style={{ scaleX }}
      />

      <header className="sticky top-0 z-50 bg-alabaster/95 px-3 pb-2.5 pt-2.5 backdrop-blur-md dark:bg-[var(--bg-canvas)]/[0.88] sm:px-6 sm:pb-3 sm:pt-3">
        <motion.nav
          ref={navRef}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          onMouseMove={handleMouseMove}
          className="group relative mx-auto flex h-[52px] w-full max-w-6xl items-center justify-between gap-2 whitespace-nowrap rounded-full border border-[var(--border-hairline)] bg-white/82 px-3.5 shadow-[0_1px_2px_rgba(20,23,22,0.04),0_10px_30px_-20px_rgba(20,23,22,0.25)] backdrop-blur-xl dark:border-white/[0.09] dark:bg-[var(--bg-surface)]/92 sm:gap-3 sm:px-4 lg:h-[56px] lg:px-5"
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
            {NAV_LINKS.map((link) => {
              const active = isActive(pathname, link.href);
              const hovered = hoveredHref === link.href;
              return (
                <li key={link.href} className="relative">
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHoveredHref(link.href)}
                    onMouseLeave={() => setHoveredHref(null)}
                    onFocus={() => setHoveredHref(link.href)}
                    onBlur={() => setHoveredHref(null)}
                    className={cn(
                      "relative inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-1.5 text-[12.5px] font-medium transition-colors duration-150 xl:px-2.5 xl:text-[13px]",
                      active
                        ? "text-[var(--accent)] dark:text-[#34D399]"
                        : "text-body hover:text-ink dark:text-[var(--text-muted)] dark:hover:text-[var(--text-ink)]",
                    )}
                  >
                    {hovered ? (
                      <motion.span
                        layoutId="nav-hover-pill"
                        className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]/10 dark:bg-[var(--accent)]/[0.18]"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    ) : null}
                    <span className="relative z-10 whitespace-nowrap">{link.label}</span>
                    {active ? (
                      <span
                        aria-hidden="true"
                        className="relative z-10 h-1 w-1 rounded-full bg-[var(--accent)] dark:bg-[#34D399]"
                      />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="relative z-10 flex shrink-0 items-center gap-1.5 sm:gap-2">
            <Link
              href="/shortlist"
              aria-label={shortlistCount > 0 ? `Saved Shortlist (${shortlistCount})` : "Saved Shortlist"}
              title="Saved Shortlist"
              className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--accent)]/45 hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)] dark:hover:border-[var(--accent)]/50 dark:hover:bg-[var(--bg-surface)] dark:hover:text-[var(--accent)]"
            >
              <Bookmark className="h-[15px] w-[15px]" strokeWidth={1.75} />
              {shortlistCount > 0 ? (
                <span className="absolute right-0 top-0 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[var(--accent)] px-0.5 font-mono text-[9px] font-bold leading-none text-white tabular-nums shadow-sm ring-2 ring-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:ring-[var(--bg-surface)]">
                  {shortlistCount}
                </span>
              ) : null}
            </Link>

            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Open search (Ctrl+K)"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-muted)] transition-all duration-200 hover:border-[var(--accent)]/45 hover:bg-[var(--bg-surface)] hover:text-[var(--accent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)] dark:hover:border-[var(--accent)]/50 dark:hover:bg-[var(--bg-surface)] dark:hover:text-[var(--accent)]"
            >
              <Search className="h-[15px] w-[15px]" strokeWidth={1.75} />
            </button>

            <ThemeToggle />

            <Link
              href="/merit-calculator"
              className="hidden h-9 shrink-0 items-center whitespace-nowrap rounded-full bg-[var(--accent)] px-4 text-[12.5px] font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent)] sm:inline-flex dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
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
              className="inline-flex h-9 w-10 shrink-0 items-center justify-center rounded-full border border-black/10 bg-white/80 text-ink transition-colors hover:bg-black/[0.03] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)] dark:hover:bg-[var(--bg-surface)] lg:hidden"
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
                className="fixed inset-0 top-[72px] z-40 bg-[var(--bg-canvas)]/20 backdrop-blur-[2px] dark:bg-black/35 lg:hidden"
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
                <div className="overflow-hidden rounded-[24px] border border-black/10 bg-[var(--bg-surface)] shadow-[0_18px_44px_-20px_rgba(20,23,22,0.35)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                  <div className="max-h-[calc(100dvh-96px)] overflow-y-auto overscroll-contain p-3">
                    <div className="px-2 pb-2 pt-1">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body/90 dark:text-[var(--text-muted)]">
                        Navigation
                      </p>
                    </div>
                    <ul className="space-y-1">
                      {NAV_LINKS.map((link) => {
                        const active = isActive(pathname, link.href);
                        return (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={() => setOpen(false)}
                              className={cn(
                                "group flex min-h-[44px] items-center justify-between rounded-[14px] px-3 py-2.5 text-[14px] font-medium transition-colors",
                                active
                                  ? "bg-[var(--accent)]/10 text-[var(--accent)] dark:bg-[var(--accent)]/[0.16] dark:text-[#34D399]"
                                  : "text-[var(--bg-surface)] hover:bg-black/[0.035] hover:text-ink dark:text-[var(--bg-surface)] dark:hover:bg-white/[0.05] dark:hover:text-[var(--text-ink)]",
                              )}
                            >
                              <span className="flex items-center gap-2.5">
                                <span
                                  className={cn(
                                    "h-1.5 w-1.5 rounded-full transition-colors",
                                    active ? "bg-[var(--accent)] dark:bg-[#34D399]" : "bg-transparent",
                                  )}
                                  aria-hidden="true"
                                />
                                {link.label}
                              </span>
                              <ChevronRight
                                className={cn(
                                  "h-4 w-4 transition-transform group-hover:translate-x-0.5",
                                  active ? "text-[var(--accent)]/70 dark:text-[#34D399]/70" : "text-body/60 dark:text-[var(--text-muted)]",
                                )}
                                strokeWidth={1.7}
                              />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>

                    <div className="mt-3 border-t border-black/[0.07] px-2 pb-1 pt-3 dark:border-[var(--border-hairline)]">
                      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body/90 dark:text-[var(--text-muted)]">
                        Settings
                      </p>
                    </div>

                    <div className="space-y-1.5">
                      <Link
                        href="/shortlist"
                        onClick={() => setOpen(false)}
                        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[16px] border border-black/[0.07] bg-white/70 px-3.5 py-2.5 text-left transition-colors hover:bg-white dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-surface)]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/[0.07] bg-[var(--bg-canvas)] text-ink dark:border-[var(--bg-surface)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)]">
                            <Bookmark className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-ink dark:text-[var(--text-ink)]">Saved Shortlist</p>
                            <p className="mt-0.5 truncate text-[11px] text-body dark:text-[var(--text-muted)]">
                              {shortlistCount > 0 ? `${shortlistCount} saved option${shortlistCount === 1 ? "" : "s"} · Parent dossier` : "Save programmes to compare & print"}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {shortlistCount > 0 ? (
                            <span className="inline-flex min-w-[20px] items-center justify-center rounded-full bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[10px] font-bold text-white tabular-nums dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]">
                              {shortlistCount}
                            </span>
                          ) : null}
                          <ChevronRight className="h-4 w-4 shrink-0 text-body/60 dark:text-[var(--text-muted)]" strokeWidth={1.7} />
                        </div>
                      </Link>

                      <div className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[16px] border border-black/[0.07] bg-white/70 px-3.5 py-2.5 text-left transition-colors dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                        <div className="flex items-center gap-3">
                          <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-black/[0.07] bg-[var(--bg-canvas)] text-ink dark:border-[var(--bg-surface)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)]">
                            <Sun className="h-4 w-4 dark:hidden" strokeWidth={1.7} />
                            <Moon className="hidden h-4 w-4 dark:block" strokeWidth={1.7} />
                          </span>
                          <div>
                            <p className="text-[13px] font-semibold text-ink dark:text-[var(--text-ink)]">Appearance</p>
                            <p className="mt-0.5 text-[11px] text-body dark:text-[var(--text-muted)]">
                              <span className="dark:hidden">Light Paper</span>
                              <span className="hidden dark:inline">Charcoal Gray</span>
                            </p>
                          </div>
                        </div>
                        <ThemeToggle />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          setSearchOpen(true);
                        }}
                        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-[16px] border border-black/[0.07] bg-white/70 px-3.5 py-2.5 text-left transition-colors hover:bg-white dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-surface)]"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-black/[0.07] bg-[var(--bg-canvas)] text-ink dark:border-[var(--bg-surface)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-ink)]">
                            <Search className="h-4 w-4" strokeWidth={1.7} />
                          </span>
                          <div className="min-w-0">
                            <p className="text-[13px] font-semibold text-ink dark:text-[var(--text-ink)]">Quick Search</p>
                            <p className="mt-0.5 truncate text-[11px] text-body dark:text-[var(--text-muted)]">
                              Search 30 institutes &amp; 342 programmes...
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-body/60 dark:text-[var(--text-muted)]" strokeWidth={1.7} />
                      </button>
                    </div>

                    <div className="sticky bottom-0 mt-3 bg-gradient-to-t from-[var(--bg-surface)] via-[var(--bg-surface)] to-transparent pt-2 dark:from-[var(--bg-surface)] dark:via-[var(--bg-surface)]">
                      <Link
                        href="/merit-calculator"
                        onClick={() => setOpen(false)}
                        className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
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
