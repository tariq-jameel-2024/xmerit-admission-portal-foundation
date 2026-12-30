/** Small, dependency-free presentation helpers shared by server and client code. */

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

const amountFormatter = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function formatPkr(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `PKR ${amountFormatter.format(Math.round(value))}`;
}

export function formatCompactPkr(value: number | null | undefined): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  if (value >= 1_000_000) return `PKR ${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `PKR ${Math.round(value / 1_000)}k`;
  return `PKR ${Math.round(value)}`;
}

export function formatPercent(value: number | null | undefined, digits = 2): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  return `${value.toFixed(digits)}%`;
}

export function formatSigned(value: number | null | undefined, digits = 2): string {
  if (typeof value !== "number" || !Number.isFinite(value)) return "—";
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(digits)}`;
}

/** Parses a calendar date (YYYY-MM-DD) as UTC midnight so no timezone can shift it. */
function parseIsoDate(isoDate: string): Date | null {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** Whole days between today and an ISO date; negative once the date has passed. */
export function daysUntil(isoDate: string, reference: Date = new Date()): number {
  const target = parseIsoDate(isoDate);
  if (!target) return 0;
  const msPerDay = 24 * 60 * 60 * 1000;
  const startOfToday = Date.UTC(
    reference.getUTCFullYear(),
    reference.getUTCMonth(),
    reference.getUTCDate(),
  );
  const targetUtc = Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate());
  return Math.round((targetUtc - startOfToday) / msPerDay);
}

export function formatDate(isoDate: string): string {
  const date = parseIsoDate(isoDate);
  if (!date) return isoDate;
  return new Intl.DateTimeFormat("en-PK", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * Explicit monogram pins for sister campuses that share a generic prefix
 * ("GPGC"), so every card avatar stays visually distinct.
 */
const MONOGRAM_OVERRIDES: Record<string, string> = {
  "GPGC Hayatabad": "GPGC",
  "GPGC Mardan": "GPM",
  "GPGC Abbottabad": "GPA",
  "GPGC Mansehra": "MNS",
  "GPGC Kohat": "GPK",
  "GPGC Bannu": "GPB",
  "GPGC D.I. Khan": "GPD",
};

const MONOGRAM_SKIP_WORDS = new Set([
  "of",
  "for",
  "the",
  "and",
  "at",
  "in",
  "on",
  "da",
  "de",
  "d",
  "i",
  "&",
]);

/**
 * Smart 2–4 letter institute monogram:
 *   "UoP" → "UOP", "UoMalakand" → "UOM", "UoSwat" → "UOS",
 *   "GIKI" → "GIKI", "IMSciences" → "IMS", "GPGC Hayatabad" → "GPGC",
 *   "Jahanzeb College Swat" → "JCS", "Frontier College for Women" → "FCW".
 */

/** Deterministic URL slug for a programme name (e.g. "BS Computer Science" -> "bs-computer-science"). */
export function slugifyProgram(name: string): string {
  return name
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-");
}

/** Clean, verifiable display form of a URL (host + path), e.g. "hed.gkp.pk" or "nu.edu.pk/apply". */
export function displayDomain(url: string): string {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./i, "");
    const path = u.pathname.replace(/\/+$/, "");
    return `${host}${path && path !== "/" ? path : ""}`;
  } catch {
    return url.replace(/^https?:\/\//i, "").replace(/\/+$/, "");
  }
}
export function initialsFor(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "XM";

  const override = MONOGRAM_OVERRIDES[cleaned];
  if (override) return override;

  // "University of Peshawar" (full name) → "UOP"
  const universityOf = /^University of ([A-Za-z])/i.exec(cleaned);
  if (universityOf) return `UO${universityOf[1]!.toUpperCase()}`;

  // "UoP", "UoMalakand", "UoSwat" → "UOP", "UOM", "UOS"
  const uoPrefix = /^Uo([A-Z])/.exec(cleaned);
  if (uoPrefix) return `UO${uoPrefix[1]!}`;

  const words = cleaned
    .replace(/[(),]/g, " ")
    .split(/[\s./-]+/)
    .map((word) => word.trim())
    .filter(Boolean);

  if (words.length === 0) return "XM";
  const first = words[0]!;

  // Single-word names: keep compact acronyms, expand leading caps, or shorten.
  if (words.length === 1) {
    if (/^[A-Z0-9]{2,4}$/.test(first)) return first;
    const leadingCaps = /^([A-Z]{2,4})[a-z]/.exec(first);
    if (leadingCaps) return leadingCaps[1]!;
    return first.slice(0, 3).toUpperCase();
  }

  // "UET Peshawar" → "UET", "FAST NUCES Peshawar" → "FAST", "KUST Kohat" → "KUST"
  if (/^[A-Z]{2,4}$/.test(first)) return first;

  const significant = words.filter(
    (word, index) => index === 0 || !MONOGRAM_SKIP_WORDS.has(word.toLowerCase()),
  );
  const letters = significant
    .map((word) => word[0]?.toUpperCase() ?? "")
    .filter((letter) => /[A-Z0-9]/.test(letter));

  if (letters.length >= 3) return letters.slice(0, 3).join("");
  if (letters.length === 2) return letters.join("");
  return first.slice(0, 3).toUpperCase();
}
