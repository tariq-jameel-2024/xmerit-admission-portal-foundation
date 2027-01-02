import "dotenv/config";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

import { buildSnapshotDataset } from "../src/data/kpk-dataset";
import { admissionCycleSeed, entranceTestScheduleSeed } from "../src/data/kpk-deadlines";
import { allKpkFscColleges } from "../src/data/kpk-fsc-colleges";
import { CENTRALIZED_TESTS } from "../src/data/past-papers-tests";
import { readAdminOverrides } from "../src/lib/admin-overrides";

const execFileAsync = promisify(execFile);

interface UrlEntry {
  url: string;
  sources: string[];
}

export interface ProbeResult {
  url: string;
  ok: boolean;
  status: number | null;
  finalUrl: string | null;
  error: string | null;
  sources: string[];
}

const BROWSER_UA =
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function probeUrl(url: string): Promise<Omit<ProbeResult, "sources">> {
  const tryFetch = async (method: "GET" | "HEAD") => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    try {
      const res = await fetch(url, {
        method,
        redirect: "follow",
        signal: controller.signal,
        headers: {
          "User-Agent": BROWSER_UA,
          Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        },
      });
      // Drain body cleanly to avoid socket leaks
      try {
        await res.body?.cancel();
      } catch {
        // ignore cancel error
      }

      // Some Cloudflare sites block Node undici TLS JA3 while returning HTTP 200 to standard OpenSSL/browser TLS.
      if (res.status === 403 && res.headers.get("cf-mitigated") === "challenge") {
        try {
          const { stdout } = await execFileAsync(
            "curl",
            ["-sS", "-L", "--max-time", "10", "-o", "/dev/null", "-w", "%{http_code} %{url_effective}", "-A", BROWSER_UA, url],
            { timeout: 12_000 },
          );
          const parts = stdout.trim().split(" ");
          const curlCode = Number(parts[0]);
          const curlFinal = parts[1] || url;
          if (Number.isFinite(curlCode) && curlCode >= 200 && curlCode < 400) {
            return {
              url,
              ok: true,
              status: curlCode,
              finalUrl: curlFinal,
              error: null,
            };
          }
        } catch {
          // keep original 403 failure if curl also fails
        }
      }

      return {
        url,
        ok: res.status >= 200 && res.status < 400,
        status: res.status,
        finalUrl: res.url || url,
        error: res.status >= 400 ? `HTTP ${res.status}` : null,
      };
    } catch (err) {
      const msg =
        err instanceof Error
          ? (err.cause instanceof Error ? `${err.message} (${err.cause.message})` : err.message)
          : String(err);
      return {
        url,
        ok: false,
        status: null,
        finalUrl: null,
        error: msg,
      };
    } finally {
      clearTimeout(timer);
    }
  };

  // Prefer GET directly because many Pakistani `.edu.pk` servers reject HEAD with 405/403
  return tryFetch("GET");
}

function addEntry(map: Map<string, Set<string>>, url: string | null | undefined, source: string) {
  if (!url || !url.trim()) return;
  const trimmed = url.trim();
  const set = map.get(trimmed) ?? new Set<string>();
  set.add(source);
  map.set(trimmed, set);
}

async function collectAllUrls(): Promise<UrlEntry[]> {
  const urlMap = new Map<string, Set<string>>();

  const institutes = buildSnapshotDataset();
  for (const b of institutes) {
    addEntry(urlMap, b.institute.applyUrl, `Institute:${b.institute.slug}`);
  }

  for (const col of allKpkFscColleges) {
    addEntry(urlMap, col.applyUrl, `FSc:${col.slug}`);
    addEntry(urlMap, col.meritListUrl, `FScMerit:${col.slug}`);
  }

  for (const t of entranceTestScheduleSeed) {
    addEntry(urlMap, t.officialUrl, `Test:${t.testCode}`);
  }

  for (const c of admissionCycleSeed) {
    addEntry(urlMap, c.officialPortalUrl, `Cycle:${c.instituteId}`);
  }

  for (const ct of CENTRALIZED_TESTS) {
    addEntry(urlMap, ct.officialUrl, `PastPaperTest:${ct.testCode}`);
  }

  const overrides = await readAdminOverrides();
  for (const [key, inst] of Object.entries(overrides.institutes ?? {})) {
    addEntry(urlMap, inst.applyUrl, `OverrideInst:${key}`);
  }
  for (const [key, cyc] of Object.entries(overrides.cycles ?? {})) {
    addEntry(urlMap, cyc.officialPortalUrl, `OverrideCycle:${key}`);
  }
  for (const [key, tst] of Object.entries(overrides.tests ?? {})) {
    addEntry(urlMap, tst.officialUrl, `OverrideTest:${key}`);
  }

  return Array.from(urlMap.entries())
    .map(([url, set]) => ({ url, sources: Array.from(set) }))
    .sort((a, b) => a.url.localeCompare(b.url));
}

async function runPool<T, R>(items: readonly T[], concurrency: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let idx = 0;

  async function worker() {
    while (true) {
      const current = idx++;
      if (current >= items.length) break;
      results[current] = await fn(items[current]!);
    }
  }

  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, () => worker()));
  return results;
}

async function main() {
  const entries = await collectAllUrls();
  console.log(`\nChecking ${entries.length} unique URLs across KPK universities, BS/FSc colleges, entrance tests & overrides...\n`);

  const results = await runPool(entries, 10, async (entry) => {
    const probed = await probeUrl(entry.url);
    return { ...probed, sources: entry.sources };
  });

  const okList = results.filter((r) => r.ok);
  const failList = results.filter((r) => !r.ok);

  console.log("STATUS | URL -> FINAL URL | SOURCES");
  console.log("-".repeat(100));
  for (const r of results) {
    const code = r.status !== null ? `HTTP ${r.status}` : "ERR";
    const statusBadge = r.ok ? `OK   [${code}]` : `FAIL [${code}]`;
    const redir = r.finalUrl && r.finalUrl !== r.url ? ` -> ${r.finalUrl}` : "";
    const err = r.error && r.status === null ? ` (${r.error})` : "";
    const srcSummary =
      r.sources.length <= 2
        ? r.sources.join(", ")
        : `${r.sources.slice(0, 2).join(", ")} (+${r.sources.length - 2} more)`;
    console.log(`${statusBadge} | ${r.url}${redir}${err} | ${srcSummary}`);
  }

  console.log("\nSUMMARY:");
  console.log(`  Total unique URLs : ${results.length}`);
  console.log(`  Reachable (2xx/3xx): ${okList.length}`);
  console.log(`  Failing / Blocked  : ${failList.length}`);

  if (failList.length > 0) {
    console.log("\nFAILING URLS DETAIL:");
    for (const f of failList) {
      console.log(`  - ${f.url}: ${f.error ?? `HTTP ${f.status}`} [${f.sources.join(", ")}]`);
    }
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
