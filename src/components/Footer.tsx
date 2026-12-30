"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { XMeritBrandLogo } from "@/components/XMeritBrandLogo";

const FOOTER_LINKS = [
  { href: "/merit-calculator", label: "Merit Calculator" },
  { href: "/universities", label: "Universities" },
  { href: "/hed-bs-colleges", label: "HED BS Colleges" },
  { href: "/compare", label: "Compare" },
] as const;

export function Footer() {
  const pathname = usePathname() ?? "/";
  if (pathname.startsWith("/admin")) return null;

  return (
    <footer className="relative mx-auto w-full max-w-7xl px-4 pb-10 sm:px-6 lg:px-8">
      <div className="glass-shell flex flex-col gap-6 p-6 sm:flex-row sm:items-start sm:justify-between sm:p-8">
        <div className="max-w-md">
          <XMeritBrandLogo />
          <p className="mt-4 text-xs leading-relaxed text-body">
            Independent admissions reference for Khyber Pakhtunkhwa. Aggregates are calculated from
            each institute&apos;s published weightage and latest published closing merit. Confirm
            deadlines, fees, and quotas on the official portal before applying.
          </p>
          <p className="mt-3 text-[11px] leading-relaxed text-body/80">
            Based on HED KPK Online Admission System records and Fall university prospectuses.
            Campus notes reference Peshawar, Hayatabad, and Abbottabad where applicable.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-2.5">
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-xs font-semibold text-ink transition-colors hover:text-brand"
            >
              {link.label}
            </Link>
          ))}
          <p className="mt-3 text-[11px] font-medium text-body/80">
            © {new Date().getFullYear()} xMerit · Peshawar, KP
          </p>
          <p className="text-[11px] text-body/70">Last data review: Fall 2025 cycle</p>
        </nav>
      </div>
    </footer>
  );
}

export default Footer;
