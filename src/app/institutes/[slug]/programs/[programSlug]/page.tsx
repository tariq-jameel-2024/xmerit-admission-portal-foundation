import type { Metadata } from "next";
import { ArrowLeft, ArrowUpRight, BadgeCheck, BookOpen, Calculator, GraduationCap, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ProgramFeeSimulator } from "@/components/ProgramFeeSimulator";
import { SaveToPlanButton } from "@/components/SaveToPlanButton";
import { cn, displayDomain, formatPkr, formatPercent, initialsFor, slugifyProgram } from "@/lib/format";
import { getProgramBySlug, getSameProgramAlternatives } from "@/lib/repository";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; programSlug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, programSlug } = await params;
  const result = await getProgramBySlug(slug, programSlug);
  if (!result) return { title: "Programme not found" };
  const { bundle, program } = result;
  return {
    title: `${program.name} — ${bundle.institute.shortName}`,
    description: `${program.name} at ${bundle.institute.name}: semester fee, admission fee, eligibility, weightage, closing merit and scholarship fee simulator.`,
  };
}

function semLabel(total: number) {
  return total === 10 ? "10 semesters (5 years)" : "8 semesters (4 years)";
}

export default async function ProgramDetailPage({ params }: PageProps) {
  const { slug, programSlug } = await params;
  const result = await getProgramBySlug(slug, programSlug);
  if (!result) notFound();
  const { bundle, program } = result;
  const { institute, scholarships } = bundle;

  const alternatives = await getSameProgramAlternatives(program.name, institute.id, 6);
  const totalSems = Math.round((program.durationYears ?? 4) * 2);
  const semFee = program.semesterFee;
  const admissionFee = program.admissionFee ?? 0;
  const firstSemTotal = semFee != null ? semFee + admissionFee : null;
  const degreeTotal = semFee != null ? semFee * totalSems + admissionFee : null;

  const weightTiles = [
    { label: "Matric", value: Math.round(program.matricWeight) },
    { label: "FSc / Inter", value: Math.round(program.interWeight) },
    { label: "Entry test", value: Math.round(program.testWeight) },
  ];

  const backHref = `/institutes/${institute.slug}`;
  const hasWaivers = scholarships.length > 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 px-1 text-[11px] font-medium text-body">
        <Link href="/universities" className="transition-colors hover:text-ink">Institutes</Link>
        <span className="opacity-40">/</span>
        <Link href={backHref} className="transition-colors hover:text-ink">{institute.shortName}</Link>
        <span className="opacity-40">/</span>
        <span className="text-ink">{program.name}</span>
      </div>

      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-transparent px-4 py-2 text-xs font-semibold text-body transition-colors hover:bg-[var(--text-ink)]/[0.03] hover:text-ink dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={2.6} />
        Back to {institute.shortName}
      </Link>

      <header className="glass-shell p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex items-start gap-4">
              <span
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-[12px] border text-sm font-bold tracking-[-0.01em]",
                  institute.type === "COLLEGE"
                    ? "border-[#8F4912]/15 bg-[#F7E8D8] text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
                    : "border-[var(--accent)]/15 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]",
                )}
              >
                {initialsFor(institute.shortName)}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="pill bg-white/60 dark:bg-white/[0.03] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-body ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                    {program.category}
                  </span>
                  <span className="pill bg-[var(--bg-surface)] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--accent)] dark:bg-[var(--accent)]/[0.12] dark:text-[var(--accent)]">
                    {semLabel(totalSems)}
                  </span>
                </div>
                <h1 className="mt-3 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.5rem]">
                  {program.name}
                </h1>
                <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-body">
                  <GraduationCap className="h-4 w-4" strokeWidth={1.8} />
                  {institute.name}
                </p>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-body">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.6} />
                  {institute.district} · {institute.type === "COLLEGE" ? (institute.sector === "SEMI_GOVT" ? "Autonomous college" : "HED public college") : `${institute.sector.toLowerCase().replace("_", "-")} university`}
                </p>
              </div>
            </div>
          </div>

          <div className="w-full max-w-xs space-y-3">
            <div className="rounded-[20px] border border-[var(--border-hairline)] bg-white/60 p-4 dark:border-white/[0.09] dark:bg-white/[0.02]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Per-semester tuition</p>
              <p className="mt-1.5 font-mono text-2xl font-extrabold tracking-[-0.03em] text-ink numeric">
                {semFee != null ? formatPkr(semFee) : "—"}
              </p>
              <p className="mt-1 text-[11px] text-body">
                {program.latestMerit ? <>Last closing merit <span className="mono font-medium text-ink">{formatPercent(program.latestMerit.closingAggregate, 2)}</span></> : "Closing merit not published"}
              </p>
            </div>
            <div>
              <a
                href={institute.applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
              >
                Apply on official portal
                <ArrowUpRight className="h-4 w-4" strokeWidth={2.6} />
              </a>
              <p className="mt-2 text-center font-mono text-[10px] tracking-[0.01em] text-body/80 dark:text-[var(--text-muted)]">
                {displayDomain(institute.applyUrl)}
              </p>
            </div>
            <Link
              href={`/merit-calculator?programId=${encodeURIComponent(program.id)}`}
              className="flex items-center justify-center gap-2 rounded-full border border-[var(--border-hairline)] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
            >
              <Calculator className="h-4 w-4" strokeWidth={2.4} />
              Check my aggregate for this programme
            </Link>
            <SaveToPlanButton
              className="w-full justify-center"
              item={{
                id: `bs:${program.id}`,
                kind: "BS_PROGRAM",
                title: program.name,
                instituteName: institute.name,
                instituteShortName: institute.shortName,
                instituteSlug: institute.slug,
                detailHref: `/institutes/${institute.slug}/programs/${slugifyProgram(program.name)}`,
                officialUrl: institute.applyUrl,
                district: institute.district,
                yourMerit: null,
                closingMerit: program.latestMerit?.closingAggregate ?? null,
                closingLabel: program.latestMerit ? `${program.latestMerit.session ?? program.latestMerit.year}${program.latestMerit.listNumber ? ` · List ${program.latestMerit.listNumber}` : ""}` : undefined,
                chanceLabel: "Not calculated",
                quotaLabel: null,
                semesterFee: program.semesterFee,
                originalFeeLabel: program.semesterFee != null ? `PKR ${program.semesterFee.toLocaleString("en-PK")} / semester` : "Not published",
                waiverPercent: scholarships.length > 0 ? Math.max(...scholarships.map((s) => s.waiverPercentage)) : null,
                netFee: program.semesterFee != null && scholarships.length > 0 ? Math.round(program.semesterFee * (100 - Math.max(...scholarships.map((s) => s.waiverPercentage))) / 100) : null,
                netFeeLabel: program.semesterFee != null && scholarships.length > 0 ? `PKR ${Math.round(program.semesterFee * (100 - Math.max(...scholarships.map((s) => s.waiverPercentage))) / 100).toLocaleString("en-PK")} / semester` : undefined,
                hostel: institute.hasHostel,
                notes: program.testWeight > 0 ? `Test: ${program.acceptedTests.join(" / ")}` : "Direct merit (no test)",
              }}
            />
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="bento-card p-5 sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Exact semester-wise fee breakdown</p>
          <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Fee ledger</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-body">
            Published/estimated fee structure for {program.name}. Confirm the latest prospectus before payment.
          </p>

          <dl className="mt-5 space-y-0 divide-y divide-[var(--text-ink)]/[0.08] dark:divide-white/[0.08]">
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm font-medium text-ink">1st semester payable <span className="text-[11px] font-normal text-body">{institute.type === "COLLEGE" && program.testWeight === 0 ? "(HED tuition + college fund + one-time affiliated university registration + refundable lab/library security)" : "(admission + tuition)"}</span></dt>
              <dd className="mono numeric text-base font-bold text-ink">{firstSemTotal != null ? formatPkr(firstSemTotal) : "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-body">Regular per-semester dues <span className="text-[11px]">(Semesters 2–{totalSems})</span></dt>
              <dd className="mono numeric text-sm font-semibold text-ink">{semFee != null ? formatPkr(semFee) : "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm text-body">One-time admission / registration fee</dt>
              <dd className="mono numeric text-sm font-semibold text-ink">{admissionFee > 0 ? formatPkr(admissionFee) : "—"}</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3">
              <dt className="text-sm font-medium text-ink">Estimated full {program.durationYears}-year total <span className="text-[11px] font-normal text-body">({totalSems} semesters)</span></dt>
              <dd className="mono numeric text-base font-bold text-brand">{degreeTotal != null ? formatPkr(degreeTotal) : "—"}</dd>
            </div>
          </dl>

          <p className="mt-4 text-[11px] leading-relaxed text-body">
            Figures shown in PKR (<span className="mono">tabular-nums</span>). Transport, hostel, exam, and lab charges may be additional per the official prospectus.
          </p>
          {institute.type === "COLLEGE" && program.testWeight === 0 ? (
            <div className="mt-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-3 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
              <p className="text-[11px] leading-relaxed text-body"><span className="font-semibold text-ink">HED college cost note:</span> Affiliated university semester exam fee (~PKR 2,500–4,000) is charged separately at exam registration. A full 4-year HED BS degree typically totals ~PKR 42,000–65,000 — often less than a single semester at a private university.</p>
            </div>
          ) : null}
          {institute.slug === "uet-peshawar" ? (
            <div className="mt-3 rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-3 dark:border-white/[0.09] dark:bg-[var(--bg-canvas)]/60">
              <p className="text-[11px] leading-relaxed text-body"><span className="font-semibold text-ink">UET fee note:</span> UET collects tuition in odd/even semester challans (annual fee paid across two semesters). The per-semester figure shown is the published average/equivalent; the 1st-semester challan is typically higher and even-semester challan lower. Confirm the current prospectus challan before payment.</p>
            </div>
          ) : null}

          {hasWaivers && semFee != null ? (
            <div className="mt-5 border-t border-[var(--border-hairline)] pt-5 dark:border-white/[0.08]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Interactive scholarship fee simulator</p>
              <p className="mt-1.5 text-xs leading-relaxed text-body">See the discounted per-semester tuition for this programme.</p>
              <div className="mt-4">
                <ProgramFeeSimulator semesterFee={semFee} admissionFee={admissionFee} scholarships={scholarships} />
              </div>
            </div>
          ) : null}
        </section>

        <section className="bento-card p-5 sm:p-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Eligibility &amp; weightage</p>
          <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Admission criteria</h2>

          <div className="mt-5 grid grid-cols-3 gap-2">
            {weightTiles.map((tile) => (
              <div key={tile.label} className="rounded-2xl bg-white/60 dark:bg-white/[0.03] p-3 text-center ring-1 ring-inset ring-[var(--text-ink)]/[0.06] dark:ring-white/[0.08]">
                <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-body">{tile.label}</p>
                <p className="mt-1 font-mono text-lg font-extrabold leading-none tracking-[-0.03em] text-ink numeric">{tile.value}%</p>
              </div>
            ))}
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--text-ink)]/[0.06] dark:bg-white/[0.08]">
            <div className="flex h-full w-full">
              <div className="h-full bg-[#8F4912]/60 dark:bg-[#F3E6C8]/50" style={{ width: `${program.matricWeight}%` }} />
              <div className="h-full bg-[var(--accent)]/60 dark:bg-[var(--accent)]/60" style={{ width: `${program.interWeight}%` }} />
              <div className="h-full bg-[var(--text-ink)]/35 dark:bg-white/35" style={{ width: `${program.testWeight}%` }} />
            </div>
          </div>
          <p className="mt-2 text-[10px] text-body">Weightage bar: Matric / Inter / Test (must sum to 100%).</p>

          {program.testWeight === 0 ? (
            <div className="mt-4 rounded-[14px] border border-[#8F4912]/15 bg-[#F7E8D8]/60 p-4 dark:border-[#F3E6C8]/15 dark:bg-[#2A2418]">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#8F4912] dark:text-[#F3E6C8]">
                {institute.slug === "edwardes-college-peshawar" ? "Edwardes merit / interview rule" : "Direct FSc merit rule (HED)"}
              </p>
              <p className="mt-1.5 text-sm font-medium text-ink">
                {institute.slug === "edwardes-college-peshawar"
                  ? "No ETEA/NAT required · Merit based on FSc/Inter marks + interview/departmental review (as notified)"
                  : "No entry test · 100% Adjusted FSc Marks (+20 Hafiz-e-Quran, −10 per gap year)"}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-body">
                {institute.slug === "edwardes-college-peshawar"
                  ? "Confirm the current year’s merit/interview criteria on the official Edwardes portal before applying."
                  : "Aggregate is based on adjusted FSc marks (Hafiz bonus / gap-year deduction applied as per HED KPK policy)."}
              </p>
            </div>
          ) : null}

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex flex-wrap items-start gap-2">
              <dt className="flex w-36 shrink-0 items-center gap-1.5 text-xs font-semibold text-body">
                <BadgeCheck className="h-3.5 w-3.5" strokeWidth={2.2} />
                Minimum Inter
              </dt>
              <dd className="font-semibold text-ink"><span className="mono numeric">{program.minInterPercentage}%</span></dd>
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <dt className="flex w-36 shrink-0 items-center gap-1.5 text-xs font-semibold text-body">
                <Users className="h-3.5 w-3.5" strokeWidth={2.2} />
                Accepted groups
              </dt>
              <dd className="flex-1 font-medium text-ink">{program.requiredGroup.join(" · ")}</dd>
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <dt className="flex w-36 shrink-0 items-center gap-1.5 text-xs font-semibold text-body">
                <BookOpen className="h-3.5 w-3.5" strokeWidth={2.2} />
                Entry test
              </dt>
              <dd className="flex-1 font-medium text-ink">{program.acceptedTests.join(" · ")}</dd>
            </div>
            <div className="flex flex-wrap items-start gap-2">
              <dt className="flex w-36 shrink-0 items-center gap-1.5 text-xs font-semibold text-body">
                <GraduationCap className="h-3.5 w-3.5" strokeWidth={2.2} />
                Duration
              </dt>
              <dd className="flex-1 font-medium text-ink">{program.durationYears} years ({totalSems} semesters)</dd>
            </div>
          </dl>
        </section>
      </div>

      <section className="bento-card p-5 sm:p-6">
        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Historical closing merit ledger</p>
        <h2 className="mt-2 text-xl font-extrabold tracking-[-0.03em] text-ink">Published closing aggregates</h2>
        {program.meritHistory.length > 0 ? (
          <div className="mt-4 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] text-[10px] font-semibold uppercase tracking-[0.08em] text-body dark:border-white/[0.1]">
                  <th className="py-2 pr-4">Session</th>
                  <th className="py-2 pr-4">List</th>
                  <th className="py-2 pr-4">Quota</th>
                  <th className="py-2 text-right">Closing aggregate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--text-ink)]/[0.06] dark:divide-white/[0.06]">
                {program.meritHistory.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 pr-4 font-medium text-ink">{m.session}</td>
                    <td className="py-3 pr-4 text-body">List {m.listNumber}</td>
                    <td className="py-3 pr-4 text-body">{m.quota}</td>
                    <td className="py-3 text-right font-mono font-semibold text-ink numeric">{m.closingAggregate.toFixed(2)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-sm text-body">No published closing-merit record in the current dataset.</p>
        )}
      </section>

      {alternatives.length > 0 ? (
        <section className="space-y-4">
          <div className="px-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Same programme across KPK</p>
            <h2 className="mt-2 text-[1.4rem] font-extrabold tracking-[-0.03em] text-ink">
              Compare {program.name} at other KPK institutes
            </h2>
            <p className="mt-1.5 text-sm text-body">Semester fee and latest closing merit for the same degree at peer institutes.</p>
          </div>
          <div className="overflow-x-auto bento-card -mx-4 px-4 sm:mx-0 sm:px-0">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-white/40 text-[10px] font-semibold uppercase tracking-[0.08em] text-body dark:border-white/[0.1] dark:bg-white/[0.02]">
                  <th className="px-4 py-3">Institute</th>
                  <th className="px-4 py-3">District</th>
                  <th className="px-4 py-3">Entry test</th>
                  <th className="px-4 py-3 text-right">Closing merit</th>
                  <th className="px-4 py-3 text-right">Semester fee</th>
                  <th className="px-4 py-3 text-right">Programme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--text-ink)]/[0.06] dark:divide-white/[0.06]">
                {alternatives.map((alt) => (
                  <tr key={alt.bundle.institute.id} className="hover:bg-white/40 dark:hover:bg-white/[0.02]">
                    <td className="px-4 py-3">
                      <Link href={`/institutes/${alt.bundle.institute.slug}`} className="font-semibold text-ink hover:text-brand">
                        {alt.bundle.institute.shortName}
                      </Link>
                      <p className="mt-0.5 text-[11px] text-body">{alt.bundle.institute.sector === "PUBLIC" ? "Public" : alt.bundle.institute.sector === "SEMI_GOVT" ? "Semi-govt" : "Private"}</p>
                    </td>
                    <td className="px-4 py-3 text-body">{alt.bundle.institute.district}</td>
                    <td className="px-4 py-3 text-[11px] text-body">{alt.program.acceptedTests.join(" / ")}</td>
                    <td className="px-4 py-3 text-right font-mono font-semibold text-ink numeric">
                      {alt.program.latestMerit ? `${alt.program.latestMerit.closingAggregate.toFixed(2)}%` : "—"}
                    </td>
                    <td className="px-4 py-3 text-right font-mono text-ink numeric">
                      {alt.program.semesterFee != null ? formatPkr(alt.program.semesterFee) : "—"}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/institutes/${alt.bundle.institute.slug}/programs/${slugifyProgram(alt.program.name)}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:text-brand-hover"
                      >
                        Open
                        <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
