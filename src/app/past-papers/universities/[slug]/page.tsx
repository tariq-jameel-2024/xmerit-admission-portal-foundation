import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PastPaperListClient } from "@/components/PastPaperListClient";
import { initialsFor } from "@/lib/format";
import { getPastPapersByInstituteSlug } from "@/lib/repository";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPastPapersByInstituteSlug(slug);
  if (!data) return { title: "University Past Papers Not Found" };
  return {
    title: `${data.bundle.institute.shortName} Past Papers`,
    description: `Entry test past papers, sample papers, and syllabus PDFs for ${data.bundle.institute.name}.`,
  };
}

export default async function UniversityPastPapersPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getPastPapersByInstituteSlug(slug);
  if (!data) notFound();

  const { bundle, papers } = data;
  const { institute } = bundle;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/past-papers" className="transition-colors hover:text-ink">
          Past Papers
        </Link>
        <span className="opacity-40">/</span>
        <span>Universities</span>
        <span className="opacity-40">/</span>
        <span className="text-ink">{institute.shortName}</span>
      </div>

      <Link
        href="/past-papers"
        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
        All Past Papers
      </Link>

      <header className="glass-shell p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border border-[#DC2626]/20 bg-[#FEF2F2] font-mono text-xs font-bold text-[#DC2626] dark:border-[#EF4444]/25 dark:bg-[rgba(239,68,68,0.10)] dark:text-[#EF4444]">
                {initialsFor(institute.shortName)}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="pill border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-body dark:border-[#282C32] dark:bg-[#1F2226]">
                    University Entry Test
                  </span>
                  <span className="pill border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-body dark:border-[#282C32] dark:bg-[#1F2226]">
                    {institute.sector === "SEMI_GOVT" ? "Autonomous" : institute.sector}
                  </span>
                </div>
                <h1 className="mt-2.5 text-[1.9rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.3rem]">
                  {institute.name} — Past Papers
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-body">
                  <MapPin className="h-3.5 w-3.5" />
                  {institute.address}
                </p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-body">{institute.tagline}</p>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Published</dt>
                <dd className="mt-1 font-mono text-2xl font-extrabold text-ink tabular-nums">{papers.length}</dd>
              </div>
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Solved</dt>
                <dd className="mt-1 font-mono text-2xl font-extrabold text-[#DC2626] tabular-nums dark:text-[#EF4444]">
                  {papers.filter((p) => p.isSolved || p.paperType === "SOLVED_PAPER").length}
                </dd>
              </div>
            </dl>

            <Link
              href={`/institutes/${institute.slug}`}
              className="flex items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-[#F0F1F3] dark:border-[#282C32] dark:bg-[#1F2226]"
            >
              <Building2 className="h-4 w-4" />
              Open {institute.shortName} Profile
            </Link>

            <a
              href={institute.applyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]"
            >
              Official Admissions Portal
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      <PastPaperListClient
        papers={papers}
        emptyTitle={`No past papers uploaded yet for ${institute.shortName} — check back soon`}
        emptySubtitle={`If ${institute.shortName} also accepts centralized tests (ETEA, KMU-CAT, or NTS-NAT), check the Centralized Tests section on /past-papers.`}
      />
    </div>
  );
}
