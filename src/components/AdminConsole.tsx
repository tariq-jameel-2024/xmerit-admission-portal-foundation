"use client";

import { ArrowUpRight, Bell, Building2, CalendarClock, CheckCircle2, Database, Download, GraduationCap, Pencil, Search, ShieldCheck, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, useTransition } from "react";

import { updateAdmissionCycleAction, updateEntranceTestAction, updateProgrammeAction } from "@/app/actions/admin";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn, formatPkr } from "@/lib/format";

export interface AdminProgrammeRow {
  id: string;
  name: string;
  category: string;
  instituteId: string;
  instituteName: string;
  instituteSlug: string;
  instituteDistrict: string;
  instituteSector: string;
  instituteType: string;
  semesterFee: number | null;
  admissionFee: number | null;
  minInterPercentage: number;
  latestClosingAggregate: number | null;
  latestMeritYear: number | null;
  latestMeritSession: string | null;
  latestMeritListNumber: number | null;
}

export interface AdminCycleRow {
  id: string;
  instituteId: string;
  instituteName: string;
  instituteSlug: string;
  instituteDistrict: string;
  intakeSession: string;
  offersSpringIntake: boolean;
  opensAt: string | null;
  closesAt: string | null;
  entryTestDate: string | null;
  meritListDate: string | null;
  typicalAnnualWindow: string;
  isOfficialVerified: boolean;
  officialPortalUrl: string;
  lastVerifiedAt: string | null;
}

export interface AdminTestRow {
  id: string;
  testCode: string;
  title: string;
  conductingBody: string;
  sessionLabel: string;
  registrationClosesAt: string | null;
  testDate: string | null;
  typicalScheduleWindow: string;
  isOfficialVerified: boolean;
  officialUrl: string;
  acceptedByInstitutes: string;
  lastVerifiedAt: string | null;
}

export interface AdminAlertRow {
  id: string;
  instituteSlug: string;
  instituteName: string;
  intakeSession: string;
  contactType: "EMAIL" | "WHATSAPP";
  contactValue: string;
  createdAt: string | null;
}

type TabId = "programmes" | "cycles" | "alerts";

function toDateTimeLocal(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-PK", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Karachi" }).format(d);
}

function sanitizeCsvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
  // Formula injection sanitization
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
  return s;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map(sanitizeCsvCell).join(",")).join("\r\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span className={cn(
      "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold",
      ok
        ? "border-[var(--accent)]/25 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.1] dark:text-[var(--accent)]"
        : "border-[var(--border-hairline)] bg-transparent text-body dark:border-white/[0.12]"
    )}>
      <span className={cn("h-1.5 w-1.5 rounded-full", ok ? "bg-[var(--accent)]" : "bg-[var(--text-muted)]")} />
      {label}
    </span>
  );
}

export function AdminConsole(props: {
  dbConfigured: boolean;
  dbStatus: "connected" | "fallback";
  stats: { institutes: number; programmes: number; activeCycles: number; alerts: number };
  programmes: AdminProgrammeRow[];
  cycles: AdminCycleRow[];
  tests: AdminTestRow[];
  alerts: AdminAlertRow[];
}) {
  const [tab, setTab] = useState<TabId>("programmes");

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-ink dark:bg-[var(--bg-canvas)]">
      <header className="sticky top-0 z-40 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/92 backdrop-blur-md dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/92">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[var(--accent)]/20 bg-[var(--accent)]/[0.08] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--accent)]/[0.1] dark:text-[var(--accent)]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">xMerit Operations</p>
                <h1 className="text-lg font-extrabold tracking-[-0.03em] text-ink sm:text-xl">Admin Console</h1>
              </div>
              <span className={cn(
                "ml-1 hidden rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold sm:inline-flex",
                props.dbStatus === "connected"
                  ? "border-[var(--accent)]/25 bg-[var(--accent)]/[0.07] text-[var(--accent)] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.1] dark:text-[var(--accent)]"
                  : "border-[#8F4912]/20 bg-[#F7E8D8]/70 text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]"
              )}>
                {props.dbStatus === "connected" ? "DB Connected" : props.dbConfigured ? "DB Fallback" : "DB Not Configured"}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/70 px-3 py-2 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] md:flex">
                <Database className="h-3.5 w-3.5 text-[var(--accent)] dark:text-[var(--accent)]" strokeWidth={1.8} />
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.institutes}</span> Institutes
                </span>
                <span className="text-body/40">·</span>
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.programmes}</span> Programmes
                </span>
                <span className="text-body/40">·</span>
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.activeCycles}</span> Cycles
                </span>
                <span className="text-body/40">·</span>
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.alerts}</span> Alerts
                </span>
              </div>
              <ThemeToggle />
              <Link href="/" className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-white/70 px-3.5 py-2 text-[12px] font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-surface)]">
                View Live Site
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            {([
              { id: "programmes" as const, label: "Programmes, Fees & Closing Merits", icon: GraduationCap, count: props.stats.programmes },
              { id: "cycles" as const, label: "Deadlines & Cycle Verifier", icon: CalendarClock, count: props.stats.activeCycles + props.tests.length },
              { id: "alerts" as const, label: "Student Alerts", icon: Bell, count: props.stats.alerts },
            ]).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-2 text-[12px] font-semibold transition-colors",
                    active
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]"
                      : "border-[var(--border-hairline)] bg-white/70 text-body hover:text-ink dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:text-[var(--text-muted)] dark:hover:text-[var(--text-ink)]"
                  )}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{t.label}</span>
                  <span className={cn("font-mono text-[10px] tabular-nums", active ? "opacity-85" : "opacity-70")}>{t.count}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        {props.dbStatus !== "connected" ? (
          <div className="mb-4 rounded-[16px] border border-[#8F4912]/15 bg-[#F7E8D8]/60 px-4 py-3 text-[12px] leading-relaxed text-[#8F4912] dark:border-[#F3E6C8]/15 dark:bg-[#2A2418] dark:text-[#F3E6C8]">
            <span className="font-semibold">Read-only fallback mode.</span> {props.dbConfigured ? "Database is configured but could not be reached right now." : "DATABASE_URL is not configured."} The console is showing snapshot/seed data; save actions require a live PostgreSQL connection.
          </div>
        ) : null}

        {tab === "programmes" ? <ProgrammesTab rows={props.programmes} /> : null}
        {tab === "cycles" ? <CyclesTab cycles={props.cycles} tests={props.tests} /> : null}
        {tab === "alerts" ? <AlertsTab rows={props.alerts} /> : null}
      </main>
    </div>
  );
}

function ProgrammesTab({ rows }: { rows: AdminProgrammeRow[] }) {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("ALL");
  const [district, setDistrict] = useState("ALL");
  const [editing, setEditing] = useState<AdminProgrammeRow | null>(null);
  const [draft, setDraft] = useState({ semesterFee: "", admissionFee: "", minInterPercentage: "", closingAggregate: "" });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const districts = useMemo(() => ["ALL", ...Array.from(new Set(rows.map((r) => r.instituteDistrict))).sort()], [rows]);
  const sectors = useMemo(() => ["ALL", ...Array.from(new Set(rows.map((r) => r.instituteSector))).sort()], [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (sector !== "ALL" && r.instituteSector !== sector) return false;
      if (district !== "ALL" && r.instituteDistrict !== district) return false;
      if (q) {
        const hay = `${r.instituteName} ${r.name} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, query, sector, district]);

  function openEdit(r: AdminProgrammeRow) {
    setEditing(r);
    setDraft({
      semesterFee: r.semesterFee == null ? "" : String(r.semesterFee),
      admissionFee: r.admissionFee == null ? "" : String(r.admissionFee),
      minInterPercentage: String(r.minInterPercentage),
      closingAggregate: r.latestClosingAggregate == null ? "" : String(r.latestClosingAggregate),
    });
    setMsg(null);
  }

  function validateDraft(): { ok: true; value: { semesterFee: number; admissionFee: number; minInterPercentage: number; closingAggregate: number | null } } | { ok: false; error: string } {
    const semesterFee = draft.semesterFee.trim() === "" ? 0 : Number(draft.semesterFee);
    const admissionFee = draft.admissionFee.trim() === "" ? 0 : Number(draft.admissionFee);
    const minInterPercentage = Number(draft.minInterPercentage);
    const closingAggregate = draft.closingAggregate.trim() === "" ? null : Number(draft.closingAggregate);

    if (!Number.isFinite(semesterFee) || semesterFee < 0) return { ok: false, error: "Semester fee must be a number >= 0." };
    if (!Number.isFinite(admissionFee) || admissionFee < 0) return { ok: false, error: "Admission fee must be a number >= 0." };
    if (!Number.isFinite(minInterPercentage) || minInterPercentage < 0 || minInterPercentage > 100) return { ok: false, error: "Min Inter % must be between 0 and 100." };
    if (closingAggregate !== null && (!Number.isFinite(closingAggregate) || closingAggregate < 0 || closingAggregate > 100)) return { ok: false, error: "Closing aggregate must be between 0 and 100." };

    return {
      ok: true,
      value: {
        semesterFee: Math.round(semesterFee),
        admissionFee: Math.round(admissionFee),
        minInterPercentage,
        closingAggregate,
      },
    };
  }

  function save() {
    if (!editing) return;
    const v = validateDraft();
    if (!v.ok) {
      setMsg({ type: "err", text: v.error });
      return;
    }
    setMsg(null);
    startTransition(async () => {
      const res = await updateProgrammeAction({ id: editing.id, ...v.value });
      if (!res.ok) {
        setMsg({ type: "err", text: res.error || "Save failed." });
        return;
      }
      setMsg({ type: "ok", text: res.message || "Saved to DB ✓" });
      // Optimistically reflect in local editing copy (page will refresh on next server render)
      setEditing((prev) => prev ? { ...prev, semesterFee: v.value.semesterFee, admissionFee: v.value.admissionFee, minInterPercentage: v.value.minInterPercentage, latestClosingAggregate: v.value.closingAggregate } : prev);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 1</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">Programmes, Fees &amp; Closing Merits</h2>
          <p className="mt-1 text-sm text-body">Search and edit published programme fees, eligibility, and latest closing aggregate across KPK institutes.</p>
        </div>
        <div className="rounded-[14px] border border-[var(--border-hairline)] bg-white/70 px-3 py-2 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
          <p className="font-mono text-[10px] text-body tabular-nums">Showing <span className="font-semibold text-ink">{filtered.length}</span> / {rows.length}</p>
        </div>
      </div>

      <div className="grid gap-3 rounded-[20px] border border-[var(--border-hairline)] bg-white/70 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] md:grid-cols-[1fr_180px_180px]">
        <label className="block">
          <span className="field-label">Search institute or programme</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="e.g. UET, Computer Science, Peshawar..." className="field-input pl-9" />
          </div>
        </label>
        <label className="block">
          <span className="field-label">Sector</span>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="field-input mt-1.5">
            {sectors.map((s) => <option key={s} value={s}>{s === "ALL" ? "All sectors" : s}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="field-label">District</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="field-input mt-1.5">
            {districts.map((d) => <option key={d} value={d}>{d === "ALL" ? "All districts" : d}</option>)}
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white/70 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Institute</th>
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Programme</th>
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Semester Fee</th>
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Admission Fee</th>
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Min Inter %</th>
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Latest Closing %</th>
                <th className="border-b border-[var(--border-hairline)] px-4 py-3 text-right dark:border-[var(--border-hairline)]">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="text-[12px] text-ink hover:bg-[var(--text-ink)]/[0.02] dark:hover:bg-white/[0.02]">
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                    <div className="font-semibold">{r.instituteName}</div>
                    <div className="mt-0.5 text-[10px] text-body">{r.instituteDistrict} · {r.instituteSector}</div>
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                    <div className="font-medium">{r.name}</div>
                    <div className="mt-0.5 text-[10px] text-body">{r.category}</div>
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono tabular-nums dark:border-[var(--border-hairline)]">{r.semesterFee == null ? "—" : formatPkr(r.semesterFee)}</td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono tabular-nums dark:border-[var(--border-hairline)]">{r.admissionFee == null ? "—" : formatPkr(r.admissionFee)}</td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono tabular-nums dark:border-[var(--border-hairline)]">{r.minInterPercentage.toFixed(2)}%</td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                    <div className="font-mono tabular-nums">{r.latestClosingAggregate == null ? "—" : `${r.latestClosingAggregate.toFixed(2)}%`}</div>
                    {r.latestMeritYear ? <div className="mt-0.5 text-[10px] text-body">{r.latestMeritSession ?? r.latestMeritYear}{r.latestMeritListNumber ? ` · List ${r.latestMeritListNumber}` : ""}</div> : null}
                  </td>
                  <td className="border-b border-[var(--border-hairline)] px-4 py-3 text-right align-top dark:border-[var(--border-hairline)]">
                    <button type="button" onClick={() => openEdit(r)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-[var(--text-ink)]/[0.03] dark:border-[var(--border-hairline)] dark:hover:bg-white/[0.04]">
                      <Pencil className="h-3 w-3" strokeWidth={1.8} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-10 text-center text-sm text-body">No programmes match this filter.</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[var(--bg-canvas)]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Edit programme">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">Edit Programme</p>
                <h3 className="mt-1 text-lg font-bold tracking-[-0.02em] text-ink">{editing.name}</h3>
                <p className="mt-1 text-[12px] text-body">{editing.instituteName} · {editing.instituteDistrict}</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-body hover:text-ink dark:border-[var(--border-hairline)]">
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="field-label">Semester fee (PKR)</span>
                <input type="number" min={0} value={draft.semesterFee} onChange={(e) => setDraft((d) => ({ ...d, semesterFee: e.target.value }))} className="field-input mt-1.5" />
              </label>
              <label className="block">
                <span className="field-label">Admission fee (PKR)</span>
                <input type="number" min={0} value={draft.admissionFee} onChange={(e) => setDraft((d) => ({ ...d, admissionFee: e.target.value }))} className="field-input mt-1.5" />
              </label>
              <label className="block">
                <span className="field-label">Minimum Inter %</span>
                <input type="number" min={0} max={100} step="0.01" value={draft.minInterPercentage} onChange={(e) => setDraft((d) => ({ ...d, minInterPercentage: e.target.value }))} className="field-input mt-1.5" />
              </label>
              <label className="block">
                <span className="field-label">Latest closing aggregate (%)</span>
                <input type="number" min={0} max={100} step="0.01" value={draft.closingAggregate} onChange={(e) => setDraft((d) => ({ ...d, closingAggregate: e.target.value }))} className="field-input mt-1.5" placeholder={editing.latestClosingAggregate == null ? "No merit record yet" : ""} />
                <span className="mt-1 block text-[10px] text-body">Updates the latest merit record for this programme (or creates one if missing).</span>
              </label>

              {msg ? (
                <div className={cn("rounded-[12px] border px-3 py-2.5 text-[12px]", msg.type === "ok" ? "border-[var(--accent)]/20 bg-[var(--bg-surface)] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)] dark:text-[var(--accent)]" : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F] dark:border-[#F87171]/20 dark:bg-[#2A1616] dark:text-[#FCA5A5]")}>
                  {msg.text}
                </div>
              ) : null}

              <div className="flex items-center gap-2 pt-2">
                <button type="button" onClick={save} disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] disabled:opacity-60 dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">
                  {pending ? "Saving..." : "Save to DB"}
                </button>
                <button type="button" onClick={() => setEditing(null)} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-5 py-3 text-sm font-semibold text-ink dark:border-[var(--border-hairline)]">
                  Close
                </button>
              </div>
              <p className="text-[10px] leading-relaxed text-body">Saves via Drizzle to PostgreSQL and revalidates public pages (home, universities, HED colleges, merit calculator, institute pages).</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CyclesTab({ cycles, tests }: { cycles: AdminCycleRow[]; tests: AdminTestRow[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"ALL" | "VERIFIED" | "AWAITING">("ALL");
  const [editingCycle, setEditingCycle] = useState<AdminCycleRow | null>(null);
  const [editingTest, setEditingTest] = useState<AdminTestRow | null>(null);
  const [cycleDraft, setCycleDraft] = useState({ intakeSession: "", opensAt: "", closesAt: "", entryTestDate: "", officialPortalUrl: "", isOfficialVerified: false });
  const [testDraft, setTestDraft] = useState({ sessionLabel: "", registrationClosesAt: "", testDate: "", officialUrl: "", isOfficialVerified: false });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const q = query.trim().toLowerCase();
  const filteredCycles = useMemo(() => cycles.filter((c) => {
    if (filter === "VERIFIED" && !c.isOfficialVerified) return false;
    if (filter === "AWAITING" && c.isOfficialVerified) return false;
    if (q) {
      const hay = `${c.instituteName} ${c.instituteDistrict} ${c.intakeSession}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), [cycles, filter, q]);

  const filteredTests = useMemo(() => tests.filter((t) => {
    if (filter === "VERIFIED" && !t.isOfficialVerified) return false;
    if (filter === "AWAITING" && t.isOfficialVerified) return false;
    if (q) {
      const hay = `${t.title} ${t.testCode} ${t.conductingBody} ${t.sessionLabel}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }), [tests, filter, q]);

  function openCycle(c: AdminCycleRow) {
    setEditingTest(null);
    setEditingCycle(c);
    setCycleDraft({
      intakeSession: c.intakeSession,
      opensAt: toDateTimeLocal(c.opensAt),
      closesAt: toDateTimeLocal(c.closesAt),
      entryTestDate: toDateTimeLocal(c.entryTestDate),
      officialPortalUrl: c.officialPortalUrl,
      isOfficialVerified: c.isOfficialVerified,
    });
    setMsg(null);
  }

  function openTest(t: AdminTestRow) {
    setEditingCycle(null);
    setEditingTest(t);
    setTestDraft({
      sessionLabel: t.sessionLabel,
      registrationClosesAt: toDateTimeLocal(t.registrationClosesAt),
      testDate: toDateTimeLocal(t.testDate),
      officialUrl: t.officialUrl,
      isOfficialVerified: t.isOfficialVerified,
    });
    setMsg(null);
  }

  function saveCycle() {
    if (!editingCycle) return;
    if (!cycleDraft.intakeSession.trim()) { setMsg({ type: "err", text: "Intake session is required." }); return; }
    if (!cycleDraft.officialPortalUrl.trim()) { setMsg({ type: "err", text: "Official portal URL is required." }); return; }
    setMsg(null);
    startTransition(async () => {
      const res = await updateAdmissionCycleAction({
        id: editingCycle.id,
        intakeSession: cycleDraft.intakeSession.trim(),
        opensAt: cycleDraft.opensAt ? new Date(cycleDraft.opensAt).toISOString() : null,
        closesAt: cycleDraft.closesAt ? new Date(cycleDraft.closesAt).toISOString() : null,
        entryTestDate: cycleDraft.entryTestDate ? new Date(cycleDraft.entryTestDate).toISOString() : null,
        officialPortalUrl: cycleDraft.officialPortalUrl.trim(),
        isOfficialVerified: cycleDraft.isOfficialVerified,
      });
      if (!res.ok) { setMsg({ type: "err", text: res.error || "Save failed." }); return; }
      setMsg({ type: "ok", text: res.message || "Saved to DB ✓" });
      setEditingCycle((prev) => prev ? { ...prev, ...cycleDraft, opensAt: cycleDraft.opensAt ? new Date(cycleDraft.opensAt).toISOString() : null, closesAt: cycleDraft.closesAt ? new Date(cycleDraft.closesAt).toISOString() : null, entryTestDate: cycleDraft.entryTestDate ? new Date(cycleDraft.entryTestDate).toISOString() : null, lastVerifiedAt: new Date().toISOString() } : prev);
    });
  }

  function saveTest() {
    if (!editingTest) return;
    if (!testDraft.sessionLabel.trim()) { setMsg({ type: "err", text: "Session label is required." }); return; }
    if (!testDraft.officialUrl.trim()) { setMsg({ type: "err", text: "Official URL is required." }); return; }
    setMsg(null);
    startTransition(async () => {
      const res = await updateEntranceTestAction({
        id: editingTest.id,
        sessionLabel: testDraft.sessionLabel.trim(),
        registrationClosesAt: testDraft.registrationClosesAt ? new Date(testDraft.registrationClosesAt).toISOString() : null,
        testDate: testDraft.testDate ? new Date(testDraft.testDate).toISOString() : null,
        officialUrl: testDraft.officialUrl.trim(),
        isOfficialVerified: testDraft.isOfficialVerified,
      });
      if (!res.ok) { setMsg({ type: "err", text: res.error || "Save failed." }); return; }
      setMsg({ type: "ok", text: res.message || "Saved to DB ✓" });
      setEditingTest((prev) => prev ? { ...prev, ...testDraft, registrationClosesAt: testDraft.registrationClosesAt ? new Date(testDraft.registrationClosesAt).toISOString() : null, testDate: testDraft.testDate ? new Date(testDraft.testDate).toISOString() : null, lastVerifiedAt: new Date().toISOString() } : prev);
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 2</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">Official Deadlines &amp; Cycle Verifier</h2>
          <p className="mt-1 text-sm text-body">Verify intake cycles and entrance test schedules. Saving stamps <span className="font-mono">lastVerifiedAt</span> and revalidates <span className="font-mono">/deadlines</span>.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["ALL", "VERIFIED", "AWAITING"] as const).map((f) => (
            <button key={f} type="button" onClick={() => setFilter(f)} className={cn("rounded-full border px-3 py-2 text-[11px] font-semibold transition-colors", filter === f ? "border-[var(--accent)] bg-[var(--accent)] text-white dark:border-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]" : "border-[var(--border-hairline)] bg-white/70 text-body dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]")}>
              {f === "ALL" ? "All" : f === "VERIFIED" ? "Verified" : "Awaiting Notice"}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[20px] border border-[var(--border-hairline)] bg-white/70 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
        <label className="block">
          <span className="field-label">Search institute / test / session</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ETEA, KMU-CAT, UET, Fall 2026..." className="field-input pl-9" />
          </div>
        </label>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold tracking-[-0.02em] text-ink">Entrance Test Schedules</h3>
          <span className="font-mono text-[10px] text-body tabular-nums">{filteredTests.length} shown</span>
        </div>
        <div className="overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white/70 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Test</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Session</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Registration Closes</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Test Date</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Status</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Last Verified</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 text-right dark:border-[var(--border-hairline)]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests.map((t) => (
                  <tr key={t.id} className="text-[12px] text-ink hover:bg-[var(--text-ink)]/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                      <div className="font-semibold">{t.title}</div>
                      <div className="mt-0.5 text-[10px] text-body">{t.testCode} · {t.conductingBody}</div>
                    </td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">{t.sessionLabel}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums dark:border-[var(--border-hairline)]">{fmtDate(t.registrationClosesAt)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums dark:border-[var(--border-hairline)]">{fmtDate(t.testDate)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]"><StatusPill ok={t.isOfficialVerified} label={t.isOfficialVerified ? "Verified" : "Awaiting notice"} /></td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums text-body dark:border-[var(--border-hairline)]">{fmtDate(t.lastVerifiedAt)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 text-right align-top dark:border-[var(--border-hairline)]">
                      <button type="button" onClick={() => openTest(t)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-[var(--text-ink)]/[0.03] dark:border-[var(--border-hairline)] dark:hover:bg-white/[0.04]"><Pencil className="h-3 w-3" strokeWidth={1.8} /> Edit</button>
                    </td>
                  </tr>
                ))}
                {filteredTests.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-sm text-body">No test schedules match.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold tracking-[-0.02em] text-ink">Admission Cycles (30 Institutes)</h3>
          <span className="font-mono text-[10px] text-body tabular-nums">{filteredCycles.length} shown</span>
        </div>
        <div className="overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white/70 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Institute</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Intake Session</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Opens</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Closes</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Entry Test</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Status</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Last Verified</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 text-right dark:border-[var(--border-hairline)]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCycles.map((c) => (
                  <tr key={c.id} className="text-[12px] text-ink hover:bg-[var(--text-ink)]/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                      <div className="font-semibold">{c.instituteName}</div>
                      <div className="mt-0.5 text-[10px] text-body">{c.instituteDistrict} · {c.offersSpringIntake ? "Spring + Fall" : "Fall only"}</div>
                    </td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">{c.intakeSession}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums dark:border-[var(--border-hairline)]">{fmtDate(c.opensAt)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums dark:border-[var(--border-hairline)]">{fmtDate(c.closesAt)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums dark:border-[var(--border-hairline)]">{fmtDate(c.entryTestDate)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]"><StatusPill ok={c.isOfficialVerified} label={c.isOfficialVerified ? "Verified" : "Awaiting notice"} /></td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums text-body dark:border-[var(--border-hairline)]">{fmtDate(c.lastVerifiedAt)}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 text-right align-top dark:border-[var(--border-hairline)]">
                      <button type="button" onClick={() => openCycle(c)} className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-hairline)] px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-[var(--text-ink)]/[0.03] dark:border-[var(--border-hairline)] dark:hover:bg-white/[0.04]"><Pencil className="h-3 w-3" strokeWidth={1.8} /> Edit</button>
                    </td>
                  </tr>
                ))}
                {filteredCycles.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-sm text-body">No admission cycles match.</td></tr> : null}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {editingCycle ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[var(--bg-canvas)]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Edit admission cycle">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">Edit Admission Cycle</p>
                <h3 className="mt-1 text-lg font-bold tracking-[-0.02em] text-ink">{editingCycle.instituteName}</h3>
                <p className="mt-1 text-[12px] text-body">{editingCycle.instituteDistrict} · Typical: {editingCycle.typicalAnnualWindow}</p>
              </div>
              <button type="button" onClick={() => setEditingCycle(null)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-body hover:text-ink dark:border-[var(--border-hairline)]"><X className="h-4 w-4" strokeWidth={1.8} /></button>
            </div>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="field-label">Intake session</span><input value={cycleDraft.intakeSession} onChange={(e) => setCycleDraft((d) => ({ ...d, intakeSession: e.target.value }))} className="field-input mt-1.5" placeholder="Spring 2027 / Fall 2027" /></label>
              <label className="block"><span className="field-label">Opens at</span><input type="datetime-local" value={cycleDraft.opensAt} onChange={(e) => setCycleDraft((d) => ({ ...d, opensAt: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Closes at</span><input type="datetime-local" value={cycleDraft.closesAt} onChange={(e) => setCycleDraft((d) => ({ ...d, closesAt: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Entry test date</span><input type="datetime-local" value={cycleDraft.entryTestDate} onChange={(e) => setCycleDraft((d) => ({ ...d, entryTestDate: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Official portal URL</span><input value={cycleDraft.officialPortalUrl} onChange={(e) => setCycleDraft((d) => ({ ...d, officialPortalUrl: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--border-hairline)] bg-white/70 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/50">
                <div>
                  <p className="text-[13px] font-semibold text-ink">Officially verified</p>
                  <p className="mt-0.5 text-[11px] text-body">Mark true only when confirmed from the official notice/portal.</p>
                </div>
                <input type="checkbox" checked={cycleDraft.isOfficialVerified} onChange={(e) => setCycleDraft((d) => ({ ...d, isOfficialVerified: e.target.checked }))} className="h-4 w-4 accent-[var(--accent)]" />
              </label>

              {msg ? <div className={cn("rounded-[12px] border px-3 py-2.5 text-[12px]", msg.type === "ok" ? "border-[var(--accent)]/20 bg-[var(--bg-surface)] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)] dark:text-[var(--accent)]" : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F] dark:border-[#F87171]/20 dark:bg-[#2A1616] dark:text-[#FCA5A5]")}>{msg.text}</div> : null}

              <div className="flex items-center gap-2 pt-2">
                <button type="button" onClick={saveCycle} disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] disabled:opacity-60 dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">{pending ? "Saving..." : "Save to DB"}</button>
                <button type="button" onClick={() => setEditingCycle(null)} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-5 py-3 text-sm font-semibold text-ink dark:border-[var(--border-hairline)]">Close</button>
              </div>
              <p className="text-[10px] leading-relaxed text-body">On save: updates cycle, stamps <span className="font-mono">lastVerifiedAt</span>, and revalidates <span className="font-mono">/deadlines</span>.</p>
            </div>
          </div>
        </div>
      ) : null}

      {editingTest ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[var(--bg-canvas)]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true" aria-label="Edit entrance test">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-2xl dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">Edit Entrance Test</p>
                <h3 className="mt-1 text-lg font-bold tracking-[-0.02em] text-ink">{editingTest.title}</h3>
                <p className="mt-1 text-[12px] text-body">{editingTest.testCode} · {editingTest.conductingBody}</p>
              </div>
              <button type="button" onClick={() => setEditingTest(null)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-body hover:text-ink dark:border-[var(--border-hairline)]"><X className="h-4 w-4" strokeWidth={1.8} /></button>
            </div>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="field-label">Session label</span><input value={testDraft.sessionLabel} onChange={(e) => setTestDraft((d) => ({ ...d, sessionLabel: e.target.value }))} className="field-input mt-1.5" placeholder="2026 Cycle / Spring 2027" /></label>
              <label className="block"><span className="field-label">Registration closes at</span><input type="datetime-local" value={testDraft.registrationClosesAt} onChange={(e) => setTestDraft((d) => ({ ...d, registrationClosesAt: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Test date</span><input type="datetime-local" value={testDraft.testDate} onChange={(e) => setTestDraft((d) => ({ ...d, testDate: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Official URL</span><input value={testDraft.officialUrl} onChange={(e) => setTestDraft((d) => ({ ...d, officialUrl: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="flex items-center justify-between gap-3 rounded-[14px] border border-[var(--border-hairline)] bg-white/70 p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/50">
                <div>
                  <p className="text-[13px] font-semibold text-ink">Officially verified</p>
                  <p className="mt-0.5 text-[11px] text-body">Mark true only when confirmed from the official notice/portal.</p>
                </div>
                <input type="checkbox" checked={testDraft.isOfficialVerified} onChange={(e) => setTestDraft((d) => ({ ...d, isOfficialVerified: e.target.checked }))} className="h-4 w-4 accent-[var(--accent)]" />
              </label>

              {msg ? <div className={cn("rounded-[12px] border px-3 py-2.5 text-[12px]", msg.type === "ok" ? "border-[var(--accent)]/20 bg-[var(--bg-surface)] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)] dark:text-[var(--accent)]" : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F] dark:border-[#F87171]/20 dark:bg-[#2A1616] dark:text-[#FCA5A5]")}>{msg.text}</div> : null}

              <div className="flex items-center gap-2 pt-2">
                <button type="button" onClick={saveTest} disabled={pending} className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] disabled:opacity-60 dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">{pending ? "Saving..." : "Save to DB"}</button>
                <button type="button" onClick={() => setEditingTest(null)} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] px-5 py-3 text-sm font-semibold text-ink dark:border-[var(--border-hairline)]">Close</button>
              </div>
              <p className="text-[10px] leading-relaxed text-body">On save: updates schedule, stamps <span className="font-mono">lastVerifiedAt</span>, and revalidates <span className="font-mono">/deadlines</span>.</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function AlertsTab({ rows }: { rows: AdminAlertRow[] }) {
  const [query, setQuery] = useState("");
  const [contactType, setContactType] = useState<"ALL" | "EMAIL" | "WHATSAPP">("ALL");
  const [institute, setInstitute] = useState("ALL");

  const institutes = useMemo(() => ["ALL", ...Array.from(new Set(rows.map((r) => r.instituteName))).sort((a, b) => a.localeCompare(b))], [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (contactType !== "ALL" && r.contactType !== contactType) return false;
      if (institute !== "ALL" && r.instituteName !== institute) return false;
      if (q) {
        const hay = `${r.instituteName} ${r.instituteSlug} ${r.intakeSession} ${r.contactType} ${r.contactValue}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [rows, contactType, institute, query]);

  const groupedCounts = useMemo(() => {
    const map = new Map<string, { instituteName: string; total: number; email: number; whatsapp: number }>();
    for (const r of filtered) {
      const key = r.instituteName;
      const prev = map.get(key) ?? { instituteName: r.instituteName, total: 0, email: 0, whatsapp: 0 };
      prev.total += 1;
      if (r.contactType === "EMAIL") prev.email += 1;
      if (r.contactType === "WHATSAPP") prev.whatsapp += 1;
      map.set(key, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total || a.instituteName.localeCompare(b.instituteName));
  }, [filtered]);

  function exportCsv() {
    const header = ["Institute", "Institute Slug", "Intake Session", "Contact Type", "Contact Value", "Created At (ISO)"];
    const data = filtered.map((r) => [r.instituteName, r.instituteSlug, r.intakeSession, r.contactType, r.contactValue, r.createdAt ?? ""]);
    downloadCsv(`xmerit-deadline-alerts-${new Date().toISOString().slice(0, 10)}.csv`, [header, ...data]);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 3</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">Student Deadline Alerts</h2>
          <p className="mt-1 text-sm text-body">“Notify me when open” subscriptions from the database, grouped by institute and contact type.</p>
        </div>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">
          <Download className="h-4 w-4" strokeWidth={1.8} />
          Export CSV
        </button>
      </div>

      <div className="grid gap-3 rounded-[20px] border border-[var(--border-hairline)] bg-white/70 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] md:grid-cols-[1fr_220px_220px]">
        <label className="block">
          <span className="field-label">Search alerts</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Institute, contact, session..." className="field-input pl-9" />
          </div>
        </label>
        <label className="block">
          <span className="field-label">Contact type</span>
          <select value={contactType} onChange={(e) => setContactType(e.target.value as "ALL" | "EMAIL" | "WHATSAPP")} className="field-input mt-1.5">
            <option value="ALL">All (Email + WhatsApp)</option>
            <option value="EMAIL">Email</option>
            <option value="WHATSAPP">WhatsApp</option>
          </select>
        </label>
        <label className="block">
          <span className="field-label">Institute</span>
          <select value={institute} onChange={(e) => setInstitute(e.target.value)} className="field-input mt-1.5">
            {institutes.map((i) => <option key={i} value={i}>{i === "ALL" ? "All institutes" : i}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
        <div className="rounded-[20px] border border-[var(--border-hairline)] bg-white/70 p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold tracking-[-0.01em] text-ink">Subscribers per institute</h3>
            <span className="font-mono text-[10px] text-body tabular-nums">{groupedCounts.length} groups</span>
          </div>
          <div className="mt-3 space-y-2">
            {groupedCounts.length === 0 ? (
              <p className="text-[12px] text-body">No alerts yet.</p>
            ) : groupedCounts.map((g) => (
              <div key={g.instituteName} className="rounded-[12px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/50">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[12px] font-medium leading-snug text-ink">{g.instituteName}</p>
                  <span className="font-mono text-[12px] font-bold tabular-nums text-[var(--accent)] dark:text-[var(--accent)]">{g.total}</span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-body tabular-nums">Email {g.email} · WhatsApp {g.whatsapp}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-[20px] border border-[var(--border-hairline)] bg-white/70 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
          <div className="flex items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">
            <div>
              <h3 className="text-sm font-bold tracking-[-0.01em] text-ink">Alert subscriptions</h3>
              <p className="mt-0.5 text-[11px] text-body">CSV export sanitizes formula-triggering cells (`=`, `+`, `-`, `@`).</p>
            </div>
            <span className="font-mono text-[10px] text-body tabular-nums">{filtered.length} rows</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Institute</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Intake Session</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Contact Type</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Contact Value</th>
                  <th className="border-b border-[var(--border-hairline)] px-4 py-3 dark:border-[var(--border-hairline)]">Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="text-[12px] text-ink hover:bg-[var(--text-ink)]/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                      <div className="font-medium">{r.instituteName}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-body">{r.instituteSlug}</div>
                    </td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">{r.intakeSession}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top dark:border-[var(--border-hairline)]">
                      <span className={cn("inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold", r.contactType === "WHATSAPP" ? "border-[var(--accent)]/20 bg-[var(--bg-surface)] text-[var(--accent)] dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)] dark:text-[var(--accent)]" : "border-[var(--border-hairline)] text-body dark:border-[var(--border-hairline)]")}>
                        {r.contactType}
                      </span>
                    </td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums dark:border-[var(--border-hairline)]">{r.contactValue}</td>
                    <td className="border-b border-[var(--border-hairline)] px-4 py-3 align-top font-mono text-[11px] tabular-nums text-body dark:border-[var(--border-hairline)]">{fmtDate(r.createdAt)}</td>
                  </tr>
                ))}
                {filtered.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-body">No alert subscriptions found.</td></tr>
                ) : null}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
