const FALLBACK_PROD_URL = "https://xmerit.pk";

function normalizeSiteUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return FALLBACK_PROD_URL;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) return trimmed;
  return `https://${trimmed}`;
}

export function getSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return normalizeSiteUrl(explicit);

  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return normalizeSiteUrl(vercelProd);

  if (process.env.NODE_ENV === "development") return "http://localhost:3000";

  return FALLBACK_PROD_URL;
}

export const SITE_URL = getSiteUrl();
export const SITE_NAME = "xMerit KP";
export const SITE_LOCALE = "en_PK";
export const SITE_DEFAULT_TITLE = "xMerit — KPK BS Merit & Scholarship Reference";
export const SITE_TITLE_TEMPLATE = "%s | xMerit KP";
export const SITE_DESCRIPTION =
  "Independent Khyber Pakhtunkhwa admissions reference for BS and FSc. Calculate merit aggregates, compare closing merits, semester fees, scholarships, and official BISE/HEC/ETEA portals.";

export function absoluteUrl(path = "/"): string {
  if (!path) return SITE_URL;
  if (/^https?:\/\//i.test(path)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${normalized}`;
}

export function ogImageUrl() {
  // Use icon as a stable brand image; Next will serve /icon route.
  return absoluteUrl("/icon");
}
