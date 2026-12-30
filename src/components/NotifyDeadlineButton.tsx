"use client";

import { Bell, Mail, MessageCircle, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/format";

export function NotifyDeadlineButton(props: {
  instituteSlug: string;
  instituteName: string;
  intakeSession: string;
  className?: string;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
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
          instituteSlug: props.instituteSlug,
          instituteName: props.instituteName,
          intakeSession: props.intakeSession,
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
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn(
          "inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/[0.05] px-3 py-2 text-[11px] font-semibold text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/[0.1] dark:border-[var(--accent)]/25 dark:bg-[var(--accent)]/[0.08] dark:text-[var(--accent)]",
          props.className,
        )}
      >
        <Bell className={cn("h-3.5 w-3.5", props.compact && "h-3 w-3")} strokeWidth={1.8} />
        Notify me when open
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[var(--bg-canvas)]/35 p-3 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-label="Notify me when admissions open">
          <div className="w-full max-w-md rounded-[24px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 shadow-[0_24px_60px_-24px_rgba(20,23,22,0.45)] dark:border-[var(--border-hairline)] dark:bg-[var(--bg-surface)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)] dark:text-[var(--accent)]">Deadline reminder</p>
                <h3 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-ink">Notify me when open</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-body">
                  <span className="font-medium text-ink">{props.instituteName}</span> · {props.intakeSession}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-hairline)] text-body hover:text-ink dark:border-[var(--border-hairline)]">
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            {status === "success" ? (
              <div className="mt-4 rounded-[16px] border border-[var(--accent)]/20 bg-[var(--bg-surface)] p-4 dark:border-[var(--accent)]/20 dark:bg-[var(--bg-surface)]">
                <p className="text-sm font-semibold text-[var(--accent)] dark:text-[var(--accent)]">{message}</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-4 inline-flex rounded-full bg-[var(--accent)] px-4 py-2 text-[12px] font-semibold text-white dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)]">Done</button>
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
                <button type="submit" disabled={status === "loading"} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] disabled:opacity-60 dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]">
                  <Bell className="h-4 w-4" strokeWidth={1.8} />
                  {status === "loading" ? "Saving..." : "Save reminder"}
                </button>
                <p className="text-[10px] leading-relaxed text-body/80">No spam. One reminder intent per intake. Always verify on the official portal.</p>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
