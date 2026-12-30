/**
 * xMerit domain contracts.
 *
 * These types are intentionally free of any database / framework import so they
 * can be shared by the merit engine (pure, unit-testable), the data repository
 * (server only) and the interactive client components.
 */

export type InstituteType = "UNIVERSITY" | "COLLEGE";
export type Sector = "PUBLIC" | "PRIVATE" | "SEMI_GOVT";

export const STUDY_GROUPS = [
  "Pre-Engineering",
  "ICS",
  "Pre-Medical",
  "Humanities/Commerce",
] as const;

export const TEST_TYPES = [
  "NONE",
  "ETEA_ENGG",
  "KMU_CAT",
  "MDCAT",
  "NTS_NAT",
  "FAST_NU",
  "GIKI_TEST",
  "UNI_INTERNAL",
  "DIRECT_HED_FSC",
  "NAT_UNIVERSITY", // legacy alias
] as const;

export const GENDERS = ["MALE", "FEMALE"] as const;

export type StudyGroup = (typeof STUDY_GROUPS)[number];
export type TestType = (typeof TEST_TYPES)[number];
export type Gender = (typeof GENDERS)[number];

export const PROGRAM_CATEGORIES = [
  "CS & IT",
  "Engineering",
  "Business",
  "General Sciences",
] as const;

export type ProgramCategory = (typeof PROGRAM_CATEGORIES)[number];

export type ScholarshipAudience = "ANY" | "FEMALE" | "MALE";

export interface InstituteRecord {
  id: string;
  name: string;
  shortName: string;
  slug: string;
  type: InstituteType;
  sector: Sector;
  district: string;
  address: string;
  bestForFields: readonly string[];
  hasHostel: boolean;
  applyUrl: string;
  tagline: string;
}

export interface ProgramRecord {
  id: string;
  instituteId: string;
  name: string;
  category: string;
  minInterPercentage: number;
  requiredGroup: readonly string[];
  semesterFee: number | null;
  admissionFee: number | null;
  matricWeight: number;
  interWeight: number;
  testWeight: number;
  acceptedTests: readonly string[];
  durationYears: number;
}

export interface MeritRecordData {
  id: string;
  programId: string;
  year: number;
  session: string;
  listNumber: number;
  quota: string;
  closingAggregate: number;
}

export interface ScholarshipRecord {
  id: string;
  instituteId: string;
  title: string;
  minFscPercentage: number | null;
  waiverPercentage: number;
  conditions: string | null;
  applicableGender: ScholarshipAudience;
  isAutomaticMeritWaiver?: boolean;
}

export interface ProgramWithMerit extends ProgramRecord {
  latestMerit: MeritRecordData | null;
  meritHistory: readonly MeritRecordData[];
}

export interface InstituteBundle {
  institute: InstituteRecord;
  programs: readonly ProgramWithMerit[];
  scholarships: readonly ScholarshipRecord[];
}

export type DataSource = "database" | "snapshot";

export interface InstituteDataset {
  source: DataSource;
  institutes: readonly InstituteBundle[];
}

export interface AdmissionDeadline {
  id: string;
  instituteSlug: string;
  instituteName: string;
  title: string;
  /** ISO date (YYYY-MM-DD) on which the window closes. */
  closesOn: string;
  portalUrl: string;
  note: string;
}

export type CycleStatus = "VERIFIED_OPEN" | "VERIFIED_UPCOMING" | "CLOSED" | "AWAITING_OFFICIAL_NOTICE";

export interface AdmissionCycleRecord {
  id: string;
  instituteId: string;
  intakeSession: string;
  offersSpringIntake: boolean;
  opensAt: string | null;
  closesAt: string | null;
  entryTestDate: string | null;
  meritListDate: string | null;
  typicalAnnualWindow: string;
  isOfficialVerified: boolean;
  officialPortalUrl: string;
  lastVerifiedAt: string;
}

export interface EntranceTestScheduleRecord {
  id: string;
  testCode: string;
  title: string;
  conductingBody: string;
  sessionLabel: string;
  registrationClosesAt: string | null;
  testDate: string | null;
  typicalScheduleWindow: string;
  isOfficialVerified: boolean;
  officialUrl: string;
  acceptedByInstitutes: string;
  lastVerifiedAt: string;
}

export interface ResolvedCycle extends AdmissionCycleRecord {
  status: CycleStatus;
  daysLeft: number | null;
  instituteSlug: string;
  instituteName: string;
  instituteDistrict: string;
  instituteType: InstituteType;
}

export interface ResolvedEntranceTest extends EntranceTestScheduleRecord {
  status: CycleStatus;
  daysLeft: number | null;
}


/** A single flat row of seed data, used by the idempotent seeding pipeline. */
export interface SeedPayload {
  institutes: readonly (InstituteRecord & { createdAt?: Date })[];
  programs: readonly ProgramRecord[];
  meritRecords: readonly MeritRecordData[];
  scholarships: readonly ScholarshipRecord[];
}

export const PAST_PAPER_SCOPES = ["CENTRAL_TEST", "UNIVERSITY_TEST"] as const;
export type PastPaperScope = (typeof PAST_PAPER_SCOPES)[number];

export const PAST_PAPER_TYPES = [
  "PAST_PAPER",
  "SOLVED_PAPER",
  "ANSWER_KEY",
  "SAMPLE_PAPER",
  "SYLLABUS",
] as const;
export type PastPaperType = (typeof PAST_PAPER_TYPES)[number];

export const PAST_PAPER_TRACKS = [
  "Engineering",
  "Medical",
  "Computer Science",
  "Allied Health",
  "Business",
  "General",
] as const;
export type PastPaperTrack = (typeof PAST_PAPER_TRACKS)[number];

export interface PastPaperRecord {
  id: string;
  scope: PastPaperScope;
  testCode: string | null;
  instituteId: string | null;
  instituteName?: string | null;
  instituteShortName?: string | null;
  instituteSlug?: string | null;
  title: string;
  year: number;
  session: string | null;
  track: string;
  paperType: PastPaperType;
  externalFileUrl: string | null;
  fileName: string | null;
  fileSizeBytes: number | null;
  hasStoredPdf: boolean;
  isSolved: boolean;
  isOfficialVerified: boolean;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CentralizedTestDef {
  testCode: string;
  slug: string;
  title: string;
  shortTitle: string;
  conductingBody: string;
  description: string;
  acceptedBy: string;
  officialUrl: string;
  scheduleTestCode: string | null;
  defaultTracks: readonly string[];
  aliases: readonly string[];
}

export interface PastPaperCentralSummary {
  test: CentralizedTestDef;
  paperCount: number;
  solvedCount: number;
  latestYear: number | null;
  tracks: string[];
}

export interface PastPaperUniversitySummary {
  institute: InstituteRecord;
  paperCount: number;
  solvedCount: number;
  latestYear: number | null;
  tracks: string[];
}

export interface PastPapersSummary {
  source: DataSource;
  totalPublished: number;
  centralTests: PastPaperCentralSummary[];
  universities: PastPaperUniversitySummary[];
}
