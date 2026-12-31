import type { MetadataRoute } from "next";

import { buildSnapshotDataset } from "@/data/kpk-dataset";
import { getAllFscColleges } from "@/data/kpk-fsc-colleges";
import { slugifyProgram } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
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

  const institutes = buildSnapshotDataset();
  for (const bundle of institutes) {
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

  const fscColleges = getAllFscColleges();
  for (const college of fscColleges) {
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

  // Deduplicate by URL (defensive)
  const seen = new Set<string>();
  return entries.filter((e) => {
    if (seen.has(e.url)) return false;
    seen.add(e.url);
    return true;
  });
}
