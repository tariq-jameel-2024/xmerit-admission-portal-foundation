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
          "inline-flex cursor-pointer items-center gap-1.5 rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-1.5 text-[11px] font-semibold text-[#B91C1C] transition-colors hover:border-[#DC2626]/50 dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]",
          props.className,
        )}
      >
        <Bell className={cn("h-3.5 w-3.5", props.compact && "h-3 w-3")} strokeWidth={1.8} />
        Notify me when open
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-black/45 p-3 backdrop-blur-[2px] sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="Notify me when admissions open"
        >
          <div className="w-full max-w-md rounded-[12px] border border-[#E2E4E8] bg-white p-5 shadow-[0_20px_50px_rgba(0,0,0,0.25)] dark:border-[#282C32] dark:bg-[#17191C]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[#DC2626] dark:text-[#EF4444]">
                  Deadline reminder
                </p>
                <h3 className="mt-1.5 text-lg font-bold tracking-[-0.02em] text-[#0B0D10] dark:text-[#F9FAFB]">
                  Notify me when open
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[#5A6270] dark:text-[#9CA3AF]">
                  <span className="font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">
                    {props.instituteName}
                  </span>{" "}
                  · {props.intakeSession}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-[7px] border border-[#E2E4E8] text-[#5A6270] hover:text-[#0B0D10] dark:border-[#282C32] dark:text-[#9CA3AF] dark:hover:text-[#F9FAFB]"
              >
                <X className="h-4 w-4" strokeWidth={1.8} />
              </button>
            </div>

            {status === "success" ? (
              <div className="mt-4 rounded-[8px] border border-[#E2E4E8] bg-[#F0F1F3] p-4 dark:border-[#282C32] dark:bg-[#1F2226]">
                <p className="text-sm font-semibold text-[#0B0D10] dark:text-[#F9FAFB]">{message}</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="mt-4 inline-flex cursor-pointer rounded-[8px] bg-[#DC2626] px-4 py-2 text-[12px] font-semibold text-white hover:bg-[#B91C1C]"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submit} className="mt-4 space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setContactType("EMAIL")}
                    className={cn(
                      "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border px-3 py-2 text-[12px] font-semibold transition-colors",
                      contactType === "EMAIL"
                        ? "border-[#DC2626] bg-[#DC2626] text-white"
                        : "border-[#E2E4E8] bg-white text-[#5A6270] hover:border-[#C6CAD2] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]",
                    )}
                  >
                    <Mail className="h-3.5 w-3.5" strokeWidth={1.8} /> Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setContactType("WHATSAPP")}
                    className={cn(
                      "inline-flex cursor-pointer items-center justify-center gap-2 rounded-[8px] border px-3 py-2 text-[12px] font-semibold transition-colors",
                      contactType === "WHATSAPP"
                        ? "border-[#DC2626] bg-[#DC2626] text-white"
                        : "border-[#E2E4E8] bg-white text-[#5A6270] hover:border-[#C6CAD2] dark:border-[#282C32] dark:bg-[#1F2226] dark:text-[#9CA3AF]",
                    )}
                  >
                    <MessageCircle className="h-3.5 w-3.5" strokeWidth={1.8} /> WhatsApp
                  </button>
                </div>
                <label className="block">
                  <span className="field-label mb-1.5">
                    {contactType === "EMAIL" ? "Email address" : "WhatsApp number (+92)"}
                  </span>
                  <input
                    value={contactValue}
                    onChange={(e) => setContactValue(e.target.value)}
                    type={contactType === "EMAIL" ? "email" : "tel"}
                    inputMode={contactType === "EMAIL" ? "email" : "tel"}
                    placeholder={contactType === "EMAIL" ? "you@example.com" : "+923001234567"}
                    required
                    className="field-input"
                  />
                  <span className="mt-1.5 block text-[10px] text-[#5A6270] dark:text-[#9CA3AF]">
                    {contactType === "WHATSAPP"
                      ? "Pakistani format: +92 followed by 10 digits."
                      : "We’ll only use this for this intake reminder."}
                  </span>
                </label>
                {status === "error" && message ? (
                  <p className="rounded-[7px] border border-[#FECACA] bg-[#FEF2F2] px-3 py-2 text-[12px] text-[#B91C1C] dark:border-[rgba(239,68,68,0.28)] dark:bg-[rgba(239,68,68,0.10)] dark:text-[#FCA5A5]">
                    {message}
                  </p>
                ) : null}
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="btn-primary w-full py-2.5 text-sm disabled:opacity-60"
                >
                  <Bell className="h-4 w-4" strokeWidth={1.8} />
                  {status === "loading" ? "Saving..." : "Save reminder"}
                </button>
                <p className="text-[10px] leading-relaxed text-[#5A6270] dark:text-[#9CA3AF]">
                  No spam. One reminder intent per intake. Always verify on the official portal.
                </p>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
