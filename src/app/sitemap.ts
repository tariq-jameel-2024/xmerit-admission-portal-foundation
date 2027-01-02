import type { MetadataRoute } from "next";

import { slugifyProgram } from "@/lib/format";
import { loadLiveLedger } from "@/lib/live-ledger";
import { getPastPapersSummary } from "@/lib/repository";
import { absoluteUrl } from "@/lib/seo";
import { PAST_PAPER_BLUEPRINTS } from "@/data/kpk-past-papers";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: Array<{
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  }> = [
    { path: "/", priority: 1.0, changeFrequency: "weekly" },
    { path: "/merit-calculator", priority: 0.95, changeFrequency: "weekly" },
    { path: "/universities", priority: 0.9, changeFrequency: "weekly" },
    { path: "/hed-bs-colleges", priority: 0.9, changeFrequency: "weekly" },
    { path: "/fsc-colleges", priority: 0.9, changeFrequency: "weekly" },
    { path: "/fields", priority: 0.85, changeFrequency: "weekly" },
    { path: "/compare", priority: 0.85, changeFrequency: "weekly" },
    { path: "/deadlines", priority: 0.9, changeFrequency: "weekly" },
    { path: "/past-papers", priority: 0.85, changeFrequency: "weekly" },
    { path: "/map", priority: 0.85, changeFrequency: "weekly" },
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  const [ledger, pastPapers] = await Promise.all([
    loadLiveLedger(),
    getPastPapersSummary(),
  ]);

  for (const bundle of ledger.institutes) {
    const inst = bundle.institute;
    entries.push({
      url: absoluteUrl(`/institutes/${inst.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    });

    for (const program of bundle.programs) {
      const programSlug = slugifyProgram(program.name);
      entries.push({
        url: absoluteUrl(`/institutes/${inst.slug}/programs/${programSlug}`),
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  }

  for (const college of ledger.fscColleges) {
    entries.push({
      url: absoluteUrl(`/fsc-colleges/${college.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    });
    for (const group of college.groups) {
      entries.push({
        url: absoluteUrl(`/fsc-colleges/${college.slug}/${group.slug}`),
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.75,
      });
    }
  }

  // Past papers: centralized test pages + university past-paper pages
  for (const t of pastPapers.centralTests) {
    entries.push({
      url: absoluteUrl(`/past-papers/tests/${t.test.testCode.toLowerCase()}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }
  for (const u of pastPapers.universities) {
    entries.push({
      url: absoluteUrl(`/past-papers/universities/${u.institute.slug}`),
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.7,
    });
  }

  // Blueprint detail pages (offline-first catalog)
  for (const p of PAST_PAPER_BLUEPRINTS) {
    entries.push({
      url: absoluteUrl(`/past-papers/${p.slug}`),
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  // Deduplicate by URL (defensive)
  const seen = new Set<string>();
  return entries.filter((e) => {
    if (seen.has(e.url)) return false;
    seen.add(e.url);
    return true;
  });
}
