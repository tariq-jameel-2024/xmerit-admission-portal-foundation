import { ArrowLeft, Calculator } from "lucide-react";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass-shell mx-auto max-w-2xl p-8 text-center sm:p-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-body">
        404 · Page not found
      </p>
      <h1 className="mt-4 text-[2rem] font-extrabold leading-tight tracking-[-0.04em] text-ink sm:text-[2.5rem]">
        This page is not in the directory
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-body">
        The route or institute record you requested does not exist. Return to the directory or calculate an aggregate across the mapped KPK programmes.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-transparent px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-[var(--text-ink)]/[0.03] dark:border-white/[0.12] dark:hover:bg-white/[0.04]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
          Back to home
        </Link>
        <Link
          href="/merit-calculator"
          className="inline-flex items-center gap-2 rounded-full bg-[var(--accent)] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent)] dark:bg-[var(--accent)] dark:text-[var(--bg-canvas)] dark:hover:bg-[var(--accent)]"
        >
          <Calculator className="h-4 w-4" strokeWidth={1.6} />
          Calculate aggregate
        </Link>
      </div>
    </div>
  );
}
