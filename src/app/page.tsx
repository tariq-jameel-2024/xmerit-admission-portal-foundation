import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  CalendarDays,
  GraduationCap,
  Landmark,
  MapPin,
  Percent,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";
import Link from "next/link";

import { InstituteCard } from "@/components/InstituteCard";
import { HeroSearchTrigger } from "@/components/HeroSearchTrigger";
import { HoverLift, Reveal } from "@/components/ui/motion";
import {
  daysUntil,
  formatCompactPkr,
  formatDate,
  formatPercent,
} from "@/lib/format";
import {
  computePlatformStats,
  getAdmissionDeadlines,
  getInstituteDataset,
} from "@/lib/repository";
import { disciplineForCategory } from "@/data/field-guides";
import type { ScholarshipRecord } from "@/lib/types";
import { absoluteUrl, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

const FIELD_ORDER = ["CS & IT", "Engineering", "Business", "General Sciences"] as const;

function scholarshipTierLabel(scholarship: ScholarshipRecord): string {
  if (scholarship.applicableGender === "FEMALE") return "Female quota concession";
  if (scholarship.minFscPercentage === null) return "Open to eligible applicants";
  return `${scholarship.minFscPercentage}%+ in FSc`;
}

function deadlineChip(days: number): { label: string; tone: string } {
  if (days > 1) return { label: `${days} days left`, tone: "border-[#E2E4E8] bg-[#F6F6F4] dark:bg-white/[0.03] text-body dark:border-white/[0.09] dark:bg-white/[0.04]" };
  if (days === 1) return { label: "1 day left", tone: "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]" };
  if (days === 0) return { label: "Closes today", tone: "border-[#C85F2A]/25 bg-[#C85F2A]/[0.08] text-[#C85F2A]" };
  return { label: "Closed", tone: "border-[#E2E4E8] bg-transparent text-body/70 dark:border-white/[0.09]" };
}

export default async function HomePage() {
  const [dataset, liveDeadlines] = await Promise.all([
    getInstituteDataset(),
    getAdmissionDeadlines(),
  ]);
  const stats = computePlatformStats(dataset.institutes);

  const cecos =
    dataset.institutes.find((bundle) => bundle.institute.slug === "cecos-university-peshawar") ??
    dataset.institutes[0];

  const allPrograms = dataset.institutes.flatMap((bundle) => bundle.programs);
  const fieldRows = FIELD_ORDER.map((category) => {
    const list = allPrograms.filter((program) => program.category === category);
    const topClosing = list.reduce(
      (max, program) => Math.max(max, program.latestMerit?.closingAggregate ?? 0),
      0,
    );
    return { category, count: list.length, topClosing, discipline: disciplineForCategory(category) };
  })
    .filter((row) => row.count > 0)
    .sort((a, b) => b.count - a.count);

  const deadlines = [...liveDeadlines]
    .sort((a, b) => a.closesOn.localeCompare(b.closesOn))
    .slice(0, 3);

  const colleges = dataset.institutes.filter((bundle) => bundle.institute.type === "COLLEGE");

  const heroStats = [
    {
      label: "Institutes mapped",
      value: String(stats.institutes),
      hint: `${stats.universities} universities · ${stats.colleges} HED colleges`,
      icon: Building2,
    },
    {
      label: "BS programmes",
      value: String(stats.programs),
      hint: "Published weightages and closing merits",
      icon: GraduationCap,
    },
    {
      label: "Scholarship tiers",
      value: String(stats.scholarships),
      hint: `Highest recorded waiver: ${stats.highestWaiver}%`,
      icon: Percent,
    },
    {
      label: "Lowest semester fee",
      value: formatCompactPkr(stats.lowestSemesterFee),
      hint: "HED KPK Government Degree Colleges",
      icon: Wallet,
    },
  ];

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: SITE_DESCRIPTION,
    inLanguage: "en-PK",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${absoluteUrl("/universities")}?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="glass-shell relative overflow-hidden p-5 sm:p-7 lg:p-10">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <div className="min-w-0 lg:col-span-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-body">
              Khyber Pakhtunkhwa · BS admissions reference
            </p>
            <h1 className="mt-4 max-w-3xl text-[28px] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-4xl lg:text-[3.2rem]">
              KPK merit, fees, and waivers.
              <br />
              <span className="text-brand">Calculated from published criteria.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-body sm:text-[15px]">
              Compare BS closing aggregates, ETEA/NAT and university-test weightages, semester fees,
              and merit-based fee waivers across Khyber Pakhtunkhwa. xMerit covers weighted
              university admissions and direct-FSc HED Government Degree College admissions in one
              place.
            </p>

            <HeroSearchTrigger />

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <Link
                href="/merit-calculator"
                className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white dark:hover:bg-[#B91C1C]"
              >
                <Calculator className="h-4 w-4" strokeWidth={1.8} />
                Calculate aggregate
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </Link>
              <Link
                href="/universities"
                className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
              >
                Browse universities
              </Link>
              <Link
                href="/map"
                className="inline-flex items-center gap-2 rounded-[8px] border border-[#DC2626]/20 bg-[#DC2626]/[0.04] px-5 py-3 text-sm font-semibold text-[#DC2626] transition-colors duration-150 hover:bg-[#DC2626]/[0.08] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.08]"
              >
                <MapPin className="h-4 w-4" strokeWidth={1.8} />
                Explore KPK Campus Map ↗
              </Link>
            </div>

            <ul className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-medium text-body">
              <li className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-brand" strokeWidth={1.6} />
                Marks validated on the server
              </li>
              <li className="flex items-center gap-1.5">
                <TrendingUp className="h-3.5 w-3.5 text-brand" strokeWidth={1.6} />
                Latest published closing merits
              </li>
              <li className="flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5 text-brand" strokeWidth={1.6} />
                Data review: Fall 2025 cycle
              </li>
            </ul>
          </div>

          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {heroStats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-3.5 dark:border-white/[0.09] dark:bg-white/[0.03] sm:p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                        {stat.label}
                      </span>
                      <Icon className="h-4 w-4 text-brand" strokeWidth={1.6} />
                    </div>
                    <p className="mt-2 text-[28px] font-extrabold leading-none tracking-[-0.04em] text-ink numeric">
                      {stat.value}
                    </p>
                    <p className="mt-1.5 text-[11px] leading-snug text-body">
                      {stat.hint}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-body/80">
              Source basis: HED KPK Online Admission System and Fall university prospectuses.
            </p>
          </div>
        </div>
      </section>

      {/* ── Bento grid ────────────────────────────────────────────────────── */}
      <section aria-label="xMerit capabilities" className="grid gap-4 sm:gap-5 lg:grid-cols-3">
        <HoverLift className="lg:col-span-2">
          <div className="bento-card flex h-full flex-col gap-5 p-6 sm:p-7">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-brand">
                Merit engine
              </p>
              <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-[-0.035em] text-ink sm:text-[1.75rem]">
                Two admission systems, one calculation
              </h2>
              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-body">
                Enter Matric and FSc marks once. xMerit applies each programme&apos;s published
                weightage. University routes use a test component (for example{" "}
                <span className="mono text-[0.95em]">10 / 40 / 50</span> for Matric, FSc, and test).
                HED colleges use adjusted FSc merit with the Hafiz-e-Quran{" "}
                <span className="mono text-[0.95em]">+20</span> marks bonus and a{" "}
                <span className="mono text-[0.95em]">-10</span> mark deduction per gap year.
              </p>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-4 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  University route
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">
                  Matric + FSc + entry test
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-body">
                  ETEA, NAT, and university-conducted tests (including CECOS / IMSciences routes).
                </p>
              </div>
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-4 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  HED college route
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">
                  Adjusted FSc percentage
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-body">
                  No entry test. Hafiz-e-Quran <span className="mono">+20</span>, gap year <span className="mono">-10</span> per year.
                </p>
              </div>
              <div className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-4 dark:border-white/[0.09] dark:bg-white/[0.02]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  Output
                </p>
                <p className="mt-1.5 text-sm font-semibold leading-snug text-ink">
                  Ranked programmes and fee after waiver
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-body">
                  Aggregate, closing-merit gap, and estimated semester fee in PKR.
                </p>
              </div>
            </div>

            <div className="mt-auto flex flex-col items-start gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <Link
                href="/merit-calculator"
                className="inline-flex w-full items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white dark:hover:bg-[#B91C1C] sm:w-auto"
              >
                Open merit calculator
                <ArrowRight className="h-4 w-4" strokeWidth={1.8} />
              </Link>
              <span className="text-[11px] text-body">
                Covers <span className="numeric font-semibold text-ink">{stats.programs}</span> BS programmes in the current dataset.
              </span>
            </div>
          </div>
        </HoverLift>

        <HoverLift delay={0.03}>
          <div className="bento-card flex h-full flex-col p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              Fee waiver example · {cecos?.institute.shortName ?? "CECOS"}
            </p>
            <h2 className="mt-3 text-xl font-extrabold leading-tight tracking-[-0.03em] text-ink">
              Published merit waiver tiers
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-body">
              CECOS University, Peshawar (Phase 6, Hayatabad) publishes automatic merit-based tuition
              waivers. The tiers below are shown as recorded in the dataset.
            </p>

            <ul className="mt-4 space-y-2">
              {(cecos?.scholarships ?? []).slice(0, 4).map((scholarship) => (
                <li
                  key={scholarship.id}
                  className="flex items-center justify-between gap-3 rounded-[12px] border border-[#E2E4E8] bg-[#F0F1F3] px-3 py-2.5 dark:border-white/[0.08] dark:bg-white/[0.02]"
                >
                  <span className="text-xs font-medium leading-snug text-ink">
                    {scholarshipTierLabel(scholarship)}
                  </span>
                  <span className="data-badge shrink-0 text-[#B91C1C] dark:text-[#FCA5A5]">
                    {scholarship.waiverPercentage}%
                  </span>
                </li>
              ))}
            </ul>

            <Link
              href={`/institutes/${cecos?.institute.slug ?? "cecos-university-peshawar"}`}
              className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-brand transition-colors hover:text-brand-hover"
            >
              View full institute record
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
            </Link>
          </div>
        </HoverLift>

        <HoverLift delay={0.06}>
          <div className="bento-card flex h-full flex-col p-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              Closing-merit pressure
            </p>
            <h2 className="mt-3 text-xl font-extrabold leading-tight tracking-[-0.03em] text-ink">
              Highest closing aggregates by field
            </h2>

            <ul className="mt-4 space-y-2">
              {fieldRows.map((row) => {
                const inner = (
                  <>
                    <span className="flex items-center gap-1.5 text-sm font-medium text-ink">
                      {row.category}
                      {row.discipline ? <ArrowUpRight className="h-3 w-3 text-brand opacity-70" strokeWidth={1.6} /> : null}
                    </span>
                    <span className="text-[11px] text-body">
                      <span className="numeric">{row.count}</span> programmes · up to{" "}
                      <span className="mono font-medium text-ink">{formatPercent(row.topClosing, 1)}</span>
                    </span>
                  </>
                );
                const cls = "flex items-center justify-between gap-3 rounded-[12px] border border-[#E2E4E8] bg-[#F0F1F3] px-3 py-2.5 transition-colors hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.02] dark:hover:bg-[#1F2226]";
                return (
                  <li key={row.category}>
                    {row.discipline ? (
                      <Link href={`/fields?category=${encodeURIComponent(row.category)}`} className={cls}>
                        {inner}
                      </Link>
                    ) : (
                      <div className={cls}>{inner}</div>
                    )}
                  </li>
                );
              })}
            </ul>

            <p className="mt-4 text-[11px] leading-relaxed text-body">
              Figures reflect the highest published closing aggregate in each category within the
              current dataset.
            </p>
          </div>
        </HoverLift>

        <HoverLift delay={0.09} className="lg:col-span-2">
          <div className="bento-card flex h-full flex-col p-6 sm:p-7">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                  Admission windows
                </p>
                <h2 className="mt-2 text-xl font-extrabold leading-tight tracking-[-0.03em] text-ink">
                  Upcoming deadlines
                </h2>
              </div>
              <p className="text-[11px] text-body">Confirm dates on the official portal.</p>
            </div>

            <ul className="mt-4 grid gap-3 md:grid-cols-3">
              {deadlines.map((deadline) => {
                const days = daysUntil(deadline.closesOn);
                const chip = deadlineChip(days);
                return (
                  <li
                    key={deadline.id}
                    className="rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] p-4 dark:border-white/[0.09] dark:bg-white/[0.02]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm font-semibold leading-snug text-ink">{deadline.title}</p>
                      <span className={`pill shrink-0 border px-2 py-1 text-[10px] font-semibold ${chip.tone}`}>
                        {chip.label}
                      </span>
                    </div>
                    <p className="mt-2 text-xs text-body">{deadline.instituteName}</p>
                    <p className="mt-1 text-[11px] text-body">{deadline.note}</p>
                    <p className="mt-3 text-[11px] text-body">
                      Closes <span className="mono text-ink">{formatDate(deadline.closesOn)}</span>
                    </p>
                    <a
                      href={deadline.portalUrl}
                      target="_blank"
                      rel="noopener"
                      className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:text-brand-hover"
                    >
                      Official portal
                      <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </HoverLift>
      </section>

      {/* ── HED colleges preview ──────────────────────────────────────────── */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              HED KPK Government Degree Colleges
            </p>
            <h2 className="mt-2 text-[1.6rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              Direct FSc merit colleges
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-body">
              BS admissions on adjusted intermediate marks. No entry test. Hafiz-e-Quran and gap-year
              adjustments applied per HED rules.
            </p>
          </div>
          <Link
            href="/hed-bs-colleges"
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
          >
            View all colleges
            <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {colleges.slice(0, 3).map((bundle, index) => (
            <InstituteCard key={bundle.institute.id} bundle={bundle} delay={index * 0.04} />
          ))}
        </div>
      </section>

      <Reveal className="glass-shell p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Provenance</p>
            <p className="mt-2 text-sm leading-relaxed text-body">
              Calculations use published weightages and the latest closing-merit records available in
              the dataset (Fall 2025 cycle). For Peshawar applicants, campus access notes include
              Hayatabad Phase 6 (CECOS) and University Road / GT Road corridors served by BRT routes.
              Always verify the current prospectus and portal notice before submitting an application.
            </p>
          </div>
          <div className="shrink-0 rounded-[12px] border border-[#E2E4E8] bg-[#F6F6F4] px-3 py-2 dark:border-white/[0.09] dark:bg-white/[0.02]">
            <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Data source</p>
            <p className="mt-1 text-xs font-medium text-ink">{dataset.source === "database" ? "Live PostgreSQL" : "Bundled KPK snapshot"}</p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
