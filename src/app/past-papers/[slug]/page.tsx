import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, BookOpen, Calculator, Clock, FileDown, ShieldCheck, Target } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PastPaperPractice } from "@/components/PastPaperPractice";
import { getPastPaperBlueprintBySlug, PAST_PAPER_BLUEPRINTS } from "@/data/kpk-past-papers";
import { getInstituteDataset } from "@/lib/repository";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import { cn } from "@/lib/format";

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  // Prebuild a subset? Keep dynamic-safe; still provide params for known blueprints.
  return PAST_PAPER_BLUEPRINTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const p = getPastPaperBlueprintBySlug(slug);
  if (!p) return { title: "Past Paper Not Found" };
  const title = `${p.title} — Syllabus, Pattern & Solved MCQs | ${SITE_NAME}`;
  const description = `${p.title}: ${p.totalMcqs} MCQs, ${p.durationMinutes} minutes, negative marking ${p.negativeMarking}. Subject-wise breakdown and solved practice MCQs.`;
  const url = absoluteUrl(`/past-papers/${p.slug}`);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", siteName: SITE_NAME, locale: "en_PK" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function PastPaperDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const paper = getPastPaperBlueprintBySlug(slug);
  if (!paper) notFound();

  const dataset = await getInstituteDataset();
  const instBySlug = new Map(dataset.institutes.map((b) => [b.institute.slug, b.institute]));
  const applicable = paper.applicableInstitutes
    .map((s) => instBySlug.get(s))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const calcLink = paper.testCode
    ? `/merit-calculator?test=${encodeURIComponent(paper.testCode)}`
    : "/merit-calculator";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/past-papers" className="transition-colors hover:text-ink">Past Papers</Link>
        <span className="opacity-40">/</span>
        <span className="text-ink line-clamp-1">{paper.title}</span>
      </div>

      <Link href="/past-papers" className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.2} />
        All Past Papers
      </Link>

      <header className="glass-shell p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="pill border border-[#FECACA] bg-[#FEF2F2] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[#B91C1C] dark:border-[rgba(239,68,68,0.3)] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]">
                {paper.kind.replace(/_/g, " ")} · {paper.year}
              </span>
              <span className="pill bg-[#F6F6F4] px-2.5 py-1 text-[10px] font-semibold text-body ring-1 ring-inset ring-[#E2E4E8] dark:bg-white/[0.03] dark:ring-white/[0.08]">
                {paper.session}
              </span>
              <span className={cn("pill px-2.5 py-1 text-[10px] font-semibold", paper.pdfUrl ? "border border-[#86EFAC] bg-[#F0FDF4] text-[#166534] dark:border-[#14532D] dark:bg-[#052e16]/30 dark:text-[#86EFAC]" : "border border-[#E2E4E8] bg-[#F6F6F4] text-body dark:border-[#282C32] dark:bg-white/[0.03]")}>
                {paper.pdfUrl ? "Official PDF Attached ↓" : "Blueprint + Solved MCQs Active"}
              </span>
            </div>
            <h1 className="mt-3 text-[1.9rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.4rem]">{paper.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-body sm:text-base">{paper.conductingBody}</p>
            <p className="mt-2 text-[12px] text-body">{paper.statusNote}</p>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">MCQs / Marks</dt>
                <dd className="mt-1 font-mono text-xl font-extrabold text-ink tabular-nums">{paper.totalMcqs > 0 ? `${paper.totalMcqs} / ${paper.totalMarks}` : `${paper.totalMarks} marks`}</dd>
              </div>
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Duration</dt>
                <dd className="mt-1 font-mono text-xl font-extrabold text-ink tabular-nums">{paper.durationMinutes} min</dd>
              </div>
            </dl>
            {paper.pdfUrl ? (
              <a href={paper.pdfUrl} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]">
                <FileDown className="h-4 w-4" /> Download Official PDF
              </a>
            ) : (
              <div className="rounded-[8px] border border-[#FDE68A] bg-[#FFFBEB] px-3 py-2.5 text-[11px] leading-relaxed text-[#92400E] dark:border-[#78350F] dark:bg-[#451A03]/30 dark:text-[#FCD34D]">
                PDF pending admin upload — Interactive Blueprint &amp; Solved Practice MCQs available below.
              </div>
            )}
            <Link href={calcLink} className="flex items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]">
              <Calculator className="h-4 w-4" strokeWidth={2} /> Check my merit with this test
            </Link>
          </div>
        </div>
      </header>

      <section className="bento-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Target className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" />
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">Exam Blueprint &amp; Negative Marking</h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#282C32] dark:bg-[#111214]">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Negative Marking</p>
            <p className="mt-2 text-sm font-semibold text-ink">{paper.negativeMarking}</p>
          </div>
          <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#282C32] dark:bg-[#111214]">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Conducting Body</p>
            <p className="mt-2 text-sm font-semibold text-ink">{paper.conductingBody}</p>
          </div>
          <div className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 dark:border-[#282C32] dark:bg-[#111214]">
            <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Track</p>
            <p className="mt-2 text-sm font-semibold text-ink">{paper.track}</p>
          </div>
        </div>
      </section>

      <section className="bento-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" />
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">Subject-Wise MCQ &amp; Marks Breakdown</h2>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E2E4E8] text-[10px] font-semibold uppercase tracking-[0.08em] text-body dark:border-[#282C32]">
                <th className="py-2 pr-3">Section / Subject</th>
                <th className="py-2 pr-3">MCQs</th>
                <th className="py-2 pr-3">Marks</th>
                <th className="py-2">Weight</th>
              </tr>
            </thead>
            <tbody>
              {paper.sections.map((s) => (
                <tr key={s.subject} className="border-b border-[#E2E4E8]/70 last:border-b-0 dark:border-[#282C32]/70">
                  <td className="py-3 pr-3 font-medium text-ink">{s.subject}</td>
                  <td className="py-3 pr-3 font-mono tabular-nums text-body">{s.mcqs > 0 ? s.mcqs : "—"}</td>
                  <td className="py-3 pr-3 font-mono tabular-nums text-body">{s.marks}</td>
                  <td className="py-3 font-mono tabular-nums text-body">{paper.totalMarks > 0 ? `${((s.marks / paper.totalMarks) * 100).toFixed(0)}%` : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-3 flex items-center gap-1.5 text-[11px] text-body"><Clock className="h-3.5 w-3.5" /> Total duration: <span className="font-mono tabular-nums">{paper.durationMinutes} minutes</span>. Verify final pattern on the official portal before exam day.</p>
      </section>

      <section className="bento-card p-5 sm:p-6">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">Section B</p>
            <h2 className="mt-1 text-lg font-extrabold tracking-[-0.02em] text-ink">Interactive Solved Practice MCQs</h2>
            <p className="mt-1 text-[12px] text-body">Click an option to check yourself and reveal the explanation.</p>
          </div>
          <span className="rounded-[6px] border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-1 font-mono text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-white/[0.03]">{paper.sampleMcqs.length} MCQs</span>
        </div>
        <div className="mt-4">
          <PastPaperPractice mcqs={paper.sampleMcqs} />
        </div>
      </section>

      <section className="bento-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" />
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">Universities / Colleges Accepting This Test</h2>
        </div>
        {applicable.length > 0 ? (
          <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {applicable.map((inst) => (
              <Link key={inst.slug} href={`/institutes/${inst.slug}`} className="group rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 transition-colors hover:border-[#DC2626]/30 dark:border-[#282C32] dark:bg-[#111214]">
                <p className="text-sm font-semibold text-ink group-hover:text-[#DC2626] dark:group-hover:text-[#EF4444]">{inst.shortName}</p>
                <p className="mt-1 text-[11px] text-body">{inst.name}</p>
                <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626] dark:text-[#EF4444]">Open profile <ArrowUpRight className="h-3 w-3" /></p>
              </Link>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-sm text-body">This paper is mapped as a general BISE/scholarship blueprint. Use the calculator and institute directory for programme-level merit checks.</p>
        )}
      </section>
    </div>
  );
}
