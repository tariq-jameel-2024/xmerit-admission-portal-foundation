import type { Metadata } from "next";
import {
  ArrowLeft,
  ArrowUpRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  Calculator,
  FileText,
  GraduationCap,
  MapPin,
  Percent,
  Users,
} from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Reveal } from "@/components/ui/motion";
import { InstituteAdvisorTrigger } from "@/components/InstituteAdvisorTrigger";
import { InstituteProgramsDirectory } from "@/components/InstituteProgramsDirectory";
import { NotifyDeadlineButton } from "@/components/NotifyDeadlineButton";
import { CampusLocationCardClient } from "@/components/CampusLocationCardClient";
import { getCampusCoordinate } from "@/data/kpk-campus-coordinates";
import { cn, displayDomain, formatPkr, formatPercent, initialsFor, slugifyProgram } from "@/lib/format";
import { getAdmissionCycleForInstitute, getInstituteBySlug, getInstituteDataset, getPastPapersByInstituteSlug } from "@/lib/repository";
import { pastPaperTypeLabel } from "@/data/past-papers-tests";
import { disciplineForFieldLabel } from "@/data/field-guides";
import { formatPktDate, resolveStatus, statusLabel } from "@/lib/deadlines-engine";
import { absoluteUrl, SITE_NAME } from "@/lib/seo";
import type { InstituteBundle, ProgramWithMerit } from "@/lib/types";

export const dynamic = "force-dynamic";

const SECTOR_LABELS: Record<InstituteBundle["institute"]["sector"], string> = {
  PUBLIC: "Public sector",
  PRIVATE: "Private sector",
  SEMI_GOVT: "Semi-government (autonomous)",
};

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const bundle = await getInstituteBySlug(slug);
  if (!bundle) return { title: "Institute not found" };

  const { institute, programs } = bundle;
  const title = `${institute.name} Fee Structure, Merit & BS Admissions 2027 | ${SITE_NAME}`;
  const description = `${institute.name} (${institute.district}, KPK): ${programs.length} BS programmes with published semester fees, closing merit aggregates, eligibility, weightages, scholarships, and official admission portal.`;
  const url = absoluteUrl(`/institutes/${institute.slug}`);

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type: "website",
      siteName: SITE_NAME,
      locale: "en_PK",
      images: [{ url: absoluteUrl("/icon"), width: 512, height: 512, alt: institute.name }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [absoluteUrl("/icon")],
    },
  };
}

function weightTiles(program: ProgramWithMerit) {
  return [
    { label: "Matric", value: Math.round(program.matricWeight) },
    { label: "FSc / Inter", value: Math.round(program.interWeight) },
    { label: "Entry test", value: Math.round(program.testWeight) },
  ];
}

export default async function InstituteDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const bundle = await getInstituteBySlug(slug);
  if (!bundle) notFound();

  const { institute, programs, scholarships } = bundle;
  const [dataset, cycle, pastPaperData] = await Promise.all([
    getInstituteDataset(),
    getAdmissionCycleForInstitute(institute.id),
    getPastPapersByInstituteSlug(institute.slug),
  ]);
  const institutePapers = pastPaperData?.papers ?? [];
  const cycleStatus = cycle ? resolveStatus(cycle, new Date()) : null;
  const backHref = institute.type === "COLLEGE" ? "/hed-bs-colleges" : "/universities";
  const backLabel = institute.type === "COLLEGE" ? "All HED BS colleges" : "All universities";
  const closings = programs
    .map((program) => program.latestMerit?.closingAggregate)
    .filter((value): value is number => typeof value === "number");
  const related = dataset.institutes
    .filter((item) => item.institute.id !== institute.id && item.institute.type === institute.type)
    .slice(0, 3);

  const coord = getCampusCoordinate(institute.slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: institute.name,
    alternateName: institute.shortName,
    url: absoluteUrl(`/institutes/${institute.slug}`),
    ...(institute.applyUrl ? { sameAs: [institute.applyUrl] } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: institute.address,
      addressLocality: institute.district,
      addressRegion: "Khyber Pakhtunkhwa",
      addressCountry: "PK",
    },
    ...(coord
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: coord.lat,
            longitude: coord.lng,
          },
        }
      : {}),
    department: programs.slice(0, 60).map((p) => ({
      "@type": "EducationalOccupationalProgram",
      name: p.name,
      url: absoluteUrl(`/institutes/${institute.slug}/programs/${slugifyProgram(p.name)}`),
      provider: { "@type": "CollegeOrUniversity", name: institute.name },
    })),
  };

  return (
    <div className="space-y-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[#09090B]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
        {backLabel}
      </Link>

      <header className="glass-shell p-6 sm:p-9">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-start gap-4">
              <span
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border text-sm font-bold tracking-[-0.01em]",
                  institute.type === "COLLEGE"
                    ? "border-[#E2E4E8] bg-[#F4F5F7] text-[#0B0D10] dark:border-[#2F333B] dark:bg-[#22252A] dark:text-[#F9FAFB]"
                    : "border-[#DC2626]/15 bg-[#DC2626]/[0.07] text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.08] dark:text-[#EF4444]",
                )}
              >
                {initialsFor(institute.shortName)}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={cn(
                      "pill px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em]",
                      institute.type === "COLLEGE"
                        ? "border border-[#E2E4E8] bg-[#F4F5F7] text-[#374151] dark:border-[#2E3238] dark:bg-[#202328] dark:text-[#D1D5DB]"
                        : "bg-[#FEF2F2] text-[#DC2626]",
                    )}
                  >
                    {institute.type === "COLLEGE"
                      ? institute.sector === "SEMI_GOVT"
                        ? "Autonomous College"
                        : "HED BS College"
                      : "University"}
                  </span>
                  <span className="pill bg-[#F6F6F4] dark:bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-body ring-1 ring-inset ring-[#E2E4E8] dark:ring-white/[0.08]">
                    {SECTOR_LABELS[institute.sector]}
                  </span>
                  {institute.hasHostel ? (
                    <span className="pill bg-[#F6F6F4] dark:bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-body ring-1 ring-inset ring-[#E2E4E8] dark:ring-white/[0.08]">
                      Hostel available
                    </span>
                  ) : null}
                </div>
                <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.07] tracking-[-0.045em] text-ink sm:text-[2.5rem]">
                  {institute.name}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-body">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={2.4} />
                  {institute.address}
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-body sm:text-base">
              {institute.tagline}
            </p>

            <ul className="mt-5 flex flex-wrap gap-1.5">
              {institute.bestForFields.map((field) => {
                const discipline = disciplineForFieldLabel(field);
                const cls = "pill bg-[#F6F6F4] dark:bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-body ring-1 ring-inset ring-[#E2E4E8] transition-colors hover:bg-white hover:text-ink dark:ring-white/[0.08] dark:hover:bg-white/[0.06]";
                return (
                  <li key={field}>
                    {discipline ? (
                      <Link href={`/fields?discipline=${discipline}`} className={cls}>
                        {field}
                        <ArrowUpRight className="h-3 w-3 opacity-60" strokeWidth={1.6} />
                      </Link>
                    ) : (
                      <span className={cls}>{field}</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <dl className="grid grid-cols-2 gap-3">
              <div className="rounded-[12px] border border-[#E2E4E8] bg-[#F6F6F4] dark:border-white/[0.09] dark:bg-white/[0.02] p-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-body">
                  Programmes
                </dt>
                <dd className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                  {programs.length}
                </dd>
              </div>
              <div className="rounded-[12px] border border-[#E2E4E8] bg-[#F6F6F4] dark:border-white/[0.09] dark:bg-white/[0.02] p-4">
                <dt className="text-[10px] font-bold uppercase tracking-[0.1em] text-body">
                  Closing merit
                </dt>
                <dd className="mt-1.5 text-2xl font-extrabold tracking-[-0.03em] text-ink">
                  {closings.length > 0 ? formatPercent(Math.max(...closings), 1) : "—"}
                </dd>
              </div>
            </dl>

            <div>
              <a
                href={institute.applyUrl}
                target="_blank"
                rel="noopener"
                className="flex items-center justify-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#B91C1C] dark:bg-[#DC2626] dark:text-white dark:hover:bg-[#B91C1C]"
              >
                Apply on official portal
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />
              </a>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.01em] text-body/80 dark:text-[#9CA3AF]">
                {displayDomain(institute.applyUrl)}
              </p>
            </div>
            <Link
              href="/merit-calculator"
              className="flex items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
            >
              <Calculator className="h-4 w-4" strokeWidth={2.4} />
              Calculate aggregate
            </Link>
            {(() => {
              const tests = new Set(programs.flatMap((p) => p.acceptedTests ?? []));
              const pick = tests.has("ETEA") ? { code: "ETEA", label: "ETEA" }
                : tests.has("KMU-CAT") || tests.has("KMU_CAT") ? { code: "KMU-CAT", label: "KMU-CAT" }
                : tests.has("MDCAT") ? { code: "MDCAT", label: "MDCAT" }
                : tests.has("NTS-NAT") || tests.has("NAT") ? { code: "NTS-NAT", label: "NTS NAT" }
                : null;
              if (!pick) return null;
              return (
                <Link href={`/past-papers?test=${encodeURIComponent(pick.code)}`} className="flex items-center justify-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-transparent px-5 py-3 text-sm font-semibold text-body transition-colors hover:text-ink dark:border-white/[0.12]">
                  <FileText className="h-4 w-4" strokeWidth={2} />
                  Practice {pick.label} Past Papers →
                </Link>
              );
            })()}
            <InstituteAdvisorTrigger
              prefill={{
                source: "institute",
                instituteSlug: institute.slug,
                instituteName: institute.shortName,
                prompt: `${institute.shortName} ke programmes, net semester fees, aur scholarship tiers bataen`,
              }}
            />
          </div>
        </div>
      </header>

      {(() => {
        if (!coord) return null;
        return (
          <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="bento-card p-5 sm:p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Campus & Location</p>
              <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Visit {institute.shortName}</h2>
              <p className="mt-2 text-sm leading-relaxed text-body">{coord.address}</p>
              <p className="mt-1.5 text-sm text-body">{coord.transitNote}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                <span className="rounded-[6px] border border-[#E2E4E8] px-2.5 py-1 font-mono text-body dark:border-[#282C32]">{coord.lat.toFixed(4)}° N, {coord.lng.toFixed(4)}° E</span>
                <span className="rounded-[6px] border border-[#E2E4E8] px-2.5 py-1 text-body dark:border-[#282C32]">{coord.areaLabel}</span>
              </div>
            </div>
            <CampusLocationCardClient
              slug={institute.slug}
              name={institute.name}
              lat={coord.lat}
              lng={coord.lng}
              address={coord.address}
              transitNote={coord.transitNote}
              kind={institute.type === "UNIVERSITY" ? "UNIVERSITY" : "BS_COLLEGE"}
            />
          </section>
        );
      })()}

      {cycle && cycleStatus ? (
        <section className="bento-card p-5 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Admission cycle</p>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-ink">{cycle.intakeSession}</span>
                <span className={cn(
                  "pill border px-2 py-1 text-[10px] font-semibold",
                  cycleStatus.status === "VERIFIED_OPEN"
                    ? "border-[#DC2626]/20 bg-[#DC2626]/[0.07] text-[#DC2626] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]"
                    : cycleStatus.status === "VERIFIED_UPCOMING"
                      ? "border-[#E2E4E8] bg-[#F4F5F7] text-[#374151] dark:border-[#2E3238] dark:bg-[#202328] dark:text-[#D1D5DB]"
                      : "border-[#E2E4E8] bg-transparent text-body dark:border-white/[0.12]"
                )}>
                  {statusLabel(cycleStatus.status)}
                  {cycleStatus.status === "VERIFIED_OPEN" && typeof cycleStatus.daysLeft === "number" ? <span className="mono ml-1">· {cycleStatus.daysLeft}d left</span> : null}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-body">
                {cycleStatus.status === "AWAITING_OFFICIAL_NOTICE" || !cycle.closesAt
                  ? <>Typical window: <span className="font-medium text-ink">{cycle.typicalAnnualWindow}</span>. Exact date will appear here once verified from an official notice.</>
                  : <>Deadline: <span className="mono text-ink">{formatPktDate(cycle.closesAt)}</span> <span className="text-body">(PKT)</span>. Typical window: {cycle.typicalAnnualWindow}.</>}
              </p>
              <p className="mt-1 text-[11px] text-body">Last checked: <span className="mono">{formatPktDate(cycle.lastVerifiedAt)}</span></p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {(cycleStatus.status === "AWAITING_OFFICIAL_NOTICE" || cycleStatus.status === "VERIFIED_UPCOMING") ? (
                <NotifyDeadlineButton
                  instituteSlug={institute.slug}
                  instituteName={institute.name}
                  intakeSession={cycle.intakeSession}
                />
              ) : null}
              <a
                href={cycle.officialPortalUrl}
                target="_blank"
                rel="noopener"
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-transparent px-4 py-2.5 text-xs font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
              >
                Official admissions page
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
              </a>
            </div>
          </div>
        </section>
      ) : null}

      <section aria-label="Programmes" className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 px-1">
          <div>
            <h2 className="text-[1.6rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              BS programmes &amp; published weightage
            </h2>
            <p className="mt-1.5 text-sm text-body">
              Every programme below is clickable — open the full semester-wise fee ledger, merit history, and scholarship simulator.
            </p>
          </div>
          <p className="text-[11px] font-semibold text-body">
            <span className="numeric font-semibold text-ink">{programs.length}</span> programmes
          </p>
        </div>

        <InstituteProgramsDirectory institute={institute} programs={programs} />
      </section>

      <section className="glass-shell p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <span className="pill border border-[#E2E4E8] bg-[#F4F5F7] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-[#374151] dark:border-[#2E3238] dark:bg-[#202328] dark:text-[#D1D5DB]">
              <Percent className="h-3 w-3" strokeWidth={2.6} />
              Scholarship tiers
            </span>
            <h2 className="mt-2.5 text-[1.6rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              Waivers you can unlock at {institute.shortName}
            </h2>
          </div>
          <p className="text-[11px] font-semibold text-body">
            Waivers do not stack — xMerit prices the single best eligible tier.
          </p>
        </div>

        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {scholarships.map((scholarship) => (
            <li
              key={scholarship.id}
              className="rounded-[12px] border border-[#E2E4E8] bg-[#F6F6F4] dark:border-white/[0.09] dark:bg-white/[0.02] p-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-body">
                    {scholarship.applicableGender === "FEMALE"
                      ? "Female candidates"
                      : scholarship.minFscPercentage !== null
                        ? `${scholarship.minFscPercentage}%+ in FSc`
                        : "Open to all eligible students"}
                  </p>
                  <h3 className="mt-1.5 text-sm font-bold leading-snug tracking-[-0.01em] text-ink">
                    {scholarship.title}
                  </h3>
                </div>
                <span className="pill shrink-0 border border-[#FECACA] bg-[#FEF2F2] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]">
                  {scholarship.waiverPercentage}%
                </span>
              </div>
              {scholarship.conditions ? (
                <p className="mt-2 text-xs font-medium leading-relaxed text-body">
                  {scholarship.conditions}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      <section className="bento-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              Preparation &amp; Archive
            </p>
            <h2 className="mt-1 text-base font-bold tracking-[-0.02em] text-ink">
              Entry Test Past Papers — {institute.shortName}
            </h2>
          </div>
          <Link
            href={`/past-papers/universities/${institute.slug}`}
            className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] px-3.5 py-2 text-xs font-semibold text-ink transition-colors hover:border-[#DC2626]/40 hover:text-[#DC2626] dark:border-[#282C32]"
          >
            <FileText className="h-3.5 w-3.5" />
            Open Past Papers ({institutePapers.length})
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {institutePapers.length > 0 ? (
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {institutePapers.slice(0, 3).map((paper) => (
              <li key={paper.id}>
                <a
                  href={`/api/past-papers/${paper.id}/file`}
                  target="_blank"
                  rel="noopener"
                  className="flex items-center justify-between gap-3 rounded-[10px] border border-[#E2E4E8] bg-[#F6F6F4] px-4 py-3 transition-colors hover:border-[#DC2626]/35 dark:border-[#282C32] dark:bg-white/[0.03]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-ink">{paper.title}</span>
                    <span className="mt-0.5 block font-mono text-[10px] text-body">
                      {paper.year} · {paper.track} · {pastPaperTypeLabel(paper.paperType)}
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" strokeWidth={2} />
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2.5 text-xs text-body">
            No university-specific past papers uploaded yet for {institute.shortName}. Also check{" "}
            <Link href="/past-papers" className="font-semibold text-[#DC2626] hover:underline dark:text-[#EF4444]">
              Centralized Tests (ETEA / KMU-CAT / NTS-NAT)
            </Link>
            .
          </p>
        )}
      </section>

      {related.length > 0 ? (
        <section className="bento-card p-6 sm:p-8">
          <h2 className="text-base font-bold tracking-[-0.02em] text-ink">
            Compare with other {institute.type === "COLLEGE" ? "HED colleges" : "universities"}
          </h2>
          <ul className="mt-4 grid gap-2.5 sm:grid-cols-3">
            {related.map((item) => (
              <li key={item.institute.id}>
                <Link
                  href={`/institutes/${item.institute.slug}`}
                  className="flex items-center justify-between gap-3 rounded-[10px] bg-[#F6F6F4] dark:bg-white/[0.03] px-4 py-3 ring-1 ring-inset ring-[#E2E4E8] dark:ring-white/[0.08] transition-colors hover:bg-[#09090B]/[0.03] dark:hover:bg-white/[0.04]"
                >
                  <span className="min-w-0">
                    <span className="block truncate text-xs font-semibold text-ink">
                      {item.institute.shortName}
                    </span>
                    <span className="block text-[11px] font-semibold text-body">
                      {item.programs.length} programmes
                    </span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#DC2626]" strokeWidth={2.6} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
