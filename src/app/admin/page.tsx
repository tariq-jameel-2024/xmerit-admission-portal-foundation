import type { Metadata } from "next";
import { desc } from "drizzle-orm";

import {
  AdminConsole,
  type AdminAlertRow,
  type AdminCycleRow,
  type AdminFscRow,
  type AdminInstituteOption,
  type AdminInstituteRow,
  type AdminProgrammeRow,
  type AdminScholarshipRow,
  type AdminTestRow,
} from "@/components/AdminConsole";
import { deadlineAlerts } from "@/db/schema";
import { getDatabase, isDatabaseConfigured } from "@/lib/db";
import { loadLiveLedger } from "@/lib/live-ledger";
import { getAllPastPapersForAdmin } from "@/lib/repository";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Console",
  description: "xMerit admin operations dashboard (PostgreSQL live-synced).",
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      "max-image-preview": "none",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

function toIso(v: Date | string | null | undefined): string | null {
  if (!v) return null;
  const d = v instanceof Date ? v : new Date(v);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

export default async function AdminPage() {
  const dbConfigured = isDatabaseConfigured();
  const [ledger, pastPaperRows] = await Promise.all([
    loadLiveLedger(),
    getAllPastPapersForAdmin(),
  ]);
  const dbStatus: "connected" | "fallback" = ledger.meta.source === "database" ? "connected" : "fallback";

  const instituteOptions: AdminInstituteOption[] = ledger.institutes
    .map((b) => ({
      id: b.institute.id,
      name: b.institute.name,
      shortName: b.institute.shortName,
      district: b.institute.district,
      sector: b.institute.sector,
      type: b.institute.type,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const instituteRows: AdminInstituteRow[] = ledger.institutes
    .map((b) => ({
      id: b.institute.id,
      name: b.institute.name,
      slug: b.institute.slug,
      shortName: b.institute.shortName,
      type: b.institute.type,
      sector: b.institute.sector,
      district: b.institute.district,
      address: b.institute.address,
      tagline: b.institute.tagline,
      bestForFields: [...(b.institute.bestForFields ?? [])],
      hasHostel: Boolean(b.institute.hasHostel),
      applyUrl: b.institute.applyUrl,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const instById = new Map(ledger.institutes.map((b) => [b.institute.id, b.institute]));

  const programmeRows: AdminProgrammeRow[] = ledger.institutes
    .flatMap((b) =>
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
        matricWeight: p.matricWeight,
        interWeight: p.interWeight,
        testWeight: p.testWeight,
        latestClosingAggregate: p.latestMerit?.closingAggregate ?? null,
        latestMeritYear: p.latestMerit?.year ?? null,
        latestMeritSession: p.latestMerit?.session ?? null,
        latestMeritListNumber: p.latestMerit?.listNumber ?? null,
      })),
    )
    .sort((a, b) => a.instituteName.localeCompare(b.instituteName) || a.name.localeCompare(b.name));

  const scholarshipRows: AdminScholarshipRow[] = ledger.institutes
    .flatMap((b) =>
      b.scholarships.map((s) => ({
        id: s.id,
        instituteId: s.instituteId,
        instituteName: b.institute.name,
        instituteSector: b.institute.sector,
        title: s.title,
        minFscPercentage: s.minFscPercentage,
        waiverPercentage: s.waiverPercentage,
        applicableGender: s.applicableGender,
        isAutomaticMeritWaiver: Boolean(s.isAutomaticMeritWaiver),
        conditions: s.conditions,
      })),
    )
    .sort((a, b) => a.instituteName.localeCompare(b.instituteName) || b.waiverPercentage - a.waiverPercentage);

  const cycleRows: AdminCycleRow[] = ledger.admissionCycles
    .map((c) => {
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
    })
    .sort((a, b) => a.instituteName.localeCompare(b.instituteName));

  const testRows: AdminTestRow[] = ledger.entranceTests.map((t) => ({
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

  const fscRows: AdminFscRow[] = ledger.fscColleges.flatMap((c) =>
    c.groups.map((g) => ({
      id: `${c.slug}::${g.slug}`,
      collegeSlug: c.slug,
      collegeName: c.name,
      collegeShortName: c.shortName,
      sector: c.sector,
      district: c.district,
      biseBoard: c.biseBoard,
      groupSlug: g.slug,
      groupName: g.name,
      shift: g.shift,
      firstYearFee: g.firstYearFee.totalForYear,
      secondYearFee: g.secondYearFee.totalForYear,
      firstYearClosingMeritPercent: g.firstYearClosingMeritPercent,
      firstYearClosingMerit: g.firstYearClosingMerit,
      acceptsSecondYearMigration: g.acceptsSecondYearMigration,
    })),
  );

  let alertRows: AdminAlertRow[] = [];
  const db = getDatabase();
  if (db && dbStatus === "connected") {
    try {
      const alerts = await db
        .select({
          id: deadlineAlerts.id,
          instituteSlug: deadlineAlerts.instituteSlug,
          instituteName: deadlineAlerts.instituteName,
          intakeSession: deadlineAlerts.intakeSession,
          contactType: deadlineAlerts.contactType,
          contactValue: deadlineAlerts.contactValue,
          createdAt: deadlineAlerts.createdAt,
        })
        .from(deadlineAlerts)
        .orderBy(desc(deadlineAlerts.createdAt));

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
  }

  const stats = {
    institutes: instituteOptions.length,
    programmes: programmeRows.length,
    scholarships: scholarshipRows.length,
    activeCycles: cycleRows.length,
    fscGroups: fscRows.length,
    alerts: alertRows.length,
    pastPapers: pastPaperRows.length,
  };

  return (
    <div className="-mx-4 -my-5 sm:-mx-6 sm:-my-7 lg:-mx-8">
      <AdminConsole
        dbConfigured={dbConfigured}
        dbStatus={dbStatus}
        syncedLabel={ledger.meta.label}
        localOverridesActive={Boolean(ledger.meta.localOverridesActive)}
        stats={stats}
        institutes={instituteOptions}
        instituteRows={instituteRows}
        programmes={programmeRows}
        scholarships={scholarshipRows}
        cycles={cycleRows}
        tests={testRows}
        fscGroups={fscRows}
        alerts={alertRows}
        pastPapers={pastPaperRows}
      />
    </div>
  );
}
