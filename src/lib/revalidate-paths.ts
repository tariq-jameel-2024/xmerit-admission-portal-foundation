import { revalidatePath } from "next/cache";

function safeRevalidate(path: string, type?: "page" | "layout"): void {
  try {
    if (type) revalidatePath(path, type);
    else revalidatePath(path);
  } catch {
    // Safe no-op when invoked outside a Next.js request/server-action context
    // (for example from CLI verification scripts).
  }
}

/**
 * Revalidates all public & admin Next.js routes affected by live PostgreSQL
 * (or local override ledger) edits.
 *
 * `revalidatePath("/", "layout")` invalidates the root layout and every nested
 * page beneath it so all public routes pick up fresh ledger data immediately.
 */
export function revalidateAllPublicPaths(): void {
  safeRevalidate("/", "layout");
  safeRevalidate("/merit-calculator");
  safeRevalidate("/universities");
  safeRevalidate("/hed-bs-colleges");
  safeRevalidate("/fsc-colleges");
  safeRevalidate("/fsc-colleges/[collegeSlug]", "page");
  safeRevalidate("/fsc-colleges/[collegeSlug]/[groupSlug]", "page");
  safeRevalidate("/fields");
  safeRevalidate("/compare");
  safeRevalidate("/deadlines");
  safeRevalidate("/map");
  safeRevalidate("/shortlist");
  safeRevalidate("/past-papers");
  safeRevalidate("/past-papers/[slug]", "page");
  safeRevalidate("/past-papers/tests/[testCode]", "page");
  safeRevalidate("/past-papers/universities/[slug]", "page");
  safeRevalidate("/institutes/[slug]", "page");
  safeRevalidate("/institutes/[slug]/programs/[programSlug]", "page");
  safeRevalidate("/api/search-index");
  safeRevalidate("/sitemap.xml");
  safeRevalidate("/robots.txt");
  safeRevalidate("/admin");
}
