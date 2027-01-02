import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Bus, Calculator, GraduationCap, MapPin, ShieldCheck } from "lucide-react";

import { FscScholarshipSimulator } from "@/components/FscScholarshipSimulator";
import { SaveToPlanButton } from "@/components/SaveToPlanButton";
import { displayDomain, formatPkr } from "@/lib/format";
import { SSC_MATRIC_1200_REFERENCE, trackLabel, sectorLabel, genderLabel } from "@/data/kpk-fsc-colleges";
import { loadLiveLedger } from "@/lib/live-ledger";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ collegeSlug: string; groupSlug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { collegeSlug, groupSlug } = await params;
  const ledger = await loadLiveLedger();
  const college = ledger.fscColleges.find((c) => c.slug === collegeSlug);
  const group = college?.groups.find((g) => g.slug === groupSlug);
  if (!college || !group) return { title: "FSc Group Not Found" };
  const title = `${group.name} at ${college.name} — 1st Year & 2nd Year Fees, Merit & BISE Subjects | ${SITE_NAME}`;
  const description = `${group.name} at ${college.name} (${college.district}, KPK): 1st Year fee PKR ${group.firstYearFee.totalForYear.toLocaleString("en-PK")}, 2nd Year fee PKR ${group.secondYearFee.totalForYear.toLocaleString("en-PK")}, 2-year total PKR ${group.twoYearGrandTotal.toLocaleString("en-PK")}, BISE 1200-mark scheme, closing merit, migration policy, and scholarships.`;
  const url = absoluteUrl(`/fsc-colleges/${college.slug}/${group.slug}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "website", siteName: SITE_NAME, locale: "en_PK", images: [{ url: absoluteUrl("/icon"), width: 512, height: 512, alt: `${group.name} - ${college.shortName}` }] },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl("/icon")] },
  };
}

export default async function FscGroupDetailPage({ params }: Props) {
  const { collegeSlug, groupSlug } = await params;
  const ledger = await loadLiveLedger();
  const college = ledger.fscColleges.find((c) => c.slug === collegeSlug);
  const group = college?.groups.find((g) => g.slug === groupSlug);
  if (!college || !group) notFound();

  const feeRows = [
    { label: "One-time Admission", y1: group.firstYearFee.admissionOneTime ?? 0, y2: 0 },
    { label: "Security Deposit", y1: group.firstYearFee.securityDeposit ?? 0, y2: group.secondYearFee.securityDeposit ?? 0 },
    { label: "Annual Tuition", y1: group.firstYearFee.annualTuition, y2: group.secondYearFee.annualTuition },
    { label: "BISE Registration / Exam Fee", y1: group.firstYearFee.biseRegistrationExamFee ?? 0, y2: group.secondYearFee.biseRegistrationExamFee ?? 0 },
    { label: "Other Annual Charges", y1: group.firstYearFee.otherAnnualCharges ?? 0, y2: group.secondYearFee.otherAnnualCharges ?? 0 },
  ];

  const pageUrl = absoluteUrl(`/fsc-colleges/${college.slug}/${group.slug}`);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${group.name} (HSSC Part-I & Part-II)`,
    description: `${group.name} at ${college.name}, ${college.district}, KPK. BISE ${college.biseBoard} 1200-mark scheme.`,
    url: pageUrl,
    provider: {
      "@type": "CollegeOrUniversity",
      name: college.name,
      url: absoluteUrl(`/fsc-colleges/${college.slug}`),
      sameAs: college.applyUrl || undefined,
    },
    offers: {
      "@type": "Offer",
      category: "2-year FSc program total fee",
      price: group.twoYearGrandTotal,
      priceCurrency: "PKR",
      url: college.applyUrl || pageUrl,
      availability: "https://schema.org/InStock",
    },
    educationalCredentialAwarded: "Higher Secondary School Certificate (HSSC / FSc)",
    timeToComplete: "P2Y",
  };

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="flex flex-wrap items-center gap-2 text-[12px] text-body">
        <Link href="/fsc-colleges" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-3 py-1.5 hover:text-ink dark:border-[#282C32] dark:bg-[#17191C]">
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} /> FSc Colleges
        </Link>
        <span className="text-body/50">/</span>
        <span className="truncate">{college.shortName}</span>
        <span className="text-body/50">/</span>
        <span className="truncate font-medium text-ink">{group.name}</span>
      </div>

      <section className="bento-card overflow-hidden p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill border border-[#DC2626]/15 bg-[#DC2626]/[0.07] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]">{trackLabel(group.track)}</span>
              <span className="pill border border-[#E2E4E8] bg-[#FFFFFF]/85 px-2.5 py-1 text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-[#1F2226]">{sectorLabel(college.sector)}</span>
              <span className="pill border border-[#E2E4E8] bg-transparent px-2.5 py-1 text-[10px] font-semibold text-body dark:border-[#282C32]">{group.shift}</span>
            </div>
            <h1 className="mt-4 text-[26px] font-bold leading-[1.12] tracking-[-0.03em] text-ink sm:text-3xl lg:text-[38px]">{group.name}</h1>
            <p className="mt-2 text-sm font-medium text-body sm:text-[15px]">{college.name}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-[12px] text-body">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" strokeWidth={1.7} />{college.city}, {college.district}</span>
              <span className="inline-flex items-center gap-1.5"><GraduationCap className="h-3.5 w-3.5" strokeWidth={1.7} />{college.biseBoard}</span>
              <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.7} />{genderLabel(college.gender)}</span>
            </div>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-body">{college.tagline}</p>
            {college.sector === "PUBLIC_HED" && college.meritListUrl && (
              <div className="mt-4">
                <a href={college.meritListUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2.5 text-[12px] font-semibold text-body transition-colors hover:border-[#DC2626]/40 hover:text-ink dark:border-[#282C32] dark:hover:border-[#DC2626]/40 dark:hover:text-[#F9FAFB]">
                  HED Merit List <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>
          <div className="w-full sm:min-w-[320px] sm:max-w-[360px] space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/80 p-4 dark:border-[#282C32] dark:bg-[#111214]/80">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">1st Year</p>
                <p className="mt-2 font-mono text-xl font-bold text-ink tabular-nums">{formatPkr(group.firstYearFee.totalForYear)}</p>
                <p className="mt-1 text-[11px] text-body">HSSC Part-I</p>
              </div>
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/80 p-4 dark:border-[#282C32] dark:bg-[#111214]/80">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">2nd Year</p>
                <p className="mt-2 font-mono text-xl font-bold text-ink tabular-nums">{formatPkr(group.secondYearFee.totalForYear)}</p>
                <p className="mt-1 text-[11px] text-body">HSSC Part-II</p>
              </div>
              <div className="col-span-2 rounded-[10px] border border-[#DC2626]/20 bg-[#FEF2F2] p-4 dark:border-[#DC2626]/20 dark:bg-[rgba(239,68,68,0.10)]">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[#DC2626] dark:text-[#EF4444]">Complete 2-Year Grand Total</p>
                    <p className="mt-1 text-[11px] text-body">Part-I + Part-II (before scholarship)</p>
                  </div>
                  <p className="font-mono text-2xl font-bold tracking-[-0.02em] text-[#DC2626] tabular-nums dark:text-[#EF4444]">{formatPkr(group.twoYearGrandTotal)}</p>
                </div>
              </div>
            </div>
            <div>
              <a href={college.applyUrl} target="_blank" rel="noopener" className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white dark:hover:bg-[#B91C1C]">
                Apply on official portal <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </a>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.01em] text-body/80 dark:text-[#9CA3AF]">{displayDomain(college.applyUrl) || college.applyDomainLabel}</p>
            </div>
            <Link href={`/merit-calculator?mode=fsc&college=${encodeURIComponent(college.slug)}`} className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
              <Calculator className="h-4 w-4" strokeWidth={2.2} />
              Calculate Matric merit
            </Link>
            <SaveToPlanButton
              className="w-full justify-center"
              item={{
                id: `fsc:${college.slug}/${group.slug}`,
                kind: "FSC_TRACK",
                title: group.name,
                instituteName: college.name,
                instituteShortName: college.shortName,
                instituteSlug: college.slug,
                detailHref: `/fsc-colleges/${college.slug}/${group.slug}`,
                officialUrl: college.applyUrl,
                district: college.district,
                closingMerit: group.firstYearClosingMeritPercent ?? null,
                closingLabel: group.firstYearClosingMeritPercent ? "1st Year closing (published)" : undefined,
                chanceLabel: "FSc track",
                quotaLabel: null,
                originalFeeLabel: `PKR ${group.firstYearFee.totalForYear.toLocaleString("en-PK")} (1st Yr) + PKR ${group.secondYearFee.totalForYear.toLocaleString("en-PK")} (2nd Yr)`,
                fscYear1Fee: group.firstYearFee.totalForYear,
                fscYear2Fee: group.secondYearFee.totalForYear,
                fscTotal: group.twoYearGrandTotal,
                netFee: group.twoYearGrandTotal,
                netFeeLabel: `PKR ${group.twoYearGrandTotal.toLocaleString("en-PK")} (2-year total)`,
                hostel: college.hasHostel,
                notes: `${college.biseBoard} · ${group.shift}`,
              }}
            />
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="bento-card p-5 sm:p-6 lg:col-span-7">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Year-by-Year Complete Fee &amp; BISE Cost Ledger</p>
              <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">1st Year vs 2nd Year cost</h2>
            </div>
            <span className="rounded-[5px] border border-[#E2E4E8] bg-[#FFFFFF]/80 px-2.5 py-1 font-mono text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-[#1F2226]">tabular-nums</span>
          </div>
          <div className="mt-4 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[560px] border-separate border-spacing-0 text-left">
              <thead>
                <tr>
                  <th className="border-b border-[#E2E4E8] px-3 py-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body dark:border-[#282C32]">Fee component</th>
                  <th className="border-b border-[#E2E4E8] px-3 py-2.5 text-right font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body dark:border-[#282C32]">1st Year (Part-I)</th>
                  <th className="border-b border-[#E2E4E8] px-3 py-2.5 text-right font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body dark:border-[#282C32]">2nd Year (Part-II)</th>
                </tr>
              </thead>
              <tbody>
                {feeRows.map((row) => (
                  <tr key={row.label}>
                    <td className="border-b border-[#E2E4E8] px-3 py-3 text-sm text-ink dark:border-[#282C32]">{row.label}</td>
                    <td className="border-b border-[#E2E4E8] px-3 py-3 text-right font-mono text-sm text-ink tabular-nums dark:border-[#282C32]">{row.y1 ? formatPkr(row.y1) : "—"}</td>
                    <td className="border-b border-[#E2E4E8] px-3 py-3 text-right font-mono text-sm text-ink tabular-nums dark:border-[#282C32]">{row.y2 ? formatPkr(row.y2) : "—"}</td>
                  </tr>
                ))}
                <tr className="bg-[#FFFFFF]/60 dark:bg-[#111214]/50">
                  <td className="px-3 py-3 text-sm font-semibold text-ink">Year total</td>
                  <td className="px-3 py-3 text-right font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(group.firstYearFee.totalForYear)}</td>
                  <td className="px-3 py-3 text-right font-mono text-sm font-bold text-ink tabular-nums">{formatPkr(group.secondYearFee.totalForYear)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-3 dark:border-[#282C32] dark:bg-[#111214]/60">
              <p className="text-[11px] font-semibold text-ink">1st Year note</p>
              <p className="mt-1 text-[11px] leading-relaxed text-body">{group.firstYearFee.scholarshipNote ?? "Verify latest 1st-year admission/BISE dues on the official notice."}</p>
            </div>
            <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-3 dark:border-[#282C32] dark:bg-[#111214]/60">
              <p className="text-[11px] font-semibold text-ink">2nd Year note</p>
              <p className="mt-1 text-[11px] leading-relaxed text-body">{group.secondYearFee.scholarshipNote ?? "Verify 2nd-year renewal/BISE Part-II dues on the official notice."}</p>
            </div>
          </div>
        </section>

        <div className="lg:col-span-5">
          <FscScholarshipSimulator group={group} />
        </div>
      </div>

      <section className="bento-card p-5 sm:p-6">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Official KPK BISE HSSC Marks Scheme (DCTE / 8 BISE Boards)</p>
        <h2 className="mt-2 text-xl font-bold tracking-[-0.02em] text-ink">{group.part1Marks} + {group.part2Marks} = {group.totalMarks} Marks</h2>
        <p className="mt-1.5 text-sm text-body">Exact subject-wise marks (Theory + Practical). {group.marksScheme.passingRule} {group.marksScheme.grading}</p>

        <div className="mt-5 grid gap-4 xl:grid-cols-2">
          {[group.marksScheme.part1, group.marksScheme.part2].map((part) => {
            const theoryTotal = part.subjects.reduce((n, s) => n + s.theory, 0);
            const pracTotal = part.subjects.reduce((n, s) => n + s.practical, 0);
            return (
              <div key={part.label} className="rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/60 p-4 dark:border-[#282C32] dark:bg-[#111214]/60">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">{part.label}</p>
                  <span className="rounded-[5px] bg-[#FEF2F2] px-2.5 py-1 font-mono text-[10px] font-bold text-[#DC2626] tabular-nums dark:bg-[rgba(239,68,68,0.10)] dark:text-[#EF4444]">Total {part.total}</span>
                </div>
                <div className="mt-3 overflow-x-auto -mx-1 px-1">
                  <table className="w-full min-w-[320px] border-separate border-spacing-0 text-left">
                    <thead>
                      <tr>
                        <th className="border-b border-[#E2E4E8] py-2 pr-2 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">Subject</th>
                        <th className="border-b border-[#E2E4E8] px-2 py-2 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">Theory</th>
                        <th className="border-b border-[#E2E4E8] px-2 py-2 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">Practical</th>
                        <th className="border-b border-[#E2E4E8] py-2 pl-2 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {part.subjects.map((sub) => (
                        <tr key={sub.subject}>
                          <td className="border-b border-[#09090B]/[0.05] py-2 pr-2 text-[12px] text-ink dark:border-[#282C32]">
                            {sub.subject}
                            {sub.note ? <span className="mt-0.5 block text-[10px] leading-snug text-body">{sub.note}</span> : null}
                          </td>
                          <td className="border-b border-[#09090B]/[0.05] px-2 py-2 text-right font-mono text-[12px] text-body tabular-nums dark:border-[#282C32]">{sub.theory}</td>
                          <td className="border-b border-[#09090B]/[0.05] px-2 py-2 text-right font-mono text-[12px] text-body tabular-nums dark:border-[#282C32]">{sub.practical > 0 ? sub.practical : "—"}</td>
                          <td className="border-b border-[#09090B]/[0.05] py-2 pl-2 text-right font-mono text-[12px] font-semibold text-ink tabular-nums dark:border-[#282C32]">{sub.total}</td>
                        </tr>
                      ))}
                      <tr className="bg-[#FFFFFF]/80 dark:bg-[#111214]/50">
                        <td className="py-2.5 pr-2 text-[12px] font-semibold text-ink">Part Total</td>
                        <td className="px-2 py-2.5 text-right font-mono text-[12px] font-semibold text-ink tabular-nums">{part.subjects.reduce((n, x) => n + x.theory, 0)}</td>
                        <td className="px-2 py-2.5 text-right font-mono text-[12px] font-semibold text-ink tabular-nums">{(() => { const p = part.subjects.reduce((n, x) => n + x.practical, 0); return p > 0 ? p : "—"; })()}</td>
                        <td className="py-2.5 pl-2 text-right font-mono text-[12px] font-bold text-[#DC2626] tabular-nums dark:text-[#EF4444]">{part.total}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-4 rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] px-4 py-3 dark:border-[#282C32] dark:bg-white/[0.02]">
          <p className="text-[11px] text-body"><span className="font-semibold text-ink">Practical subjects:</span> {group.practicalSubjects.join(", ")}. <span className="font-semibold text-ink">Mutala-e-Quran Hakeem</span> (50 Part-I + 50 Part-II) is compulsory under the KPK BISE 1200-marks scheme (Ethics alternative where applicable).</p>
        </div>

        <details className="mt-4 rounded-[10px] border border-[#E2E4E8] bg-[#FFFFFF]/50 dark:border-[#282C32] dark:bg-[#111214]/40">
          <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-ink">
            <span className="inline-flex items-center gap-2">Matric (SSC) 600 + 600 = 1200 — Subject Breakdown Reference <span className="text-[11px] font-normal text-body">(for 1st Year applicants)</span></span>
          </summary>
          <div className="border-t border-[#E2E4E8] px-4 py-4 dark:border-[#282C32]">
            <p className="text-[12px] leading-relaxed text-body">{SSC_MATRIC_1200_REFERENCE.note}</p>
            <div className="mt-3 overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[520px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr>
                    <th className="border-b border-[#E2E4E8] py-2 pr-2 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">Subject</th>
                    <th className="border-b border-[#E2E4E8] px-2 py-2 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">9th (600)</th>
                    <th className="border-b border-[#E2E4E8] px-2 py-2 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">10th (600)</th>
                    <th className="border-b border-[#E2E4E8] py-2 pl-2 text-right font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {SSC_MATRIC_1200_REFERENCE.rows.map((r) => (
                    <tr key={r.subject}>
                      <td className="border-b border-[#09090B]/[0.05] py-2 pr-2 text-[12px] text-ink dark:border-[#282C32]">{r.subject}</td>
                      <td className="border-b border-[#09090B]/[0.05] px-2 py-2 text-right font-mono text-[12px] text-body tabular-nums dark:border-[#282C32]">{r.part1}</td>
                      <td className="border-b border-[#09090B]/[0.05] px-2 py-2 text-right font-mono text-[12px] text-body tabular-nums dark:border-[#282C32]">{r.part2}</td>
                      <td className="border-b border-[#09090B]/[0.05] py-2 pl-2 text-right font-mono text-[12px] font-semibold text-ink tabular-nums dark:border-[#282C32]">{r.total}</td>
                    </tr>
                  ))}
                  <tr className="bg-[#FFFFFF]/80 dark:bg-[#111214]/50">
                    <td className="py-2.5 pr-2 text-[12px] font-semibold text-ink">Grand Total</td>
                    <td className="px-2 py-2.5 text-right font-mono text-[12px] font-semibold text-ink tabular-nums">600</td>
                    <td className="px-2 py-2.5 text-right font-mono text-[12px] font-semibold text-ink tabular-nums">600</td>
                    <td className="py-2.5 pl-2 text-right font-mono text-[12px] font-bold text-[#DC2626] tabular-nums dark:text-[#EF4444]">1200</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </details>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section id="migration" className="bento-card p-5 sm:p-6 scroll-mt-24">
          <div className="flex items-center gap-2">
            <Bus className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.8} />
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">2nd Year Lateral Entry / Migration</p>
          </div>
          <h2 className="mt-2 text-lg font-bold tracking-[-0.02em] text-ink">{group.acceptsSecondYearMigration ? "2nd Year migration accepted (seat/marks based)" : "Migration limited / case-by-case"}</h2>
          <p className="mt-3 text-sm leading-relaxed text-body">{group.migrationPolicy}</p>
          {group.secondYearMigrationMerit ? <p className="mt-3 text-sm text-body"><span className="font-semibold text-ink">Migration merit signal:</span> {group.secondYearMigrationMerit}</p> : null}
          <div className="mt-4 rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-3 dark:border-[#282C32] dark:bg-[#111214]/60">
            <p className="text-[11px] font-semibold text-ink">Typical HED/BISE migration documents</p>
            <p className="mt-1 text-[11px] leading-relaxed text-body">Part-I DMC/result card, college leaving/NOC from principal, BISE migration certificate (fee PKR 2,500–4,000 as per board), and subject-group match.</p>
          </div>
        </section>

        <section className="bento-card p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.8} />
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">BS Readiness (Use 1st Year Marks Early)</p>
          </div>
          <h2 className="mt-2 text-lg font-bold tracking-[-0.02em] text-ink">Apply to BS universities before 2nd-year result</h2>
          <p className="mt-3 text-sm leading-relaxed text-body">{group.bsReadiness}</p>
          {group.prepSupport ? <p className="mt-3 text-sm leading-relaxed text-body"><span className="font-semibold text-ink">Prep support:</span> {group.prepSupport}</p> : null}
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/merit-calculator" className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white">
              Open Merit Calculator <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
            <a href={college.applyUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-4 py-2.5 text-xs font-semibold text-ink hover:bg-[#09090B]/[0.03] dark:border-[#282C32] dark:hover:bg-white/[0.04]">
              Official portal <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </a>
          </div>
        </section>
      </div>

      <p className="text-[11px] leading-relaxed text-body">
        <span className="font-semibold text-ink">Source note:</span> {college.officialSourceNote} Fees, closing merits, and migration/scholarship rules are indicative planning data; confirm the current-year prospectus/notice.
      </p>
    </div>
  );
}
