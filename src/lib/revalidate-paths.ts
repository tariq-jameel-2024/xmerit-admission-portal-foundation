import { revalidatePath } from "next/cache";

/**
 * Revalidates all public & admin Next.js routes affected by live PostgreSQL edits.
 */
export function revalidateAllPublicPaths(): void {
  revalidatePath("/");
  revalidatePath("/merit-calculator");
  revalidatePath("/universities");
  revalidatePath("/hed-bs-colleges");
  revalidatePath("/fsc-colleges");
  revalidatePath("/fsc-colleges/[collegeSlug]", "page");
  revalidatePath("/fsc-colleges/[collegeSlug]/[groupSlug]", "page");
  revalidatePath("/compare");
  revalidatePath("/deadlines");
  revalidatePath("/past-papers");
  revalidatePath("/past-papers/tests/[testCode]", "page");
  revalidatePath("/past-papers/universities/[slug]", "page");
  revalidatePath("/institutes/[slug]", "page");
  revalidatePath("/institutes/[slug]/programs/[programSlug]", "page");
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
  revalidatePath("/admin");
}
