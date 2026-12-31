"use client";

import {
  ArrowUpRight,
  Award,
  Bell,
  BookOpen,
  Building2,
  CalendarClock,
  Database,
  Download,
  FileText,
  GraduationCap,
  Loader2,
  Pencil,
  Plus,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";

import {
  bulkImportProgrammesAction,
  createInstituteAction,
  createProgrammeAction,
  deleteProgrammeAction,
  deleteScholarshipAction,
  pushLocalOverridesToDbAction,
  updateAdmissionCycleAction,
  updateEntranceTestAction,
  updateInstituteAction,
  updateProgrammeAction,
  upsertFscOverrideAction,
  upsertScholarshipAction,
} from "@/app/actions/admin";
import { AdminPastPapersTab } from "@/components/AdminPastPapersTab";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { cn, formatPkr } from "@/lib/format";
import type { PastPaperRecord } from "@/lib/types";

export interface AdminInstituteOption {
  id: string;
  name: string;
  shortName: string;
  district: string;
  sector: string;
  type: string;
}

export interface AdminInstituteRow {
  id: string;
  name: string;
  slug: string;
  shortName: string;
  type: "UNIVERSITY" | "COLLEGE";
  sector: "PUBLIC" | "PRIVATE" | "SEMI_GOVT";
  district: string;
  address: string;
  tagline: string;
  bestForFields: string[];
  hasHostel: boolean;
  applyUrl: string;
}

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
  matricWeight: number;
  interWeight: number;
  testWeight: number;
  latestClosingAggregate: number | null;
  latestMeritYear: number | null;
  latestMeritSession: string | null;
  latestMeritListNumber: number | null;
}

export interface AdminScholarshipRow {
  id: string;
  instituteId: string;
  instituteName: string;
  instituteSector: string;
  title: string;
  minFscPercentage: number | null;
  waiverPercentage: number;
  applicableGender: "ANY" | "FEMALE" | "MALE";
  isAutomaticMeritWaiver: boolean;
  conditions: string | null;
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

export interface AdminFscRow {
  id: string;
  collegeSlug: string;
  collegeName: string;
  collegeShortName: string;
  sector: string;
  district: string;
  biseBoard: string;
  groupSlug: string;
  groupName: string;
  shift: string;
  firstYearFee: number;
  secondYearFee: number;
  firstYearClosingMeritPercent: number | null;
  firstYearClosingMerit: string;
  acceptsSecondYearMigration: boolean;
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

type TabId = "institutes" | "programmes" | "scholarships" | "cycles" | "fsc" | "pastPapers" | "alerts";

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
  return new Intl.DateTimeFormat("en-PK", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Karachi",
  }).format(d);
}

function sanitizeCsvCell(value: unknown): string {
  let s = value == null ? "" : String(value);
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
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-[5px] border px-2.5 py-1 text-[10px] font-semibold",
        ok
          ? "border-[#DC2626]/25 bg-[#DC2626]/[0.07] text-[#DC2626] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]"
          : "border-[#E2E4E8] bg-transparent text-body dark:border-white/[0.12]",
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", ok ? "bg-[#DC2626]" : "bg-[#A1A1AA]")} />
      {label}
    </span>
  );
}

export function AdminConsole(props: {
  dbConfigured: boolean;
  dbStatus: "connected" | "fallback";
  syncedLabel: string;
  localOverridesActive?: boolean;
  stats: {
    institutes: number;
    programmes: number;
    scholarships: number;
    activeCycles: number;
    fscGroups: number;
    alerts: number;
    pastPapers: number;
  };
  institutes: AdminInstituteOption[];
  instituteRows: AdminInstituteRow[];
  programmes: AdminProgrammeRow[];
  scholarships: AdminScholarshipRow[];
  cycles: AdminCycleRow[];
  tests: AdminTestRow[];
  fscGroups: AdminFscRow[];
  alerts: AdminAlertRow[];
  pastPapers: PastPaperRecord[];
}) {
  const [tab, setTab] = useState<TabId>("institutes");
  const [bulkOpen, setBulkOpen] = useState(false);
  const [pushMsg, setPushMsg] = useState<string | null>(null);
  const [isPushing, startPush] = useTransition();

  async function handlePushOverrides() {
    startPush(async () => {
      const res = await pushLocalOverridesToDbAction();
      setPushMsg(res.message ?? res.error ?? null);
      if (res.ok) window.location.reload();
    });
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-ink dark:bg-[#111214]">
      <header className="sticky top-0 z-40 border-b border-[#E2E4E8] bg-[#FFFFFF]/92 dark:border-[#282C32] dark:bg-[#111214]/92">
        <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[12px] border border-[#DC2626]/20 bg-[#DC2626]/[0.08] text-[#DC2626] dark:border-[#DC2626]/20 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]">
                <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
              </div>
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">
                  xMerit Operations · {props.syncedLabel}
                </p>
                <h1 className="text-lg font-extrabold tracking-[-0.03em] text-ink sm:text-xl">
                  Admin Console
                </h1>
              </div>
              <span
                className={cn(
                  "ml-1 hidden rounded-[5px] border px-2.5 py-1 font-mono text-[10px] font-semibold sm:inline-flex",
                  props.dbStatus === "connected"
                    ? "border-[#DC2626]/25 bg-[#DC2626]/[0.07] text-[#DC2626] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]"
                    : "border-[#E2E4E8] bg-[#F4F5F7] text-[#374151] dark:border-[#2E3238] dark:bg-[#202328] dark:text-[#D1D5DB]",
                )}
              >
                {props.dbStatus === "connected"
                  ? "Live PostgreSQL"
                  : props.localOverridesActive
                    ? "Local Override Ledger Active"
                    : props.dbConfigured
                      ? "DB Fallback"
                      : "DB Not Configured"}
              </span>
              {props.localOverridesActive ? (
                <button type="button" onClick={handlePushOverrides} disabled={isPushing} className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#DC2626]/25 bg-[#DC2626]/[0.06] px-2.5 py-1.5 text-[10px] font-semibold text-[#DC2626] disabled:opacity-50 dark:text-[#EF4444]">
                  {isPushing ? <Loader2 className="h-3 w-3 animate-spin" /> : <Save className="h-3 w-3" />}
                  Push Local Edits to PostgreSQL
                </button>
              ) : null}
              {pushMsg ? <span className="text-[10px] text-body">{pushMsg}</span> : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="hidden items-center gap-2 rounded-[8px] border border-[#E2E4E8] bg-white px-3 py-2 dark:border-[#282C32] dark:bg-[#17191C] md:flex">
                <Database className="h-3.5 w-3.5 text-[#DC2626] dark:text-[#EF4444]" strokeWidth={1.8} />
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.institutes}</span> Inst
                </span>
                <span className="text-body/40">·</span>
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.programmes}</span> BS
                </span>
                <span className="text-body/40">·</span>
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.scholarships}</span> Aid
                </span>
                <span className="text-body/40">·</span>
                <span className="font-mono text-[10px] text-body tabular-nums">
                  <span className="font-semibold text-ink">{props.stats.fscGroups}</span> FSc
                </span>
              </div>
              <ThemeToggle />
              <button
                type="button"
                onClick={() => setBulkOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#DC2626]/25 bg-[#DC2626]/[0.06] px-3.5 py-2 text-[12px] font-semibold text-[#DC2626] transition-colors hover:bg-[#DC2626]/[0.1] dark:border-[#DC2626]/25 dark:bg-[#DC2626]/[0.1] dark:text-[#EF4444]"
              >
                <Plus className="h-3.5 w-3.5" strokeWidth={1.8} />
                Bulk Import JSON/CSV
              </button>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-[8px] border border-[#E2E4E8] bg-white px-3.5 py-2 text-[12px] font-semibold text-ink transition-colors hover:bg-[#09090B]/[0.03] dark:border-[#282C32] dark:bg-[#17191C] dark:hover:bg-[#1F2226]"
              >
                View Live Site
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.8} />
              </Link>
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar -mx-1 px-1">
            {([
              {
                id: "institutes" as const,
                label: "Institutes & Colleges",
                icon: Building2,
                count: props.stats.institutes,
              },
              {
                id: "programmes" as const,
                label: "BS Programmes & Merits",
                icon: GraduationCap,
                count: props.stats.programmes,
              },
              {
                id: "scholarships" as const,
                label: "Scholarships & Waivers",
                icon: Award,
                count: props.stats.scholarships,
              },
              {
                id: "cycles" as const,
                label: "Deadlines & Tests",
                icon: CalendarClock,
                count: props.stats.activeCycles + props.tests.length,
              },
              {
                id: "fsc" as const,
                label: "FSc Colleges & Fees",
                icon: BookOpen,
                count: props.stats.fscGroups,
              },
              {
                id: "pastPapers" as const,
                label: "Past Papers",
                icon: FileText,
                count: props.stats.pastPapers,
              },
              {
                id: "alerts" as const,
                label: "Student Alerts",
                icon: Bell,
                count: props.stats.alerts,
              },
            ]).map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-[8px] border px-3.5 py-2 text-[12px] font-semibold transition-colors",
                    active
                      ? "border-[#DC2626] bg-[#DC2626] text-white dark:border-[#DC2626] dark:bg-[#DC2626] dark:text-white"
                      : "border-[#E2E4E8] bg-white text-body hover:text-ink dark:border-[#282C32] dark:bg-[#17191C] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{t.label}</span>
                  <span className={cn("font-mono text-[10px] tabular-nums", active ? "opacity-85" : "opacity-70")}>
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 lg:px-8">
        {props.dbStatus !== "connected" ? (
          <div className={cn("mb-4 rounded-[10px] border px-4 py-3 text-[12px] leading-relaxed", props.localOverridesActive ? "border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] dark:border-[#78350F] dark:bg-[#451A03]/30 dark:text-[#FCD34D]" : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]")}>
            <span className="font-semibold">{props.localOverridesActive ? "Local override ledger mode." : "Read-only fallback mode."}</span>{" "}
            {props.dbConfigured
              ? "Database is configured but could not be reached right now."
              : "DATABASE_URL is not configured."}{" "}
            {props.localOverridesActive
              ? "Edits are being saved to data/admin-overrides.json and merged into the live site locally. Push to PostgreSQL when DB is connected."
              : "The console is showing snapshot/seed data; save actions require a live PostgreSQL connection or local dev fallback."}
          </div>
        ) : null}

        {tab === "institutes" ? <InstitutesTab rows={props.instituteRows} programmeRows={props.programmes} scholarshipRows={props.scholarships} cycleRows={props.cycles} fscRows={props.fscGroups} onFilterProgrammes={(id) => { (window as any).__adminFilterInstitute = id; setTab("programmes"); }} /> : null}
        {tab === "programmes" ? <ProgrammesTab rows={props.programmes} institutes={props.institutes} /> : null}
        {tab === "scholarships" ? <ScholarshipsTab rows={props.scholarships} institutes={props.institutes} /> : null}
        {tab === "cycles" ? <CyclesTab cycles={props.cycles} tests={props.tests} /> : null}
        {tab === "fsc" ? <FscTab rows={props.fscGroups} /> : null}
        {tab === "pastPapers" ? (
          <AdminPastPapersTab rows={props.pastPapers} institutes={props.institutes} />
        ) : null}
        {tab === "alerts" ? <AlertsTab rows={props.alerts} /> : null}
      </main>

      {bulkOpen ? <BulkImportDrawer onClose={() => setBulkOpen(false)} /> : null}
    </div>
  );
}



function parseCsv(text: string): Record<string, string>[] {
  const lines = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n").split("\n").filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];
  const parseLine = (line: string): string[] => {
    const out: string[] = [];
    let cur = "";
    let inQ = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQ) {
        if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
        else if (ch === '"') { inQ = false; }
        else { cur += ch; }
      } else {
        if (ch === '"') inQ = true;
        else if (ch === ",") { out.push(cur.trim()); cur = ""; }
        else cur += ch;
      }
    }
    out.push(cur.trim());
    return out;
  };
  const headers = parseLine(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((line) => {
    const cols = parseLine(line);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => { row[h] = cols[i] ?? ""; });
    return row;
  });
}

function coerceProgrammeRow(raw: Record<string, unknown>) {
  const num = (v: unknown) => {
    if (v === null || v === undefined || v === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };
  const arr = (v: unknown) => {
    if (Array.isArray(v)) return v.map(String).map((s) => s.trim()).filter(Boolean);
    if (typeof v === "string") return v.split(/[|;,]/).map((s) => s.trim()).filter(Boolean);
    return [];
  };
  return {
    instituteId: typeof raw.instituteId === "string" ? raw.instituteId : undefined,
    instituteSlug: typeof raw.instituteSlug === "string" ? raw.instituteSlug : undefined,
    name: String(raw.name ?? "").trim(),
    category: String(raw.category ?? "").trim(),
    minInterPercentage: num(raw.minInterPercentage) ?? 0,
    requiredGroup: arr(raw.requiredGroup),
    semesterFee: Math.round(num(raw.semesterFee) ?? 0),
    admissionFee: Math.round(num(raw.admissionFee) ?? 0),
    matricWeight: num(raw.matricWeight) ?? 0,
    interWeight: num(raw.interWeight) ?? 0,
    testWeight: num(raw.testWeight) ?? 0,
    acceptedTests: arr(raw.acceptedTests),
    durationYears: num(raw.durationYears) ?? 4,
    closingAggregate: raw.closingAggregate === "" || raw.closingAggregate === null || raw.closingAggregate === undefined ? null : (num(raw.closingAggregate) ?? null),
  };
}

function BulkImportDrawer({ onClose }: { onClose: () => void }) {
  const [raw, setRaw] = useState("");
  const [mode, setMode] = useState<"json" | "csv">("json");
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string; errors?: string[] } | null>(null);
  const [pending, startTransition] = useTransition();
  const [workspaceRow, setWorkspaceRow] = useState<AdminInstituteRow | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"programmes"|"fsc"|"scholarships"|"info">("programmes");
  const [previewCount, setPreviewCount] = useState<number | null>(null);

  function parseInput(): unknown[] | null {
    try {
      if (mode === "json") {
        const parsed = JSON.parse(raw);
        const rows = Array.isArray(parsed) ? parsed : (Array.isArray(parsed?.programmes) ? parsed.programmes : Array.isArray(parsed?.programs) ? parsed.programs : null);
        if (!rows) { setMsg({ type: "err", text: "JSON must be an array (or {programmes:[...]})." }); return null; }
        return rows as unknown[];
      } else {
        const rows = parseCsv(raw);
        if (rows.length === 0) { setMsg({ type: "err", text: "CSV must have a header row and at least one data row." }); return null; }
        return rows.map((r) => coerceProgrammeRow(r as unknown as Record<string, unknown>));
      }
    } catch (e) {
      setMsg({ type: "err", text: `Parse error: ${e instanceof Error ? e.message : "invalid input"}` });
      return null;
    }
  }

  function handlePreview() {
    setMsg(null);
    const rows = parseInput();
    if (!rows) return;
    setPreviewCount(rows.length);
    setMsg({ type: "ok", text: `Parsed ${rows.length} row(s). Ready to import.` });
  }

  function handleImport() {
    setMsg(null);
    const rows = parseInput();
    if (!rows) return;
    const normalized = mode === "json" ? rows.map((r) => coerceProgrammeRow(r as Record<string, unknown>)) : rows;
    startTransition(async () => {
      const res = await bulkImportProgrammesAction(normalized);
      if (res.ok) {
        setMsg({ type: "ok", text: res.message ?? `Imported ${res.created ?? 0} rows.`, errors: res.errors });
        setPreviewCount(null);
      } else {
        setMsg({ type: "err", text: res.error ?? "Import failed.", errors: res.errors });
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="h-full w-full max-w-2xl overflow-y-auto border-l border-[#E2E4E8] bg-white p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">Bulk Import</p>
            <h3 className="mt-1 text-lg font-extrabold tracking-[-0.02em] text-ink">Import JSON / CSV Programmes</h3>
            <p className="mt-1 text-[12px] leading-relaxed text-body">Paste JSON array or CSV (header row) of programmes. Required: instituteId or instituteSlug, name, category, minInterPercentage, requiredGroup, semesterFee, admissionFee, matricWeight, interWeight, testWeight, acceptedTests. Optional: durationYears, closingAggregate.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-[8px] border border-[#E2E4E8] p-2 text-body hover:text-ink dark:border-[#282C32]"><X className="h-4 w-4" /></button>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <button type="button" onClick={() => setMode("json")} className={cn("rounded-[8px] border px-3 py-1.5 text-[12px] font-semibold", mode === "json" ? "border-[#DC2626] bg-[#DC2626] text-white" : "border-[#E2E4E8] text-body dark:border-[#282C32]")}>JSON</button>
          <button type="button" onClick={() => setMode("csv")} className={cn("rounded-[8px] border px-3 py-1.5 text-[12px] font-semibold", mode === "csv" ? "border-[#DC2626] bg-[#DC2626] text-white" : "border-[#E2E4E8] text-body dark:border-[#282C32]")}>CSV</button>
          {previewCount !== null ? <span className="ml-auto font-mono text-[11px] text-body">{previewCount} row(s) parsed</span> : null}
        </div>

        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          className="field-input mt-4 min-h-[320px] font-mono text-[11px]"
          placeholder={mode === "json"
            ? '[{"instituteSlug":"uet-peshawar","name":"BS Example","category":"CS & IT","minInterPercentage":50,"requiredGroup":["Pre-Engineering","ICS"],"semesterFee":85000,"admissionFee":15000,"matricWeight":10,"interWeight":40,"testWeight":50,"acceptedTests":["ETEA"],"durationYears":4,"closingAggregate":72.5}]'
            : 'instituteSlug,name,category,minInterPercentage,requiredGroup,semesterFee,admissionFee,matricWeight,interWeight,testWeight,acceptedTests,durationYears,closingAggregate\nuet-peshawar,BS Example,CS & IT,50,Pre-Engineering|ICS,85000,15000,10,40,50,ETEA,4,72.5'}
        />

        {msg ? (
          <div className={cn("mt-4 rounded-[10px] border px-4 py-3 text-[12px]", msg.type === "ok" ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] dark:border-[#14532D] dark:bg-[#052e16]/40 dark:text-[#86EFAC]" : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]")}>
            <p>{msg.text}</p>
            {msg.errors && msg.errors.length > 0 ? (
              <ul className="mt-2 list-disc pl-5 font-mono text-[10px]">
                {msg.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            ) : null}
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-end gap-2">
          <button type="button" onClick={handlePreview} className="rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2 text-[12px] font-semibold text-ink dark:border-[#282C32] dark:bg-[#111214]">Validate / Preview</button>
          <button type="button" disabled={pending} onClick={handleImport} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60">
            {pending ? "Importing..." : "Import to PostgreSQL"}
          </button>
        </div>
      </div>
    </div>
  );
}

function InstituteWorkspace({
  row,
  programmeRows,
  scholarshipRows,
  cycleRows,
  fscRows,
  initialTab,
  onClose,
  onFilterProgrammes,
}: {
  row: AdminInstituteRow;
  programmeRows: AdminProgrammeRow[];
  scholarshipRows: AdminScholarshipRow[];
  cycleRows: AdminCycleRow[];
  fscRows: AdminFscRow[];
  initialTab: "programmes" | "fsc" | "scholarships" | "info";
  onClose: () => void;
  onFilterProgrammes: (id: string) => void;
}) {
  const [tab, setTab] = useState(initialTab);
  const [localPrograms, setLocalPrograms] = useState(() => programmeRows.filter((p) => p.instituteId === row.id));
  const [localScholarships, setLocalScholarships] = useState(() => scholarshipRows.filter((s) => s.instituteId === row.id));
  const [localCycles, setLocalCycles] = useState(() => cycleRows.filter((c) => c.instituteId === row.id));
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const [instDraft, setInstDraft] = useState({
    name: row.name,
    sector: row.sector,
    district: row.district,
    hasHostel: row.hasHostel,
    bestForFields: row.bestForFields.join(", "),
    applyUrl: row.applyUrl,
  });

  const [newProg, setNewProg] = useState({
    name: "",
    category: "CS & IT" as "CS & IT" | "Engineering" | "Business" | "General Sciences",
    semesterFee: 0,
    admissionFee: 0,
    minInterPercentage: 60,
    matricWeight: 10,
    interWeight: 40,
    testWeight: 50,
    closingAggregate: "" as string,
  });

  const [newSch, setNewSch] = useState({
    title: "",
    waiverPercentage: 25,
    minFscPercentage: "" as string,
    applicableGender: "ANY" as "ANY" | "FEMALE" | "MALE",
    isAutomaticMeritWaiver: false,
    conditions: "",
  });

  const matchingFsc = useMemo(() => {
    // match by slug prefix or name tokens
    const token = row.slug.toLowerCase().replace(/-fsc$/, "");
    return fscRows.filter((f) => f.collegeSlug === token || f.collegeSlug.startsWith(token) || token.startsWith(f.collegeSlug) || f.collegeName.toLowerCase().includes(row.shortName.toLowerCase()) || row.name.toLowerCase().includes(f.collegeShortName.toLowerCase().replace(" (fsc)", "")));
  }, [fscRows, row.slug, row.shortName, row.name]);

  function updateProgramLocal(id: string, patch: Partial<AdminProgrammeRow>) {
    setLocalPrograms((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  }

  function saveProgram(p: AdminProgrammeRow) {
    startTransition(async () => {
      const res = await updateProgrammeAction({
        id: p.id,
        name: p.name,
        category: p.category as any,
        semesterFee: Math.round(Number(p.semesterFee)) || 0,
        admissionFee: Math.round(Number(p.admissionFee)) || 0,
        minInterPercentage: Number(p.minInterPercentage) || 0,
        matricWeight: Number(p.matricWeight) || 0,
        interWeight: Number(p.interWeight) || 0,
        testWeight: Number(p.testWeight) || 0,
        closingAggregate: p.latestClosingAggregate == null || p.latestClosingAggregate === ("" as any) ? null : Number(p.latestClosingAggregate),
      });
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function deleteProgram(id: string) {
    if (!confirm("Delete this programme?")) return;
    startTransition(async () => {
      const res = await deleteProgrammeAction({ id });
      if (res.ok) setLocalPrograms((prev) => prev.filter((p) => p.id !== id));
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function addProgram() {
    startTransition(async () => {
      const res = await createProgrammeAction({
        instituteId: row.id,
        name: newProg.name.trim(),
        category: newProg.category,
        minInterPercentage: Number(newProg.minInterPercentage),
        requiredGroup: ["Pre-Medical", "Pre-Engineering", "ICS"],
        semesterFee: Math.round(Number(newProg.semesterFee)),
        admissionFee: Math.round(Number(newProg.admissionFee)),
        matricWeight: Number(newProg.matricWeight),
        interWeight: Number(newProg.interWeight),
        testWeight: Number(newProg.testWeight),
        acceptedTests: row.type === "COLLEGE" ? ["None - Direct FSc Merit"] : ["ETEA"],
        durationYears: 4,
        closingAggregate: newProg.closingAggregate === "" ? null : Number(newProg.closingAggregate),
      });
      if (res.ok && res.id) {
        setLocalPrograms((prev) => [...prev, {
          id: res.id!,
          name: newProg.name.trim(),
          category: newProg.category,
          instituteId: row.id,
          instituteName: row.name,
          instituteSlug: row.slug,
          instituteDistrict: row.district,
          instituteSector: row.sector,
          instituteType: row.type,
          semesterFee: Math.round(Number(newProg.semesterFee)),
          admissionFee: Math.round(Number(newProg.admissionFee)),
          minInterPercentage: Number(newProg.minInterPercentage),
          matricWeight: Number(newProg.matricWeight),
          interWeight: Number(newProg.interWeight),
          testWeight: Number(newProg.testWeight),
          latestClosingAggregate: newProg.closingAggregate === "" ? null : Number(newProg.closingAggregate),
          latestMeritYear: null, latestMeritSession: null, latestMeritListNumber: null,
        }]);
        setNewProg({ name: "", category: "CS & IT", semesterFee: 0, admissionFee: 0, minInterPercentage: 60, matricWeight: 10, interWeight: 40, testWeight: 50, closingAggregate: "" });
      }
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function saveInstitute() {
    startTransition(async () => {
      const res = await updateInstituteAction({
        id: row.id,
        name: instDraft.name.trim(),
        sector: instDraft.sector,
        district: instDraft.district.trim(),
        hasHostel: instDraft.hasHostel,
        bestForFields: instDraft.bestForFields.split(",").map((x) => x.trim()).filter(Boolean),
        applyUrl: instDraft.applyUrl.trim(),
      });
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function saveCycle(c: AdminCycleRow) {
    startTransition(async () => {
      const res = await updateAdmissionCycleAction({
        id: c.id,
        intakeSession: c.intakeSession,
        opensAt: c.opensAt ?? null,
        closesAt: c.closesAt ?? null,
        entryTestDate: c.entryTestDate ?? null,
        officialPortalUrl: c.officialPortalUrl,
        isOfficialVerified: c.isOfficialVerified,
      });
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function saveScholarship(s: AdminScholarshipRow) {
    startTransition(async () => {
      const res = await upsertScholarshipAction({
        id: s.id,
        instituteId: row.id,
        title: s.title,
        minFscPercentage: s.minFscPercentage,
        waiverPercentage: s.waiverPercentage,
        applicableGender: s.applicableGender,
        isAutomaticMeritWaiver: s.isAutomaticMeritWaiver,
        conditions: s.conditions,
      });
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function addScholarship() {
    startTransition(async () => {
      const res = await upsertScholarshipAction({
        instituteId: row.id,
        title: newSch.title.trim(),
        minFscPercentage: newSch.minFscPercentage === "" ? null : Number(newSch.minFscPercentage),
        waiverPercentage: Number(newSch.waiverPercentage),
        applicableGender: newSch.applicableGender,
        isAutomaticMeritWaiver: newSch.isAutomaticMeritWaiver,
        conditions: newSch.conditions.trim() || null,
      });
      if (res.ok && res.id) {
        setLocalScholarships((prev) => [...prev, { id: res.id!, instituteId: row.id, instituteName: row.name, instituteSector: row.sector, title: newSch.title.trim(), minFscPercentage: newSch.minFscPercentage === "" ? null : Number(newSch.minFscPercentage), waiverPercentage: Number(newSch.waiverPercentage), applicableGender: newSch.applicableGender, isAutomaticMeritWaiver: newSch.isAutomaticMeritWaiver, conditions: newSch.conditions.trim() || null }]);
        setNewSch({ title: "", waiverPercentage: 25, minFscPercentage: "", applicableGender: "ANY", isAutomaticMeritWaiver: false, conditions: "" });
      }
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  function saveFsc(r: AdminFscRow) {
    startTransition(async () => {
      const res = await upsertFscOverrideAction({
        collegeSlug: r.collegeSlug,
        groupSlug: r.groupSlug,
        firstYearFee: Math.round(Number(r.firstYearFee)),
        secondYearFee: Math.round(Number(r.secondYearFee)),
        firstYearClosingMeritPercent: r.firstYearClosingMeritPercent,
        firstYearClosingMerit: r.firstYearClosingMerit,
        acceptsSecondYearMigration: r.acceptsSecondYearMigration,
      });
      setMsg({ type: res.ok ? "ok" : "err", text: res.message ?? res.error ?? "Done" });
    });
  }

  const [localFsc, setLocalFsc] = useState<AdminFscRow[]>(() => matchingFsc);
  useEffect(() => { setLocalFsc(matchingFsc); }, [matchingFsc]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
      <div className="h-full w-full max-w-6xl overflow-y-auto border-l border-[#E2E4E8] bg-white shadow-2xl dark:border-[#282C32] dark:bg-[#141618]">
        <div className="sticky top-0 z-10 border-b border-[#E2E4E8] bg-white/95 px-5 py-4 backdrop-blur dark:border-[#282C32] dark:bg-[#141618]/95">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">Institute Workspace</p>
              <h3 className="mt-1 text-xl font-extrabold tracking-[-0.02em] text-ink">{row.name}</h3>
              <p className="mt-1 font-mono text-[10px] text-body">{row.slug} · {row.district} · {row.sector} · {row.type}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => onFilterProgrammes(row.id)} className="rounded-[8px] border border-[#E2E4E8] px-3 py-2 text-[11px] font-semibold text-ink hover:bg-[#FAFAFA] dark:border-[#282C32]">Filter in Full Table →</button>
              <a href={`/institutes/${row.slug}`} target="_blank" rel="noreferrer" className="rounded-[8px] border border-[#E2E4E8] px-3 py-2 text-[11px] font-semibold text-ink hover:bg-[#FAFAFA] dark:border-[#282C32]">View Public Page ↗</a>
              <button type="button" onClick={onClose} className="rounded-[8px] border border-[#E2E4E8] p-2 text-body hover:text-ink dark:border-[#282C32]"><X className="h-4 w-4" /></button>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {([
              ["programmes", `BS Departments & Fees (${localPrograms.length})`],
              ["fsc", `FSc Groups & Annual Fees (${localFsc.length})`],
              ["scholarships", `Scholarships & Waivers (${localScholarships.length})`],
              ["info", "Institute Info & Admission Cycle"],
            ] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={cn("rounded-[8px] px-3 py-2 text-[11px] font-semibold", tab === id ? "bg-[#DC2626] text-white" : "border border-[#E2E4E8] bg-white text-ink dark:border-[#282C32] dark:bg-[#17191C]")}>{label}</button>
            ))}
          </div>
          {msg ? <div className={cn("mt-3 rounded-[8px] border px-3 py-2 text-[11px]", msg.type === "ok" ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] dark:border-[#14532D] dark:bg-[#052e16]/30 dark:text-[#86EFAC]" : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]")}>{msg.text}</div> : null}
        </div>

        <div className="p-5 space-y-4">
          {tab === "programmes" ? (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-[12px] border border-[#E2E4E8] dark:border-[#282C32]">
                <table className="min-w-full text-left text-[11px]">
                  <thead className="bg-[#FAFAFA] dark:bg-[#111214]"><tr className="border-b border-[#E2E4E8] dark:border-[#282C32] font-mono text-[9px] uppercase tracking-[0.08em] text-body">
                    <th className="px-3 py-2">Programme</th><th className="px-3 py-2">Category</th><th className="px-3 py-2">Sem Fee</th><th className="px-3 py-2">Adm Fee</th><th className="px-3 py-2">Min %</th><th className="px-3 py-2">Wts M/I/T</th><th className="px-3 py-2">Closing %</th><th className="px-3 py-2">Action</th>
                  </tr></thead>
                  <tbody>
                    {localPrograms.map((p) => (
                      <tr key={p.id} className="border-b border-[#E2E4E8] last:border-b-0 dark:border-[#282C32]">
                        <td className="px-2 py-2"><input className="field-input min-w-[180px]" value={p.name} onChange={(e) => updateProgramLocal(p.id, { name: e.target.value })} /></td>
                        <td className="px-2 py-2"><select className="field-input min-w-[120px]" value={p.category} onChange={(e) => updateProgramLocal(p.id, { category: e.target.value })}><option>CS & IT</option><option>Engineering</option><option>Business</option><option>General Sciences</option></select></td>
                        <td className="px-2 py-2"><input type="number" className="field-input w-24" value={p.semesterFee ?? 0} onChange={(e) => updateProgramLocal(p.id, { semesterFee: Number(e.target.value) })} /></td>
                        <td className="px-2 py-2"><input type="number" className="field-input w-24" value={p.admissionFee ?? 0} onChange={(e) => updateProgramLocal(p.id, { admissionFee: Number(e.target.value) })} /></td>
                        <td className="px-2 py-2"><input type="number" className="field-input w-20" value={p.minInterPercentage} onChange={(e) => updateProgramLocal(p.id, { minInterPercentage: Number(e.target.value) })} /></td>
                        <td className="px-2 py-2"><div className="flex gap-1"><input type="number" className="field-input w-14" value={p.matricWeight} onChange={(e) => updateProgramLocal(p.id, { matricWeight: Number(e.target.value) })} /><input type="number" className="field-input w-14" value={p.interWeight} onChange={(e) => updateProgramLocal(p.id, { interWeight: Number(e.target.value) })} /><input type="number" className="field-input w-14" value={p.testWeight} onChange={(e) => updateProgramLocal(p.id, { testWeight: Number(e.target.value) })} /></div></td>
                        <td className="px-2 py-2"><input type="number" step="0.1" className="field-input w-20" value={p.latestClosingAggregate ?? ""} onChange={(e) => updateProgramLocal(p.id, { latestClosingAggregate: e.target.value === "" ? null : Number(e.target.value) })} /></td>
                        <td className="px-2 py-2"><div className="flex gap-1"><button type="button" disabled={pending} onClick={() => saveProgram(p)} className="rounded-[6px] bg-[#DC2626] px-2.5 py-1.5 text-[10px] font-semibold text-white disabled:opacity-50">Save</button><button type="button" disabled={pending} onClick={() => deleteProgram(p.id)} className="rounded-[6px] border border-[#FECACA] px-2.5 py-1.5 text-[10px] font-semibold text-[#B91C1C]">Delete</button></div></td>
                      </tr>
                    ))}
                    {localPrograms.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-body">No BS programmes for this institute yet.</td></tr> : null}
                  </tbody>
                </table>
              </div>
              <div className="rounded-[12px] border border-[#E2E4E8] p-4 dark:border-[#282C32]">
                <p className="text-[12px] font-semibold text-ink">+ Add New Department/Programme</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-4">
                  <input className="field-input sm:col-span-2" placeholder="Programme name" value={newProg.name} onChange={(e) => setNewProg({ ...newProg, name: e.target.value })} />
                  <select className="field-input" value={newProg.category} onChange={(e) => setNewProg({ ...newProg, category: e.target.value as any })}><option>CS & IT</option><option>Engineering</option><option>Business</option><option>General Sciences</option></select>
                  <input type="number" className="field-input" placeholder="Min Inter %" value={newProg.minInterPercentage} onChange={(e) => setNewProg({ ...newProg, minInterPercentage: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Semester fee (PKR)" value={newProg.semesterFee} onChange={(e) => setNewProg({ ...newProg, semesterFee: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Admission fee (PKR)" value={newProg.admissionFee} onChange={(e) => setNewProg({ ...newProg, admissionFee: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Matric wt" value={newProg.matricWeight} onChange={(e) => setNewProg({ ...newProg, matricWeight: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Inter wt" value={newProg.interWeight} onChange={(e) => setNewProg({ ...newProg, interWeight: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Test wt" value={newProg.testWeight} onChange={(e) => setNewProg({ ...newProg, testWeight: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Closing merit %" value={newProg.closingAggregate} onChange={(e) => setNewProg({ ...newProg, closingAggregate: e.target.value })} />
                  <button type="button" disabled={pending || !newProg.name.trim()} onClick={addProgram} className="rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-50">Add Programme</button>
                </div>
              </div>
            </div>
          ) : null}

          {tab === "fsc" ? (
            <div className="space-y-3">
              <p className="text-[12px] text-body">Edit FSc 1st/2nd year fees and closing merit for groups mapped to this institute.</p>
              <div className="overflow-x-auto rounded-[12px] border border-[#E2E4E8] dark:border-[#282C32]">
                <table className="min-w-full text-left text-[11px]">
                  <thead className="bg-[#FAFAFA] dark:bg-[#111214]"><tr className="border-b border-[#E2E4E8] dark:border-[#282C32] font-mono text-[9px] uppercase tracking-[0.08em] text-body">
                    <th className="px-3 py-2">Group</th><th className="px-3 py-2">1st Year Fee</th><th className="px-3 py-2">2nd Year Fee</th><th className="px-3 py-2">Closing Merit %</th><th className="px-3 py-2">Closing Merit Text</th><th className="px-3 py-2">Migration</th><th className="px-3 py-2">Action</th>
                  </tr></thead>
                  <tbody>
                    {localFsc.map((f, idx) => (
                      <tr key={f.id} className="border-b border-[#E2E4E8] last:border-b-0 dark:border-[#282C32]">
                        <td className="px-3 py-2 font-medium text-ink">{f.groupName}<div className="font-mono text-[9px] text-body">{f.collegeShortName}</div></td>
                        <td className="px-2 py-2"><input type="number" className="field-input w-24" value={f.firstYearFee} onChange={(e) => setLocalFsc((p) => p.map((x,i)=>i===idx?{...x,firstYearFee:Number(e.target.value)}:x))} /></td>
                        <td className="px-2 py-2"><input type="number" className="field-input w-24" value={f.secondYearFee} onChange={(e) => setLocalFsc((p) => p.map((x,i)=>i===idx?{...x,secondYearFee:Number(e.target.value)}:x))} /></td>
                        <td className="px-2 py-2"><input type="number" step="0.1" className="field-input w-20" value={f.firstYearClosingMeritPercent ?? ""} onChange={(e) => setLocalFsc((p) => p.map((x,i)=>i===idx?{...x,firstYearClosingMeritPercent:e.target.value===""?null:Number(e.target.value)}:x))} /></td>
                        <td className="px-2 py-2"><input className="field-input min-w-[180px]" value={f.firstYearClosingMerit} onChange={(e) => setLocalFsc((p) => p.map((x,i)=>i===idx?{...x,firstYearClosingMerit:e.target.value}:x))} /></td>
                        <td className="px-2 py-2"><label className="inline-flex items-center gap-2 text-[11px]"><input type="checkbox" checked={f.acceptsSecondYearMigration} onChange={(e) => setLocalFsc((p) => p.map((x,i)=>i===idx?{...x,acceptsSecondYearMigration:e.target.checked}:x))} />Yes</label></td>
                        <td className="px-2 py-2"><button type="button" disabled={pending} onClick={() => saveFsc(f)} className="rounded-[6px] bg-[#DC2626] px-2.5 py-1.5 text-[10px] font-semibold text-white disabled:opacity-50">Save</button></td>
                      </tr>
                    ))}
                    {localFsc.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-body">No FSc groups matched this institute (FSc wing may use a separate college slug).</td></tr> : null}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}

          {tab === "scholarships" ? (
            <div className="space-y-4">
              <div className="space-y-2">
                {localScholarships.map((sc, idx) => (
                  <div key={sc.id} className="grid gap-2 rounded-[10px] border border-[#E2E4E8] p-3 dark:border-[#282C32] md:grid-cols-[1.5fr_100px_100px_130px_110px_auto]">
                    <input className="field-input" value={sc.title} onChange={(e) => setLocalScholarships((p)=>p.map((x,i)=>i===idx?{...x,title:e.target.value}:x))} />
                    <input type="number" className="field-input" value={sc.waiverPercentage} onChange={(e) => setLocalScholarships((p)=>p.map((x,i)=>i===idx?{...x,waiverPercentage:Number(e.target.value)}:x))} placeholder="Waiver %" />
                    <input type="number" className="field-input" value={sc.minFscPercentage ?? ""} onChange={(e) => setLocalScholarships((p)=>p.map((x,i)=>i===idx?{...x,minFscPercentage:e.target.value===""?null:Number(e.target.value)}:x))} placeholder="Min FSc %" />
                    <select className="field-input" value={sc.applicableGender} onChange={(e) => setLocalScholarships((p)=>p.map((x,i)=>i===idx?{...x,applicableGender:e.target.value as any}:x))}><option value="ANY">Any</option><option value="MALE">Male</option><option value="FEMALE">Female</option></select>
                    <label className="inline-flex items-center gap-2 text-[11px] text-body"><input type="checkbox" checked={sc.isAutomaticMeritWaiver} onChange={(e) => setLocalScholarships((p)=>p.map((x,i)=>i===idx?{...x,isAutomaticMeritWaiver:e.target.checked}:x))} />Automatic</label>
                    <button type="button" disabled={pending} onClick={() => saveScholarship(sc)} className="rounded-[6px] bg-[#DC2626] px-3 py-2 text-[10px] font-semibold text-white disabled:opacity-50">Save</button>
                  </div>
                ))}
                {localScholarships.length === 0 ? <p className="text-[12px] text-body">No scholarships for this institute yet.</p> : null}
              </div>
              <div className="rounded-[12px] border border-[#E2E4E8] p-4 dark:border-[#282C32]">
                <p className="text-[12px] font-semibold text-ink">+ Add Scholarship / Waiver</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <input className="field-input sm:col-span-2" placeholder="Title" value={newSch.title} onChange={(e) => setNewSch({ ...newSch, title: e.target.value })} />
                  <input type="number" className="field-input" placeholder="Waiver %" value={newSch.waiverPercentage} onChange={(e) => setNewSch({ ...newSch, waiverPercentage: Number(e.target.value) })} />
                  <input type="number" className="field-input" placeholder="Min FSc % (optional)" value={newSch.minFscPercentage} onChange={(e) => setNewSch({ ...newSch, minFscPercentage: e.target.value })} />
                  <select className="field-input" value={newSch.applicableGender} onChange={(e) => setNewSch({ ...newSch, applicableGender: e.target.value as any })}><option value="ANY">Any gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option></select>
                  <label className="inline-flex items-center gap-2 text-[11px] text-body"><input type="checkbox" checked={newSch.isAutomaticMeritWaiver} onChange={(e) => setNewSch({ ...newSch, isAutomaticMeritWaiver: e.target.checked })} />Automatic merit waiver</label>
                  <input className="field-input sm:col-span-2" placeholder="Conditions (optional)" value={newSch.conditions} onChange={(e) => setNewSch({ ...newSch, conditions: e.target.value })} />
                  <button type="button" disabled={pending || !newSch.title.trim()} onClick={addScholarship} className="rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-50">Add Scholarship</button>
                </div>
              </div>
            </div>
          ) : null}

          {tab === "info" ? (
            <div className="space-y-4">
              <div className="rounded-[12px] border border-[#E2E4E8] p-4 dark:border-[#282C32]">
                <p className="text-[12px] font-semibold text-ink">Institute Info</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <label className="block sm:col-span-2"><span className="field-label">Institute name</span><input className="field-input mt-1.5" value={instDraft.name} onChange={(e) => setInstDraft({ ...instDraft, name: e.target.value })} /></label>
                  <label className="block"><span className="field-label">District</span><input className="field-input mt-1.5" value={instDraft.district} onChange={(e) => setInstDraft({ ...instDraft, district: e.target.value })} /></label>
                  <label className="block"><span className="field-label">Sector</span><select className="field-input mt-1.5" value={instDraft.sector} onChange={(e) => setInstDraft({ ...instDraft, sector: e.target.value as any })}><option value="PUBLIC">PUBLIC</option><option value="PRIVATE">PRIVATE</option><option value="SEMI_GOVT">SEMI_GOVT</option></select></label>
                  <label className="block"><span className="field-label">Hostel</span><select className="field-input mt-1.5" value={instDraft.hasHostel ? "yes" : "no"} onChange={(e) => setInstDraft({ ...instDraft, hasHostel: e.target.value === "yes" })}><option value="yes">Yes</option><option value="no">No</option></select></label>
                  <label className="block"><span className="field-label">Apply portal URL</span><input className="field-input mt-1.5" value={instDraft.applyUrl} onChange={(e) => setInstDraft({ ...instDraft, applyUrl: e.target.value })} /></label>
                  <label className="block sm:col-span-2"><span className="field-label">Best for fields (comma separated)</span><input className="field-input mt-1.5" value={instDraft.bestForFields} onChange={(e) => setInstDraft({ ...instDraft, bestForFields: e.target.value })} /></label>
                </div>
                <div className="mt-3"><button type="button" disabled={pending} onClick={saveInstitute} className="rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-50">Save Institute Info</button></div>
              </div>

              <div className="rounded-[12px] border border-[#E2E4E8] p-4 dark:border-[#282C32]">
                <p className="text-[12px] font-semibold text-ink">Admission Cycle</p>
                <div className="mt-3 space-y-3">
                  {localCycles.map((c, idx) => (
                    <div key={c.id} className="grid gap-2 rounded-[10px] border border-[#E2E4E8] p-3 dark:border-[#282C32] sm:grid-cols-2">
                      <label className="block"><span className="field-label">Intake session</span><input className="field-input mt-1.5" value={c.intakeSession} onChange={(e) => setLocalCycles((p)=>p.map((x,i)=>i===idx?{...x,intakeSession:e.target.value}:x))} /></label>
                      <label className="block"><span className="field-label">Official deadline (ISO/date)</span><input className="field-input mt-1.5" value={c.closesAt ?? ""} onChange={(e) => setLocalCycles((p)=>p.map((x,i)=>i===idx?{...x,closesAt:e.target.value||null}:x))} placeholder="2026-08-15T00:00:00+05:00" /></label>
                      <label className="block sm:col-span-2"><span className="field-label">Official portal URL</span><input className="field-input mt-1.5" value={c.officialPortalUrl} onChange={(e) => setLocalCycles((p)=>p.map((x,i)=>i===idx?{...x,officialPortalUrl:e.target.value}:x))} /></label>
                      <label className="inline-flex items-center gap-2 text-[12px] text-body"><input type="checkbox" checked={c.isOfficialVerified} onChange={(e) => setLocalCycles((p)=>p.map((x,i)=>i===idx?{...x,isOfficialVerified:e.target.checked}:x))} />Officially verified</label>
                      <div className="flex items-end"><button type="button" disabled={pending} onClick={() => saveCycle(c)} className="rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-50">Save Cycle</button></div>
                    </div>
                  ))}
                  {localCycles.length === 0 ? <p className="text-[12px] text-body">No admission cycle record found for this institute.</p> : null}
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
function InstitutesTab({ rows, programmeRows, scholarshipRows, cycleRows, fscRows, onFilterProgrammes }: { rows: AdminInstituteRow[]; programmeRows: AdminProgrammeRow[]; scholarshipRows: AdminScholarshipRow[]; cycleRows: AdminCycleRow[]; fscRows: AdminFscRow[]; onFilterProgrammes: (instituteId: string) => void }) {
  const [localRows, setLocalRows] = useState<AdminInstituteRow[]>(rows);
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [editing, setEditing] = useState<AdminInstituteRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [workspaceRow, setWorkspaceRow] = useState<AdminInstituteRow | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"programmes"|"fsc"|"scholarships"|"info">("programmes");

  const [draft, setDraft] = useState({
    name: "",
    sector: "PUBLIC" as "PUBLIC" | "PRIVATE" | "SEMI_GOVT",
    district: "",
    hasHostel: false,
    bestForFields: "",
    applyUrl: "",
  });

  const [newDraft, setNewDraft] = useState({
    name: "",
    shortName: "",
    slug: "",
    type: "UNIVERSITY" as "UNIVERSITY" | "COLLEGE",
    sector: "PUBLIC" as "PUBLIC" | "PRIVATE" | "SEMI_GOVT",
    district: "",
    address: "",
    tagline: "",
    bestForFields: "",
    hasHostel: false,
    applyUrl: "",
  });

  const sectors = useMemo(() => ["ALL", ...Array.from(new Set(localRows.map((r) => r.sector))).sort()], [localRows]);
  const types = useMemo(() => ["ALL", ...Array.from(new Set(localRows.map((r) => r.type))).sort()], [localRows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localRows.filter((r) => {
      if (sector !== "ALL" && r.sector !== sector) return false;
      if (typeFilter !== "ALL" && r.type !== typeFilter) return false;
      if (!q) return true;
      const hay = `${r.name} ${r.shortName} ${r.district} ${r.slug} ${r.type} ${r.sector} ${r.bestForFields.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [localRows, query, sector, typeFilter]);

  function openEdit(row: AdminInstituteRow) {
    setCreating(false);
    setEditing(row);
    setMsg(null);
    setDraft({
      name: row.name,
      sector: row.sector,
      district: row.district,
      hasHostel: row.hasHostel,
      bestForFields: row.bestForFields.join(", "),
      applyUrl: row.applyUrl,
    });
  }

  function openCreate() {
    setEditing(null);
    setMsg(null);
    setNewDraft({
      name: "",
      shortName: "",
      slug: "",
      type: "UNIVERSITY",
      sector: "PUBLIC",
      district: "",
      address: "",
      tagline: "",
      bestForFields: "",
      hasHostel: false,
      applyUrl: "https://",
    });
    setCreating(true);
  }

  function parseBestForFields(v: string): string[] {
    return v.split(",").map((s) => s.trim()).filter(Boolean);
  }

  function saveEdit() {
    if (!editing) return;
    const payload = {
      id: editing.id,
      name: draft.name.trim(),
      sector: draft.sector,
      district: draft.district.trim(),
      hasHostel: draft.hasHostel,
      bestForFields: parseBestForFields(draft.bestForFields),
      applyUrl: draft.applyUrl.trim(),
    };
    startTransition(async () => {
      const res = await updateInstituteAction(payload);
      if (res.ok) {
        setLocalRows((prev) => prev.map((r) => (r.id === editing.id ? { ...r, ...payload } : r)));
        setEditing(null);
        setMsg({ type: "ok", text: res.message ?? "Saved." });
      } else {
        setMsg({ type: "err", text: res.error ?? "Save failed." });
      }
    });
  }

  function saveCreate() {
    const payload = {
      name: newDraft.name.trim(),
      shortName: newDraft.shortName.trim(),
      slug: newDraft.slug.trim() || undefined,
      type: newDraft.type,
      sector: newDraft.sector,
      district: newDraft.district.trim(),
      address: newDraft.address.trim(),
      tagline: newDraft.tagline.trim(),
      bestForFields: parseBestForFields(newDraft.bestForFields),
      hasHostel: newDraft.hasHostel,
      applyUrl: newDraft.applyUrl.trim(),
    };
    startTransition(async () => {
      const res = await createInstituteAction(payload);
      if (res.ok && res.id) {
        const slug = (payload.slug && payload.slug.trim()) ? payload.slug.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-") : payload.name.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-");
        const created: AdminInstituteRow = {
          id: res.id,
          name: payload.name,
          slug,
          shortName: payload.shortName,
          type: payload.type,
          sector: payload.sector,
          district: payload.district,
          address: payload.address,
          tagline: payload.tagline,
          bestForFields: payload.bestForFields,
          hasHostel: payload.hasHostel,
          applyUrl: payload.applyUrl,
        };
        setLocalRows((prev) => [...prev, created].sort((a, b) => a.name.localeCompare(b.name)));
        setCreating(false);
        setMsg({ type: "ok", text: res.message ?? "Created." });
      } else {
        setMsg({ type: "err", text: res.error ?? "Create failed." });
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">Institutes & Colleges</p>
          <h2 className="mt-1 text-xl font-extrabold tracking-[-0.03em] text-ink sm:text-2xl">Manage universities and colleges</h2>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-body">
            View all KPK institutes in one place, edit key details, or add new universities/colleges. Changes persist to PostgreSQL and revalidate public pages.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2.5 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
          >
            <Plus className="h-4 w-4" strokeWidth={1.8} />
            Add Institute
          </button>
        </div>
      </div>

      {msg ? (
        <div className={cn("rounded-[10px] border px-4 py-3 text-[12px]", msg.type === "ok" ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#166534] dark:border-[#14532D] dark:bg-[#052e16]/40 dark:text-[#86EFAC]" : "border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]")}>
          {msg.text}
        </div>
      ) : null}

      <div className="grid gap-3 rounded-[14px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C] md:grid-cols-[1fr_180px_180px_auto]">
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Search</span>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body/60" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Name, district, field, slug..." className="field-input pl-9" />
          </div>
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Sector</span>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="field-input">
            {sectors.map((s) => <option key={s} value={s}>{s === "ALL" ? "All sectors" : s}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Type</span>
          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="field-input">
            {types.map((t) => <option key={t} value={t}>{t === "ALL" ? "All types" : t}</option>)}
          </select>
        </label>
        <div className="flex items-end">
          <div className="rounded-[8px] border border-[#E2E4E8] bg-[#FAFAFA] px-3 py-2 font-mono text-[11px] text-body dark:border-[#282C32] dark:bg-[#111214]">
            <span className="font-semibold text-ink">{filtered.length}</span> / {localRows.length}
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[14px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <table className="min-w-full text-left text-[12px]">
          <thead className="border-b border-[#E2E4E8] bg-[#FAFAFA] dark:border-[#282C32] dark:bg-[#111214]">
            <tr className="font-mono text-[10px] uppercase tracking-[0.1em] text-body">
              <th className="px-4 py-3 font-semibold">Institute</th>
              <th className="px-4 py-3 font-semibold">Type</th>
              <th className="px-4 py-3 font-semibold">Sector</th>
              <th className="px-4 py-3 font-semibold">District</th>
              <th className="px-4 py-3 font-semibold">Hostel</th>
              <th className="px-4 py-3 font-semibold">Best for</th>
              <th className="px-4 py-3 font-semibold">Apply URL</th>
              <th className="px-4 py-3 font-semibold text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((row) => {
              const count = programmeRows.filter((p) => p.instituteId === row.id).length;
              return (
              <tr key={row.id} onClick={() => { setWorkspaceRow(row); setWorkspaceTab("programmes"); }} className="cursor-pointer border-b border-[#E2E4E8] last:border-b-0 hover:bg-[#F8F9FA] dark:border-[#282C32] dark:hover:bg-[#1E2126]">
                <td className="px-4 py-3">
                  <div className="flex items-start gap-2">
                    <div>
                      <p className="font-semibold text-ink hover:text-[#DC2626] dark:hover:text-[#EF4444]">{row.name}</p>
                      <p className="mt-0.5 font-mono text-[10px] text-body">{row.slug}</p>
                    </div>
                    <button type="button" onClick={(e) => { e.stopPropagation(); setWorkspaceRow(row); setWorkspaceTab("programmes"); }} className="mt-0.5 inline-flex shrink-0 rounded-[5px] border border-[#DC2626]/20 bg-[#DC2626]/[0.04] px-1.5 py-0.5 font-mono text-[9px] font-semibold text-[#DC2626] hover:bg-[#DC2626]/[0.08] dark:border-[#DC2626]/25 dark:text-[#EF4444]">
                      {count} programmes
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3 text-body">{row.type}</td>
                <td className="px-4 py-3 text-body">{row.sector}</td>
                <td className="px-4 py-3 text-body">{row.district}</td>
                <td className="px-4 py-3 text-body">{row.hasHostel ? "Yes" : "No"}</td>
                <td className="px-4 py-3 text-body">
                  <span className="line-clamp-2 max-w-[260px]">{row.bestForFields.join(", ") || "—"}</span>
                </td>
                <td className="px-4 py-3 text-body">
                  <a href={row.applyUrl} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="inline-flex max-w-[220px] items-center gap-1 truncate text-[#DC2626] hover:underline">
                    <span className="truncate">{row.applyUrl}</span>
                    <ArrowUpRight className="h-3 w-3 shrink-0" />
                  </a>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button type="button" onClick={(e) => { e.stopPropagation(); setWorkspaceRow(row); setWorkspaceTab("programmes"); }} className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#DC2626]/20 bg-[#DC2626]/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-[#DC2626] hover:bg-[#DC2626]/[0.08] dark:border-[#DC2626]/25 dark:text-[#EF4444]">
                      Open Workspace
                    </button>
                    <button type="button" onClick={(e) => { e.stopPropagation(); openEdit(row); }} className="inline-flex items-center gap-1.5 rounded-[7px] border border-[#E2E4E8] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:bg-[#FAFAFA] dark:border-[#282C32] dark:bg-[#111214] dark:hover:bg-[#1A1C1F]">
                      <Pencil className="h-3.5 w-3.5" /> Edit
                    </button>
                  </div>
                </td>
              </tr>
            ); })}
            {filtered.length === 0 ? (
              <tr><td colSpan={8} className="px-4 py-10 text-center text-[13px] text-body">No institutes match this filter.</td></tr>
            ) : null}
          </tbody>
        </table>
      </div>


      {workspaceRow ? (
        <InstituteWorkspace
          row={workspaceRow}
          programmeRows={programmeRows}
          scholarshipRows={scholarshipRows}
          cycleRows={cycleRows}
          fscRows={fscRows}
          initialTab={workspaceTab}
          onClose={() => setWorkspaceRow(null)}
          onFilterProgrammes={(id) => { onFilterProgrammes(id); setWorkspaceRow(null); }}
        />
      ) : null}
      {(editing || creating) ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[16px] border border-[#E2E4E8] bg-white p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#DC2626]">{creating ? "Add Institute" : "Edit Institute"}</p>
                <h3 className="mt-1 text-lg font-extrabold tracking-[-0.02em] text-ink">{creating ? "New university or college" : editing?.name}</h3>
                {!creating && editing ? <p className="mt-1 font-mono text-[10px] text-body">{editing.id} · {editing.slug}</p> : null}
              </div>
              <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="rounded-[8px] border border-[#E2E4E8] p-2 text-body hover:text-ink dark:border-[#282C32]"><X className="h-4 w-4" /></button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Name</span>
                <input className="field-input" value={creating ? newDraft.name : draft.name} onChange={(e) => creating ? setNewDraft({ ...newDraft, name: e.target.value }) : setDraft({ ...draft, name: e.target.value })} />
              </label>

              {creating ? (
                <>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Short name</span>
                    <input className="field-input" value={newDraft.shortName} onChange={(e) => setNewDraft({ ...newDraft, shortName: e.target.value })} />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Slug (optional)</span>
                    <input className="field-input" value={newDraft.slug} onChange={(e) => setNewDraft({ ...newDraft, slug: e.target.value })} placeholder="auto from name" />
                  </label>
                  <label className="block">
                    <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Type</span>
                    <select className="field-input" value={newDraft.type} onChange={(e) => setNewDraft({ ...newDraft, type: e.target.value as "UNIVERSITY" | "COLLEGE" })}>
                      <option value="UNIVERSITY">UNIVERSITY</option>
                      <option value="COLLEGE">COLLEGE</option>
                    </select>
                  </label>
                </>
              ) : null}

              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Sector</span>
                <select className="field-input" value={creating ? newDraft.sector : draft.sector} onChange={(e) => {
                  const v = e.target.value as "PUBLIC" | "PRIVATE" | "SEMI_GOVT";
                  if (creating) setNewDraft({ ...newDraft, sector: v }); else setDraft({ ...draft, sector: v });
                }}>
                  <option value="PUBLIC">PUBLIC</option>
                  <option value="PRIVATE">PRIVATE</option>
                  <option value="SEMI_GOVT">SEMI_GOVT</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">District</span>
                <input className="field-input" value={creating ? newDraft.district : draft.district} onChange={(e) => creating ? setNewDraft({ ...newDraft, district: e.target.value }) : setDraft({ ...draft, district: e.target.value })} />
              </label>

              <label className="block">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Has hostel</span>
                <select className="field-input" value={(creating ? newDraft.hasHostel : draft.hasHostel) ? "yes" : "no"} onChange={(e) => {
                  const v = e.target.value === "yes";
                  if (creating) setNewDraft({ ...newDraft, hasHostel: v }); else setDraft({ ...draft, hasHostel: v });
                }}>
                  <option value="yes">Yes</option>
                  <option value="no">No</option>
                </select>
              </label>

              {creating ? (
                <>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Address</span>
                    <input className="field-input" value={newDraft.address} onChange={(e) => setNewDraft({ ...newDraft, address: e.target.value })} />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Tagline</span>
                    <input className="field-input" value={newDraft.tagline} onChange={(e) => setNewDraft({ ...newDraft, tagline: e.target.value })} />
                  </label>
                </>
              ) : null}

              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Best for fields (comma-separated)</span>
                <input className="field-input" value={creating ? newDraft.bestForFields : draft.bestForFields} onChange={(e) => creating ? setNewDraft({ ...newDraft, bestForFields: e.target.value }) : setDraft({ ...draft, bestForFields: e.target.value })} placeholder="Computer Science, Engineering, Business" />
              </label>

              <label className="block sm:col-span-2">
                <span className="mb-1.5 block font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-body">Apply URL</span>
                <input className="field-input" value={creating ? newDraft.applyUrl : draft.applyUrl} onChange={(e) => creating ? setNewDraft({ ...newDraft, applyUrl: e.target.value }) : setDraft({ ...draft, applyUrl: e.target.value })} placeholder="https://..." />
              </label>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2">
              <button type="button" onClick={() => { setEditing(null); setCreating(false); }} className="rounded-[8px] border border-[#E2E4E8] bg-white px-4 py-2 text-[12px] font-semibold text-ink dark:border-[#282C32] dark:bg-[#111214]">Cancel</button>
              <button type="button" disabled={pending} onClick={creating ? saveCreate : saveEdit} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60">
                {pending ? "Saving..." : (creating ? "Create institute" : "Save changes")}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
function ProgrammesTab({
  rows,
  institutes,
}: {
  rows: AdminProgrammeRow[];
  institutes: AdminInstituteOption[];
}) {
  const [localRows, setLocalRows] = useState<AdminProgrammeRow[]>(rows);
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("ALL");
  const [district, setDistrict] = useState("ALL");
  const [editing, setEditing] = useState<AdminProgrammeRow | null>(null);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({
    semesterFee: "",
    admissionFee: "",
    minInterPercentage: "",
    matricWeight: "",
    interWeight: "",
    testWeight: "",
    closingAggregate: "",
  });
  const [newDraft, setNewDraft] = useState({
    instituteId: institutes[0]?.id ?? "",
    name: "",
    category: "CS & IT" as "CS & IT" | "Engineering" | "Business" | "General Sciences",
    minInterPercentage: "50",
    requiredGroup: "Pre-Engineering, ICS",
    semesterFee: "85000",
    admissionFee: "15000",
    matricWeight: "10",
    interWeight: "40",
    testWeight: "50",
    acceptedTests: "NTS NAT",
    durationYears: "4",
    closingAggregate: "",
  });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [workspaceRow, setWorkspaceRow] = useState<AdminInstituteRow | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"programmes"|"fsc"|"scholarships"|"info">("programmes");

  const districts = useMemo(
    () => ["ALL", ...Array.from(new Set(localRows.map((r) => r.instituteDistrict))).sort()],
    [localRows],
  );
  const sectors = useMemo(
    () => ["ALL", ...Array.from(new Set(localRows.map((r) => r.instituteSector))).sort()],
    [localRows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localRows.filter((r) => {
      if (sector !== "ALL" && r.instituteSector !== sector) return false;
      if (district !== "ALL" && r.instituteDistrict !== district) return false;
      if (q) {
        const hay = `${r.instituteName} ${r.name} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [localRows, query, sector, district]);

  function openEdit(r: AdminProgrammeRow) {
    setCreating(false);
    setEditing(r);
    setDraft({
      semesterFee: r.semesterFee == null ? "" : String(r.semesterFee),
      admissionFee: r.admissionFee == null ? "" : String(r.admissionFee),
      minInterPercentage: String(r.minInterPercentage),
      matricWeight: String(r.matricWeight),
      interWeight: String(r.interWeight),
      testWeight: String(r.testWeight),
      closingAggregate: r.latestClosingAggregate == null ? "" : String(r.latestClosingAggregate),
    });
    setMsg(null);
  }

  function saveEdit() {
    if (!editing) return;
    const semesterFee = draft.semesterFee.trim() === "" ? 0 : Number(draft.semesterFee);
    const admissionFee = draft.admissionFee.trim() === "" ? 0 : Number(draft.admissionFee);
    const minInterPercentage = Number(draft.minInterPercentage);
    const matricWeight = Number(draft.matricWeight);
    const interWeight = Number(draft.interWeight);
    const testWeight = Number(draft.testWeight);
    const closingAggregate = draft.closingAggregate.trim() === "" ? null : Number(draft.closingAggregate);

    setMsg(null);
    startTransition(async () => {
      const res = await updateProgrammeAction({
        id: editing.id,
        semesterFee: Math.round(semesterFee),
        admissionFee: Math.round(admissionFee),
        minInterPercentage,
        matricWeight,
        interWeight,
        testWeight,
        closingAggregate,
      });
      if (!res.ok) {
        setMsg({ type: "err", text: res.error || "Save failed." });
        return;
      }
      setMsg({ type: "ok", text: res.message || "Saved to PostgreSQL ✓" });
      setLocalRows((prev) =>
        prev.map((row) =>
          row.id === editing.id
            ? {
                ...row,
                semesterFee: Math.round(semesterFee),
                admissionFee: Math.round(admissionFee),
                minInterPercentage,
                matricWeight,
                interWeight,
                testWeight,
                latestClosingAggregate: closingAggregate,
              }
            : row,
        ),
      );
    });
  }

  function saveNew() {
    setMsg(null);
    startTransition(async () => {
      const requiredGroup = newDraft.requiredGroup
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const acceptedTests = newDraft.acceptedTests
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const closingAggregate =
        newDraft.closingAggregate.trim() === "" ? null : Number(newDraft.closingAggregate);

      const res = await createProgrammeAction({
        instituteId: newDraft.instituteId,
        name: newDraft.name,
        category: newDraft.category,
        minInterPercentage: Number(newDraft.minInterPercentage),
        requiredGroup,
        semesterFee: Math.round(Number(newDraft.semesterFee)),
        admissionFee: Math.round(Number(newDraft.admissionFee)),
        matricWeight: Number(newDraft.matricWeight),
        interWeight: Number(newDraft.interWeight),
        testWeight: Number(newDraft.testWeight),
        acceptedTests,
        durationYears: Number(newDraft.durationYears) || 4,
        closingAggregate,
      });

      if (!res.ok || !res.id) {
        setMsg({ type: "err", text: res.error || "Create failed." });
        return;
      }

      const inst = institutes.find((i) => i.id === newDraft.instituteId);
      setLocalRows((prev) => [
        {
          id: res.id!,
          name: newDraft.name.trim(),
          category: newDraft.category,
          instituteId: newDraft.instituteId,
          instituteName: inst?.name ?? "Institute",
          instituteSlug: "",
          instituteDistrict: inst?.district ?? "",
          instituteSector: inst?.sector ?? "PUBLIC",
          instituteType: inst?.type ?? "UNIVERSITY",
          semesterFee: Math.round(Number(newDraft.semesterFee)),
          admissionFee: Math.round(Number(newDraft.admissionFee)),
          minInterPercentage: Number(newDraft.minInterPercentage),
          matricWeight: Number(newDraft.matricWeight),
          interWeight: Number(newDraft.interWeight),
          testWeight: Number(newDraft.testWeight),
          latestClosingAggregate: closingAggregate,
          latestMeritYear: closingAggregate != null ? new Date().getFullYear() : null,
          latestMeritSession: closingAggregate != null ? "Fall" : null,
          latestMeritListNumber: closingAggregate != null ? 1 : null,
        },
        ...prev,
      ]);
      setMsg({ type: "ok", text: res.message || "Created ✓" });
      setCreating(false);
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 1</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Programmes, Fees, Weightages &amp; Closing Merits
          </h2>
          <p className="mt-1 text-sm text-body">
            Edit fees, weightages, eligibility, and closing aggregates, or add new programmes — live-synced immediately with xMerit Advisor.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="rounded-[8px] border border-[#E2E4E8] bg-white px-3 py-2 dark:border-[#282C32] dark:bg-[#17191C]">
            <p className="font-mono text-[10px] text-body tabular-nums">
              Showing <span className="font-semibold text-ink">{filtered.length}</span> / {localRows.length}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setEditing(null);
              setMsg(null);
              setCreating(true);
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white transition-colors hover:bg-[#B91C1C]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            Add Programme
          </button>
        </div>
      </div>

      <div className="grid gap-3 rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C] md:grid-cols-[1fr_180px_180px]">
        <label className="block">
          <span className="field-label">Search institute or programme</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. UET, KMU, Computer Science, Peshawar..."
              className="field-input pl-9"
            />
          </div>
        </label>
        <label className="block">
          <span className="field-label">Sector</span>
          <select value={sector} onChange={(e) => setSector(e.target.value)} className="field-input mt-1.5">
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s === "ALL" ? "All sectors" : s}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="field-label">District</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="field-input mt-1.5">
            {districts.map((d) => (
              <option key={d} value={d}>
                {d === "ALL" ? "All districts" : d}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1150px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Institute</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Programme</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Sem Fee</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Adm Fee</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Min Inter</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Weightage</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Closing %</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 text-right dark:border-[#282C32]">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="text-[12px] text-ink hover:bg-[#09090B]/[0.02] dark:hover:bg-white/[0.02]">
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <div className="font-semibold">{r.instituteName}</div>
                    <div className="mt-0.5 text-[10px] text-body">
                      {r.instituteDistrict} · {r.instituteSector}
                    </div>
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <div className="font-medium">{r.name}</div>
                    <div className="mt-0.5 text-[10px] text-body">{r.category}</div>
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {r.semesterFee == null ? "—" : formatPkr(r.semesterFee)}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {r.admissionFee == null ? "—" : formatPkr(r.admissionFee)}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {r.minInterPercentage.toFixed(1)}%
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {Math.round(r.matricWeight)}/{Math.round(r.interWeight)}/{Math.round(r.testWeight)}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {r.latestClosingAggregate == null ? "—" : `${r.latestClosingAggregate.toFixed(2)}%`}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 text-right align-top dark:border-[#282C32]">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-[#E2E4E8] bg-transparent px-3 py-1.5 text-[11px] font-semibold text-ink hover:bg-[#09090B]/[0.03] dark:border-[#282C32] dark:hover:bg-white/[0.04]"
                    >
                      <Pencil className="h-3 w-3" strokeWidth={1.8} /> Edit
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-sm text-body">
                    No programmes match this filter.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#111214]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E2E4E8] bg-[#FFFFFF] p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">
                  Edit Programme
                </p>
                <h3 className="mt-1 text-lg font-bold tracking-[-0.02em] text-ink">{editing.name}</h3>
                <p className="mt-1 text-[12px] text-body">
                  {editing.instituteName} · {editing.instituteDistrict}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E4E8] text-body hover:text-ink dark:border-[#282C32]"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="field-label">Semester fee (PKR)</span>
                  <input
                    type="number"
                    min={0}
                    value={draft.semesterFee}
                    onChange={(e) => setDraft((d) => ({ ...d, semesterFee: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Admission fee (PKR)</span>
                  <input
                    type="number"
                    min={0}
                    value={draft.admissionFee}
                    onChange={(e) => setDraft((d) => ({ ...d, admissionFee: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="field-label">Minimum Inter %</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    value={draft.minInterPercentage}
                    onChange={(e) => setDraft((d) => ({ ...d, minInterPercentage: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Latest closing aggregate (%)</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    step="0.01"
                    value={draft.closingAggregate}
                    onChange={(e) => setDraft((d) => ({ ...d, closingAggregate: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="field-label">Matric Weight %</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.matricWeight}
                    onChange={(e) => setDraft((d) => ({ ...d, matricWeight: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Inter Weight %</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.interWeight}
                    onChange={(e) => setDraft((d) => ({ ...d, interWeight: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Test Weight %</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.testWeight}
                    onChange={(e) => setDraft((d) => ({ ...d, testWeight: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>

              {msg ? (
                <div
                  className={cn(
                    "rounded-[10px] border px-3 py-2.5 text-[12px]",
                    msg.type === "ok"
                      ? "border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#EF4444]"
                      : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F] dark:bg-[#2A1616] dark:text-[#FCA5A5]",
                  )}
                >
                  {msg.text}
                </div>
              ) : null}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={saveEdit}
                  disabled={pending}
                  className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  {pending ? "Saving..." : "Save to DB"}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-5 py-3 text-sm font-semibold text-ink dark:border-[#282C32]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {creating ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#111214]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E2E4E8] bg-[#FFFFFF] p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">
                  New BS Programme
                </p>
                <h3 className="mt-1 text-lg font-bold tracking-[-0.02em] text-ink">Add Programme to PostgreSQL</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreating(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E4E8] text-body hover:text-ink dark:border-[#282C32]"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            <div className="mt-5 space-y-3.5">
              <label className="block">
                <span className="field-label">Institute</span>
                <select
                  value={newDraft.instituteId}
                  onChange={(e) => setNewDraft((d) => ({ ...d, instituteId: e.target.value }))}
                  className="field-input mt-1.5"
                >
                  {institutes.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.district})
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="field-label">Programme Name</span>
                  <input
                    value={newDraft.name}
                    onChange={(e) => setNewDraft((d) => ({ ...d, name: e.target.value }))}
                    placeholder="BS Robotics"
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Category</span>
                  <select
                    value={newDraft.category}
                    onChange={(e) =>
                      setNewDraft((d) => ({
                        ...d,
                        category: e.target.value as "CS & IT" | "Engineering" | "Business" | "General Sciences",
                      }))
                    }
                    className="field-input mt-1.5"
                  >
                    <option value="CS & IT">CS &amp; IT</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Business">Business</option>
                    <option value="General Sciences">General Sciences</option>
                  </select>
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="field-label">Semester Fee</span>
                  <input
                    type="number"
                    value={newDraft.semesterFee}
                    onChange={(e) => setNewDraft((d) => ({ ...d, semesterFee: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Admission Fee</span>
                  <input
                    type="number"
                    value={newDraft.admissionFee}
                    onChange={(e) => setNewDraft((d) => ({ ...d, admissionFee: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Min Inter %</span>
                  <input
                    type="number"
                    value={newDraft.minInterPercentage}
                    onChange={(e) => setNewDraft((d) => ({ ...d, minInterPercentage: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="field-label">Matric %</span>
                  <input
                    type="number"
                    value={newDraft.matricWeight}
                    onChange={(e) => setNewDraft((d) => ({ ...d, matricWeight: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Inter %</span>
                  <input
                    type="number"
                    value={newDraft.interWeight}
                    onChange={(e) => setNewDraft((d) => ({ ...d, interWeight: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Test %</span>
                  <input
                    type="number"
                    value={newDraft.testWeight}
                    onChange={(e) => setNewDraft((d) => ({ ...d, testWeight: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="field-label">Required Groups (comma-separated)</span>
                  <input
                    value={newDraft.requiredGroup}
                    onChange={(e) => setNewDraft((d) => ({ ...d, requiredGroup: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Accepted Tests (comma-separated)</span>
                  <input
                    value={newDraft.acceptedTests}
                    onChange={(e) => setNewDraft((d) => ({ ...d, acceptedTests: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="field-label">Duration (Years)</span>
                  <input
                    type="number"
                    step="0.5"
                    value={newDraft.durationYears}
                    onChange={(e) => setNewDraft((d) => ({ ...d, durationYears: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Closing Aggregate % (optional)</span>
                  <input
                    type="number"
                    step="0.01"
                    value={newDraft.closingAggregate}
                    onChange={(e) => setNewDraft((d) => ({ ...d, closingAggregate: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
              </div>

              {msg ? (
                <div
                  className={cn(
                    "rounded-[10px] border px-3 py-2.5 text-[12px]",
                    msg.type === "ok"
                      ? "border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626]"
                      : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F]",
                  )}
                >
                  {msg.text}
                </div>
              ) : null}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={saveNew}
                  disabled={pending}
                  className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  {pending ? "Creating..." : "Create in DB"}
                </button>
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-5 py-3 text-sm font-semibold text-ink dark:border-[#282C32]"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function ScholarshipsTab({
  rows,
  institutes,
}: {
  rows: AdminScholarshipRow[];
  institutes: AdminInstituteOption[];
}) {
  const [localRows, setLocalRows] = useState<AdminScholarshipRow[]>(rows);
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"ALL" | "AUTO" | "CONDITIONAL">("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [draft, setDraft] = useState({
    instituteId: institutes[0]?.id ?? "",
    title: "",
    minFscPercentage: "",
    waiverPercentage: "50",
    applicableGender: "ANY" as "ANY" | "FEMALE" | "MALE",
    isAutomaticMeritWaiver: false,
    conditions: "",
  });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [workspaceRow, setWorkspaceRow] = useState<AdminInstituteRow | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"programmes"|"fsc"|"scholarships"|"info">("programmes");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localRows.filter((r) => {
      if (typeFilter === "AUTO" && !r.isAutomaticMeritWaiver) return false;
      if (typeFilter === "CONDITIONAL" && r.isAutomaticMeritWaiver) return false;
      if (q) {
        const hay = `${r.instituteName} ${r.title} ${r.conditions ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [localRows, query, typeFilter]);

  function openNew() {
    setEditId(null);
    setDraft({
      instituteId: institutes[0]?.id ?? "",
      title: "",
      minFscPercentage: "80",
      waiverPercentage: "50",
      applicableGender: "ANY",
      isAutomaticMeritWaiver: false,
      conditions: "",
    });
    setMsg(null);
    setModalOpen(true);
  }

  function openEdit(r: AdminScholarshipRow) {
    setEditId(r.id);
    setDraft({
      instituteId: r.instituteId,
      title: r.title,
      minFscPercentage: r.minFscPercentage == null ? "" : String(r.minFscPercentage),
      waiverPercentage: String(r.waiverPercentage),
      applicableGender: r.applicableGender,
      isAutomaticMeritWaiver: r.isAutomaticMeritWaiver,
      conditions: r.conditions ?? "",
    });
    setMsg(null);
    setModalOpen(true);
  }

  function save() {
    setMsg(null);
    startTransition(async () => {
      const minFsc = draft.minFscPercentage.trim() === "" ? null : Number(draft.minFscPercentage);
      const waiver = Math.round(Number(draft.waiverPercentage));
      const res = await upsertScholarshipAction({
        id: editId ?? undefined,
        instituteId: draft.instituteId,
        title: draft.title,
        minFscPercentage: minFsc,
        waiverPercentage: waiver,
        applicableGender: draft.applicableGender,
        isAutomaticMeritWaiver: draft.isAutomaticMeritWaiver,
        conditions: draft.conditions.trim() || null,
      });

      if (!res.ok || !res.id) {
        setMsg({ type: "err", text: res.error || "Save failed." });
        return;
      }

      const inst = institutes.find((i) => i.id === draft.instituteId);
      const nextRow: AdminScholarshipRow = {
        id: res.id,
        instituteId: draft.instituteId,
        instituteName: inst?.name ?? "Institute",
        instituteSector: inst?.sector ?? "PUBLIC",
        title: draft.title.trim(),
        minFscPercentage: minFsc,
        waiverPercentage: waiver,
        applicableGender: draft.applicableGender,
        isAutomaticMeritWaiver: draft.isAutomaticMeritWaiver,
        conditions: draft.conditions.trim() || null,
      };
      setLocalRows((prev) =>
        editId ? prev.map((x) => (x.id === editId ? nextRow : x)) : [nextRow, ...prev],
      );
      setMsg({ type: "ok", text: res.message || "Saved ✓" });
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      const res = await deleteScholarshipAction(id);
      if (res.ok) {
        setLocalRows((prev) => prev.filter((x) => x.id !== id));
      }
    });
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 2</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Scholarships &amp; Financial Aid Editor
          </h2>
          <p className="mt-1 text-sm text-body">
            Control <span className="font-mono">isAutomaticMeritWaiver</span> so only genuine automatic fee-challan discounts reduce Net Semester Fee.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "AUTO", "CONDITIONAL"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setTypeFilter(f)}
              className={cn(
                "rounded-[5px] border px-3 py-2 text-[11px] font-semibold transition-colors",
                typeFilter === f
                  ? "border-[#DC2626] bg-[#DC2626] text-white"
                  : "border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#17191C]",
              )}
            >
              {f === "ALL" ? "All" : f === "AUTO" ? "Automatic Waivers" : "Need / Quota Verified"}
            </button>
          ))}
          <button
            type="button"
            onClick={openNew}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#B91C1C]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2} />
            Add Scholarship
          </button>
        </div>
      </div>

      <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
        <label className="block">
          <span className="field-label">Search institute or scholarship title</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="CECOS, Ehsaas, PEEF, UET, KMU..."
              className="field-input pl-9"
            />
          </div>
        </label>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Institute</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Title &amp; Conditions</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Min FSc</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Waiver %</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Deduction Type</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 text-right dark:border-[#282C32]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="text-[12px] text-ink hover:bg-[#09090B]/[0.02] dark:hover:bg-white/[0.02]">
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <div className="font-semibold">{r.instituteName}</div>
                    <div className="mt-0.5 text-[10px] text-body">
                      {r.instituteSector} · {r.applicableGender}
                    </div>
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <div className="font-medium">{r.title}</div>
                    {r.conditions ? <div className="mt-0.5 max-w-md text-[11px] text-body">{r.conditions}</div> : null}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {r.minFscPercentage == null ? "—" : `${r.minFscPercentage}%`}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono font-bold tabular-nums dark:border-[#282C32]">
                    {r.waiverPercentage}%
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <StatusPill
                      ok={r.isAutomaticMeritWaiver}
                      label={r.isAutomaticMeritWaiver ? "Auto Fee Waiver" : "Need / Quota Verified"}
                    />
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 text-right align-top dark:border-[#282C32]">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(r)}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-[5px] border border-[#E2E4E8] px-2.5 py-1.5 text-[11px] font-semibold text-ink dark:border-[#282C32]"
                      >
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(r.id)}
                        disabled={pending}
                        aria-label={`Delete ${r.title}`}
                        className="inline-flex cursor-pointer items-center rounded-[5px] border border-[#E2E4E8] p-1.5 text-body hover:border-[#DC2626] hover:text-[#DC2626] dark:border-[#282C32]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#111214]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E2E4E8] bg-[#FFFFFF] p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
                  {editId ? "Edit Scholarship" : "Add Scholarship"}
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">Scholarship / Financial Aid Rule</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E4E8] text-body dark:border-[#282C32]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="field-label">Institute</span>
                <select
                  value={draft.instituteId}
                  onChange={(e) => setDraft((d) => ({ ...d, instituteId: e.target.value }))}
                  className="field-input mt-1.5"
                >
                  {institutes.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.name} ({i.sector})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block">
                <span className="field-label">Title</span>
                <input
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  placeholder="e.g. CECOS Merit Award — 50% Tuition Waiver"
                  className="field-input mt-1.5"
                />
              </label>
              <div className="grid grid-cols-3 gap-3">
                <label className="block">
                  <span className="field-label">Min FSc %</span>
                  <input
                    type="number"
                    step="0.01"
                    value={draft.minFscPercentage}
                    onChange={(e) => setDraft((d) => ({ ...d, minFscPercentage: e.target.value }))}
                    placeholder="Optional"
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Waiver %</span>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={draft.waiverPercentage}
                    onChange={(e) => setDraft((d) => ({ ...d, waiverPercentage: e.target.value }))}
                    className="field-input mt-1.5"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Gender</span>
                  <select
                    value={draft.applicableGender}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, applicableGender: e.target.value as "ANY" | "FEMALE" | "MALE" }))
                    }
                    className="field-input mt-1.5"
                  >
                    <option value="ANY">ANY</option>
                    <option value="FEMALE">FEMALE</option>
                    <option value="MALE">MALE</option>
                  </select>
                </label>
              </div>
              <label className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] p-3 dark:border-[#282C32]">
                <div>
                  <p className="text-[13px] font-semibold text-ink">Automatic Merit Waiver (Auto-deducted on Challan)</p>
                  <p className="mt-0.5 text-[11px] text-body">
                    Keep OFF for Ehsaas, PEEF, need-based scrutiny, or top-3 position awards so net fees are never overstated.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={draft.isAutomaticMeritWaiver}
                  onChange={(e) => setDraft((d) => ({ ...d, isAutomaticMeritWaiver: e.target.checked }))}
                  className="h-4 w-4 accent-[#DC2626]"
                />
              </label>
              <label className="block">
                <span className="field-label">Conditions / Verification Note</span>
                <textarea
                  rows={3}
                  value={draft.conditions}
                  onChange={(e) => setDraft((d) => ({ ...d, conditions: e.target.value }))}
                  className="field-input mt-1.5"
                />
              </label>

              {msg ? (
                <div
                  className={cn(
                    "rounded-[10px] border px-3 py-2.5 text-[12px]",
                    msg.type === "ok"
                      ? "border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626]"
                      : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F]",
                  )}
                >
                  {msg.text}
                </div>
              ) : null}

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={save}
                  disabled={pending}
                  className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:opacity-60"
                >
                  {pending ? "Saving..." : "Save to DB"}
                </button>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-5 py-3 text-sm font-semibold text-ink dark:border-[#282C32]"
                >
                  Close
                </button>
              </div>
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
  const [cycleDraft, setCycleDraft] = useState({
    intakeSession: "",
    opensAt: "",
    closesAt: "",
    entryTestDate: "",
    officialPortalUrl: "",
    isOfficialVerified: false,
  });
  const [testDraft, setTestDraft] = useState({
    sessionLabel: "",
    registrationClosesAt: "",
    testDate: "",
    officialUrl: "",
    isOfficialVerified: false,
  });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [workspaceRow, setWorkspaceRow] = useState<AdminInstituteRow | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"programmes"|"fsc"|"scholarships"|"info">("programmes");

  const q = query.trim().toLowerCase();
  const filteredCycles = useMemo(
    () =>
      cycles.filter((c) => {
        if (filter === "VERIFIED" && !c.isOfficialVerified) return false;
        if (filter === "AWAITING" && c.isOfficialVerified) return false;
        if (q && !`${c.instituteName} ${c.instituteDistrict} ${c.intakeSession}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [cycles, filter, q],
  );

  const filteredTests = useMemo(
    () =>
      tests.filter((t) => {
        if (filter === "VERIFIED" && !t.isOfficialVerified) return false;
        if (filter === "AWAITING" && t.isOfficialVerified) return false;
        if (q && !`${t.title} ${t.testCode} ${t.conductingBody} ${t.sessionLabel}`.toLowerCase().includes(q)) return false;
        return true;
      }),
    [tests, filter, q],
  );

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
      if (!res.ok) {
        setMsg({ type: "err", text: res.error || "Save failed." });
        return;
      }
      setMsg({ type: "ok", text: res.message || "Saved ✓" });
    });
  }

  function saveTest() {
    if (!editingTest) return;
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
      if (!res.ok) {
        setMsg({ type: "err", text: res.error || "Save failed." });
        return;
      }
      setMsg({ type: "ok", text: res.message || "Saved ✓" });
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 3</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">
            Official Deadlines &amp; Cycle Verifier
          </h2>
          <p className="mt-1 text-sm text-body">
            Verify intake cycles and entrance test schedules — immediately reflected in /deadlines and xMerit Advisor.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(["ALL", "VERIFIED", "AWAITING"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-[5px] border px-3 py-2 text-[11px] font-semibold transition-colors",
                filter === f
                  ? "border-[#DC2626] bg-[#DC2626] text-white"
                  : "border-[#E2E4E8] bg-white text-body dark:border-[#282C32] dark:bg-[#17191C]",
              )}
            >
              {f === "ALL" ? "All" : f === "VERIFIED" ? "Verified" : "Awaiting Notice"}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
        <label className="block">
          <span className="field-label">Search institute / test / session</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ETEA, KMU-CAT, UET, Fall 2027..." className="field-input pl-9" />
          </div>
        </label>
      </div>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold tracking-[-0.02em] text-ink">Entrance Test Schedules</h3>
          <span className="font-mono text-[10px] text-body tabular-nums">{filteredTests.length} shown</span>
        </div>
        <div className="overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Test</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Session</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Reg Closes</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Test Date</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Status</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 text-right dark:border-[#282C32]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredTests.map((t) => (
                  <tr key={t.id} className="text-[12px] text-ink hover:bg-[#09090B]/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                      <div className="font-semibold">{t.title}</div>
                      <div className="mt-0.5 text-[10px] text-body">{t.testCode} · {t.conductingBody}</div>
                    </td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">{t.sessionLabel}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono text-[11px] dark:border-[#282C32]">{fmtDate(t.registrationClosesAt)}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono text-[11px] dark:border-[#282C32]">{fmtDate(t.testDate)}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                      <StatusPill ok={t.isOfficialVerified} label={t.isOfficialVerified ? "Verified" : "Awaiting notice"} />
                    </td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 text-right align-top dark:border-[#282C32]">
                      <button type="button" onClick={() => openTest(t)} className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#E2E4E8] px-3 py-1.5 text-[11px] font-semibold text-ink dark:border-[#282C32]">
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-bold tracking-[-0.02em] text-ink">Admission Cycles</h3>
          <span className="font-mono text-[10px] text-body tabular-nums">{filteredCycles.length} shown</span>
        </div>
        <div className="overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Institute</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Intake Session</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Opens</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Closes</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Status</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 text-right dark:border-[#282C32]">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredCycles.map((c) => (
                  <tr key={c.id} className="text-[12px] text-ink hover:bg-[#09090B]/[0.02] dark:hover:bg-white/[0.02]">
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                      <div className="font-semibold">{c.instituteName}</div>
                      <div className="mt-0.5 text-[10px] text-body">{c.instituteDistrict}</div>
                    </td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">{c.intakeSession}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono text-[11px] dark:border-[#282C32]">{fmtDate(c.opensAt)}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono text-[11px] dark:border-[#282C32]">{fmtDate(c.closesAt)}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                      <StatusPill ok={c.isOfficialVerified} label={c.isOfficialVerified ? "Verified" : "Awaiting notice"} />
                    </td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 text-right align-top dark:border-[#282C32]">
                      <button type="button" onClick={() => openCycle(c)} className="inline-flex items-center gap-1.5 rounded-[5px] border border-[#E2E4E8] px-3 py-1.5 text-[11px] font-semibold text-ink dark:border-[#282C32]">
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {editingCycle ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#111214]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E2E4E8] bg-[#FFFFFF] p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626]">Edit Admission Cycle</p>
                <h3 className="mt-1 text-lg font-bold text-ink">{editingCycle.instituteName}</h3>
              </div>
              <button type="button" onClick={() => setEditingCycle(null)} className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E4E8] text-body dark:border-[#282C32]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="field-label">Intake session</span><input value={cycleDraft.intakeSession} onChange={(e) => setCycleDraft((d) => ({ ...d, intakeSession: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Opens at</span><input type="datetime-local" value={cycleDraft.opensAt} onChange={(e) => setCycleDraft((d) => ({ ...d, opensAt: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Closes at</span><input type="datetime-local" value={cycleDraft.closesAt} onChange={(e) => setCycleDraft((d) => ({ ...d, closesAt: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Entry test date</span><input type="datetime-local" value={cycleDraft.entryTestDate} onChange={(e) => setCycleDraft((d) => ({ ...d, entryTestDate: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Official portal URL</span><input value={cycleDraft.officialPortalUrl} onChange={(e) => setCycleDraft((d) => ({ ...d, officialPortalUrl: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] p-3 dark:border-[#282C32]">
                <div><p className="text-[13px] font-semibold text-ink">Officially verified</p></div>
                <input type="checkbox" checked={cycleDraft.isOfficialVerified} onChange={(e) => setCycleDraft((d) => ({ ...d, isOfficialVerified: e.target.checked }))} className="h-4 w-4 accent-[#DC2626]" />
              </label>
              {msg ? <div className={cn("rounded-[10px] border px-3 py-2.5 text-[12px]", msg.type === "ok" ? "border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626]" : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F]")}>{msg.text}</div> : null}
              <div className="flex items-center gap-2 pt-2">
                <button type="button" onClick={saveCycle} disabled={pending} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C]">{pending ? "Saving..." : "Save to DB"}</button>
                <button type="button" onClick={() => setEditingCycle(null)} className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-5 py-3 text-sm font-semibold text-ink dark:border-[#282C32]">Close</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {editingTest ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#111214]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E2E4E8] bg-[#FFFFFF] p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626]">Edit Entrance Test</p>
                <h3 className="mt-1 text-lg font-bold text-ink">{editingTest.title}</h3>
              </div>
              <button type="button" onClick={() => setEditingTest(null)} className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E4E8] text-body dark:border-[#282C32]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="field-label">Session label</span><input value={testDraft.sessionLabel} onChange={(e) => setTestDraft((d) => ({ ...d, sessionLabel: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Registration closes at</span><input type="datetime-local" value={testDraft.registrationClosesAt} onChange={(e) => setTestDraft((d) => ({ ...d, registrationClosesAt: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Test date</span><input type="datetime-local" value={testDraft.testDate} onChange={(e) => setTestDraft((d) => ({ ...d, testDate: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="block"><span className="field-label">Official URL</span><input value={testDraft.officialUrl} onChange={(e) => setTestDraft((d) => ({ ...d, officialUrl: e.target.value }))} className="field-input mt-1.5" /></label>
              <label className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] p-3 dark:border-[#282C32]">
                <div><p className="text-[13px] font-semibold text-ink">Officially verified</p></div>
                <input type="checkbox" checked={testDraft.isOfficialVerified} onChange={(e) => setTestDraft((d) => ({ ...d, isOfficialVerified: e.target.checked }))} className="h-4 w-4 accent-[#DC2626]" />
              </label>
              {msg ? <div className={cn("rounded-[10px] border px-3 py-2.5 text-[12px]", msg.type === "ok" ? "border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626]" : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F]")}>{msg.text}</div> : null}
              <div className="flex items-center gap-2 pt-2">
                <button type="button" onClick={saveTest} disabled={pending} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C]">{pending ? "Saving..." : "Save to DB"}</button>
                <button type="button" onClick={() => setEditingTest(null)} className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-5 py-3 text-sm font-semibold text-ink dark:border-[#282C32]">Close</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function FscTab({ rows }: { rows: AdminFscRow[] }) {
  const [localRows, setLocalRows] = useState<AdminFscRow[]>(rows);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<AdminFscRow | null>(null);
  const [draft, setDraft] = useState({
    firstYearFee: "",
    secondYearFee: "",
    firstYearClosingMeritPercent: "",
    firstYearClosingMerit: "",
    acceptsSecondYearMigration: true,
  });
  const [msg, setMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const [workspaceRow, setWorkspaceRow] = useState<AdminInstituteRow | null>(null);
  const [workspaceTab, setWorkspaceTab] = useState<"programmes"|"fsc"|"scholarships"|"info">("programmes");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localRows.filter((r) => {
      if (!q) return true;
      return `${r.collegeName} ${r.groupName} ${r.district} ${r.biseBoard}`.toLowerCase().includes(q);
    });
  }, [localRows, query]);

  function openEdit(r: AdminFscRow) {
    setEditing(r);
    setDraft({
      firstYearFee: String(r.firstYearFee),
      secondYearFee: String(r.secondYearFee),
      firstYearClosingMeritPercent:
        r.firstYearClosingMeritPercent == null ? "" : String(r.firstYearClosingMeritPercent),
      firstYearClosingMerit: r.firstYearClosingMerit,
      acceptsSecondYearMigration: r.acceptsSecondYearMigration,
    });
    setMsg(null);
  }

  function save() {
    if (!editing) return;
    setMsg(null);
    startTransition(async () => {
      const y1 = Math.round(Number(draft.firstYearFee));
      const y2 = Math.round(Number(draft.secondYearFee));
      const pct =
        draft.firstYearClosingMeritPercent.trim() === ""
          ? null
          : Number(draft.firstYearClosingMeritPercent);
      const res = await upsertFscOverrideAction({
        collegeSlug: editing.collegeSlug,
        groupSlug: editing.groupSlug,
        firstYearFee: y1,
        secondYearFee: y2,
        firstYearClosingMeritPercent: pct,
        firstYearClosingMerit: draft.firstYearClosingMerit,
        acceptsSecondYearMigration: draft.acceptsSecondYearMigration,
      });
      if (!res.ok) {
        setMsg({ type: "err", text: res.error || "Save failed." });
        return;
      }
      setLocalRows((prev) =>
        prev.map((x) =>
          x.id === editing.id
            ? {
                ...x,
                firstYearFee: y1,
                secondYearFee: y2,
                firstYearClosingMeritPercent: pct,
                firstYearClosingMerit: draft.firstYearClosingMerit,
                acceptsSecondYearMigration: draft.acceptsSecondYearMigration,
              }
            : x,
        ),
      );
      setMsg({ type: "ok", text: res.message || "Saved ✓" });
    });
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 4</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">FSc Colleges &amp; Fees</h2>
        <p className="mt-1 text-sm text-body">
          Edit 1st-year &amp; 2nd-year FSc fees, Matric closing merits, and 2nd-year migration flags stored as live PostgreSQL overrides.
        </p>
      </div>

      <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
        <label className="block">
          <span className="field-label">Search FSc college or group</span>
          <div className="relative mt-1.5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-body" strokeWidth={1.7} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Islamia College, Edwardes, Hadaf, Pre-Medical, BISE Mardan..."
              className="field-input pl-9"
            />
          </div>
        </label>
      </div>

      <div className="overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-separate border-spacing-0 text-left">
            <thead>
              <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">College</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Group &amp; Shift</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">1st Yr Fee</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">2nd Yr Fee</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Closing %</th>
                <th className="border-b border-[#E2E4E8] px-4 py-3 text-right dark:border-[#282C32]">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr key={r.id} className="text-[12px] text-ink hover:bg-[#09090B]/[0.02] dark:hover:bg-white/[0.02]">
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <div className="font-semibold">{r.collegeShortName}</div>
                    <div className="mt-0.5 text-[10px] text-body">
                      {r.district} · {r.biseBoard}
                    </div>
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top dark:border-[#282C32]">
                    <div className="font-medium">{r.groupName}</div>
                    <div className="mt-0.5 text-[10px] text-body">{r.shift}</div>
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {formatPkr(r.firstYearFee)}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {formatPkr(r.secondYearFee)}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 align-top font-mono tabular-nums dark:border-[#282C32]">
                    {r.firstYearClosingMeritPercent == null ? "—" : `${r.firstYearClosingMeritPercent.toFixed(1)}%`}
                  </td>
                  <td className="border-b border-[#E2E4E8] px-4 py-3 text-right align-top dark:border-[#282C32]">
                    <button
                      type="button"
                      onClick={() => openEdit(r)}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-[5px] border border-[#E2E4E8] px-3 py-1.5 text-[11px] font-semibold text-ink dark:border-[#282C32]"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {editing ? (
        <div className="fixed inset-0 z-[90] flex justify-end bg-[#111214]/35 backdrop-blur-[2px]" role="dialog" aria-modal="true">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[#E2E4E8] bg-[#FFFFFF] p-5 shadow-2xl dark:border-[#282C32] dark:bg-[#17191C] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626]">
                  Edit FSc Group Override
                </p>
                <h3 className="mt-1 text-lg font-bold text-ink">{editing.groupName}</h3>
                <p className="mt-1 text-[12px] text-body">{editing.collegeName}</p>
              </div>
              <button type="button" onClick={() => setEditing(null)} className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] border border-[#E2E4E8] text-body dark:border-[#282C32]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="field-label">1st Year Fee (PKR)</span>
                  <input type="number" value={draft.firstYearFee} onChange={(e) => setDraft((d) => ({ ...d, firstYearFee: e.target.value }))} className="field-input mt-1.5" />
                </label>
                <label className="block">
                  <span className="field-label">2nd Year Fee (PKR)</span>
                  <input type="number" value={draft.secondYearFee} onChange={(e) => setDraft((d) => ({ ...d, secondYearFee: e.target.value }))} className="field-input mt-1.5" />
                </label>
              </div>
              <label className="block">
                <span className="field-label">Closing Merit %</span>
                <input type="number" step="0.01" value={draft.firstYearClosingMeritPercent} onChange={(e) => setDraft((d) => ({ ...d, firstYearClosingMeritPercent: e.target.value }))} className="field-input mt-1.5" />
              </label>
              <label className="block">
                <span className="field-label">Closing Merit Text Label</span>
                <input value={draft.firstYearClosingMerit} onChange={(e) => setDraft((d) => ({ ...d, firstYearClosingMerit: e.target.value }))} className="field-input mt-1.5" />
              </label>
              <label className="flex items-center justify-between gap-3 rounded-[8px] border border-[#E2E4E8] p-3 dark:border-[#282C32]">
                <div><p className="text-[13px] font-semibold text-ink">Accepts 2nd-Year Migration</p></div>
                <input type="checkbox" checked={draft.acceptsSecondYearMigration} onChange={(e) => setDraft((d) => ({ ...d, acceptsSecondYearMigration: e.target.checked }))} className="h-4 w-4 accent-[#DC2626]" />
              </label>
              {msg ? <div className={cn("rounded-[10px] border px-3 py-2.5 text-[12px]", msg.type === "ok" ? "border-[#DC2626]/20 bg-[#FEF2F2] text-[#DC2626]" : "border-[#B42318]/15 bg-[#FDECEC] text-[#9A2A1F]")}>{msg.text}</div> : null}
              <div className="flex items-center gap-2 pt-2">
                <button type="button" onClick={save} disabled={pending} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C]">{pending ? "Saving..." : "Save Override"}</button>
                <button type="button" onClick={() => setEditing(null)} className="inline-flex items-center gap-2 rounded-[8px] border border-[#E2E4E8] px-5 py-3 text-sm font-semibold text-ink dark:border-[#282C32]">Close</button>
              </div>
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

  const institutes = useMemo(
    () => ["ALL", ...Array.from(new Set(rows.map((r) => r.instituteName))).sort((a, b) => a.localeCompare(b))],
    [rows],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (contactType !== "ALL" && r.contactType !== contactType) return false;
      if (institute !== "ALL" && r.instituteName !== institute) return false;
      if (q && !`${r.instituteName} ${r.instituteSlug} ${r.intakeSession} ${r.contactType} ${r.contactValue}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [rows, contactType, institute, query]);

  const groupedCounts = useMemo(() => {
    const map = new Map<string, { instituteName: string; total: number; email: number; whatsapp: number }>();
    for (const r of filtered) {
      const prev = map.get(r.instituteName) ?? { instituteName: r.instituteName, total: 0, email: 0, whatsapp: 0 };
      prev.total += 1;
      if (r.contactType === "EMAIL") prev.email += 1;
      if (r.contactType === "WHATSAPP") prev.whatsapp += 1;
      map.set(r.instituteName, prev);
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
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-body">Tab 5</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-[-0.03em] text-ink">Student Deadline Alerts</h2>
          <p className="mt-1 text-sm text-body">“Notify me when open” subscriptions from the database.</p>
        </div>
        <button type="button" onClick={exportCsv} className="inline-flex items-center gap-2 rounded-[8px] bg-[#DC2626] px-5 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C]">
          <Download className="h-4 w-4" strokeWidth={1.8} />
          Export CSV
        </button>
      </div>

      <div className="grid gap-3 rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C] md:grid-cols-[1fr_220px_220px]">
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
        <div className="rounded-[10px] border border-[#E2E4E8] bg-white p-4 dark:border-[#282C32] dark:bg-[#17191C]">
          <h3 className="text-sm font-bold text-ink">Subscribers per institute</h3>
          <div className="mt-3 space-y-2">
            {groupedCounts.length === 0 ? (
              <p className="text-[12px] text-body">No alerts yet.</p>
            ) : (
              groupedCounts.map((g) => (
                <div key={g.instituteName} className="rounded-[10px] border border-[#E2E4E8] bg-[#FAFAFA] px-3 py-2.5 dark:border-[#282C32] dark:bg-[#111214]/50">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[12px] font-medium text-ink">{g.instituteName}</p>
                    <span className="font-mono text-[12px] font-bold text-[#DC2626]">{g.total}</span>
                  </div>
                  <p className="mt-1 font-mono text-[10px] text-body">Email {g.email} · WhatsApp {g.whatsapp}</p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="overflow-hidden rounded-[10px] border border-[#E2E4E8] bg-white dark:border-[#282C32] dark:bg-[#17191C]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-separate border-spacing-0 text-left">
              <thead>
                <tr className="text-[10px] font-semibold uppercase tracking-[0.1em] text-body">
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Institute</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Session</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Type</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Contact</th>
                  <th className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">Created</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr key={r.id} className="text-[12px] text-ink">
                    <td className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">{r.instituteName}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">{r.intakeSession}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 dark:border-[#282C32]">{r.contactType}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 font-mono text-[11px] dark:border-[#282C32]">{r.contactValue}</td>
                    <td className="border-b border-[#E2E4E8] px-4 py-3 font-mono text-[11px] text-body dark:border-[#282C32]">{fmtDate(r.createdAt)}</td>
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
