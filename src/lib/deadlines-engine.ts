import type {
  AdmissionCycleRecord,
  CycleStatus,
  EntranceTestScheduleRecord,
  InstituteBundle,
  ResolvedCycle,
  ResolvedEntranceTest,
} from "./types";

export const PKT_TIME_ZONE = "Asia/Karachi";

/** Calendar date (YYYY-MM-DD) in Asia/Karachi for a given instant. */
export function pktDateKey(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: PKT_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/** Parse an ISO timestamp to a PKT calendar-day key. */
export function isoToPktDateKey(iso: string | null | undefined): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return pktDateKey(d);
}

function daysBetweenPkt(fromIsoOrNow: Date, toIso: string): number | null {
  const fromKey = pktDateKey(fromIsoOrNow);
  const toKey = isoToPktDateKey(toIso);
  if (!toKey) return null;
  const fromUtc = Date.parse(`${fromKey}T00:00:00Z`);
  const toUtc = Date.parse(`${toKey}T00:00:00Z`);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function resolveStatus(
  record: { isOfficialVerified: boolean; opensAt: string | null; closesAt: string | null },
  now: Date = new Date(),
): { status: CycleStatus; daysLeft: number | null } {
  const nowKey = pktDateKey(now);
  const opensKey = isoToPktDateKey(record.opensAt);
  const closesKey = isoToPktDateKey(record.closesAt);

  if (record.isOfficialVerified && record.closesAt && closesKey) {
    if (opensKey && nowKey < opensKey) {
      return { status: "VERIFIED_UPCOMING", daysLeft: daysBetweenPkt(now, record.opensAt!) };
    }
    if (nowKey <= closesKey) {
      return { status: "VERIFIED_OPEN", daysLeft: daysBetweenPkt(now, record.closesAt) };
    }
    return { status: "CLOSED", daysLeft: daysBetweenPkt(now, record.closesAt) };
  }

  if (record.isOfficialVerified && record.opensAt && opensKey && nowKey < opensKey) {
    return { status: "VERIFIED_UPCOMING", daysLeft: daysBetweenPkt(now, record.opensAt) };
  }

  return { status: "AWAITING_OFFICIAL_NOTICE", daysLeft: null };
}

export function resolveCycle(
  cycle: AdmissionCycleRecord,
  bundle: InstituteBundle,
  now: Date = new Date(),
): ResolvedCycle {
  const { status, daysLeft } = resolveStatus(cycle, now);
  return {
    ...cycle,
    status,
    daysLeft,
    instituteSlug: bundle.institute.slug,
    instituteName: bundle.institute.shortName,
    instituteDistrict: bundle.institute.district,
    instituteType: bundle.institute.type,
  };
}

export function resolveEntranceTest(
  test: EntranceTestScheduleRecord,
  now: Date = new Date(),
): ResolvedEntranceTest {
  // For tests, treat registrationClosesAt as the primary deadline (closesAt analogue).
  const { status, daysLeft } = resolveStatus(
    {
      isOfficialVerified: test.isOfficialVerified,
      opensAt: null,
      closesAt: test.registrationClosesAt,
    },
    now,
  );
  // If registration has no close but a test date is upcoming and verified, mark upcoming.
  if (status === "AWAITING_OFFICIAL_NOTICE" && test.isOfficialVerified && test.testDate) {
    const testKey = isoToPktDateKey(test.testDate);
    const nowKey = pktDateKey(now);
    if (testKey && nowKey < testKey) {
      return { status: "VERIFIED_UPCOMING", daysLeft: daysBetweenPkt(now, test.testDate), ...test };
    }
    if (testKey && nowKey > testKey) {
      return { status: "CLOSED", daysLeft: daysBetweenPkt(now, test.testDate), ...test };
    }
  }
  return { ...test, status, daysLeft };
}

export function formatPktDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: PKT_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatPktDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-PK", {
    timeZone: PKT_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(d) + " PKT";
}

export function statusLabel(status: CycleStatus): string {
  switch (status) {
    case "VERIFIED_OPEN":
      return "Open (verified)";
    case "VERIFIED_UPCOMING":
      return "Upcoming (verified)";
    case "CLOSED":
      return "Closed";
    case "AWAITING_OFFICIAL_NOTICE":
      return "Awaiting official notice";
  }
}

export function statusTone(status: CycleStatus): "green" | "amber" | "muted" | "red" {
  switch (status) {
    case "VERIFIED_OPEN":
      return "green";
    case "VERIFIED_UPCOMING":
      return "amber";
    case "CLOSED":
      return "muted";
    case "AWAITING_OFFICIAL_NOTICE":
      return "muted";
  }
}
