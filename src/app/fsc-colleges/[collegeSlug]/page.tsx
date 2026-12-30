import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Building2, Calculator, GraduationCap, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FscScholarshipSimulator } from "@/components/FscScholarshipSimulator";
import { formatFscGender, formatFscSector, getAllFscColleges, getFscCollegeBySlug, trackLabel } from "@/data/kpk-fsc-colleges";
import { formatPkr } from "@/lib/format";

export const dynamicParams = true;

export function generateStaticParams() {
  return getAllFscColleges().map((college) => ({ collegeSlug: college.slug }));
}

interface PageProps {
  params: Promise<{ collegeSlug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { collegeSlug } = await params;
  const college = getFscCollegeBySlug(collegeSlug);
  if (!college) return { title: "FSc college not found" };
  return {
    title: `${college.shortName} — FSc (1st & 2nd Year)`,
    description: `${college.name}: all FSc groups, exact 1st/2nd year fees, migration policy, scholarships and official admission portals.`,
  };
}

export default async function FscCollegeOverviewPage({ params }: PageProps) {
  const { collegeSlug } = await params;
  const college = getFscCollegeBySlug(collegeSlug);
  if (!college) notFound();

  const minTotal = Math.min(...college.groups.map((g) => g.twoYearGrandTotal));
  const maxTotal = Math.max(...college.groups.map((g) => g.twoYearGrandTotal));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/fsc-colleges" className="transition-colors hover:text-ink">FSc Colleges</Link>
        <span className="opacity-40">/</span>
        <span className="text-ink">{college.shortName}</span>
      </div>

      <Link href="/fsc-colleges" className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
        Back to FSc Colleges
      </Link>

      <header className="glass-shell p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="pill bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent)] dark:bg-[var(--accent)]/[0.12] dark:text-[var(--accent)]">{formatFscSector(college.sector)}</span>
              <span className="pill bg-white/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:bg-white/[0.03] dark:ring-white/[0.08]">{formatFscGender(college.gender)}</span>
              <span className="pill bg-white/60 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.06em] text-body ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:bg-white/[0.03] dark:ring-white/[0.08]">{college.biseBoard}</span>
            </div>
            <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.5rem]">{college.name}</h1>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-body">
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{college.address}</span>
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{college.biseBoard}</span>
            </div>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-body">{college.tagline}</p>
            {college.sector === "PUBLIC_HED" && college.meritListUrl && (
              <div className="mt-4">
                <a href={college.meritListUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-transparent px-4 py-2.5 text-[12px] font-semibold text-body transition-colors hover:border-[var(--accent)]/40 hover:text-ink dark:border-[var(--border-hairline)] dark:hover:border-[var(--accent)]/40 dark:hover:text-[var(--text-ink)]">
                  HED Merit List <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </div>

          <div className="w-full max-w-xs space-y-3">
            <div className="rounded-[20px] border border-[var(--border-hairline)] bg-white/60 p-4 dark:border-white/[0.09] dark:bg-white/[0.02]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">2-Year Total Range (Part-I + Part-II)</p>
              <p className="mt-1.5 font-mono text-xl font-extrabold tracking-[-0.03em] text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">{formatPkr(minTotal)} – {formatPkr(maxTotal)}</p>
              <p className="mt-1 text-[11px] text-body">{college.groups.length} FSc groups · exact published figures shown per group.</p>
            </div>
            <div>
              <a href={college.applyUrl} target="_blank" rel="noopener noreferrer" className="flex w-full items-center justify-center gap-1.5 rounded-full bg-[var(--accent)] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">
                Apply on official portal <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
              </a>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.01em] text-body/80 dark:text-[var(--text-muted)]">{college.applyDomainLabel}</p>
            </div>
            <Link href={`/merit-calculator?mode=fsc&college=${encodeURIComponent(college.slug)}`} className="flex w-full items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
              <Calculator className="h-4 w-4" strokeWidth={2.2} />
              Calculate Matric merit
            </Link>
          </div>
        </div>
      </header>

      <section className="bento-card p-5 sm:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">All FSc Groups (1st Year & 2nd Year)</p>
        <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Programs, fees & merit</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[10px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[var(--border-hairline)]">
                <th className="py-2 pr-3">Group</th>
                <th className="py-2 pr-3">Shift</th>
                <th className="py-2 pr-3">1st Year Total</th>
                <th className="py-2 pr-3">2nd Year Total</th>
                <th className="py-2 pr-3">2-Year Total</th>
                <th className="py-2 pr-3">Closing Merit</th>
                <th className="py-2">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--text-ink)]/[0.08] dark:divide-[var(--border-hairline)]">
              {college.groups.map((g) => (
                <tr key={g.id} className="align-middle">
                  <td className="py-3 pr-3">
                    <Link href={`/fsc-colleges/${college.slug}/${g.slug}`} className="font-semibold text-ink hover:text-[var(--accent)] dark:hover:text-[var(--accent)]">{g.name}</Link>
                    <p className="text-[11px] text-body">{trackLabel(g.track)}</p>
                  </td>
                  <td className="py-3 pr-3 text-body">{g.shift}</td>
                  <td className="py-3 pr-3 font-mono font-semibold text-ink tabular-nums">{formatPkr(g.firstYearFee.totalForYear)}</td>
                  <td className="py-3 pr-3 font-mono font-semibold text-ink tabular-nums">{formatPkr(g.secondYearFee.totalForYear)}</td>
                  <td className="py-3 pr-3 font-mono font-bold text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">{formatPkr(g.twoYearGrandTotal)}</td>
                  <td className="py-3 pr-3 font-mono text-[12px] text-ink tabular-nums">{g.firstYearClosingMerit}</td>
                  <td className="py-3">
                    <Link href={`/fsc-colleges/${college.slug}/${g.slug}`} className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-semibold text-ink hover:border-[var(--accent)]/40 hover:text-[var(--accent)] dark:border-[var(--border-hairline)] dark:hover:border-[var(--accent)]/40 dark:hover:text-[var(--accent)]">View details <ArrowUpRight className="h-3 w-3" /></Link>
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
              <div key={g.id} className="rounded-[14px] border border-[var(--border-hairline)] bg-white/50 p-4 dark:border-[var(--border-hairline)] dark:bg-white/[0.02]">
                <p className="text-sm font-semibold text-ink">{g.acceptsSecondYearMigration ? "2nd-Year Migration Accepted" : "Migration Limited"}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-body">{g.migrationPolicy}</p>
              </div>
            ))}
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/60">
              <p className="text-sm font-semibold text-ink">Hostel / Transport / Refund</p>
              <p className="mt-1.5 text-sm leading-relaxed text-body">{college.hasHostel ? (college.hostelNote ?? "Hostel available (limited seats).") : "Hostel not listed; day scholars."} {college.gender === "CO_ED" ? "Separate arrangements may apply for boys and girls wings." : ""} Refund/admission-fee rules follow the college/BISE/HED notice for the active cycle — confirm before payment.</p>
            </div>
            <div className="rounded-[14px] border border-[var(--accent)]/20 bg-[var(--bg-surface)]/50 p-4 dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.06]">
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[var(--accent)] dark:text-[var(--accent)]" /><p className="text-sm font-semibold text-ink">Official source / verification</p></div>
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
          <Link href="/universities" className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-4 py-2 text-[12px] font-semibold text-ink hover:border-[var(--accent)]/40 dark:border-[var(--border-hairline)]"><GraduationCap className="h-3.5 w-3.5" /> BS Universities</Link>
          <Link href="/hed-bs-colleges" className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-4 py-2 text-[12px] font-semibold text-ink hover:border-[var(--accent)]/40 dark:border-[var(--border-hairline)]">HED BS Colleges</Link>
        </div>
      </div>
    </div>
  );
}
