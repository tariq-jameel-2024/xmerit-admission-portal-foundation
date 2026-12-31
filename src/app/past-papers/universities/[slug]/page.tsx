import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, BookOpen, Building2, MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PastPaperListClient } from "@/components/PastPaperListClient";
import { getPastPaperBlueprintsForInstitute, PAST_PAPER_BLUEPRINTS } from "@/data/kpk-past-papers";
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

function acceptedCentralForInstitute(institute: { slug: string; type: string; shortName: string; name: string }, programTests: string[]) {
  const tests = new Set(programTests.map((t) => t.toUpperCase()));
  const out: Array<"ETEA" | "KMU-CAT" | "MDCAT" | "NTS-NAT" | "BISE"> = [];
  const hay = `${institute.name} ${institute.shortName} ${institute.slug}`.toLowerCase();

  if (tests.has("ETEA") || tests.has("ETEA_ENGG") || /uet|engineering/.test(hay)) out.push("ETEA");
  if (tests.has("KMU_CAT") || tests.has("KMU-CAT") || /kmu|medical|khyber medical/.test(hay)) { out.push("KMU-CAT"); out.push("MDCAT"); }
  if (tests.has("NTS_NAT") || tests.has("NTS-NAT") || tests.has("NAT") || /comsats|fast|imsciences|awkum|iqra|abasyn|cecos|city university|sarhad|northern|preston|qurtuba|gandhara|bacha khan|university of swat|university of swabi|shangla|buner|chitral|malakand|lakki|karak|hazara|haripur|abbottabad|science and technology|bannu|kohat/.test(hay)) out.push("NTS-NAT");
  if (institute.type === "COLLEGE" || /college/.test(hay)) out.push("BISE");

  // Always include NTS-NAT as common fallback for universities without explicit ETEA/KMU-only profile
  if (institute.type === "UNIVERSITY" && !out.includes("NTS-NAT") && !/kmu|medical/.test(hay)) out.push("NTS-NAT");

  return Array.from(new Set(out));
}

export default async function UniversityPastPapersPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getPastPapersByInstituteSlug(slug);
  if (!data) notFound();

  const { bundle, papers } = data;
  const { institute, programs } = bundle;

  const uniBlueprints = getPastPaperBlueprintsForInstitute(institute.slug);
  // Also include generated ones by slug match (defensive)
  const uniBlueprintsAll = PAST_PAPER_BLUEPRINTS.filter((p) => p.applicableInstitutes.includes(institute.slug));
  const uniqueUniBlueprints = Array.from(new Map([...uniBlueprints, ...uniBlueprintsAll].map((p) => [p.slug, p])).values());

  const accepted = acceptedCentralForInstitute(institute as any, programs.flatMap((p) => p.acceptedTests ?? []));
  const acceptedBlueprints = PAST_PAPER_BLUEPRINTS.filter((p) => {
    if (accepted.includes("BISE") && (p.kind === "BISE_BOARD" || p.kind === "SCHOLARSHIP_TEST")) return true;
    if (p.testCode && accepted.includes(p.testCode as any)) return true;
    return false;
  });

  const publishedCount = papers.length + uniqueUniBlueprints.length + acceptedBlueprints.length;
  const solvedCount = papers.filter((p) => p.isSolved || p.paperType === "SOLVED_PAPER").length + uniqueUniBlueprints.length + acceptedBlueprints.length;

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
                <dd className="mt-1 font-mono text-2xl font-extrabold text-ink tabular-nums">{publishedCount}</dd>
              </div>
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-body">Solved</dt>
                <dd className="mt-1 font-mono text-2xl font-extrabold text-[#DC2626] tabular-nums dark:text-[#EF4444]">
                  {solvedCount}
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
              rel="noopener"
              className="flex items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C]"
            >
              Official Admissions Portal
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </header>

      <section className="bento-card p-5 sm:p-6">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">University-Specific Blueprints</p>
            <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">{institute.shortName} Aptitude &amp; Departmental Tests</h2>
            <p className="mt-1 text-[12px] text-body">Solved blueprints mapped to this university (interactive MCQs + exact pattern). Admin-uploaded official PDFs appear below when available.</p>
          </div>
          <span className="rounded-[6px] border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-1 font-mono text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-white/[0.03]">{uniqueUniBlueprints.length}</span>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {uniqueUniBlueprints.map((p) => (
            <Link key={p.slug} href={`/past-papers/${p.slug}`} className="group rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 transition-colors hover:border-[#DC2626]/30 dark:border-[#282C32] dark:bg-[#111214]">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-[5px] border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-[#B91C1C] dark:border-[rgba(239,68,68,0.3)] dark:bg-[rgba(239,68,68,0.12)] dark:text-[#FCA5A5]">{p.track}</span>
                <span className="font-mono text-[10px] text-body tabular-nums">{p.year}</span>
              </div>
              <p className="mt-2 text-sm font-semibold leading-snug text-ink group-hover:text-[#DC2626] dark:group-hover:text-[#EF4444]">{p.title}</p>
              <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-mono text-body">
                <span className="rounded-[4px] border border-[#E2E4E8] px-1.5 py-0.5 dark:border-[#282C32]">{p.totalMcqs} MCQs</span>
                <span className="rounded-[4px] border border-[#E2E4E8] px-1.5 py-0.5 dark:border-[#282C32]">{p.durationMinutes} min</span>
                <span className="rounded-[4px] border border-[#E2E4E8] px-1.5 py-0.5 dark:border-[#282C32]">{p.negativeMarking.startsWith("None") ? "No -ve marking" : "-ve marking"}</span>
              </div>
              <p className="mt-2 text-[10px] font-semibold text-[#166534] dark:text-[#86EFAC]">{p.pdfUrl ? "Official PDF Attached ↓" : "Blueprint + Solved MCQs Active"}</p>
            </Link>
          ))}
        </div>
      </section>

      {acceptedBlueprints.length > 0 ? (
        <section className="bento-card p-5 sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">Accepted Provincial &amp; National Entrance Test Papers</p>
              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Also accepted for {institute.shortName}</h2>
              <p className="mt-1 text-[12px] text-body">Centralized/board papers relevant to this institute’s accepted tests and admissions pathway.</p>
            </div>
            <span className="rounded-[6px] border border-[#E2E4E8] bg-[#F6F6F4] px-2.5 py-1 font-mono text-[10px] font-semibold text-body dark:border-[#282C32] dark:bg-white/[0.03]">{acceptedBlueprints.length}</span>
          </div>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {acceptedBlueprints.slice(0, 12).map((p) => (
              <Link key={p.slug} href={`/past-papers/${p.slug}`} className="group rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] p-4 transition-colors hover:border-[#DC2626]/30 dark:border-[#282C32] dark:bg-[#111214]">
                <div className="flex items-start justify-between gap-2">
                  <span className="rounded-[5px] border border-[#E2E4E8] bg-white px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-[0.06em] text-body dark:border-[#282C32] dark:bg-[#1A1C1F]">{p.testCode ?? p.kind.replace(/_/g, " ")}</span>
                  <span className="font-mono text-[10px] text-body tabular-nums">{p.year}</span>
                </div>
                <p className="mt-2 text-sm font-semibold leading-snug text-ink group-hover:text-[#DC2626] dark:group-hover:text-[#EF4444]">{p.title}</p>
                <p className="mt-2 text-[10px] font-semibold text-[#166534] dark:text-[#86EFAC]">Blueprint + Solved MCQs Active</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="bento-card p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-[#DC2626] dark:text-[#EF4444]" />
          <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">Official Uploaded PDFs (Admin)</h2>
        </div>
        <p className="mt-1 text-[12px] text-body">When an admin uploads/attaches an official PDF for {institute.shortName}, it appears here automatically.</p>
        <div className="mt-4">
          <PastPaperListClient
            papers={papers}
            emptyTitle={`No official PDF uploaded yet for ${institute.shortName}`}
            emptySubtitle="Use the solved blueprints above for immediate practice. Official PDFs attached in /admin will appear here."
          />
        </div>
      </section>
    </div>
  );
}
