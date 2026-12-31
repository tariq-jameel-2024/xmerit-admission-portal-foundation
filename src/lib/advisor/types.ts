import type { MeritBand, QuotaOption } from "@/lib/merit-engine";
import type { Gender, InstituteType, Sector, StudyGroup } from "@/lib/types";
import type { BiseBoard, CollegeSector, FscTrack, GenderPolicy } from "@/data/kpk-fsc-colleges";

export type AdvisorStatusTone = "SAFE_MATCH" | "COMPETITIVE" | "LOW_CHANCE" | "INELIGIBLE" | "INFO";

export interface AdvisorProgrammeCard {
  kind: "bs_program";
  id: string;
  programId: string;
  instituteName: string;
  instituteShortName: string;
  instituteSlug: string;
  instituteType: InstituteType;
  sector: Sector;
  district: string;
  hasHostel: boolean;
  programName: string;
  category: string;
  durationYears: number;
  aggregate: number | null;
  closingAggregate: number | null;
  closingLabel: string | null;
  diff: number | null;
  band: MeritBand | null;
  status: AdvisorStatusTone;
  statusText: string;
  reason: string | null;
  semesterFee: number | null;
  admissionFee: number | null;
  firstSemesterTotal: number | null;
  fullDegreeCost: number | null;
  bestWaiverPercentage: number;
  netSemesterFee: number | null;
  scholarshipTitle: string | null;
  acceptedTests: string[];
  weightageLabel: string;
  quotaLabel: string;
  detailHref: string;
  officialUrl: string;
}

export interface AdvisorFscCard {
  kind: "fsc_group";
  id: string;
  collegeName: string;
  collegeShortName: string;
  collegeSlug: string;
  groupSlug: string;
  groupName: string;
  track: FscTrack;
  sector: CollegeSector;
  district: string;
  biseBoard: BiseBoard;
  shift: string;
  gender: GenderPolicy;
  hasHostel: boolean;
  stage: "FIRST_YEAR" | "SECOND_YEAR";
  yourPercent: number | null;
  closingPercent: number | null;
  closingMeritText: string;
  status: AdvisorStatusTone;
  statusText: string;
  firstYearFee: number;
  secondYearFee: number;
  twoYearTotal: number;
  bestWaiverPercentage: number;
  netYearFee: number;
  scholarshipLabel: string | null;
  acceptsSecondYearMigration: boolean;
  migrationPolicy: string;
  detailHref: string;
  officialUrl: string;
}

export interface AdvisorInstituteCard {
  kind: "institute";
  id: string;
  name: string;
  shortName: string;
  slug: string;
  type: InstituteType;
  sector: Sector;
  district: string;
  address: string;
  hasHostel: boolean;
  programCount: number;
  lowestFee: number | null;
  highestFee: number | null;
  highestClosing: number | null;
  maxWaiver: number;
  acceptedTests: string[];
  detailHref: string;
  officialUrl: string;
  campusAddress?: string;
  transitNote?: string;
  lat?: number;
  lng?: number;
  mapHref?: string;
  directionsUrl?: string;
}

export interface AdvisorDeadlineCard {
  kind: "deadline";
  id: string;
  category: "ENTRANCE_TEST" | "ADMISSION_CYCLE";
  title: string;
  conductingOrDistrict: string;
  sessionLabel: string;
  status: "VERIFIED_OPEN" | "VERIFIED_UPCOMING" | "CLOSED" | "AWAITING_OFFICIAL_NOTICE";
  statusLabel: string;
  daysLeft: number | null;
  closesAtText: string | null;
  typicalWindow: string;
  lastVerifiedText: string;
  detailHref: string;
  officialUrl: string;
}

export interface AdvisorCompareCard {
  kind: "compare";
  id: string;
  compareHref: string;
  targetField: string | null;
  rows: Array<{
    slug: string;
    shortName: string;
    name: string;
    sectorLabel: string;
    district: string;
    acceptedTests: string[];
    closingRange: string;
    semesterFeeRange: string;
    maxWaiver: number;
    hasHostel: boolean;
    detailHref: string;
    officialUrl: string;
  }>;
}

export type AdvisorCard =
  | AdvisorProgrammeCard
  | AdvisorFscCard
  | AdvisorInstituteCard
  | AdvisorDeadlineCard
  | AdvisorCompareCard;

export interface AdvisorPrefillContext {
  source?: "calculator" | "institute" | "search" | "navbar";
  prompt?: string;
  matricMarks?: number;
  matricTotal?: number;
  fscMarks?: number;
  fscTotal?: number;
  studyGroup?: StudyGroup;
  gender?: Gender;
  testType?: string;
  testObtained?: number;
  testTotal?: number;
  quota?: QuotaOption;
  isHafiz?: boolean;
  gapYears?: number;
  instituteSlug?: string;
  instituteName?: string;
}

export interface AdvisorApiMessage {
  role: "user" | "assistant";
  content: string;
}

export interface AdvisorApiResponse {
  ok: true;
  reply: string;
  mode: "gemini" | "local-fallback";
  ledgerMeta?: {
    source: "database" | "snapshot";
    syncedAtIso: string;
    syncedAtPkt: string;
    label: string;
  };
  toolsUsed: string[];
  cards: AdvisorCard[];
  followUpSuggestions: string[];
}
