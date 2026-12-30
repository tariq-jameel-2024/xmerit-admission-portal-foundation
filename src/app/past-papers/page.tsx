import type { Metadata } from "next";
import { ArrowUpRight, BookOpen, Database, FileText, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { PastPapersHubClient } from "@/components/PastPapersHubClient";
import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { getPastPapersSummary } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Past Papers",
  description:
    "KPK entrance test past papers — separate centralized archives for ETEA, KMU-CAT, MDCAT & NTS-NAT plus unified university entry-test archives.",
};

export default async function PastPapersPage() {
  const summary = await getPastPapersSummary();
  const centralCount = summary.centralTests.reduce((n, t) => n + t.paperCount, 0);
  const uniCount = summary.universities.reduce((n, u) => n + u.paperCount, 0);

  return (
    <div className="space-y-8">
      <PageHeroShell
        eyebrow="KPK Entrance Test Archive"
        title={
          <>
            Verified <span className="text-[#DC2626] dark:text-[#EF4444]">Past Papers</span> &amp; Solved Guides
          </>
        }
        description="Structured into two clear tracks: dedicated archives for centralized province/national tests (ETEA, KMU-CAT, MDCAT, NTS-NAT) and one unified directory for every KPK university's own admission test."
        actions={
          <div className="flex flex-wrap gap-2">
            <Link
              href="/past-papers/tests/etea"
              className="inline-flex items-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#B91C1C]"
            >
              ETEA Papers
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/past-papers/tests/kmu-cat"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2 text-xs font-semibold text-ink transition-colors hover:border-[#DC2626]/40 dark:border-[#282C32] dark:bg-[#1F2226]"
            >
              KMU-CAT Papers
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/merit-calculator"
              className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:text-ink dark:border-[#282C32]"
            >
              Check Merit Calculator
            </Link>
          </div>
        }
        meta={
          <>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.7} />
              Centralized &amp; university tests separated
            </p>
            <p className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.7} />
              Source: {summary.source === "database" ? "live PostgreSQL" : "bundled KPK snapshot"}
            </p>
          </>
        }
        rightWidget={
          <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-4 dark:border-[#282C32] dark:bg-[#111214]/85 sm:p-5">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              Archive Coverage
            </p>
            <dl className="mt-3 grid grid-cols-3 gap-2 font-mono tabular-nums">
              <div className="rounded-[8px] border border-[#E2E4E8] bg-white p-3 dark:border-[#282C32] dark:bg-[#17191C]">
                <dt className="text-[9.5px] uppercase text-body">Published</dt>
                <dd className="mt-1 text-xl font-bold text-ink">{summary.totalPublished}</dd>
              </div>
              <div className="rounded-[8px] border border-[#E2E4E8] bg-white p-3 dark:border-[#282C32] dark:bg-[#17191C]">
                <dt className="text-[9.5px] uppercase text-body">Central</dt>
                <dd className="mt-1 text-xl font-bold text-[#DC2626] dark:text-[#EF4444]">{centralCount}</dd>
              </div>
              <div className="rounded-[8px] border border-[#E2E4E8] bg-white p-3 dark:border-[#282C32] dark:bg-[#17191C]">
                <dt className="text-[9.5px] uppercase text-body">University</dt>
                <dd className="mt-1 text-xl font-bold text-ink">{uniCount}</dd>
              </div>
            </dl>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E2E4E8] pt-3 text-[11px] text-body dark:border-[#282C32]">
              <span className="flex items-center gap-1.5">
                <FileText className="h-3.5 w-3.5 text-[#DC2626]" />
                {summary.centralTests.length} central exams · {summary.universities.length} universities
              </span>
              <BookOpen className="h-3.5 w-3.5 opacity-60" />
            </div>
          </div>
        }
      />

      <PastPapersHubClient
        centralTests={summary.centralTests}
        universities={summary.universities}
      />
    </div>
  );
}
