import { relations } from "drizzle-orm";
import {
  boolean,
  customType,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType() {
    return "bytea";
  },
  toDriver(value: Buffer): Buffer {
    return value;
  },
  fromDriver(value: Buffer): Buffer {
    return Buffer.isBuffer(value) ? value : Buffer.from(value as unknown as Uint8Array);
  },
});

/**
 * xMerit relational model — runtime access layer (Drizzle ORM / PostgreSQL).
 * The canonical, portable model is mirrored 1:1 in `prisma/schema.prisma`.
 */

export const instituteTypeEnum = pgEnum("InstituteType", ["UNIVERSITY", "COLLEGE"]);
export const sectorEnum = pgEnum("Sector", ["PUBLIC", "PRIVATE", "SEMI_GOVT"]);
export const pastPaperScopeEnum = pgEnum("PastPaperScope", ["CENTRAL_TEST", "UNIVERSITY_TEST"]);
export const pastPaperTypeEnum = pgEnum("PastPaperType", [
  "PAST_PAPER",
  "SOLVED_PAPER",
  "ANSWER_KEY",
  "SAMPLE_PAPER",
  "SYLLABUS",
]);

export const institutes = pgTable("Institute", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  type: instituteTypeEnum("type").notNull(),
  sector: sectorEnum("sector").notNull(),
  district: text("district").notNull(),
  address: text("address").notNull(),
  bestForFields: text("bestForFields").array().notNull(),
  hasHostel: boolean("hasHostel").notNull().default(false),
  applyUrl: text("applyUrl").notNull(),
  shortName: text("shortName").notNull(),
  tagline: text("tagline").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("Institute_type_idx").on(table.type),
  index("Institute_sector_idx").on(table.sector),
  index("Institute_district_idx").on(table.district),
]);

export const programs = pgTable("Program", {
  id: text("id").primaryKey(),
  instituteId: text("instituteId")
    .notNull()
    .references(() => institutes.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  minInterPercentage: doublePrecision("minInterPercentage").notNull(),
  requiredGroup: text("requiredGroup").array().notNull(),
  semesterFee: integer("semesterFee"),
  admissionFee: integer("admissionFee"),
  matricWeight: doublePrecision("matricWeight").notNull(),
  interWeight: doublePrecision("interWeight").notNull(),
  testWeight: doublePrecision("testWeight").notNull(),
  acceptedTests: text("acceptedTests").array().notNull(),
  durationYears: doublePrecision("durationYears").notNull().default(4),
}, (table) => [
  index("Program_instituteId_idx").on(table.instituteId),
  index("Program_category_idx").on(table.category),
]);

export const meritRecords = pgTable("MeritRecord", {
  id: text("id").primaryKey(),
  programId: text("programId")
    .notNull()
    .references(() => programs.id, { onDelete: "cascade" }),
  year: integer("year").notNull(),
  session: text("session").notNull(),
  listNumber: integer("listNumber").notNull(),
  quota: text("quota").notNull().default("Open Merit"),
  closingAggregate: doublePrecision("closingAggregate").notNull(),
}, (table) => [
  uniqueIndex("MeritRecord_programId_year_session_listNumber_quota_key").on(
    table.programId,
    table.year,
    table.session,
    table.listNumber,
    table.quota,
  ),
  index("MeritRecord_programId_year_idx").on(table.programId, table.year),
]);

export const scholarships = pgTable("Scholarship", {
  id: text("id").primaryKey(),
  instituteId: text("instituteId")
    .notNull()
    .references(() => institutes.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  minFscPercentage: doublePrecision("minFscPercentage"),
  waiverPercentage: integer("waiverPercentage").notNull(),
  conditions: text("conditions"),
  /** Additive field: "ANY" | "FEMALE" | "MALE" — drives gender-targeted waivers (e.g. CECOS 20% female quota). */
  applicableGender: text("applicableGender").notNull().default("ANY"),
  /** True only for guaranteed automatic FSc/Matric slab discounts on the fee challan; false for conditional need/quota/position-holder aid. */
  isAutomaticMeritWaiver: boolean("isAutomaticMeritWaiver").notNull().default(false),
}, (table) => [index("Scholarship_instituteId_idx").on(table.instituteId)]);

export const fscCollegeOverrides = pgTable("FscCollegeOverride", {
  id: text("id").primaryKey(), // "${collegeSlug}::${groupSlug}"
  collegeSlug: text("collegeSlug").notNull(),
  groupSlug: text("groupSlug").notNull(),
  firstYearFee: integer("firstYearFee").notNull(),
  secondYearFee: integer("secondYearFee").notNull(),
  firstYearClosingMeritPercent: doublePrecision("firstYearClosingMeritPercent"),
  firstYearClosingMerit: text("firstYearClosingMerit").notNull(),
  acceptsSecondYearMigration: boolean("acceptsSecondYearMigration").notNull().default(true),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("FscCollegeOverride_college_group_key").on(table.collegeSlug, table.groupSlug),
]);

export const admissionCycles = pgTable("AdmissionCycle", {
  id: text("id").primaryKey(),
  instituteId: text("instituteId")
    .notNull()
    .references(() => institutes.id, { onDelete: "cascade" }),
  intakeSession: text("intakeSession").notNull(),
  offersSpringIntake: boolean("offersSpringIntake").notNull().default(false),
  opensAt: timestamp("opensAt", { withTimezone: true }),
  closesAt: timestamp("closesAt", { withTimezone: true }),
  entryTestDate: timestamp("entryTestDate", { withTimezone: true }),
  meritListDate: timestamp("meritListDate", { withTimezone: true }),
  typicalAnnualWindow: text("typicalAnnualWindow").notNull(),
  isOfficialVerified: boolean("isOfficialVerified").notNull().default(false),
  officialPortalUrl: text("officialPortalUrl").notNull(),
  lastVerifiedAt: timestamp("lastVerifiedAt", { withTimezone: true }).notNull(),
}, (table) => [
  index("AdmissionCycle_instituteId_idx").on(table.instituteId),
  index("AdmissionCycle_intakeSession_idx").on(table.intakeSession),
]);

export const entranceTestSchedules = pgTable("EntranceTestSchedule", {
  id: text("id").primaryKey(),
  testCode: text("testCode").notNull().unique(),
  title: text("title").notNull(),
  conductingBody: text("conductingBody").notNull(),
  sessionLabel: text("sessionLabel").notNull(),
  registrationClosesAt: timestamp("registrationClosesAt", { withTimezone: true }),
  testDate: timestamp("testDate", { withTimezone: true }),
  typicalScheduleWindow: text("typicalScheduleWindow").notNull(),
  isOfficialVerified: boolean("isOfficialVerified").notNull().default(false),
  officialUrl: text("officialUrl").notNull(),
  acceptedByInstitutes: text("acceptedByInstitutes").notNull(),
  lastVerifiedAt: timestamp("lastVerifiedAt", { withTimezone: true }).notNull(),
}, (table) => [
  index("EntranceTestSchedule_testCode_idx").on(table.testCode),
]);

export const deadlineAlerts = pgTable("DeadlineAlert", {
  id: text("id").primaryKey(),
  instituteSlug: text("instituteSlug").notNull(),
  instituteName: text("instituteName").notNull(),
  intakeSession: text("intakeSession").notNull(),
  contactType: text("contactType").notNull(), // "EMAIL" | "WHATSAPP"
  contactValue: text("contactValue").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("DeadlineAlert_instituteSlug_idx").on(table.instituteSlug),
  index("DeadlineAlert_contactValue_idx").on(table.contactValue),
  uniqueIndex("DeadlineAlert_unique_subscription").on(
    table.instituteSlug,
    table.intakeSession,
    table.contactType,
    table.contactValue,
  ),
]);

export const pastPapers = pgTable("PastPaper", {
  id: text("id").primaryKey(),
  scope: pastPaperScopeEnum("scope").notNull(),
  testCode: text("testCode"),
  instituteId: text("instituteId").references(() => institutes.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  year: integer("year").notNull(),
  session: text("session"),
  track: text("track").notNull(),
  paperType: pastPaperTypeEnum("paperType").notNull().default("PAST_PAPER"),
  externalFileUrl: text("externalFileUrl"),
  fileName: text("fileName"),
  fileSizeBytes: integer("fileSizeBytes"),
  hasStoredPdf: boolean("hasStoredPdf").notNull().default(false),
  isSolved: boolean("isSolved").notNull().default(false),
  isOfficialVerified: boolean("isOfficialVerified").notNull().default(false),
  isPublished: boolean("isPublished").notNull().default(true),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updatedAt", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("PastPaper_scope_testCode_year_idx").on(table.scope, table.testCode, table.year),
  index("PastPaper_scope_instituteId_year_idx").on(table.scope, table.instituteId, table.year),
  index("PastPaper_track_idx").on(table.track),
  index("PastPaper_isPublished_idx").on(table.isPublished),
]);

export const pastPaperFiles = pgTable("PastPaperFile", {
  paperId: text("paperId")
    .primaryKey()
    .references(() => pastPapers.id, { onDelete: "cascade" }),
  mimeType: text("mimeType").notNull().default("application/pdf"),
  data: bytea("data").notNull(),
  createdAt: timestamp("createdAt", { withTimezone: true }).notNull().defaultNow(),
});

export const institutesRelations = relations(institutes, ({ many }) => ({
  programs: many(programs),
  scholarships: many(scholarships),
  admissionCycles: many(admissionCycles),
  pastPapers: many(pastPapers),
}));

export const pastPapersRelations = relations(pastPapers, ({ one }) => ({
  institute: one(institutes, {
    fields: [pastPapers.instituteId],
    references: [institutes.id],
  }),
  file: one(pastPaperFiles, {
    fields: [pastPapers.id],
    references: [pastPaperFiles.paperId],
  }),
}));

export const pastPaperFilesRelations = relations(pastPaperFiles, ({ one }) => ({
  paper: one(pastPapers, {
    fields: [pastPaperFiles.paperId],
    references: [pastPapers.id],
  }),
}));

export const programsRelations = relations(programs, ({ one, many }) => ({
  institute: one(institutes, {
    fields: [programs.instituteId],
    references: [institutes.id],
  }),
  meritLists: many(meritRecords),
}));

export const meritRecordsRelations = relations(meritRecords, ({ one }) => ({
  program: one(programs, {
    fields: [meritRecords.programId],
    references: [programs.id],
  }),
}));

export const scholarshipsRelations = relations(scholarships, ({ one }) => ({
  institute: one(institutes, {
    fields: [scholarships.instituteId],
    references: [institutes.id],
  }),
}));

export const admissionCyclesRelations = relations(admissionCycles, ({ one }) => ({
  institute: one(institutes, {
    fields: [admissionCycles.instituteId],
    references: [institutes.id],
  }),
}));
