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
          "inline-flex items-center gap-1.5 rounded-full border border-[#109868]/30 bg-[#0E7C5B]/[0.05] px-3 py-2 text-[11px] font-semibold text-[#0E7C5B] transition-colors hover:bg-[#0E7C5B]/[0.1] dark:border-[#15A374]/25 dark:bg-[#15A374]/[0.08] dark:text-[#15A374]",
          props.className,
        )}
      >
        <Bell className={cn("h-3.5 w-3.5", props.compact && "h-3 w-3")} strokeWidth={1.8} />
        Notify me when open
      </button>

      {open ? (
        <div className="fixed inset-0 z-[80] flex items-end justify-center bg-[#121314]/35 p-3 backdrop-blur-[2px] sm:items-center" role="dialog" aria-modal="true" aria-label="Notify me when admissions open">
          <div className="w-full max-w-md rounded-[24px] border border-[#141716]/[0.1] bg-[#F7F8F5] p-5 shadow-[0_24px_60px_-24px_rgba(20,23,22,0.45)] dark:border-[#2C3034] dark:bg-[#181A1C]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#0E7C5B] dark:text-[#15A374]">Deadline reminder</p>
                <h3 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-ink">Notify me when open</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-body">
                  <span className="font-medium text-ink">{props.instituteName}</span> · {props.intakeSession}
                </p>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#141716]/[0.1] text-body hover:text-ink dark:border-[#2C3034]">
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            {status === "success" ? (
              <div className="mt-4 rounded-[16px] border border-[#109868]/20 bg-[#EAF6F1] p-4 dark:border-[#15A374]/20 dark:bg-[#12201B]">
                <p className="text-sm font-semibold text-[#0E7C5B] dark:text-[#15A374]">{message}</p>
                <button type="button" onClick={() => setOpen(false)} className="mt-4 inline-flex rounded-full bg-[#0E7C5B] px-4 py-2 text-[12px] font-semibold text-white dark:bg-[#15A374] dark:text-[#121314]">Done</button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-3">
                <div className="flex gap-2">
                  <button type="button" onClick={() => setContactType("EMAIL")} className={cn("inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2.5 text-[12px] font-semibold transition-colors", contactType === "EMAIL" ? "border-[#0E7C5B] bg-[#0E7C5B] text-white dark:border-[#15A374] dark:bg-[#15A374] dark:text-[#121314]" : "border-[#141716]/[0.1] bg-white/70 text-body dark:border-[#2C3034] dark:bg-[#1A1C1E]")}>
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.8} /> Email
                  </button>
                  <button type="button" onClick={() => setContactType("WHATSAPP")} className={cn("inline-flex flex-1 items-center justify-center gap-2 rounded-full border px-3 py-2.5 text-[12px] font-semibold transition-colors", contactType === "WHATSAPP" ? "border-[#0E7C5B] bg-[#0E7C5B] text-white dark:border-[#15A374] dark:bg-[#15A374] dark:text-[#121314]" : "border-[#141716]/[0.1] bg-white/70 text-body dark:border-[#2C3034] dark:bg-[#1A1C1E]")}>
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
                    className="w-full rounded-[14px] border border-[#141716]/[0.1] bg-white/80 px-3.5 py-3 text-sm text-ink outline-none transition placeholder:text-body/60 focus:border-[#0E7C5B]/45 focus:ring-2 focus:ring-[#0E7C5B]/10 dark:border-[#2C3034] dark:bg-[#121314] dark:focus:border-[#15A374]/45 dark:focus:ring-[#15A374]/10"
                  />
                  <span className="mt-1.5 block text-[10px] text-body/80">
                    {contactType === "WHATSAPP" ? "Pakistani format: +92 followed by 10 digits." : "We’ll only use this for this intake reminder."}
                  </span>
                </label>
                {status === "error" && message ? (
                  <p className="rounded-[10px] border border-[#B42318]/15 bg-[#FDECEC] px-3 py-2 text-[12px] text-[#9A2A1F] dark:border-[#F87171]/20 dark:bg-[#2A1616] dark:text-[#FCA5A5]">{message}</p>
                ) : null}
                <button type="submit" disabled={status === "loading"} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0E7C5B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0B6349] disabled:opacity-60 dark:bg-[#15A374] dark:text-[#121314] dark:hover:bg-[#129067]">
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
