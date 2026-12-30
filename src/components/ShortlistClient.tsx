"use client";

import { ArrowUpRight, Bookmark, Calendar, ExternalLink, FileDown, MessageCircle, Printer, Trash2 } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import { useShortlist } from "@/context/ShortlistContext";
import { cn } from "@/lib/format";

function fmtPkr(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  return `PKR ${Math.round(n).toLocaleString("en-PK")}`;
}
function fmtPct(n: number | null | undefined) {
  if (n == null || !Number.isFinite(n)) return "—";
  return `${n.toFixed(2)}%`;
}

export function ShortlistClient() {
  const { items, snapshot, remove, clear, hydrated } = useShortlist();

  const generatedDate = useMemo(() => {
    return new Intl.DateTimeFormat("en-PK", { dateStyle: "full", timeZone: "Asia/Karachi" }).format(new Date());
  }, []);

  const whatsappText = useMemo(() => {
    const lines: string[] = [];
    lines.push("*xMerit — Student Admission & Fee Dossier*");
    lines.push(`Date: ${generatedDate}`);
    if (snapshot) {
      lines.push("");
      lines.push("*Student Snapshot*");
      lines.push(`Matric: ${snapshot.matricMarks}/${snapshot.matricTotal} (${snapshot.matricPercent.toFixed(2)}%)`);
      lines.push(`FSc: ${snapshot.fscMarks}/${snapshot.fscTotal} (${snapshot.fscPercent.toFixed(2)}%)`);
      lines.push(`Group: ${snapshot.studyGroup} · Gender: ${snapshot.gender}`);
      lines.push(`Test: ${snapshot.testScoreLabel}`);
      if (snapshot.isHafiz) lines.push("Hafiz-e-Quran: Yes (+20 marks)");
      if (snapshot.gapYears > 0) lines.push(`Gap years: ${snapshot.gapYears}`);
      lines.push(`Quota: ${snapshot.quotaLabel}`);
    }
    lines.push("");
    lines.push(`*Shortlisted Options (${items.length})*`);
    if (items.length === 0) {
      lines.push("No options saved yet.");
    } else {
      items.forEach((it, i) => {
        lines.push("");
        lines.push(`${i + 1}. ${it.title}`);
        lines.push(`   Institute: ${it.instituteName}${it.district ? ` (${it.district})` : ""}`);
        if (it.yourMerit != null || it.closingMerit != null) {
          lines.push(`   Merit: Your ${fmtPct(it.yourMerit)} vs Closing ${fmtPct(it.closingMerit)}${it.chanceLabel ? ` (${it.chanceLabel})` : ""}`);
        }
        if (it.quotaLabel) lines.push(`   Quota: ${it.quotaLabel}`);
        if (it.originalFeeLabel) lines.push(`   Original fee: ${it.originalFeeLabel}`);
        if (it.waiverPercent != null && it.waiverPercent > 0) lines.push(`   Waiver: ${it.waiverPercent}%${it.netFeeLabel ? ` → Net: ${it.netFeeLabel}` : ""}`);
        if (it.fscTotal != null && it.kind === "FSC_TRACK") lines.push(`   2-year total: ${fmtPkr(it.fscTotal)}`);
        if (it.hostel === true) lines.push("   Hostel: Available");
        if (it.officialUrl) lines.push(`   Official: ${it.officialUrl}`);
        if (it.detailHref) lines.push(`   xMerit: https://xmerit.pk${it.detailHref}`);
      });
    }
    lines.push("");
    lines.push("Verify all dates/fees on official portals. Generated via xMerit.");
    return lines.join("\n");
  }, [items, snapshot, generatedDate]);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(whatsappText)}`;

  function onPrint() {
    window.print();
  }

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          @page { size: A4 portrait; margin: 14mm 12mm; }
          html, body { background: #fff !important; color: #111 !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          body * { visibility: hidden !important; }
          #xmerit-print-dossier, #xmerit-print-dossier * { visibility: visible !important; }
          #xmerit-print-dossier { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; margin: 0 !important; background: #fff !important; }
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          .print-card { box-shadow: none !important; border: 1px solid var(--bg-surface) !important; background: #fff !important; }
          .print-table th, .print-table td { border-color: var(--bg-surface) !important; color: #111 !important; }
          a { color: var(--accent) !important; text-decoration: none !important; }
        }
        @media screen {
          .print-only { display: none; }
        }
      `}</style>

      <div className="no-print flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] dark:text-[var(--accent)]">Student &amp; Parent Planning</p>
          <h1 className="mt-2 text-[2rem] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[2.6rem]">
            My Shortlist &amp; <span className="text-[var(--accent)] dark:text-[var(--accent)]">Parents Decision PDF</span>
          </h1>
          <p className="mt-2 max-w-3xl text-sm leading-relaxed text-body">
            Save up to 6 options, compare them side by side, share on WhatsApp, or print a clean A4 dossier for family review. Data stays on this device.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={onPrint} className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">
            <Printer className="h-4 w-4" strokeWidth={1.8} />
            Download Parents PDF
          </button>
          <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white/70 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)] dark:hover:bg-[var(--bg-surface)]">
            <MessageCircle className="h-4 w-4" strokeWidth={1.8} />
            Share on WhatsApp
          </a>
          {items.length > 0 ? (
            <button type="button" onClick={clear} className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-transparent px-4 py-3 text-sm font-semibold text-body transition-colors hover:text-[#9A2A1F] dark:border-[var(--border-hairline)]">
              <Trash2 className="h-4 w-4" strokeWidth={1.8} />
              Clear
            </button>
          ) : null}
        </div>
      </div>

      <div id="xmerit-print-dossier" className="space-y-5">
        <div className="print-card rounded-[28px] border border-[var(--border-hairline)] bg-white/72 p-5 shadow-sm dark:border-white/[0.09] dark:bg-[var(--bg-surface)] sm:p-6">
          <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-4 dark:border-white/[0.08] sm:flex-row sm:items-start sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent)] text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]">
                  <Bookmark className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">xMerit.pk</p>
                  <h2 className="text-xl font-extrabold tracking-[-0.03em] text-ink sm:text-2xl">Student Admission &amp; Fee Dossier</h2>
                </div>
              </div>
              <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-body">
                A parent-friendly summary of shortlisted options, merit position, fee/waiver estimates, and official verification links. Always confirm final admission, fee, and deadline on the official portal.
              </p>
            </div>
            <div className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/60">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-body">Generated</p>
              <p className="mt-1 text-sm font-semibold text-ink">{generatedDate}</p>
              <p className="mt-1 text-[11px] text-body">Pakistan Time (PKT)</p>
            </div>
          </div>

          <div className="mt-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[var(--accent)] dark:text-[var(--accent)]" strokeWidth={1.8} />
              <h3 className="text-sm font-bold tracking-[-0.01em] text-ink">Student Academic Snapshot</h3>
            </div>
            {snapshot ? (
              <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: "Matric / SSC", value: `${snapshot.matricMarks}/${snapshot.matricTotal}`, sub: `${snapshot.matricPercent.toFixed(2)}%` },
                  { label: "FSc / Inter", value: `${snapshot.fscMarks}/${snapshot.fscTotal}`, sub: `${snapshot.fscPercent.toFixed(2)}%` },
                  { label: "Group & Gender", value: snapshot.studyGroup, sub: snapshot.gender },
                  { label: "Entry Test", value: snapshot.testScoreLabel, sub: snapshot.quotaLabel },
                ].map((c) => (
                  <div key={c.label} className="rounded-[14px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/50">
                    <p className="font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-body">{c.label}</p>
                    <p className="mt-1 text-[13px] font-semibold text-ink break-words">{c.value}</p>
                    <p className="mt-0.5 text-[11px] text-body break-words">{c.sub}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-[14px] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/40">
                <p className="text-sm font-medium text-ink">No calculator snapshot saved yet.</p>
                <p className="mt-1 text-[12px] leading-relaxed text-body">
                  Run the <Link href="/merit-calculator" className="font-semibold text-[var(--accent)] underline underline-offset-2 dark:text-[var(--accent)]">Merit Calculator</Link> to attach your marks, test score, and quota to this dossier.
                </p>
              </div>
            )}
            {snapshot && (snapshot.isHafiz || snapshot.gapYears > 0) ? (
              <p className="mt-2 text-[11px] text-body">
                Adjustments: {snapshot.isHafiz ? "Hafiz-e-Quran (+20 marks)" : ""}{snapshot.isHafiz && snapshot.gapYears > 0 ? " · " : ""}{snapshot.gapYears > 0 ? `Gap years: ${snapshot.gapYears} (-${snapshot.gapYears * 10} marks)` : ""}
              </p>
            ) : null}
          </div>
        </div>

        <div className="print-card rounded-[28px] border border-[var(--border-hairline)] bg-white/72 p-5 shadow-sm dark:border-white/[0.09] dark:bg-[var(--bg-surface)] sm:p-6">
          <div className="flex items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-bold tracking-[-0.02em] text-ink">Shortlisted Options ({items.length}/6)</h3>
              <p className="mt-1 text-[12px] text-body">Side-by-side comparison for family decision-making. Net fee is an estimate based on published/eligible waiver rules.</p>
            </div>
          </div>

          {!hydrated ? (
            <p className="mt-4 text-sm text-body">Loading shortlist…</p>
          ) : items.length === 0 ? (
            <div className="mt-4 rounded-[16px] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-center dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/40">
              <p className="text-sm font-semibold text-ink">No saved options yet</p>
              <p className="mt-1 text-[12px] text-body">Use “Save to Plan” on calculator results, programme pages, or FSc college tracks.</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 no-print">
                <Link href="/merit-calculator" className="rounded-full bg-[var(--accent)] px-4 py-2 text-[12px] font-semibold text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]">Open Merit Calculator</Link>
                <Link href="/universities" className="rounded-full border border-[var(--border-hairline)] px-4 py-2 text-[12px] font-semibold text-ink dark:border-[var(--border-hairline)]">Browse Universities</Link>
              </div>
            </div>
          ) : (
            <div className="mt-4 overflow-x-auto -mx-1 px-1">
              <table className="print-table w-full min-w-[980px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr className="text-[10px] font-semibold uppercase tracking-[0.09em] text-body">
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Institute</th>
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Programme / Group</th>
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Your Merit vs Closing %</th>
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Original Fee</th>
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Eligible Waiver &amp; Net Fee</th>
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Hostel</th>
                    <th className="border-b border-[var(--border-hairline)] px-3 py-2.5 dark:border-white/[0.1]">Official Portal</th>
                    <th className="no-print border-b border-[var(--border-hairline)] px-3 py-2.5 text-right dark:border-white/[0.1]">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((it) => {
                    const meritCell = (it.yourMerit != null || it.closingMerit != null)
                      ? (
                        <div>
                          <div className="font-mono text-[12px] font-semibold text-ink tabular-nums">
                            {fmtPct(it.yourMerit)} <span className="font-sans font-normal text-body">vs</span> {fmtPct(it.closingMerit)}
                          </div>
                          <div className="mt-0.5 text-[10px] text-body">
                            {it.chanceLabel || "—"}{it.quotaLabel ? ` · ${it.quotaLabel}` : ""}{it.closingLabel ? ` · ${it.closingLabel}` : ""}
                          </div>
                        </div>
                      )
                      : <span className="text-[11px] text-body">{it.chanceLabel || "—"}{it.closingMerit != null ? ` (Closing ${fmtPct(it.closingMerit)})` : ""}</span>;
                    const waiverCell = (it.waiverPercent != null && it.waiverPercent > 0)
                      ? (
                        <div>
                          <div className="text-[12px] font-semibold text-[var(--accent)] dark:text-[var(--accent)]">{it.waiverPercent}% waiver</div>
                          <div className="mt-0.5 font-mono text-[11px] text-ink tabular-nums">{it.netFeeLabel || (it.netFee != null ? fmtPkr(it.netFee) : "—")}</div>
                        </div>
                      )
                      : <span className="text-[11px] text-body">{it.netFeeLabel || "No waiver matched"}</span>;
                    return (
                      <tr key={it.id} className="align-top text-[12px] text-ink">
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 dark:border-white/[0.07]">
                          <div className="font-semibold">{it.instituteShortName || it.instituteName}</div>
                          <div className="mt-0.5 text-[10px] text-body">{it.district || ""}</div>
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 dark:border-white/[0.07]">
                          <div className="font-medium leading-snug">{it.title}</div>
                          <div className="mt-0.5 text-[10px] uppercase tracking-[0.04em] text-body">{it.kind === "FSC_TRACK" ? "FSc Track" : "BS Programme"}</div>
                          {it.notes ? <div className="mt-1 text-[10px] text-body">{it.notes}</div> : null}
                        </td>
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 dark:border-white/[0.07]">{meritCell}</td>
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 font-mono text-[11px] tabular-nums dark:border-white/[0.07]">{it.originalFeeLabel || "—"}</td>
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 dark:border-white/[0.07]">{waiverCell}</td>
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 text-[11px] dark:border-white/[0.07]">{it.hostel === true ? "Yes" : it.hostel === false ? "No" : "Check portal"}</td>
                        <td className="border-b border-[var(--border-hairline)] px-3 py-3 dark:border-white/[0.07]">
                          {it.officialUrl ? (
                            <a href={it.officialUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline dark:text-[var(--accent)]">
                              Verify <ExternalLink className="h-3 w-3" strokeWidth={1.7} />
                            </a>
                          ) : <span className="text-[11px] text-body">—</span>}
                          <div className="mt-1">
                            <Link href={it.detailHref} className="text-[10px] text-body underline underline-offset-2 hover:text-ink">xMerit detail</Link>
                          </div>
                        </td>
                        <td className="no-print border-b border-[var(--border-hairline)] px-3 py-3 text-right dark:border-white/[0.07]">
                          <button type="button" onClick={() => remove(it.id)} className="inline-flex items-center gap-1 rounded-full border border-[var(--border-hairline)] px-2.5 py-1.5 text-[10px] font-semibold text-body hover:text-[#9A2A1F] dark:border-[var(--border-hairline)]">
                            Remove
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="print-card rounded-[20px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 dark:border-[var(--border-hairline)] dark:bg-[var(--bg-canvas)]/50">
          <p className="text-[11px] leading-relaxed text-body">
            <span className="font-semibold text-ink">Verification note:</span> xMerit is a planning aid. Aggregate calculations, closing merits, quotas, waivers, hostel availability, and deadlines must be verified on the official institute/HEC/HED portal before applying or paying fees. Net fee shown is an estimate based on the selected/eligible waiver tier.
          </p>
          <p className="mt-2 font-mono text-[10px] text-body/80">xmerit.pk · Student Admission &amp; Fee Dossier · {generatedDate}</p>
        </div>
      </div>
    </div>
  );
}
