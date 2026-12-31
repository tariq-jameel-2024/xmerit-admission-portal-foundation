import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Building2, Calculator, GraduationCap, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FscScholarshipSimulator } from "@/components/FscScholarshipSimulator";
import { CampusLocationCardClient } from "@/components/CampusLocationCardClient";
import { getCampusCoordinate } from "@/data/kpk-campus-coordinates";
import { formatFscGender, formatFscSector, getAllFscColleges, trackLabel } from "@/data/kpk-fsc-colleges";
import { formatPkr } from "@/lib/format";
import { loadLiveLedger } from "@/lib/live-ledger";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export function generateStaticParams() {
  return getAllFscColleges().map((college) => ({ collegeSlug: college.slug }));
}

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
    openGraph: { title, description, url, type: "website", siteName: SITE_NAME, locale: "en_PK", images: [{ url: absoluteUrl("/icon"), width: 512, height: 512, alt: college.name }] },
    twitter: { card: "summary_large_image", title, description, images: [absoluteUrl("/icon")] },
  };
}

export default async function FscCollegeOverviewPage({ params }: PageProps) {
  const { collegeSlug } = await params;
  const ledger = await loadLiveLedger();
  const college = ledger.fscColleges.find((c) => c.slug === collegeSlug);
  if (!college) notFound();

  const minTotal = Math.min(...college.groups.map((g) => g.twoYearGrandTotal));
  const maxTotal = Math.max(...college.groups.map((g) => g.twoYearGrandTotal));
  const coord = getCampusCoordinate(college.slug);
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

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/fsc-colleges" className="transition-colors hover:text-ink">FSc Colleges</Link>
        <span className="opacity-40">/</span>
        <span className="text-ink">{college.shortName}</span>
      </div>

      <Link href="/fsc-colleges" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
        Back to FSc Colleges
      </Link>

      <header className="glass-shell p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="pill bg-[#FEF2F2] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[#DC2626] dark:bg-[#DC2626]/[0.12] dark:text-[#EF4444]">{formatFscSector(college.sector)}</span>
              <span className="pill bg-[#F6F6F4] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body ring-1 ring-inset ring-[#E2E4E8] dark:bg-white/[0.03] dark:ring-white/[0.08]">{formatFscGender(college.gender)}</span>
              <span className="pill bg-[#F6F6F4] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body ring-1 ring-inset ring-[#E2E4E8] dark:bg-white/[0.03] dark:ring-white/[0.08]">{college.biseBoard}</span>
            </div>
            <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.5rem]">{college.name}</h1>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-body">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{college.address}</span>
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{college.biseBoard}</span>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-body">{college.tagline}</p>
            {college.sector === "PUBLIC_HED" && college.meritListUrl && (
              <div className="mt-4">
                <a href={college.meritListUrl} target="_blank" rel="noopener" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2.5 text-[12px] font-semibold text-body transition-colors hover:border-[#DC2626]/40 hover:text-ink dark:border-[#282C32] dark:hover:border-[#DC2626]/40 dark:hover:text-[#F9FAFB]">
                  HED Merit List <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>

          <div className="w-full max-w-xs space-y-3">
            <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-4 dark:border-white/[0.09] dark:bg-white/[0.02]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">2-Year Total Range (Part-I + Part-II)</p>
              <p className="mt-1.5 font-mono text-xl font-extrabold tracking-[-0.03em] text-[#DC2626] tabular-nums dark:text-[#EF4444]">{formatPkr(minTotal)} – {formatPkr(maxTotal)}</p>
              <p className="mt-1 text-[11px] text-body">{college.groups.length} FSc groups · exact published figures shown per group.</p>
            </div>
            <div>
              <a href={college.applyUrl} target="_blank" rel="noopener" className="flex w-full items-center justify-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white dark:hover:bg-[#B91C1C]">
                Apply on official portal <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </a>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.01em] text-body/80 dark:text-[#9CA3AF]">{college.applyDomainLabel}</p>
            </div>
            <Link href={`/merit-calculator?mode=fsc&college=${encodeURIComponent(college.slug)}`} className="flex w-full items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
              <Calculator className="h-4 w-4" strokeWidth={2.2} />
              Calculate Matric merit
            </Link>
          </div>
        </div>
      </header>

      {(() => {
        const coord = getCampusCoordinate(college.slug);
        if (!coord) return null;
        return (
          <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="bento-card p-5 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Campus & Location</p>
              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Visit {college.shortName}</h2>
              <p className="mt-2 text-sm leading-relaxed text-body">{coord.address}</p>
              <p className="mt-1.5 text-sm text-body">{coord.transitNote}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-[6px] border border-[#E2E4E8] px-2.5 py-1 font-mono text-body dark:border-[#282C32]">{coord.lat.toFixed(4)}° N, {coord.lng.toFixed(4)}° E</span>
                <span className="rounded-[6px] border border-[#E2E4E8] px-2.5 py-1 text-body dark:border-[#282C32]">{coord.areaLabel}</span>
              </div>
            </div>
            <CampusLocationCardClient
              slug={college.slug}
              name={college.name}
              lat={coord.lat}
              lng={coord.lng}
              address={coord.address}
              transitNote={coord.transitNote}
              kind="FSC_COLLEGE"
            />
          </section>
        );
      })()}

      <section className="bento-card p-5 sm:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">All FSc Groups (1st Year & 2nd Year)</p>
        <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Programs, fees & merit</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E4E8] text-[10px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">
                <th className="py-2 pr-3">Group</th>
                <th className="py-2 pr-3">Shift</th>
                <th className="py-2 pr-3">1st Year Total</th>
                <th className="py-2 pr-3">2nd Year Total</th>
                <th className="py-2 pr-3">2-Year Total</th>
                <th className="py-2 pr-3">Closing Merit</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E4E8] dark:divide-[#262626]">
              {college.groups.map((g) => (
                <tr key={g.id} className="align-middle">
                  <td className="py-3 pr-3">
                    <Link href={`/fsc-colleges/${college.slug}/${g.slug}`} className="font-semibold text-ink hover:text-[#DC2626] dark:hover:text-[#DC2626]">{g.name}</Link>
                    <p className="text-[11px] text-body">{trackLabel(g.track)}</p>
                  </td>
                  <td className="py-3 pr-3 text-body">{g.shift}</td>
                  <td className="py-3 pr-3 font-mono font-semibold text-ink tabular-nums">{formatPkr(g.firstYearFee.totalForYear)}</td>
                  <td className="py-3 pr-3 font-mono font-semibold text-ink tabular-nums">{formatPkr(g.secondYearFee.totalForYear)}</td>
                  <td className="py-3 pr-3 font-mono font-bold text-[#DC2626] tabular-nums dark:text-[#EF4444]">{formatPkr(g.twoYearGrandTotal)}</td>
                  <td className="py-3 pr-3 font-mono text-[12px] text-ink tabular-nums">{g.firstYearClosingMerit}</td>
                  <td className="py-3">
                    <Link href={`/fsc-colleges/${college.slug}/${g.slug}`} className="inline-flex items-center gap-1 rounded-[5px] border border-[#E2E4E8] px-3 py-1.5 text-[11px] font-semibold text-ink hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#282C32] dark:hover:border-[#DC2626]/40 dark:hover:text-[#DC2626]">View details <ArrowUpRight className="h-3 w-3" /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="bento-card p-5 sm:p-6" id="migration">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">2nd Year Migration, Hostel & Policies</p>
          <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Rules & practical info</h2>
          <div className="mt-4 space-y-3">
            {college.groups.filter((g, i, arr) => arr.findIndex(x => x.migrationPolicy === g.migrationPolicy) === i).map((g) => (
              <div key={g.id} className="rounded-[8px] border border-[#E2E4E8] bg-[#F0F1F3] p-4 dark:border-[#282C32] dark:bg-white/[0.02]">
                <p className="text-sm font-semibold text-ink">{g.acceptsSecondYearMigration ? "2nd-Year Migration Accepted" : "Migration Limited"}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-body">{g.migrationPolicy}</p>
              </div>
            ))}
            <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FFFFFF]/70 p-4 dark:border-[#282C32] dark:bg-[#111214]/60">
              <p className="text-sm font-semibold text-ink">Hostel / Transport / Refund</p>
              <p className="mt-1.5 text-sm leading-relaxed text-body">{college.hasHostel ? (college.hostelNote ?? "Hostel available (limited seats).") : "Hostel not listed; day scholars."} {college.gender === "CO_ED" ? "Separate arrangements may apply for boys and girls wings." : ""} Refund/admission-fee rules follow the college/BISE/HED notice for the active cycle — confirm before payment.</p>
            </div>
            <div className="rounded-[8px] border border-[#DC2626]/20 bg-[#FEF2F2]/50 p-4 dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.06]">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" /><p className="text-sm font-semibold text-ink">Official source / verification</p></div>
              <p className="mt-1.5 text-sm leading-relaxed text-body">{college.officialSourceNote}</p>
            </div>
          </div>
        </section>

        <section className="bento-card p-5 sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Scholarship calculator (representative group)</p>
          <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Estimate your net fee</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-body">Select a group below to simulate Matric (1st Year) or Part-I (2nd Year) waiver. For exact group rules, open the group detail page.</p>
          <div className="mt-4 space-y-4">
            {college.groups.slice(0, 2).map((g) => (
              <div key={g.id}>
                <p className="mb-2 text-[11px] font-semibold text-ink">{g.name}</p>
                <FscScholarshipSimulator group={g} />
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="bento-card flex flex-wrap items-center justify-between gap-3 p-5">
        <div>
          <p className="text-sm font-semibold text-ink">Also looking for 4-year BS?</p>
          <p className="mt-1 text-xs text-body">Use the main directory to find BS programmes at the same or nearby institutions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/universities" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] px-4 py-2 text-[12px] font-semibold text-ink hover:border-[#DC2626]/40 dark:border-[#282C32]"><GraduationCap className="h-3.5 w-3.5" /> BS Universities</Link>
          <Link href="/hed-bs-colleges" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] px-4 py-2 text-[12px] font-semibold text-ink hover:border-[#DC2626]/40 dark:border-[#282C32]">HED BS Colleges</Link>
        </div>
      </div>
    </div>
  );
}
