import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, CalendarDays } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PastPaperListClient } from "@/components/PastPaperListClient";
import { formatPktDate, resolveEntranceTest, statusLabel } from "@/lib/deadlines-engine";
import { getPastPapersByTestCode } from "@/lib/repository";
import { getPastPaperBlueprintsByTestCode } from "@/data/kpk-past-papers";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ testCode: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { testCode } = await params;
  const data = await getPastPapersByTestCode(testCode);
  if (!data) return { title: "Centralized Test Not Found" };
  return {
    title: `${data.test.shortTitle} Past Papers`,
    description: `${data.test.title} — verified past papers, solved papers, answer keys, and syllabus PDFs.`,
  };
}

export default async function CentralTestPastPapersPage({ params }: PageProps) {
  const { testCode } = await params;
  const data = await getPastPapersByTestCode(testCode);
  if (!data) notFound();

  const { test, papers, schedule } = data;
  const resolvedSchedule = schedule ? resolveEntranceTest(schedule, new Date()) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/past-papers" className="transition-colors hover:text-ink">
          Past Papers
        </Link>
        <span className="opacity-40">/</span>
        <span>Centralized Tests</span>
        <span className="opacity-40">/</span>
        <span className="text-ink">{test.shortTitle}</span>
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
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#B91C1C] dark:border-[rgba(239,68,68,0.3)] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]">
                Centralized Test · {test.testCode}
              </span>
              <span className="pill bg-[#F6F6F4] px-2.5 py-1 text-[10px] font-semibold text-body ring-1 ring-inset ring-[#E2E4E8] dark:bg-white/[0.03] dark:ring-white/[0.08]">
                {test.conductingBody}
              </span>
            </div>

            <h1 className="mt-3 text-[1.9rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.4rem]">
              {test.title}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">{test.description}</p>
            <p className="mt-2 text-xs text-body">
              <span className="font-semibold text-ink">Accepted by:</span> {test.acceptedBy}
            </p>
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

            <a
              href={test.officialUrl}
              target="_blank"
              rel="noopener"
              className="flex items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]"
            >
              Official {test.shortTitle} Portal
              <ArrowUpRight className="h-4 w-4" strokeWidth={2} />
            </a>

            {resolvedSchedule ? (
              <div className="rounded-[8px] border border-[#E2E4E8] bg-[#F6F6F4] p-3 text-[11px] dark:border-[#282C32] dark:bg-[#1F2226]">
                <div className="flex items-center justify-between gap-2 font-mono">
                  <span className="flex items-center gap-1 font-semibold text-ink">
                    <CalendarDays className="h-3.5 w-3.5 text-[#DC2626]" />
                    {resolvedSchedule.sessionLabel}
                  </span>
                  <span className="text-body">{statusLabel(resolvedSchedule.status)}</span>
                </div>
                <p className="mt-1 text-body">
                  {resolvedSchedule.testDate
                    ? `Test Date: ${formatPktDate(resolvedSchedule.testDate)} (PKT)`
                    : resolvedSchedule.typicalScheduleWindow}
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {(() => {
        const blueprints = getPastPaperBlueprintsByTestCode(test.testCode);
        if (blueprints.length === 0) return null;
        return (
          <section className="bento-card p-5 sm:p-6">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">Blueprints &amp; Solved Practice</p>
                <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">{test.shortTitle} Exam Blueprints</h2>
                <p className="mt-1 text-[12px] text-body">Subject-wise pattern, negative marking, and interactive solved MCQs.</p>
              </div>
              <span className="rounded-[6px] border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-1 font-mono text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-white/[0.03]">{blueprints.length}</span>
            </div>
            <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {blueprints.map((p) => (
                <Link key={p.slug} href={`/past-papers/${p.slug}`} className="group rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 transition-colors hover:border-[#DC2626]/30 dark:border-[#282C32] dark:bg-[#111214]">
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-mono text-[10px] text-body tabular-nums">{p.year} · {p.session}</span>
                    <span className="rounded-[5px] border border-[#E2E4E8] px-2 py-0.5 text-[9px] font-semibold text-body dark:border-[#282C32]">{p.totalMcqs > 0 ? `${p.totalMcqs} MCQs` : `${p.totalMarks} marks`}</span>
                  </div>
                  <p className="mt-2 text-sm font-semibold leading-snug text-ink group-hover:text-[#DC2626] dark:group-hover:text-[#EF4444]">{p.title}</p>
                  <p className="mt-2 text-[10px] font-semibold text-[#166534] dark:text-[#86EFAC]">{p.pdfUrl ? "Official PDF Attached ↓" : "Blueprint + Solved MCQs Active"}</p>
                </Link>
              ))}
            </div>
          </section>
        );
      })()}

      <PastPaperListClient
        papers={papers}
        emptyTitle={`No ${test.shortTitle} past papers uploaded yet — check back soon`}
        emptySubtitle={`Verified ${test.shortTitle} question papers, solved guides, and answer keys uploaded in /admin will appear here automatically.`}
      />
    </div>
  );
}
