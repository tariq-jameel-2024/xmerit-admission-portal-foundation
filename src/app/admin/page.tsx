import type { Metadata } from "next";
import { asc, desc } from "drizzle-orm";

import { AdminConsole, type AdminProgrammeRow, type AdminCycleRow, type AdminTestRow, type AdminAlertRow } from "@/components/AdminConsole";
import { admissionCycles, deadlineAlerts, entranceTestSchedules, institutes, meritRecords, programs } from "@/db/schema";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import { getInstituteDataset } from "@/lib/repository";
import { admissionCycleSeed, entranceTestScheduleSeed } from "@/data/kpk-deadlines";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "xMerit admin operations dashboard (local).",
};

function toIso(v: Date | string | null | undefined): string | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default async function AdminPage() {
  const dbConfigured = isDatabaseConfigured();
  const db = getDatabase();

  let programmeRows: AdminProgrammeRow[] = [];
  let cycleRows: AdminCycleRow[] = [];
  let testRows: AdminTestRow[] = [];
  let alertRows: AdminAlertRow[] = [];
  let dbStatus: "connected" | "fallback" = "fallback";

  if (db) {
    try {
      const [instRows, progRows, meritRows, cycleDbRows, testDbRows] = await Promise.all([
        db.select({
          id: institutes.id,
          name: institutes.name,
          slug: institutes.slug,
          district: institutes.district,
          sector: institutes.sector,
          type: institutes.type,
        }).from(institutes).orderBy(asc(institutes.name)),
        db.select({
          id: programs.id,
          instituteId: programs.instituteId,
          name: programs.name,
          category: programs.category,
          semesterFee: programs.semesterFee,
          admissionFee: programs.admissionFee,
          minInterPercentage: programs.minInterPercentage,
        }).from(programs).orderBy(asc(programs.name)),
        db.select({
          id: meritRecords.id,
          programId: meritRecords.programId,
          year: meritRecords.year,
          session: meritRecords.session,
          listNumber: meritRecords.listNumber,
          closingAggregate: meritRecords.closingAggregate,
        }).from(meritRecords).orderBy(desc(meritRecords.year), desc(meritRecords.listNumber)),
        db.select({
          id: admissionCycles.id,
          instituteId: admissionCycles.instituteId,
          intakeSession: admissionCycles.intakeSession,
          offersSpringIntake: admissionCycles.offersSpringIntake,
          opensAt: admissionCycles.opensAt,
          closesAt: admissionCycles.closesAt,
          entryTestDate: admissionCycles.entryTestDate,
          meritListDate: admissionCycles.meritListDate,
          typicalAnnualWindow: admissionCycles.typicalAnnualWindow,
          isOfficialVerified: admissionCycles.isOfficialVerified,
          officialPortalUrl: admissionCycles.officialPortalUrl,
          lastVerifiedAt: admissionCycles.lastVerifiedAt,
        }).from(admissionCycles),
        db.select({
          id: entranceTestSchedules.id,
          testCode: entranceTestSchedules.testCode,
          title: entranceTestSchedules.title,
          conductingBody: entranceTestSchedules.conductingBody,
          sessionLabel: entranceTestSchedules.sessionLabel,
          registrationClosesAt: entranceTestSchedules.registrationClosesAt,
          testDate: entranceTestSchedules.testDate,
          typicalScheduleWindow: entranceTestSchedules.typicalScheduleWindow,
          isOfficialVerified: entranceTestSchedules.isOfficialVerified,
          officialUrl: entranceTestSchedules.officialUrl,
          acceptedByInstitutes: entranceTestSchedules.acceptedByInstitutes,
          lastVerifiedAt: entranceTestSchedules.lastVerifiedAt,
        }).from(entranceTestSchedules).orderBy(asc(entranceTestSchedules.title)),
      ]);

      const instById = new Map(instRows.map((i) => [i.id, i]));
      const latestMeritByProgram = new Map<string, typeof meritRows[number]>();
      for (const m of meritRows) {
        if (!latestMeritByProgram.has(m.programId)) latestMeritByProgram.set(m.programId, m);
      }

      programmeRows = progRows.map((p) => {
        const inst = instById.get(p.instituteId);
        const m = latestMeritByProgram.get(p.id);
        return {
          id: p.id,
          name: p.name,
          category: p.category,
          instituteId: p.instituteId,
          instituteName: inst?.name ?? "Unknown Institute",
          instituteSlug: inst?.slug ?? "",
          instituteDistrict: inst?.district ?? "",
          instituteSector: inst?.sector ?? "PUBLIC",
          instituteType: inst?.type ?? "UNIVERSITY",
          semesterFee: p.semesterFee,
          admissionFee: p.admissionFee,
          minInterPercentage: p.minInterPercentage,
          latestClosingAggregate: m?.closingAggregate ?? null,
          latestMeritYear: m?.year ?? null,
          latestMeritSession: m?.session ?? null,
          latestMeritListNumber: m?.listNumber ?? null,
        };
      }).sort((a, b) => a.instituteName.localeCompare(b.instituteName) || a.name.localeCompare(b.name));

      cycleRows = cycleDbRows.map((c) => {
        const inst = instById.get(c.instituteId);
        return {
          id: c.id,
          instituteId: c.instituteId,
          instituteName: inst?.name ?? "Unknown Institute",
          instituteSlug: inst?.slug ?? "",
          instituteDistrict: inst?.district ?? "",
          intakeSession: c.intakeSession,
          offersSpringIntake: c.offersSpringIntake,
          opensAt: toIso(c.opensAt),
          closesAt: toIso(c.closesAt),
          entryTestDate: toIso(c.entryTestDate),
          meritListDate: toIso(c.meritListDate),
          typicalAnnualWindow: c.typicalAnnualWindow,
          isOfficialVerified: c.isOfficialVerified,
          officialPortalUrl: c.officialPortalUrl,
          lastVerifiedAt: toIso(c.lastVerifiedAt),
        };
      }).sort((a, b) => a.instituteName.localeCompare(b.instituteName));

      testRows = testDbRows.map((t) => ({
        id: t.id,
        testCode: t.testCode,
        title: t.title,
        conductingBody: t.conductingBody,
        sessionLabel: t.sessionLabel,
        registrationClosesAt: toIso(t.registrationClosesAt),
        testDate: toIso(t.testDate),
        typicalScheduleWindow: t.typicalScheduleWindow,
        isOfficialVerified: t.isOfficialVerified,
        officialUrl: t.officialUrl,
        acceptedByInstitutes: t.acceptedByInstitutes,
        lastVerifiedAt: toIso(t.lastVerifiedAt),
      }));

      // Alerts table may not exist in some local envs yet; handle gracefully.
      try {
        const alerts = await db.select({
          id: deadlineAlerts.id,
          instituteSlug: deadlineAlerts.instituteSlug,
          instituteName: deadlineAlerts.instituteName,
          intakeSession: deadlineAlerts.intakeSession,
          contactType: deadlineAlerts.contactType,
          contactValue: deadlineAlerts.contactValue,
          createdAt: deadlineAlerts.createdAt,
        }).from(deadlineAlerts).orderBy(desc(deadlineAlerts.createdAt));
        alertRows = alerts.map((a) => ({
          id: a.id,
          instituteSlug: a.instituteSlug,
          instituteName: a.instituteName,
          intakeSession: a.intakeSession,
          contactType: a.contactType === "WHATSAPP" ? "WHATSAPP" : "EMAIL",
          contactValue: a.contactValue,
          createdAt: toIso(a.createdAt),
        }));
      } catch {
        alertRows = [];
      }

      dbStatus = "connected";
    } catch (err) {
      console.error("Admin page DB load failed, falling back to snapshot", err);
      dbStatus = "fallback";
    }
  }

  // Fallback for programmes/cycles/tests when DB is unavailable.
  if (dbStatus !== "connected") {
    const dataset = await getInstituteDataset();
    const instById = new Map(dataset.institutes.map((b) => [b.institute.id, b.institute]));
    programmeRows = dataset.institutes.flatMap((b) =>
      b.programs.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        instituteId: b.institute.id,
        instituteName: b.institute.name,
        instituteSlug: b.institute.slug,
        instituteDistrict: b.institute.district,
        instituteSector: b.institute.sector,
        instituteType: b.institute.type,
        semesterFee: p.semesterFee,
        admissionFee: p.admissionFee,
        minInterPercentage: p.minInterPercentage,
        latestClosingAggregate: p.latestMerit?.closingAggregate ?? null,
        latestMeritYear: p.latestMerit?.year ?? null,
        latestMeritSession: p.latestMerit?.session ?? null,
        latestMeritListNumber: p.latestMerit?.listNumber ?? null,
      })),
    ).sort((a, b) => a.instituteName.localeCompare(b.instituteName) || a.name.localeCompare(b.name));

    cycleRows = admissionCycleSeed.map((c) => {
      const inst = instById.get(c.instituteId);
      return {
        id: c.id,
        instituteId: c.instituteId,
        instituteName: inst?.name ?? c.instituteId,
        instituteSlug: inst?.slug ?? "",
        instituteDistrict: inst?.district ?? "",
        intakeSession: c.intakeSession,
        offersSpringIntake: c.offersSpringIntake,
        opensAt: c.opensAt,
        closesAt: c.closesAt,
        entryTestDate: c.entryTestDate,
        meritListDate: c.meritListDate,
        typicalAnnualWindow: c.typicalAnnualWindow,
        isOfficialVerified: c.isOfficialVerified,
        officialPortalUrl: c.officialPortalUrl,
        lastVerifiedAt: c.lastVerifiedAt,
      };
    }).sort((a, b) => a.instituteName.localeCompare(b.instituteName));

    testRows = entranceTestScheduleSeed.map((t) => ({
      id: t.id,
      testCode: t.testCode,
      title: t.title,
      conductingBody: t.conductingBody,
      sessionLabel: t.sessionLabel,
      registrationClosesAt: t.registrationClosesAt,
      testDate: t.testDate,
      typicalScheduleWindow: t.typicalScheduleWindow,
      isOfficialVerified: t.isOfficialVerified,
      officialUrl: t.officialUrl,
      acceptedByInstitutes: t.acceptedByInstitutes,
      lastVerifiedAt: t.lastVerifiedAt,
    }));

    alertRows = [];
  }

  const stats = {
    institutes: new Set(programmeRows.map((p) => p.instituteId)).size,
    programmes: programmeRows.length,
    activeCycles: cycleRows.length,
    alerts: alertRows.length,
  };

  return (
    <div className="-mx-4 -my-5 sm:-mx-6 sm:-my-7 lg:-mx-8">
      <AdminConsole
        dbConfigured={dbConfigured}
        dbStatus={dbStatus}
        stats={stats}
        programmes={programmeRows}
        cycles={cycleRows}
        tests={testRows}
        alerts={alertRows}
      />
    </div>
  );
}
