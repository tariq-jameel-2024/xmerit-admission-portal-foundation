import type { Metadata } from "next";
import { ArrowRight, ArrowUpRight, GraduationCap } from "lucide-react";
import Link from "next/link";

import { FieldGuideView } from "@/components/FieldGuideView";
import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { DISCIPLINES, getDiscipline, resolveFieldGuide, type DisciplineSlug } from "@/data/field-guides";
import { cn, formatCompactPkr } from "@/lib/format";
import { getInstituteDataset } from "@/lib/repository";

export const dynamic = "force-dynamic";

interface FieldsPageProps {
  searchParams: Promise<{ discipline?: string | string[]; category?: string | string[] }>;
}

const PILL_LABELS: Record<DisciplineSlug, string> = {
  "cs-ai": "CS & AI",
  "cyber-it": "Cyber & Data",
  engineering: "Engineering",
  "medical-allied": "Allied Health",
  business: "Business",
  "natural-social": "Natural Sciences",
};

function normalizeCategoryToDiscipline(value: string): string {
  const s = value.trim().toLowerCase();
  const map: Record<string, string> = {
    "cs & it": "cs-ai",
    "cs-it": "cs-ai",
    "computer-science": "cs-ai",
    engineering: "engineering",
    "medical & allied": "medical-allied",
    "medical-allied": "medical-allied",
    business: "business",
    "natural sciences": "natural-social",
    "social sciences & humanities": "natural-social",
    "sciences & humanities": "natural-social",
    "general sciences": "natural-social",
  };
  return map[s] ?? value;
}

function pickDiscipline(params: { discipline?: string | string[]; category?: string | string[] }) {
  const rawDisc = Array.isArray(params.discipline) ? params.discipline[0] : params.discipline;
  const rawCat = Array.isArray(params.category) ? params.category[0] : params.category;
  const value = rawDisc ?? (rawCat ? normalizeCategoryToDiscipline(rawCat) : "");
  return getDiscipline(value ?? "") ?? DISCIPLINES[0];
}

export async function generateMetadata({ searchParams }: FieldsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const discipline = pickDiscipline(params);
  return {
    title: `${discipline.shortName} — Best by Field in KPK`,
    description: `${discipline.name} in Khyber Pakhtunkhwa: compare entry tests, closing merit ranges, semester fees, and public/private options across verified xMerit institute records.`,
    alternates: {
      canonical: `/fields?discipline=${discipline.slug}`,
    },
  };
}

export default async function FieldsPage({ searchParams }: FieldsPageProps) {
  const params = await searchParams;
  const discipline = pickDiscipline(params);
  const dataset = await getInstituteDataset();
  const guide = resolveFieldGuide(discipline.slug, dataset.institutes);

  const compareHref = `/compare?inst=${discipline.compareTop3.join(",")}`;

  return (
    <div className="space-y-6">
      <PageHeroShell
        eyebrow={`Discipline & career guide · ${discipline.eyebrow}`}
        title={
          <>
            Best KPK options by{" "}
            <span className="text-[var(--accent)] dark:text-[var(--accent)]">BS field</span>
          </>
        }
        description={discipline.briefing}
        actions={
          <nav aria-label="Discipline selector" className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
            {DISCIPLINES.map((d) => {
              const active = d.slug === discipline.slug;
              return (
                <Link
                  key={d.slug}
                  href={`/fields?discipline=${d.slug}`}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-body hover:border-[var(--accent)]/50 hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:hover:border-[var(--accent)]/50 dark:hover:text-[var(--text-ink)]",
                  )}
                >
                  {PILL_LABELS[d.slug]}
                </Link>
              );
            })}
          </nav>
        }
        meta={
          <p className="text-[11px] text-body">
            <span className="font-semibold text-ink">Required background:</span>{" "}
            {discipline.requiredBackground}
          </p>
        }
        rightWidget={
          <div className="flex h-full flex-col justify-between rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                  Active discipline snapshot
                </p>
                <h2 className="mt-1 text-base font-bold tracking-[-0.02em] text-ink">
                  {discipline.shortName}
                </h2>
              </div>
              <span className="rounded-full border border-[var(--border-hairline)] bg-white/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-ink tabular-nums dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                {guide?.totalInstitutes ?? 0} institutes · {guide?.totalProgrammes ?? 0} progs
              </span>
            </div>

            <div className="mt-3.5 rounded-[14px] border border-[var(--border-hairline)] bg-white/80 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                Primary KPK entrance test
              </p>
              <p className="mt-1 text-xs font-medium leading-snug text-ink">
                {discipline.primaryTests}
              </p>
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              <div className="rounded-[14px] border border-[var(--border-hairline)] bg-white/80 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  Semester fee range
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-[var(--accent)] tabular-nums dark:text-[var(--accent)]">
                  {guide?.feeMin != null && guide?.feeMax != null
                    ? `${formatCompactPkr(guide.feeMin)}–${formatCompactPkr(guide.feeMax).replace("PKR ", "")}`
                    : "—"}
                </p>
              </div>
              <div className="rounded-[14px] border border-[var(--border-hairline)] bg-white/80 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-body">
                  Closing merit range
                </p>
                <p className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                  {guide?.closingMin != null && guide?.closingMax != null
                    ? `${guide.closingMin.toFixed(1)}–${guide.closingMax.toFixed(1)}%`
                    : "—"}
                </p>
              </div>
            </div>

            <Link
              href={compareHref}
              className="mt-3.5 inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
            >
              Compare Top 3 in Field
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
            </Link>
          </div>
        }
      />

      {guide ? <FieldGuideView guide={guide} /> : null}

      <div className="flex flex-wrap items-center gap-3 px-1">
        <Link
          href="/merit-calculator"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
        >
          <GraduationCap className="h-4 w-4" strokeWidth={1.8} />
          Check my aggregate
          <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
        </Link>
        <p className="text-[11px] leading-relaxed text-body">
          Closing merits are the latest published records in the dataset. Confirm the current prospectus before applying.
        </p>
      </div>
    </div>
  );
}
