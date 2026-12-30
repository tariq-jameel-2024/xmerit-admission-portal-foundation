"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { XMeritBrandLogo } from "@/components/XMeritBrandLogo";

const ADMISSIONS_LINKS = [
  { href: "/merit-calculator", label: "Merit Calculator" },
  { href: "/merit-calculator?mode=fsc", label: "FSc (Matric) Calculator" },
  { href: "/past-papers", label: "Entry Test Past Papers" },
  { href: "/compare", label: "Side-by-Side Compare" },
  { href: "/deadlines", label: "Admission Deadlines" },
  { href: "/shortlist", label: "Shortlist & Parents PDF" },
] as const;

const DIRECTORY_LINKS = [
  { href: "/universities", label: "KPK Universities (17)" },
  { href: "/hed-bs-colleges", label: "HED & Autonomous BS Colleges" },
  { href: "/fsc-colleges", label: "FSc 1st & 2nd Year Colleges" },
  { href: "/institutes/cecos-university-peshawar", label: "CECOS University" },
  { href: "/universities?district=Peshawar", label: "UET & KMU Peshawar" },
] as const;

const FIELD_LINKS = [
  { href: "/fields?discipline=cs-ai", label: "Computer Science & AI" },
  { href: "/fields?discipline=cyber-it", label: "Cyber Security & Data" },
  { href: "/fields?discipline=engineering", label: "Core Engineering (PEC)" },
  { href: "/fields?discipline=medical-allied", label: "Allied Health, BSN & DPT" },
  { href: "/fields?discipline=business", label: "Business (BBA) & Sciences" },
] as const;

const PORTAL_LINKS = [
  { href: "https://hed.gkp.pk", label: "HED KPK Admission Portal" },
  { href: "https://etea.edu.pk", label: "ETEA Official Portal" },
  { href: "https://kmu.edu.pk", label: "KMU BS Admissions" },
  { href: "https://bisep.edu.pk", label: "BISE Peshawar" },
  { href: "https://nts.org.pk", label: "NTS Pakistan" },
] as const;

const HEADER_CLASS =
  "mb-3.5 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#0B0D10] dark:text-[#F9FAFB]";
const LINK_CLASS =
  "text-[13px] text-[#5A6270] transition-colors hover:text-[#DC2626] dark:text-[#9CA3AF] dark:hover:text-[#EF4444]";

export function Footer() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="mt-20 w-full rounded-none border-t border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#141618]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Column 1 — Brand & Editorial Provenance */}
        <div className="sm:col-span-2 lg:col-span-4 lg:pr-6">
          <XMeritBrandLogo />
          <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-[#5A6270] dark:text-[#9CA3AF]">
            Independent undergraduate &amp; intermediate admissions ledger for Khyber Pakhtunkhwa.
            Aggregates, fee schedules, and seat quotas derived from published prospectuses.
          </p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-[5px] border border-[#E2E4E8] bg-[#F0F1F3] px-2.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#1F242D] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#E5E7EB]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#DC2626] dark:bg-[#EF4444]" aria-hidden="true" />
            <span>30+ KPK Institutes · BISE 1200-Mark Scheme</span>
          </div>
        </div>

        {/* Column 2 — Admissions & Tools */}
        <nav aria-label="Admissions and tools" className="lg:col-span-2">
          <h2 className={HEADER_CLASS}>Admissions &amp; Tools</h2>
          <ul className="space-y-2.5">
            {ADMISSIONS_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 3 — Directories */}
        <nav aria-label="Directories" className="lg:col-span-2">
          <h2 className={HEADER_CLASS}>Directories</h2>
          <ul className="space-y-2.5">
            {DIRECTORY_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 4 — Academic Fields */}
        <nav aria-label="Academic fields" className="lg:col-span-2">
          <h2 className={HEADER_CLASS}>Academic Fields</h2>
          <ul className="space-y-2.5">
            {FIELD_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={LINK_CLASS}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Column 5 — Official Portals */}
        <nav aria-label="Official portals" className="lg:col-span-2">
          <h2 className={HEADER_CLASS}>Official Portals</h2>
          <ul className="space-y-2.5">
            {PORTAL_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={LINK_CLASS}
                >
                  {link.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Full-Width Bottom Sub-Footer Bar */}
      <div className="w-full border-t border-[#E2E4E8] bg-[#FAFAFA] dark:border-[#282C32] dark:bg-[#111214]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-4 text-[12px] text-[#5A6270] dark:text-[#9CA3AF] sm:flex-row sm:px-6 lg:px-8">
          <p className="text-center sm:text-left">
            © 2026 xMerit · Peshawar, Khyber Pakhtunkhwa. Independent planning reference — verify
            final challans on official portals.
          </p>
          <p className="shrink-0 font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-[#5A6270] dark:text-[#9CA3AF]">
            CYCLE: 2026–27 · PKT (UTC+5)
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
