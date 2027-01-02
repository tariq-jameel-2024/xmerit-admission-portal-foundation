import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowUpRight,
  BookOpen,
  Building2,
  Calculator,
  CheckCircle2,
  GraduationCap,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { AskAdvisorButton } from "@/components/fsc/AskAdvisorButton";
import { CampusLocationCardClient } from "@/components/CampusLocationCardClient";
import { FscScholarshipSimulator } from "@/components/FscScholarshipSimulator";
import { getCampusCoordinate } from "@/data/kpk-campus-coordinates";
import { formatFscGender, formatFscSector, trackLabel } from "@/data/kpk-fsc-colleges";
import { cn, displayDomain, formatPkr, initialsFor } from "@/lib/format";
import { loadLiveLedger } from "@/lib/live-ledger";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface PageProps {
  params: Promise<{ collegeSlug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { collegeSlug } = await params;
  const ledger = await loadLiveLedger();
  const college = ledger.fscColleges.find((c) => c.slug === collegeSlug);
  if (!college) return { title: "FSc college not found" };
  const title = `${college.name} FSc 1st & 2nd Year Fee Structure, Merit & Admission 2027 | ${SITE_NAME}`;
  const description = `${college.name} (${college.district}, KPK): FSc Pre-Medical, Pre-Engineering, Computer Science and related groups with 1st year/2nd year fees (1200-mark BISE scheme), closing merit, migration policy, scholarships, and official admission portal.`;
  const url = absoluteUrl(`/fsc-colleges/${college.slug}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: SITE_NAME,
      locale: "en_PK",
      images: [{ url: absoluteUrl("/icon"), width: 512, height: 512, alt: college.name }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl("/icon")] },
  };
}

function feeRows(fee: {
  admissionOneTime?: number;
  securityDeposit?: number;
  annualTuition: number;
  biseRegistrationExamFee?: number;
  otherAnnualCharges?: number;
  totalForYear: number;
}) {
  const rows: Array<{ label: string; value: number }> = [];
  if (fee.admissionOneTime) rows.push({ label: "Admission (one-time)", value: fee.admissionOneTime });
  if (fee.securityDeposit) rows.push({ label: "Security deposit", value: fee.securityDeposit });
  rows.push({ label: "Annual tuition", value: fee.annualTuition });
  if (fee.biseRegistrationExamFee) rows.push({ label: "BISE reg / exam fee", value: fee.biseRegistrationExamFee });
  if (fee.otherAnnualCharges) rows.push({ label: "Other annual charges", value: fee.otherAnnualCharges });
  return rows;
}

function shiftSummary(shifts: string[]): string {
  const set = new Set(shifts);
  if (set.has("Both")) return "Morning + 2nd Shift";
  if (set.has("Morning") && set.has("2nd Shift / Self-Finance")) return "Morning + 2nd Shift";
  if (set.has("2nd Shift / Self-Finance")) return "2nd Shift / Self-Finance";
  return "Morning";
}

function migrationSummary(groups: readonly { acceptsSecondYearMigration: boolean }[]): string {
  const yes = groups.filter((g) => g.acceptsSecondYearMigration).length;
  if (yes === 0) return "Continuation only";
  if (yes === groups.length) return "Open (NOC/BISE)";
  return `Partial (${yes}/${groups.length} groups)`;
}

export default async function FscCollegeOverviewPage({ params }: PageProps) {
  const { collegeSlug } = await params;
  const ledger = await loadLiveLedger();
  const college = ledger.fscColleges.find((c) => c.slug === collegeSlug);
  if (!college) notFound();

  const minTotal = Math.min(...college.groups.map((g) => g.twoYearGrandTotal));
  const maxTotal = Math.max(...college.groups.map((g) => g.twoYearGrandTotal));
  const twoYearRange = minTotal === maxTotal ? formatPkr(minTotal) : `${formatPkr(minTotal)} – ${formatPkr(maxTotal)}`;
  const coord = getCampusCoordinate(college.slug);
  const bsMatch = ledger.institutes.find((b) => b.institute.slug === college.slug);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: college.name,
    alternateName: college.shortName,
    url: absoluteUrl(`/fsc-colleges/${college.slug}`),
    ...(college.applyUrl ? { sameAs: [college.applyUrl] } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: college.address,
      addressLocality: college.district,
      addressRegion: "Khyber Pakhtunkhwa",
      addressCountry: "PK",
    },
    ...(coord ? { geo: { "@type": "GeoCoordinates", latitude: coord.lat, longitude: coord.lng } } : {}),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "FSc / HSSC Groups (1st Year & 2nd Year)",
      itemListElement: college.groups.map((g) => ({
        "@type": "Course",
        name: g.name,
        url: absoluteUrl(`/fsc-colleges/${college.slug}/${g.slug}`),
      })),
    },
  };

  const jumpLinks = [
    { href: "#study-groups", label: "Study Groups & Annual Fees" },
    { href: "#marks-scheme", label: "600+600 BISE Marks Scheme" },
    { href: "#migration", label: "Scholarships & 2nd-Yr Migration" },
    { href: "#campus-location", label: "Campus Location" },
  ];

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/fsc-colleges" className="transition-colors hover:text-ink">
          FSc Colleges
        </Link>
        <span className="opacity-40">/</span>
        <span className="text-body">{college.district}</span>
        <span className="opacity-40">/</span>
        <span className="text-ink">{college.name}</span>
      </div>

      <Link
        href="/fsc-colleges"
        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
        Back to FSc Colleges
      </Link>

      {/* Masthead */}
      <header className="rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <div className="h-[2px] w-full bg-[#DC2626]" aria-hidden="true" />
        <div className="p-5 sm:p-7">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[8px] border border-[#E2E4E8] bg-[#F4F5F7] font-mono text-[13px] font-bold tracking-[-0.02em] text-[#0B0D10] dark:border-[#3A3F47] dark:bg-[#202328] dark:text-[#F9FAFB]">
                  {initialsFor(college.shortName)}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center rounded-[4px] border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.06em] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]">
                      {formatFscSector(college.sector)}
                    </span>
                    <span className="inline-flex items-center rounded-[4px] border border-[#E2E4E8] bg-[#FAFAFA] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-body dark:border-[#3A3F47] dark:bg-[#1F2226] dark:text-[#C5CAD3]">
                      {formatFscGender(college.gender)}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#E2E4E8] bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-body dark:border-[#3A3F47] dark:bg-[#17191C] dark:text-[#C5CAD3]">
                      <CheckCircle2 className="h-3 w-3 text-[#DC2626] dark:text-[#EF4444]" />
                      Verified Record
                    </span>
                  </div>
                  <h1 className="mt-3 text-[1.9rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.45rem]">
                    {college.name}
                  </h1>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-body">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {college.district}, Khyber Pakhtunkhwa
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Building2 className="h-3.5 w-3.5" />
                      {college.biseBoard}
                    </span>
                  </div>
                  <p className="mt-4 max-w-2xl text-sm leading-relaxed text-body">{college.tagline}</p>
                </div>
              </div>
            </div>

            <div className="w-full max-w-sm shrink-0">
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#2F333B] dark:bg-[#141619]">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">Official Apply Portal</p>
                <p className="mt-1.5 font-mono text-[12px] font-medium text-ink">{displayDomain(college.applyUrl) || college.applyDomainLabel}</p>
                <a
                  href={college.applyUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
                >
                  Apply on official portal
                  <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
                </a>
              </div>
            </div>
          </div>

          {/* 4-cell KPI strip */}
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[8px] border border-[#E2E4E8] bg-[#E2E4E8] dark:border-[#2F333B] dark:bg-[#2F333B] lg:grid-cols-4">
            {[
              { label: "Study Groups", value: String(college.groups.length), note: "HSSC Part-I & Part-II tracks" },
              { label: "2-Year Total Cost", value: twoYearRange, note: "1st Year + 2nd Year (published)" },
              { label: "Affiliated BISE Board", value: college.biseBoard.replace("BISE ", ""), note: "600 + 600 = 1200 marks" },
              { label: "Shift & Migration", value: shiftSummary(college.groups.map((g) => g.shift)), note: migrationSummary(college.groups) },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-[#FAFAFA] px-4 py-3.5 dark:bg-[#141619]">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">{kpi.label}</p>
                <p className="mt-1.5 font-mono text-[15px] font-bold leading-tight tracking-[-0.02em] text-ink tabular-nums sm:text-[16px]">
                  {kpi.value}
                </p>
                <p className="mt-1 text-[10px] leading-snug text-body">{kpi.note}</p>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Sticky jump bar */}
      <div className="sticky top-[72px] z-20 rounded-[10px] border border-[#E2E4E8] bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85 dark:border-[#282C32] dark:bg-[#17191C]/95">
        <nav className="flex gap-1 overflow-x-auto px-4 py-2 no-scrollbar sm:px-5" aria-label="Page sections">
          {jumpLinks.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="inline-flex shrink-0 items-center rounded-[6px] border border-transparent px-3 py-2 text-[11px] font-semibold text-body transition-colors hover:border-[#E2E4E8] hover:bg-[#F6F6F4] hover:text-ink dark:hover:border-[#3A3F47] dark:hover:bg-[#1F2226] dark:hover:text-[#F9FAFB]"
            >
              {l.label}
            </a>
          ))}
        </nav>
      </div>

      {bsMatch && (
        <div className="flex flex-col gap-3 rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#282C32] dark:bg-[#141619] sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#EF4444]" />
            <div>
              <p className="text-sm font-semibold text-ink">Looking for 4-Year BS at this college?</p>
              <p className="mt-0.5 text-[12px] text-body">This institution also has a BS / degree-programme dossier on xMerit.</p>
            </div>
          </div>
          <Link
            href={`/institutes/${bsMatch.institute.slug}`}
            className="inline-flex items-center gap-1.5 self-start rounded-[8px] border border-[#D8DBE1] bg-white px-3.5 py-2 text-[12px] font-semibold text-ink transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#3A3F47] dark:bg-[#1F2226] dark:hover:border-[#EF4444]/40 dark:hover:text-[#EF4444] sm:self-auto"
          >
            Switch to BS Dossier
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left main column */}
        <div className="space-y-6 lg:col-span-8">
          <section id="study-groups" className="scroll-mt-28 rounded-[10px] border border-[#E2E4E8] bg-white p-5 dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-end justify-between gap-4 border-b border-[#E2E4E8] pb-4 dark:border-[#282C32]">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">Study Groups & Annual Fees</p>
                <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Programs, fees & closing merit</h2>
                <p className="mt-1.5 text-[12px] leading-relaxed text-body">Exact published 1st-year / 2nd-year figures per group. Itemized breakdown shown where available.</p>
              </div>
              <span className="hidden shrink-0 rounded-[6px] border border-[#E2E4E8] bg-[#FAFAFA] px-2.5 py-1 font-mono text-[10px] font-semibold text-body dark:border-[#3A3F47] dark:bg-[#1F2226] sm:inline-flex">
                {college.groups.length} GROUPS
              </span>
            </div>

            <div className="mt-5 space-y-4">
              {college.groups.map((g) => {
                const y1 = feeRows(g.firstYearFee);
                const y2 = feeRows(g.secondYearFee);
                return (
                  <article key={g.id} className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] dark:border-[#2F333B] dark:bg-[#141619]">
                    <div className="flex flex-col gap-3 border-b border-[#E2E4E8] p-4 dark:border-[#2F333B] sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex rounded-[4px] border border-[#E2E4E8] bg-white px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.05em] text-body dark:border-[#3A3F47] dark:bg-[#1A1D21]">
                            {trackLabel(g.track)}
                          </span>
                          <span className="inline-flex rounded-[4px] border border-[#E2E4E8] bg-white px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.05em] text-body dark:border-[#3A3F47] dark:bg-[#1A1D21]">
                            {g.shift}
                          </span>
                        </div>
                        <Link href={`/fsc-colleges/${college.slug}/${g.slug}`} className="mt-2 block text-[16px] font-bold tracking-[-0.02em] text-ink hover:text-[#DC2626] dark:hover:text-[#EF4444]">
                          {g.name}
                        </Link>
                        <p className="mt-1 text-[11px] text-body">
                          {g.totalMarks}-mark BISE scheme ({g.part1Marks}+{g.part2Marks}) · {g.duration}
                        </p>
                      </div>
                      <Link
                        href={`/fsc-colleges/${college.slug}/${g.slug}`}
                        className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-[7px] border border-[#D8DBE1] bg-white px-3 py-2 text-[11px] font-semibold text-ink transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#3A3F47] dark:bg-[#1F2226] dark:hover:border-[#EF4444]/40 dark:hover:text-[#EF4444]"
                      >
                        Open Group
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    <div className="grid gap-px bg-[#E2E4E8] dark:bg-[#2F333B] md:grid-cols-2">
                      <div className="bg-white p-4 dark:bg-[#17191C]">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">1st Year (Part-I)</p>
                          <p className="font-mono text-[14px] font-bold text-ink tabular-nums">{formatPkr(g.firstYearFee.totalForYear)}</p>
                        </div>
                        <dl className="mt-3 space-y-1.5">
                          {y1.map((row) => (
                            <div key={row.label} className="flex items-baseline justify-between gap-3 text-[11px]">
                              <dt className="text-body">{row.label}</dt>
                              <dd className="font-mono text-ink tabular-nums">{formatPkr(row.value)}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                      <div className="bg-white p-4 dark:bg-[#17191C]">
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">2nd Year (Part-II)</p>
                          <p className="font-mono text-[14px] font-bold text-ink tabular-nums">{formatPkr(g.secondYearFee.totalForYear)}</p>
                        </div>
                        <dl className="mt-3 space-y-1.5">
                          {y2.map((row) => (
                            <div key={row.label} className="flex items-baseline justify-between gap-3 text-[11px]">
                              <dt className="text-body">{row.label}</dt>
                              <dd className="font-mono text-ink tabular-nums">{formatPkr(row.value)}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-[#E2E4E8] p-4 dark:border-[#2F333B] sm:flex-row sm:items-end sm:justify-between">
                      <div className="min-w-0">
                        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">Closing Merit (/1200) — Local / Open as published</p>
                        <p className="mt-1 text-[12px] leading-relaxed text-ink">
                          <span className="font-mono font-semibold tabular-nums">{g.firstYearClosingMerit}</span>
                        </p>
                        {g.secondYearMigrationMerit && (
                          <p className="mt-1 text-[11px] text-body">2nd-year migration: <span className="font-medium text-ink">{g.secondYearMigrationMerit}</span></p>
                        )}
                      </div>
                      <div className="shrink-0 text-left sm:text-right">
                        <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">2-Year Total</p>
                        <p className="mt-1 font-mono text-[18px] font-bold tracking-[-0.02em] text-[#DC2626] tabular-nums dark:text-[#EF4444]">
                          {formatPkr(g.twoYearGrandTotal)}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section id="marks-scheme" className="scroll-mt-28 rounded-[10px] border border-[#E2E4E8] bg-white p-5 dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="border-b border-[#E2E4E8] pb-4 dark:border-[#282C32]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">600+600 BISE Marks Scheme</p>
              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">HSSC subject structure (1200 marks)</h2>
              <p className="mt-1.5 text-[12px] leading-relaxed text-body">
                Standard KPK BISE structure: <span className="font-mono font-semibold text-ink">Part-I 600 + Part-II 600 = 1200</span>. Exact elective subjects vary by group; representative subject lists below.
              </p>
            </div>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {college.groups.map((g) => (
                <div key={g.id} className="rounded-[8px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#2F333B] dark:bg-[#141619]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[13px] font-bold text-ink">{g.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-body">{trackLabel(g.track)}</p>
                    </div>
                    <span className="rounded-[4px] border border-[#E2E4E8] bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink tabular-nums dark:border-[#3A3F47] dark:bg-[#1A1D21]">
                      600+600
                    </span>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div>
                      <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body">Part-I (600)</p>
                      <ul className="mt-1.5 space-y-1">
                        {g.subjectsPart1.map((s) => (
                          <li key={s} className="text-[11px] leading-snug text-body">{s}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body">Part-II (600)</p>
                      <ul className="mt-1.5 space-y-1">
                        {g.subjectsPart2.map((s) => (
                          <li key={s} className="text-[11px] leading-snug text-body">{s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  {g.practicalSubjects.length > 0 && (
                    <p className="mt-3 border-t border-[#E2E4E8] pt-2 text-[10px] text-body dark:border-[#2F333B]">
                      <span className="font-semibold text-ink">Practicals:</span> {g.practicalSubjects.join(", ")}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section id="migration" className="scroll-mt-28 rounded-[10px] border border-[#E2E4E8] bg-white p-5 dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="border-b border-[#E2E4E8] pb-4 dark:border-[#282C32]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">Scholarships & 2nd-Year Migration</p>
              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Waivers, migration, and campus policy</h2>
            </div>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              <div className="space-y-3">
                {college.groups
                  .filter((g, i, arr) => arr.findIndex((x) => x.migrationPolicy === g.migrationPolicy) === i)
                  .map((g) => (
                    <div key={g.id} className="rounded-[8px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#2F333B] dark:bg-[#141619]">
                      <p className="text-sm font-semibold text-ink">
                        {g.acceptsSecondYearMigration ? "2nd-Year Migration Accepted" : "Migration Limited / Continuation"}
                      </p>
                      <p className="mt-1.5 text-[12px] leading-relaxed text-body">{g.migrationPolicy}</p>
                    </div>
                  ))}

                <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#2F333B] dark:bg-[#141619]">
                  <p className="text-sm font-semibold text-ink">Hostel / Transport / Refund</p>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-body">
                    {college.hasHostel ? (college.hostelNote ?? "Hostel available (limited seats).") : "Hostel not listed; day scholars."}{" "}
                    {college.gender === "CO_ED" ? "Separate arrangements may apply for boys and girls wings." : ""}
                    {" "}Refund/admission-fee rules follow the college/BISE/HED notice for the active cycle — confirm before payment.
                  </p>
                </div>

                <div className="rounded-[8px] border border-[#FECACA] bg-[#FEF2F2]/60 p-4 dark:border-[rgba(239,68,68,0.22)] dark:bg-[rgba(239,68,68,0.06)]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" />
                    <p className="text-sm font-semibold text-ink">Official source / verification</p>
                  </div>
                  <p className="mt-1.5 text-[12px] leading-relaxed text-body">{college.officialSourceNote}</p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold text-ink">Scholarship / net-fee simulator</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-body">Representative groups shown. Open a group page for its exact waiver ladder.</p>
                </div>
                {college.groups.slice(0, 2).map((g) => (
                  <div key={g.id} className="rounded-[8px] border border-[#E2E4E8] bg-[#FAFAFA] p-3 dark:border-[#2F333B] dark:bg-[#141619]">
                    <p className="mb-2 text-[11px] font-semibold text-ink">{g.name}</p>
                    <FscScholarshipSimulator group={g} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Right sticky decision rail */}
        <aside className="lg:col-span-4">
          <div className="space-y-4 lg:sticky lg:top-20">
            <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-5 dark:border-[#282C32] dark:bg-[#17191C]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Decision Rail</p>
              <h2 className="mt-2 text-[17px] font-extrabold tracking-[-0.02em] text-ink">Apply & evaluate</h2>
              <p className="mt-1.5 text-[12px] leading-relaxed text-body">Use official portals for submission. xMerit helps you compare merit and net cost.</p>

              <a
                href={college.applyUrl}
                target="_blank"
                rel="noopener"
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-3 text-[13px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
              >
                Apply on official portal
                <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
              </a>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.01em] text-body/90" title={college.applyUrl}>
                {displayDomain(college.applyUrl) || college.applyDomainLabel}
              </p>

              <div className="mt-4 space-y-2">
                <Link
                  href={`/merit-calculator?mode=fsc&college=${encodeURIComponent(college.slug)}`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#D8DBE1] bg-[#FAFAFA] px-4 py-2.5 text-[13px] font-semibold text-ink transition-colors hover:border-[#DC2626]/35 hover:text-[#DC2626] dark:border-[#3A3F47] dark:bg-[#1F2226] dark:hover:border-[#EF4444]/35 dark:hover:text-[#EF4444]"
                >
                  <Calculator className="h-4 w-4" strokeWidth={1.8} />
                  Check My Matric Merit
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
                <AskAdvisorButton
                  prefill={{
                    source: "institute",
                    instituteSlug: college.slug,
                    instituteName: college.name,
                    prompt: `I want admission guidance for ${college.name} (${college.district}, ${college.biseBoard}). Compare its FSc groups, fees, closing merit, and migration policy.`,
                  }}
                />
              </div>

              {college.meritListUrl && (
                <a
                  href={college.meritListUrl}
                  target="_blank"
                  rel="noopener"
                  className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] px-4 py-2.5 text-[12px] font-semibold text-body transition-colors hover:border-[#DC2626]/35 hover:text-ink dark:border-[#3A3F47] dark:text-[#C5CAD3] dark:hover:text-[#F9FAFB]"
                >
                  <BookOpen className="h-4 w-4" />
                  Official merit / notice source
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div id="campus-location" className="scroll-mt-28 space-y-3">
              <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
                <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">Campus & Location</p>
                <p className="mt-2 text-[13px] font-semibold text-ink">{college.shortName} campus</p>
                <p className="mt-1.5 text-[12px] leading-relaxed text-body">{college.address}</p>
                {coord && <p className="mt-1.5 text-[11px] leading-relaxed text-body">{coord.transitNote}</p>}
                <div className="mt-3 flex flex-wrap gap-1.5 text-[10px]">
                  <span className="rounded-[4px] border border-[#E2E4E8] px-2 py-1 font-mono text-body dark:border-[#3A3F47]">{college.district}</span>
                  <span className="rounded-[4px] border border-[#E2E4E8] px-2 py-1 font-mono text-body dark:border-[#3A3F47]">{college.biseBoard}</span>
                </div>
              </div>

              {coord && (
                <CampusLocationCardClient
                  slug={college.slug}
                  name={college.name}
                  lat={coord.lat}
                  lng={coord.lng}
                  address={coord.address}
                  transitNote={coord.transitNote}
                  kind="FSC_COLLEGE"
                />
              )}
            </div>

            <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#282C32] dark:bg-[#141619]">
              <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">Quick Facts</p>
              <dl className="mt-3 space-y-2 text-[12px]">
                {[
                  ["Sector", formatFscSector(college.sector)],
                  ["Gender policy", formatFscGender(college.gender)],
                  ["Hostel", college.hasHostel ? "Available (see note)" : "Not listed / day scholars"],
                  ["Groups", `${college.groups.length} study group(s)`],
                  ["2-year range", twoYearRange],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-3 border-b border-[#E2E4E8] pb-2 last:border-0 last:pb-0 dark:border-[#2F333B]">
                    <dt className="text-body">{k}</dt>
                    <dd className="text-right font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
