"use client";

import { ArrowUpRight, Bell, CalendarPlus, Mail, MessageCircle, Search, ShieldCheck, X } from "lucide-react";
import { useMemo, useState } from "react";

import { PageHeroShell } from "@/components/ui/PageHeroShell";
import { cn } from "@/lib/format";
import { formatPktDate, statusLabel } from "@/lib/deadlines-engine";
import type { CycleStatus, ResolvedCycle, ResolvedEntranceTest } from "@/lib/types";

type FilterId = "ALL" | "TESTS_ONLY" | "VERIFIED_OPEN" | "SPRING_FALL" | "FALL_ONLY";

const HERO_FILTERS: { id: FilterId; label: string }[] = [
  { id: "ALL", label: "All Cycles" },
  { id: "TESTS_ONLY", label: "Entrance Tests" },
  { id: "SPRING_FALL", label: "Spring + Fall Intakes" },
  { id: "FALL_ONLY", label: "Fall-Only Intakes" },
];

const LEDGER_FILTERS: { id: FilterId; label: string }[] = [
  { id: "ALL", label: "All" },
  { id: "VERIFIED_OPEN", label: "Verified Open" },
  { id: "SPRING_FALL", label: "Spring + Fall Intakes" },
  { id: "FALL_ONLY", label: "Fall-Only Intake" },
];

const PORTAL_SHORTCUTS = [
  { label: "ETEA", href: "https://etea.edu.pk/" },
  { label: "KMU-CAT", href: "https://kmu.edu.pk" },
  { label: "NTS", href: "https://www.nts.org.pk/" },
  { label: "HED OCAS", href: "https://hed.gkp.pk" },
] as const;

function StatusBadge({ status, daysLeft }: { status: CycleStatus; daysLeft: number | null }) {
  const tone =
    status === "VERIFIED_OPEN"
      ? "border-[var(--accent)]/20 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.1] dark:text-[var(--accent)]"
      : status === "VERIFIED_UPCOMING"
        ? "border-[#8F4912]/15 bg-[#F7E8D8]/70 text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
        : "border-[var(--border-hairline)] bg-transparent text-body dark:border-white/[0.12]";
  return (
    <span className={cn("pill border px-2 py-1 text-[10px] font-semibold tracking-[0.01em]", tone)}>
      {statusLabel(status)}
      {status === "VERIFIED_OPEN" && typeof daysLeft === "number" ? (
        <span className="mono ml-1">· {daysLeft}d left</span>
      ) : null}
    </span>
  );
}

type CycleRow = ResolvedCycle & { requiredTest: string };

function pad2(n: number) { return String(n).padStart(2, "0"); }
function toIcsUtc(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}T${pad2(date.getUTCHours())}${pad2(date.getUTCMinutes())}${pad2(date.getUTCSeconds())}Z`;
}
function toIcsDateOnly(date: Date): string {
  return `${date.getUTCFullYear()}${pad2(date.getUTCMonth() + 1)}${pad2(date.getUTCDate())}`;
}
function escIcs(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function buildTestIcs(test: ResolvedEntranceTest): { filename: string; content: string } {
  const now = new Date();
  const uid = `${test.testCode}-${test.id}@xmerit.pk`;
  const stamp = toIcsUtc(now);

  // Prefer exact testDate, then registrationClosesAt, else a reminder 14 days from now.
  const hasExact = Boolean(test.testDate);
  const hasReg = Boolean(test.registrationClosesAt);
  const baseIso = test.testDate ?? test.registrationClosesAt ?? new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString();
  const base = new Date(baseIso);

  // All-day event for clarity across timezones; for exact dates use the PKT date.
  const dtStart = toIcsDateOnly(base);
  const next = new Date(base.getTime() + 24 * 60 * 60 * 1000);
  const dtEnd = toIcsDateOnly(next);

  const summaryPrefix = hasExact ? "" : "[CHECK PORTAL] ";
  const summary = `${summaryPrefix}${test.title} (${test.sessionLabel})`;
  const lines = [
    hasExact
      ? `Official test date (as announced): ${formatPktDate(test.testDate)}.`
      : hasReg
        ? `Registration closes (official): ${formatPktDate(test.registrationClosesAt)}. Test date not announced yet — check portal.`
        : "Exact date not announced yet. This is a reminder to check the official portal.",
    `Conducting body: ${test.conductingBody}`,
    `Typical window: ${test.typicalScheduleWindow}`,
    `Official portal: ${test.officialUrl}`,
    "Source: xMerit (xmerit.pk) — verify on the official portal before acting.",
  ];

  const content = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//xMerit//Admissions Deadlines//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escIcs(uid)}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${dtStart}`,
    `DTEND;VALUE=DATE:${dtEnd}`,
    `SUMMARY:${escIcs(summary)}`,
    `DESCRIPTION:${escIcs(lines.join("\\n"))}`,
    `URL:${escIcs(test.officialUrl)}`,
    "STATUS:CONFIRMED",
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "TRIGGER:-P2D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escIcs("Reminder: " + test.title)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");

  const safeName = test.testCode.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  return { filename: `xmerit-${safeName}-reminder.ics`, content };
}

function NotifyModal({
  cycle,
  onClose,
}: {
  cycle: CycleRow;
  onClose: () => void;
}) {
  const [contactType, setContactType] = useState<"EMAIL" | "WHATSAPP">("EMAIL");
  const [contactValue, setContactValue] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/deadline-alerts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          instituteSlug: cycle.instituteSlug,
          instituteName: cycle.instituteName,
          intakeSession: cycle.intakeSession,
          contactType,
          contactValue,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setStatus("error");
        setMessage(data.error || "Could not save reminder.");
        return;
      }
      setStatus("success");
      setMessage(data.message || "Reminder saved.");
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[var(--bg-canvas)]/35 p-3 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-label="Notify me when admissions open">
      <div className="w-full max-w-md rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[0_24px_60px_-24px_rgba(20,23,22,0.45)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">Deadline reminder</p>
            <h3 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-ink">Notify me when open</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-body">
              <span className="font-medium text-ink">{cycle.instituteName}</span> · {cycle.intakeSession}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-body hover:text-ink dark:border-[var(--border-hairline)]">
            <X className="h-4 w-4" strokeWidth={1.8} />
          </button>
        </div>

        {status === "success" ? (
          <div className="mt-4 rounded-[16px] border border-[var(--accent)]/20 bg-[var(--bg-surface)] p-4 dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)]">
            <p className="text-sm font-semibold text-[var(--accent)] dark:text-[var(--accent)]">{message}</p>
            <p className="mt-1 text-[12px] text-body">You can also add the test date to your phone calendar from the entrance-tests section.</p>
            <button type="button" onClick={onClose} className="mt-4 inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-[12px] font-semibold text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-4 space-y-3">
            <div className="flex gap-2">
              <button type="button" onClick={() => setContactType("EMAIL")} className={cn("inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2.5 text-[12px] font-semibold transition-colors", contactType === "EMAIL" ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]" : "border-[var(--border-hairline)] bg-white/70 text-body dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]")}>
                <Mail className="h-3.5 w-3.5" strokeWidth={1.8} /> Email
              </button>
              <button type="button" onClick={() => setContactType("WHATSAPP")} className={cn("inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2.5 text-[12px] font-semibold transition-colors", contactType === "WHATSAPP" ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]" : "border-[var(--border-hairline)] bg-white/70 text-body dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]")}>
                <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.8} /> WhatsApp
              </button>
            </div>
            <label className="block">
              <span className="mb-1.5 block text-[11px] font-medium text-body">{contactType === "EMAIL" ? "Email address" : "WhatsApp number (+92)"}</span>
              <input
                value={contactValue}
                onChange={(e) => setContactValue(e.target.value)}
                type={contactType === "EMAIL" ? "email" : "tel"}
                inputMode={contactType === "EMAIL" ? "email" : "tel"}
                placeholder={contactType === "EMAIL" ? "you@example.com" : "+923001234567"}
                required
                className="w-full rounded-[14px] border border-[var(--border-hairline)] bg-white/80 px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-body/60 focus:border-[var(--accent)]/45 focus:ring-2 focus:ring-[var(--accent)]/10 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)] dark:focus:border-[var(--accent)]/45 dark:focus:ring-[var(--accent)]/10"
              />
              <span className="mt-1.5 block text-[10px] text-body/80">
                {contactType === "WHATSAPP" ? "Pakistani format: +92 followed by 10 digits." : "We’ll only use this for this intake reminder."}
              </span>
            </label>
            {status === "error" && message ? (
              <p className="rounded-[10px] border border-[#B42318]/15 bg-[#FDECEC] px-3 py-2 text-[12px] text-[#9A2A1F] dark:border-[#F87171]/20 dark:bg-[#2A1616] dark:text-[#FCA5A5]">{message}</p>
            ) : null}
            <button
              type="submit"
              disabled={status === "loading"}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] disabled:opacity-60 dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
            >
              <Bell className="h-4 w-4" strokeWidth={1.8} />
              {status === "loading" ? "Saving..." : "Save reminder"}
            </button>
            <p className="text-[10px] leading-relaxed text-body/80">No spam. One reminder intent per intake. Always verify on the official portal.</p>
          </form>
        )}
      </div>
    </div>
  );
}

export function DeadlinesClient({
  tests,
  cycles,
  generatedAtPkt,
}: {
  tests: readonly ResolvedEntranceTest[];
  cycles: readonly CycleRow[];
  generatedAtPkt: string;
}) {
  const [filter, setFilter] = useState<FilterId>("ALL");
  const [query, setQuery] = useState("");
  const [notifyCycleId, setNotifyCycleId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return cycles.filter((c) => {
      if (filter === "VERIFIED_OPEN" && c.status !== "VERIFIED_OPEN") return false;
      if (filter === "SPRING_FALL" && !c.offersSpringIntake) return false;
      if (filter === "FALL_ONLY" && c.offersSpringIntake) return false;
      if (q) {
        const hay = `${c.instituteName} ${c.instituteDistrict} ${c.intakeSession}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cycles, filter, query]);

  const springFallCount = useMemo(() => cycles.filter((c) => c.offersSpringIntake).length, [cycles]);
  const fallOnlyCount = cycles.length - springFallCount;
  const openCount = useMemo(() => cycles.filter((c) => c.status === "VERIFIED_OPEN").length, [cycles]);
  const notifyCycle = useMemo(() => cycles.find((c) => c.id === notifyCycleId) ?? null, [cycles, notifyCycleId]);

  const showTests = filter === "ALL" || filter === "TESTS_ONLY";
  const showCycles = filter !== "TESTS_ONLY";

  return (
    <div className="space-y-8">
      <PageHeroShell
        eyebrow="Admission cycles & entrance tests · PKT"
        title={
          <>
            Verified KPK{" "}
            <span className="text-[var(--accent)] dark:text-[var(--accent)]">deadlines &amp; test windows</span>
          </>
        }
        description="Live status for KPK entrance tests and BS admission cycles. Exact dates are shown only when verified from an official notice—otherwise you see the grounded annual window and direct portal link."
        actions={
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Filter deadlines view">
            {HERO_FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                  className={cn(
                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap transition-all",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white shadow-sm dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)]/85 text-body hover:border-[var(--accent)]/50 hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:hover:border-[var(--accent)]/50 dark:hover:text-[var(--text-ink)]",
                  )}
                >
                  {f.label}
                  <span className={cn("font-mono text-[10px] tabular-nums", active ? "opacity-85" : "opacity-65")}>
                    {f.id === "ALL"
                      ? cycles.length
                      : f.id === "TESTS_ONLY"
                        ? tests.length
                        : f.id === "SPRING_FALL"
                          ? springFallCount
                          : fallOnlyCount}
                  </span>
                </button>
              );
            })}
          </div>
        }
        meta={
          <>
            <p className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-[var(--accent)] dark:text-[var(--accent)]" strokeWidth={1.7} />
              Computed in Asia/Karachi
            </p>
            <p>
              Checked: <span className="font-mono text-ink tabular-nums">{generatedAtPkt}</span>
            </p>
          </>
        }
        rightWidget={
          <div className="flex h-full flex-col justify-between rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/80 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/85 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
                  PKT verification ledger
                </p>
                <h2 className="mt-1 text-base font-bold tracking-[-0.02em] text-ink">
                  Spring / Fall 2027 Tracking
                </h2>
              </div>
              <span className="rounded-full border border-[var(--accent)]/25 bg-[var(--accent)]/[0.08] px-2.5 py-1 font-mono text-[10px] font-semibold text-[var(--accent)] tabular-nums dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/15 dark:text-[#34D399]">
                {openCount > 0 ? `${openCount} Verified Open` : "Awaiting Official Notices"}
              </span>
            </div>

            <div className="mt-3.5 rounded-[14px] border border-[var(--border-hairline)] bg-white/80 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
                <p className="font-mono text-[11px] font-semibold text-ink">
                  Zero-Guessed-Dates Policy
                </p>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-body">
                No estimated or placeholder calendar dates. Unannounced portals stay marked awaiting official notice.
              </p>
            </div>

            <div className="mt-3.5 space-y-2 border-t border-[var(--border-hairline)] pt-3 dark:border-[var(--border-hairline)]">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                Official portal quick-jump
              </p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                {PORTAL_SHORTCUTS.map((p) => (
                  <a
                    key={p.label}
                    href={p.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex cursor-pointer items-center justify-between gap-1 rounded-[10px] border border-[var(--border-hairline)] bg-white/85 px-2.5 py-2 font-mono text-[11px] font-semibold text-ink transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:border-[var(--accent)]/50 dark:hover:text-[var(--accent)]"
                  >
                    {p.label}
                    <ArrowUpRight className="h-3 w-3 shrink-0 opacity-70" strokeWidth={1.8} />
                  </a>
                ))}
              </div>
            </div>
          </div>
        }
      />

      {showTests ? (
        <section id="entrance-tests" className="space-y-4">
          <div className="px-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              Section 1
            </p>
            <h2 className="mt-2 text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              Entrance tests &amp; centralized portals
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-body">
              Official test and portal windows. When an exact date is not verified from an official notice, the card shows the typical window and an official-portal link instead of a guessed date.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {tests.map((t) => (
              <article key={t.id} className="bento-card flex h-full flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                      {t.conductingBody}
                    </p>
                    <h3 className="mt-2 text-base font-semibold leading-snug tracking-[-0.01em] text-ink">
                      {t.title}
                    </h3>
                  </div>
                  <StatusBadge status={t.status} daysLeft={t.daysLeft} />
                </div>

                <dl className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-3 border-b border-[var(--border-hairline)] pb-2 dark:border-white/[0.07]">
                    <dt className="text-body">Session</dt>
                    <dd className="font-medium text-ink">{t.sessionLabel}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[var(--border-hairline)] pb-2 dark:border-white/[0.07]">
                    <dt className="text-body">Registration closes</dt>
                    <dd className="mono text-ink">
                      {t.registrationClosesAt ? formatPktDate(t.registrationClosesAt) : <span className="font-sans text-body">Not announced</span>}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[var(--border-hairline)] pb-2 dark:border-white/[0.07]">
                    <dt className="text-body">Test date</dt>
                    <dd className="mono text-ink">
                      {t.testDate ? formatPktDate(t.testDate) : <span className="font-sans text-body">Not announced</span>}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-[var(--border-hairline)] pb-2 dark:border-white/[0.07]">
                    <dt className="text-body">Typical window</dt>
                    <dd className="text-right text-ink">{t.typicalScheduleWindow}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-body">Last checked</dt>
                    <dd className="mono text-[11px] text-body">{formatPktDate(t.lastVerifiedAt)}</dd>
                  </div>
                </dl>

                <p className="mt-3 text-[11px] leading-relaxed text-body">
                  <span className="font-medium text-ink">Accepting:</span> {t.acceptedByInstitutes}
                </p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href={t.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:text-brand-hover"
                  >
                    Official portal
                    <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      const { filename, content } = buildTestIcs(t);
                      downloadIcs(filename, content);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white/70 px-3 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-[var(--accent)]/45 hover:text-[var(--accent)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:border-[var(--accent)]/45 dark:hover:text-[var(--accent)]"
                    title="Download .ics calendar reminder"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" strokeWidth={1.7} />
                    Add to Phone Calendar (.ics)
                  </button>
                </div>
                {!t.testDate && !t.registrationClosesAt ? (
                  <p className="mt-2 text-[10px] leading-relaxed text-body/80">
                    No official date announced yet — the .ics file saves a portal-check reminder.
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {showCycles ? (
        <section className="space-y-4">
          <div className="px-1">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-body">
              {filter === "ALL" ? "Section 2" : "Filtered ledger"}
            </p>
            <h2 className="mt-2 text-[1.5rem] font-extrabold leading-tight tracking-[-0.04em] text-ink">
              KPK institute intake ledger
            </h2>
            <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-body">
              All mapped universities and HED BS colleges. Status is computed in real time (Asia/Karachi). No fabricated dates.
            </p>
          </div>

          <div className="glass-shell p-4 sm:p-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-1.5">
                {LEDGER_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={cn(
                      "pill cursor-pointer border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                      filter === f.id
                        ? "border-[var(--accent)]/30 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.1] dark:text-[var(--accent)]"
                        : "border-[var(--border-hairline)] bg-transparent text-body hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.09] dark:hover:bg-white/[0.04]",
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <label className="relative block w-full lg:max-w-xs">
                <span className="sr-only">Search by institute or district</span>
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.6} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search institute or district"
                  className="w-full rounded-full border border-[var(--border-hairline)] bg-white/70 py-2.5 pl-9 pr-3 text-xs font-medium text-ink outline-none transition placeholder:text-body/70 focus:border-[var(--accent)]/45 focus:ring-2 focus:ring-[var(--accent)]/10 dark:border-white/[0.12] dark:bg-white/[0.03] dark:focus:border-[var(--accent)]/45 dark:focus:ring-[var(--accent)]/10"
                />
              </label>
            </div>
            <p className="mt-3 text-[11px] text-body">
              Showing <span className="numeric font-semibold text-ink">{filtered.length}</span> of <span className="numeric">{cycles.length}</span> institutes.
            </p>
          </div>

          <div className="bento-card overflow-hidden p-0">
            <div className="overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0">
              <table className="w-full min-w-[980px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                    <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Institute</th>
                    <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Intake pattern</th>
                    <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Current status</th>
                    <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Deadline / typical window</th>
                    <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-white/[0.09]">Required test</th>
                    <th className="border-b border-[var(--border-hairline)] px-4 py-3 text-right dark:border-white/[0.09]">Official page</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((c) => {
                    const canNotify = c.status === "AWAITING_OFFICIAL_NOTICE" || c.status === "VERIFIED_UPCOMING";
                    return (
                      <tr key={c.id} className="text-xs text-ink transition-colors hover:bg-[var(--text-ink)]/[0.02] dark:hover:bg-white/[0.02]">
                        <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-white/[0.07]">
                          <span className="block font-semibold">{c.instituteName}</span>
                          <span className="mt-0.5 block text-[11px] text-body">{c.instituteDistrict} · {c.instituteType === "COLLEGE" ? "HED college" : "University"}</span>
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top text-body dark:border-white/[0.07]">
                          {c.offersSpringIntake ? "Spring + Fall" : "Fall only"}
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-white/[0.07]">
                          <StatusBadge status={c.status} daysLeft={c.daysLeft} />
                          <div className="mt-1 text-[10px] text-body">Session: {c.intakeSession}</div>
                          {canNotify ? (
                            <button
                              type="button"
                              onClick={() => setNotifyCycleId(c.id)}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/[0.05] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/[0.1] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]"
                            >
                              <Bell className="h-3 w-3" strokeWidth={1.8} />
                              Notify me when open
                            </button>
                          ) : null}
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-white/[0.07]">
                          {c.status === "VERIFIED_OPEN" || c.status === "VERIFIED_UPCOMING" || (c.status === "CLOSED" && c.closesAt) ? (
                            <div>
                              <div className="mono text-[11px] text-ink">
                                {c.closesAt ? `Closes ${formatPktDate(c.closesAt)}` : c.opensAt ? `Opens ${formatPktDate(c.opensAt)}` : "—"}
                              </div>
                              <div className="mt-1 text-[11px] text-body">Typical: {c.typicalAnnualWindow}</div>
                            </div>
                          ) : (
                            <div>
                              <div className="text-[11px] text-ink">Typical: {c.typicalAnnualWindow}</div>
                              <div className="mt-1 text-[10px] text-body">Exact date not announced</div>
                            </div>
                          )}
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top text-[11px] text-body dark:border-white/[0.07]">
                          {c.requiredTest}
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-4 py-3 text-right align-top dark:border-white/[0.07]">
                          <a
                            href={c.officialPortalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand hover:text-brand-hover"
                          >
                            Portal
                            <ArrowUpRight className="h-3 w-3" strokeWidth={1.6} />
                          </a>
                          <div className="mt-1 text-[10px] text-body">Checked <span className="mono">{formatPktDate(c.lastVerifiedAt)}</span></div>
                        </td>
                      </tr>
                    );
                  })}
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-sm text-body">
                        No institutes match this filter.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      {notifyCycle ? <NotifyModal cycle={notifyCycle} onClose={() => setNotifyCycleId(null)} /> : null}
    </div>
  );
}
