/**
 * KPK FSc / Intermediate (HSSC Part-I & Part-II) catalog.
 * Static, richly structured, and independent from BS Program records.
 * Covers all 3 sectors across all 8 KPK BISE boards.
 */

export const KPK_BISE_BOARDS = [
  "BISE Peshawar",
  "BISE Mardan",
  "BISE Swat",
  "BISE Abbottabad",
  "BISE Malakand",
  "BISE Kohat",
  "BISE Bannu",
  "BISE D.I. Khan",
] as const;

export type BiseBoard = (typeof KPK_BISE_BOARDS)[number];

export type FscTrack = "PRE_MEDICAL" | "PRE_ENGINEERING" | "FCS" | "FA_HUMANITIES" | "ICOM" | "DCOM_DBA";
export type FscGroupName = "FSc Pre-Medical" | "FSc Pre-Engineering" | "FCS (Computer Science)" | "FA Humanities" | "I.Com" | "D.Com / DBA";
export type CollegeSector = "PUBLIC_HED" | "AUTONOMOUS" | "PRIVATE";
export type GenderPolicy = "BOYS" | "GIRLS" | "CO_ED";

export interface YearFeeBreakdown {
  label: string;
  admissionOneTime?: number;
  securityDeposit?: number;
  annualTuition: number;
  monthlyTuition?: number;
  biseRegistrationExamFee?: number;
  otherAnnualCharges?: number;
  scholarshipNote?: string;
  totalForYear: number;
}

export interface MeritTier {
  label: string;
  minPercent: number;
  waiverPercent: number;
  note?: string;
}

export interface SubjectMarks {
  subject: string;
  theory: number;
  practical: number;
  total: number;
  note?: string;
}

export interface YearMarksScheme {
  label: string;
  total: number;
  subjects: readonly SubjectMarks[];
}

export interface FscMarksScheme {
  system: "KPK BISE HSSC";
  part1: YearMarksScheme;
  part2: YearMarksScheme;
  grandTotal: number;
  passingRule: string;
  grading: string;
}

export interface FscGroup {
  id: string;
  slug: string;
  name: string;
  track: FscTrack;
  shift: "Morning" | "2nd Shift / Self-Finance" | "Both";
  duration: "2 Years (Part-I + Part-II)";
  totalMarks: 1200;
  part1Marks: 600;
  part2Marks: 600;
  firstYearClosingMerit: string;
  firstYearClosingMeritPercent: number | null;
  secondYearMigrationMerit?: string;
  secondYearMigrationMinPercent?: number | null;
  seats?: string;
  subjectsPart1: readonly string[];
  subjectsPart2: readonly string[];
  practicalSubjects: readonly string[];
  marksScheme: FscMarksScheme;
  firstYearFee: YearFeeBreakdown;
  secondYearFee: YearFeeBreakdown;
  twoYearGrandTotal: number;
  matricScholarships: readonly MeritTier[];
  part1Scholarships: readonly MeritTier[];
  acceptsSecondYearMigration: boolean;
  migrationPolicy: string;
  bsReadiness: string;
  prepSupport?: string;
}

export interface FscCollege {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  sector: CollegeSector;
  district: string;
  city: string;
  biseBoard: BiseBoard;
  gender: GenderPolicy;
  address: string;
  applyUrl: string;
  applyDomainLabel: string;
  meritListUrl?: string;
  officialSourceNote: string;
  tagline: string;
  hasHostel: boolean;
  hostelNote?: string;
  highlights: readonly string[];
  groups: readonly FscGroup[];
}

export interface FscProgramIndexItem {
  kind: "fsc";
  id: string;
  collegeSlug: string;
  groupSlug: string;
  collegeName: string;
  collegeShortName: string;
  groupName: string;
  track: FscTrack;
  district: string;
  sector: CollegeSector;
  gender: GenderPolicy;
  biseBoard: BiseBoard;
  firstYearFee: number;
  secondYearFee: number;
  twoYearTotal: number;
  closingMerit: string;
  acceptsSecondYearMigration: boolean;
}

const PART1_SCIENCE = ["English-I", "Urdu-I", "Islamiyat (Compulsory) / Ethics", "Mutala-e-Quran Hakeem-I / Ethics-I", "Physics-I", "Chemistry-I"] as const;
const PART2_SCIENCE = ["English-II", "Urdu-II", "Pakistan Studies", "Mutala-e-Quran Hakeem-II / Ethics-II", "Physics-II", "Chemistry-II"] as const;
const PART1_FA = ["English-I", "Urdu-I", "Islamiyat (Compulsory) / Ethics", "Mutala-e-Quran Hakeem-I / Ethics-I", "Civics-I / Education-I", "Economics-I / H&Civics-I", "Islamic Studies-I / Psychology-I"] as const;
const PART2_FA = ["English-II", "Urdu-II", "Pakistan Studies", "Mutala-e-Quran Hakeem-II / Ethics-II", "Civics-II / Education-II", "Economics-II / H&Civics-II", "Islamic Studies-II / Psychology-II"] as const;
const PART1_ICOM = ["English-I", "Urdu-I", "Islamiyat (Compulsory) / Ethics", "Mutala-e-Quran Hakeem-I / Ethics-I", "Principles of Accounting-I", "Principles of Economics / Business Math-I", "Principles of Commerce / Business Stats-I"] as const;
const PART2_ICOM = ["English-II", "Urdu-II", "Pakistan Studies", "Mutala-e-Quran Hakeem-II / Ethics-II", "Principles of Accounting-II", "Banking / Commercial Geography-II", "Business Math & Stats-II"] as const;

const CORE_PART1: readonly SubjectMarks[] = [
  { subject: "English-I (Compulsory)", theory: 100, practical: 0, total: 100 },
  { subject: "Urdu-I (Compulsory)", theory: 100, practical: 0, total: 100 },
  { subject: "Islamiyat (Compulsory) / Ethics", theory: 50, practical: 0, total: 50 },
  { subject: "Mutala-e-Quran Hakeem-I / Ethics-I", theory: 50, practical: 0, total: 50 },
];
const CORE_PART2: readonly SubjectMarks[] = [
  { subject: "English-II (Compulsory)", theory: 100, practical: 0, total: 100 },
  { subject: "Urdu-II (Compulsory)", theory: 100, practical: 0, total: 100 },
  { subject: "Pakistan Studies", theory: 50, practical: 0, total: 50 },
  { subject: "Mutala-e-Quran Hakeem-II / Ethics-II", theory: 50, practical: 0, total: 50 },
];

const ELECTIVES: Record<FscTrack, { p1: readonly SubjectMarks[]; p2: readonly SubjectMarks[]; note?: string }> = {
  PRE_MEDICAL: {
    p1: [
      { subject: "Biology-I", theory: 85, practical: 15, total: 100 },
      { subject: "Physics-I", theory: 85, practical: 15, total: 100 },
      { subject: "Chemistry-I", theory: 85, practical: 15, total: 100 },
    ],
    p2: [
      { subject: "Biology-II", theory: 85, practical: 15, total: 100 },
      { subject: "Physics-II", theory: 85, practical: 15, total: 100 },
      { subject: "Chemistry-II", theory: 85, practical: 15, total: 100 },
    ],
  },
  PRE_ENGINEERING: {
    p1: [
      { subject: "Mathematics-I", theory: 100, practical: 0, total: 100 },
      { subject: "Physics-I", theory: 85, practical: 15, total: 100 },
      { subject: "Chemistry-I", theory: 85, practical: 15, total: 100 },
    ],
    p2: [
      { subject: "Mathematics-II", theory: 100, practical: 0, total: 100 },
      { subject: "Physics-II", theory: 85, practical: 15, total: 100 },
      { subject: "Chemistry-II", theory: 85, practical: 15, total: 100 },
    ],
  },
  FCS: {
    p1: [
      { subject: "Computer Science-I", theory: 75, practical: 25, total: 100 },
      { subject: "Mathematics-I", theory: 100, practical: 0, total: 100 },
      { subject: "Physics-I", theory: 85, practical: 15, total: 100, note: "Statistics/Economics variant may apply where offered." },
    ],
    p2: [
      { subject: "Computer Science-II", theory: 75, practical: 25, total: 100 },
      { subject: "Mathematics-II", theory: 100, practical: 0, total: 100 },
      { subject: "Physics-II", theory: 85, practical: 15, total: 100, note: "Statistics/Economics variant may apply where offered." },
    ],
    note: "FCS/General Science (Computer Science): CS + Math + Physics is the common KPK combination; Statistics/Economics variant exists at some colleges.",
  },
  FA_HUMANITIES: {
    p1: [
      { subject: "Elective-I (e.g., Civics / Education)", theory: 100, practical: 0, total: 100, note: "Humanities elective (college/board subject list)." },
      { subject: "Elective-II (e.g., Economics / H&Civics)", theory: 100, practical: 0, total: 100, note: "Humanities elective." },
      { subject: "Elective-III (e.g., Islamic Studies / Psychology / Geography / H&PE)", theory: 100, practical: 0, total: 100, note: "Practical may apply for H&PE/Geography/Psychology as per board scheme." },
    ],
    p2: [
      { subject: "Elective-I (Part-II)", theory: 100, practical: 0, total: 100 },
      { subject: "Elective-II (Part-II)", theory: 100, practical: 0, total: 100 },
      { subject: "Elective-III (Part-II)", theory: 100, practical: 0, total: 100 },
    ],
    note: "FA Humanities: 3 electives × 100 marks each in Part-I (300) and Part-II (300). Exact subject mix depends on college/BISE offering.",
  },
  ICOM: {
    p1: [
      { subject: "Principles of Accounting-I", theory: 100, practical: 0, total: 100 },
      { subject: "Principles of Economics / Business Mathematics-I", theory: 100, practical: 0, total: 100 },
      { subject: "Principles of Commerce / Business Statistics-I", theory: 100, practical: 0, total: 100 },
    ],
    p2: [
      { subject: "Principles of Accounting-II", theory: 100, practical: 0, total: 100 },
      { subject: "Banking / Commercial Geography-II", theory: 100, practical: 0, total: 100 },
      { subject: "Business Mathematics & Statistics-II", theory: 100, practical: 0, total: 100 },
    ],
    note: "I.Com (KPK BISE): commerce elective subjects total 300 per part (100 each). Confirm exact paper combination with the college/board notification.",
  },
  DCOM_DBA: {
    p1: [
      { subject: "Principles of Accounting-I / D.Com Core-I", theory: 100, practical: 0, total: 100 },
      { subject: "Business Mathematics / Economics-I", theory: 100, practical: 0, total: 100 },
      { subject: "Computer Application / Commerce-I", theory: 75, practical: 25, total: 100, note: "Practical component where applicable (BTE/board scheme)." },
    ],
    p2: [
      { subject: "Principles of Accounting-II / D.Com Core-II", theory: 100, practical: 0, total: 100 },
      { subject: "Banking / Commercial Geography-II", theory: 100, practical: 0, total: 100 },
      { subject: "Computer Application / Commerce-II", theory: 75, practical: 25, total: 100, note: "Practical component where applicable (BTE/board scheme)." },
    ],
    note: "D.Com/DBA: shown as KPK board/BTE-aligned commerce track. Confirm exact subject-wise breakdown with KP-BTE/college notice.",
  },
};

export function getFscMarksScheme(track: FscTrack): FscMarksScheme {
  const e = ELECTIVES[track];
  const p1 = [...CORE_PART1, ...e.p1];
  const p2 = [...CORE_PART2, ...e.p2];
  const p1Total = p1.reduce((n, s) => n + s.total, 0);
  const p2Total = p2.reduce((n, s) => n + s.total, 0);
  return {
    system: "KPK BISE HSSC",
    part1: { label: "HSSC Part-I (1st Year)", total: p1Total, subjects: p1 },
    part2: { label: "HSSC Part-II (2nd Year)", total: p2Total, subjects: p2 },
    grandTotal: p1Total + p2Total,
    passingRule: "Minimum 40% passing threshold (480/1200 overall, 240/600 per part as applicable).",
    grading: "A1: 80%+ (960+), A: 70–79%, B: 60–69%, C: 50–59%, D: 40–49%.",
  };
}

export const SSC_MATRIC_1200_REFERENCE = {
  title: "Matric (SSC) 600 + 600 = 1200 (KPK BISE reference)",
  part1Label: "SSC Part-I (9th) — 600 Marks",
  part2Label: "SSC Part-II (10th) — 600 Marks",
  rows: [
    { subject: "English", part1: "75 Th", part2: "75 Th", total: 150 },
    { subject: "Urdu", part1: "75 Th", part2: "75 Th", total: 150 },
    { subject: "Mathematics", part1: "75 Th", part2: "75 Th", total: 150 },
    { subject: "Islamiyat / Ethics", part1: "50 Th", part2: "—", total: 50 },
    { subject: "Pakistan Studies", part1: "—", part2: "50 Th", total: 50 },
    { subject: "Mutala-e-Quran Hakeem / Ethics", part1: "50 Th", part2: "50 Th", total: 100 },
    { subject: "Physics", part1: "65 Th + 10 Pr", part2: "65 Th + 10 Pr", total: 150 },
    { subject: "Chemistry", part1: "65 Th + 10 Pr", part2: "65 Th + 10 Pr", total: 150 },
    { subject: "Biology / Computer Science", part1: "65 Th + 10 Pr / 55 Th + 20 Pr", part2: "65 Th + 10 Pr / 55 Th + 20 Pr", total: 150 },
  ],
  total: 1200,
  note: "Reference for 1st Year (HSSC) applicants: Matric aggregate is evaluated out of 1200 (9th 600 + 10th 600) under the current KPK BISE scheme. Legacy 1100 scale applies only to pre-2023 repeaters/other boards where applicable.",
} as const;

function g(partial: Omit<FscGroup, "duration" | "part1Marks" | "part2Marks" | "twoYearGrandTotal" | "totalMarks" | "marksScheme"> & { part1Marks?: 600; part2Marks?: 600; totalMarks?: 1200; marksScheme?: FscMarksScheme; }): FscGroup {
  const marksScheme = partial.marksScheme ?? getFscMarksScheme(partial.track);
  const part1Marks = partial.part1Marks ?? 600;
  const part2Marks = partial.part2Marks ?? 600;
  const totalMarks = partial.totalMarks ?? 1200;
  return { duration: "2 Years (Part-I + Part-II)", ...partial, marksScheme, part1Marks, part2Marks, totalMarks, twoYearGrandTotal: partial.firstYearFee.totalForYear + partial.secondYearFee.totalForYear };
}

export const kpkFscColleges: readonly FscCollege[] = [
  {
    id: "fsc_icp_boys", slug: "islamia-college-peshawar-intermediate", name: "Islamia College Peshawar (Intermediate Wing — Boys)", shortName: "ICP Intermediate (Boys)",
    sector: "AUTONOMOUS", district: "Peshawar", city: "Peshawar", biseBoard: "BISE Peshawar", gender: "BOYS",
    address: "Grand Trunk Road, University Campus, Peshawar", applyUrl: "https://admissions.icp.edu.pk", applyDomainLabel: "admissions.icp.edu.pk",
    officialSourceNote: "Islamia College Peshawar admissions portal (https://icp.edu.pk, admissions.icp.edu.pk) / ICP guidebook (https://www.icp.edu.pk/). 2026-27 schedule (verify latest notice before applying).",
    tagline: "KPK's most historic public-sector intermediate wing — high merit, exact published fees, and a direct pathway into ICP/UoP BS programmes.",
    hasHostel: true, hostelNote: "Hostel dues (2026-27 official): PKR 39,700/yr (PKR 4,000 admission + PKR 1,000 refundable security + PKR 9,250 rent + PKR 15,950 electricity + PKR 8,000 service/maintenance + PKR 1,500 misc). Applies to Boys and Islamia College for Girls wings (confirm seat availability).",
    highlights: ["Morning Open Merit & 2nd Shift / Self-Finance", "BISE Peshawar board", "Exact 2026-27 published annual fees", "Boys & Girls wings (separate hostels)"],
    groups: [
      g({ id:"fsc_icp_pre_med_morning", slug:"fsc-pre-medical-morning", name:"FSc Pre-Medical (Morning, Open Merit)", track:"PRE_MEDICAL", shift:"Morning", totalMarks:1200,
        firstYearClosingMerit:"93.50% (1122/1200 Matric, Morning Open Merit)", firstYearClosingMeritPercent:93.5, secondYearMigrationMerit:"Migration on vacant seats based on Part-I marks", secondYearMigrationMinPercent:90, seats:"Limited morning seats",
        subjectsPart1:[...PART1_SCIENCE,"Biology-I"], subjectsPart2:[...PART2_SCIENCE,"Biology-II"], practicalSubjects:["Physics","Chemistry","Biology"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:54870, biseRegistrationExamFee:5130, totalForYear:60000, scholarshipNote:"Open Merit (Morning) exact annual fee: PKR 60,000 (PKR 5,130 Registration + PKR 54,870 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:54870, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:60000, scholarshipNote:"2nd Year renewal: PKR 54,870–60,000/yr (tuition/registration as notified; no re-admission on promotion)."},
        matricScholarships:[{label:"95%+ Matric",minPercent:95,waiverPercent:100,note:"Full tuition waiver (limited seats)"},{label:"90%+ Matric",minPercent:90,waiverPercent:50,note:"Half tuition concession"}],
        part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:50,note:"2nd-year tuition concession on strong Part-I result"}],
        acceptsSecondYearMigration:true, migrationPolicy:"2nd-year college-to-college migration considered on vacant seats with Principal NOC + BISE Peshawar migration certificate (PKR 2,500–4,000) and strong HSSC Part-I marks.",
        bsReadiness:"HSSC Part-I (1st year) marks are used for provisional BS admissions at UET, FAST, CECOS, COMSATS, GIKI, and IMSciences while Part-II result is awaited.", prepSupport:"College academic counseling; students commonly pair with ETEA/MDCAT prep in Peshawar." }),
      g({ id:"fsc_icp_pre_eng_morning", slug:"fsc-pre-engineering-morning", name:"FSc Pre-Engineering (Morning, Open Merit)", track:"PRE_ENGINEERING", shift:"Morning", totalMarks:1200,
        firstYearClosingMerit:"91.50% (1098/1200 Matric, Morning Open Merit)", firstYearClosingMeritPercent:91.5, secondYearMigrationMinPercent:88, seats:"Limited morning seats",
        subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"], subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"], practicalSubjects:["Physics","Chemistry"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:52020, biseRegistrationExamFee:5130, totalForYear:57150, scholarshipNote:"Open Merit (Morning) exact annual fee: PKR 57,150 (PKR 5,130 Reg + PKR 52,020 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:52020, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:57150, scholarshipNote:"2nd Year renewal: PKR 57,150/yr (as notified)."},
        matricScholarships:[{label:"95%+ Matric",minPercent:95,waiverPercent:100},{label:"90%+ Matric",minPercent:90,waiverPercent:50}],
        part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:50}],
        acceptsSecondYearMigration:true, migrationPolicy:"Migration on vacant seats with NOC + BISE migration certificate after Part-I result.",
        bsReadiness:"Part-I marks accepted provisionally for UET ETEA-based and private university engineering/CS admissions.", prepSupport:"Strong pathway for ETEA Engineering prep in 2nd year." }),
      g({ id:"fsc_icp_fcs_morning", slug:"fcs-computer-science-morning", name:"FCS / General Science (CS) (Morning, Open Merit)", track:"FCS", shift:"Morning", totalMarks:1200,
        firstYearClosingMerit:"89.00% (1068/1200 Matric, Morning Open Merit)", firstYearClosingMeritPercent:89.0, secondYearMigrationMinPercent:85,
        subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"], subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"], practicalSubjects:["Computer Science","Physics/Statistics"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:52020, biseRegistrationExamFee:5130, totalForYear:57150, scholarshipNote:"Open Merit (Morning) exact annual fee: PKR 57,150 (PKR 5,130 Reg + PKR 52,020 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:52020, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:57150, scholarshipNote:"2nd Year renewal: PKR 57,150/yr (as notified)."},
        matricScholarships:[{label:"92%+ Matric",minPercent:92,waiverPercent:75},{label:"88%+ Matric",minPercent:88,waiverPercent:40}],
        part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:40}],
        acceptsSecondYearMigration:true, migrationPolicy:"NOC + BISE migration after Part-I result; subject-group match required (ICS/FCS).",
        bsReadiness:"Part-I marks can be used for provisional BS CS/SE/AI admissions (FAST, CECOS, IMSciences, UoP)." }),
      g({ id:"fsc_icp_fa_morning", slug:"fa-humanities-morning", name:"FA Humanities (Morning, Open Merit)", track:"FA_HUMANITIES", shift:"Morning", totalMarks:1200,
        firstYearClosingMerit:"75.00% (900/1200 Matric, Morning Open Merit)", firstYearClosingMeritPercent:75,
        subjectsPart1:[...PART1_FA], subjectsPart2:[...PART2_FA], practicalSubjects:["As per elective subjects"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:52020, biseRegistrationExamFee:5130, totalForYear:57150, scholarshipNote:"Open Merit (Morning) exact annual fee: PKR 57,150 (PKR 5,130 Reg + PKR 52,020 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:52020, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:57150, scholarshipNote:"2nd Year renewal: PKR 57,150/yr (as notified)."},
        matricScholarships:[{label:"85%+ Matric",minPercent:85,waiverPercent:50}], part1Scholarships:[{label:"80%+ in Part-I",minPercent:80,waiverPercent:30}],
        acceptsSecondYearMigration:true, migrationPolicy:"Migration possible with NOC + BISE migration certificate.", bsReadiness:"Supports progression to BA/BS Social Sciences, Law-track preparation, and humanities BS programmes." }),
      g({ id:"fsc_icp_islamic_theology", slug:"islamic-theology-dars-e-nizami-morning", name:"Islamic Theology / Dars-e-Nizami (Morning)", track:"FA_HUMANITIES", shift:"Morning", totalMarks:1200,
        firstYearClosingMerit:"60.00% (720/1200 Matric, subject to eligibility)", firstYearClosingMeritPercent:60,
        subjectsPart1:["English-I","Urdu-I","Islamiyat / Dars-e-Nizami-I","Arabic-I","Fiqh/Usul-I","Elective-I"], subjectsPart2:["English-II","Urdu-II","Pakistan Studies","Mutala-e-Quran","Arabic-II","Fiqh/Usul-II","Elective-II"], practicalSubjects:["As per board/college scheme"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:34320, biseRegistrationExamFee:5130, totalForYear:39450, scholarshipNote:"Exact annual fee: PKR 39,450/yr (includes registration component as notified)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:34320, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:39450},
        matricScholarships:[{label:"Hafiz-e-Quran / Merit",minPercent:75,waiverPercent:50}], part1Scholarships:[{label:"Strong Part-I result",minPercent:75,waiverPercent:30}],
        acceptsSecondYearMigration:true, migrationPolicy:"Migration possible with NOC + BISE migration certificate (subject/group match).", bsReadiness:"Supports progression to Islamic Studies / Shariah / humanities pathways." }),
      g({ id:"fsc_icp_pre_med_self", slug:"fsc-pre-medical-2nd-shift-self-finance", name:"FSc Pre-Medical (2nd Shift / Self-Support)", track:"PRE_MEDICAL", shift:"2nd Shift / Self-Finance", totalMarks:1200,
        firstYearClosingMerit:"84.00% (1008/1200 Matric, 2nd Shift / Self-Support)", firstYearClosingMeritPercent:84, secondYearMigrationMinPercent:82,
        subjectsPart1:[...PART1_SCIENCE,"Biology-I"], subjectsPart2:[...PART2_SCIENCE,"Biology-II"], practicalSubjects:["Physics","Chemistry","Biology"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:129970, biseRegistrationExamFee:5130, totalForYear:135100, scholarshipNote:"Self-Support exact annual fee: PKR 135,100/yr (PKR 5,130 Registration + PKR 129,970 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:129970, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:135100, scholarshipNote:"2nd Year self-support renewal (as notified)."},
        matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:25}], part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:20}],
        acceptsSecondYearMigration:true, migrationPolicy:"Self-finance migration seats depend on vacancy; NOC/BISE migration required.", bsReadiness:"Same BISE syllabus and Part-I provisional BS eligibility as morning." }),
      g({ id:"fsc_icp_pre_eng_self", slug:"fsc-pre-engineering-2nd-shift-self-finance", name:"FSc Pre-Engineering (2nd Shift / Self-Support)", track:"PRE_ENGINEERING", shift:"2nd Shift / Self-Finance", totalMarks:1200,
        firstYearClosingMerit:"82.00% (984/1200 Matric, 2nd Shift / Self-Support)", firstYearClosingMeritPercent:82,
        subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"], subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"], practicalSubjects:["Physics","Chemistry"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:126470, biseRegistrationExamFee:5130, totalForYear:131600, scholarshipNote:"Self-Support exact annual fee: PKR 131,600/yr (PKR 5,130 Registration + PKR 126,470 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:126470, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:131600, scholarshipNote:"2nd Year self-support renewal (as notified)."},
        matricScholarships:[{label:"88%+ Matric",minPercent:88,waiverPercent:20}], part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:20}],
        acceptsSecondYearMigration:true, migrationPolicy:"NOC + BISE migration certificate; subject match required.", bsReadiness:"Part-I marks usable for provisional engineering/CS university applications." }),
      g({ id:"fsc_icp_fcs_self", slug:"fcs-computer-science-2nd-shift-self-finance", name:"FCS Computer Science (2nd Shift / Self-Support)", track:"FCS", shift:"2nd Shift / Self-Finance", totalMarks:1200,
        firstYearClosingMerit:"80.00% (960/1200 Matric, 2nd Shift / Self-Support)", firstYearClosingMeritPercent:80,
        subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"], subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"], practicalSubjects:["Computer Science","Physics/Statistics"],
        firstYearFee:{label:"1st Year (HSSC Part-I)", admissionOneTime:0, securityDeposit:0, annualTuition:126470, biseRegistrationExamFee:5130, totalForYear:131600, scholarshipNote:"Self-Support exact annual fee: PKR 131,600/yr (PKR 5,130 Registration + PKR 126,470 Tuition)."},
        secondYearFee:{label:"2nd Year (HSSC Part-II)", annualTuition:126470, biseRegistrationExamFee:5130, otherAnnualCharges:0, totalForYear:131600, scholarshipNote:"2nd Year self-support renewal (as notified)."},
        matricScholarships:[{label:"88%+ Matric",minPercent:88,waiverPercent:20}], part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:20}],
        acceptsSecondYearMigration:true, migrationPolicy:"NOC + BISE migration certificate; subject match required (ICS/FCS).", bsReadiness:"Part-I marks usable for provisional CS/SE/AI admissions." }),
    ],
  },

  {
    id:"fsc_jcw_peshawar", slug:"jinnah-college-for-women-peshawar", name:"Jinnah College for Women (JCW — UOP Constituent, Girls Flagship)", shortName:"JCW (UoP)",
    sector:"AUTONOMOUS", district:"Peshawar", city:"Peshawar", biseBoard:"BISE Peshawar", gender:"GIRLS",
    address:"University of Peshawar Campus, Peshawar", applyUrl:"https://www.uop.edu.pk", applyDomainLabel:"www.uop.edu.pk",
    officialSourceNote:"University of Peshawar / JCW admissions (https://www.uop.edu.pk). Verify current prospectus before applying.",
    tagline:"UoP's flagship girls college — trusted FSc pathways with affordable public-sector fees and strong university progression.",
    hasHostel:true, hostelNote:"University hostel allotment subject to availability (separate dues as per UoP hostel rules).",
    highlights:["Girls-only constituent college of UoP","Exact 1st Year / 2nd Year annual fee breakdown","Pre-Medical to MD/Pharm-D pathway"],
    groups:[
      g({id:"fsc_jcw_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"90.50% (1086/1200 Matric)",firstYearClosingMeritPercent:90.5,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:3500,securityDeposit:2000,annualTuition:23000,biseRegistrationExamFee:6000,totalForYear:34500,scholarshipNote:"1st Year annual fee (exact breakdown): PKR 34,500 (admission/security + tuition + BISE registration/exam dues)."},secondYearFee:{label:"2nd Year (HSSC Part-II)",annualTuition:23000,biseRegistrationExamFee:4500,otherAnnualCharges:2000,totalForYear:29500,scholarshipNote:"2nd Year renewal: PKR 29,500/yr (no re-admission on promotion)."},matricScholarships:[{label:"92%+ Matric",minPercent:92,waiverPercent:50}],part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:40}],acceptsSecondYearMigration:true,migrationPolicy:"Limited 2nd-year migration with NOC and BISE Peshawar migration certificate.",bsReadiness:"Part-I marks support provisional applications to KMU, UoP, and private medical/allied-health universities.",prepSupport:"Common pathway for MDCAT preparation in 2nd year."}),
      g({id:"fsc_jcw_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"86.00% (1032/1200 Matric)",firstYearClosingMeritPercent:86.0,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:3500,securityDeposit:2000,annualTuition:23000,biseRegistrationExamFee:6000,totalForYear:34500},secondYearFee:{label:"2nd Year (HSSC Part-II)",annualTuition:23000,biseRegistrationExamFee:4500,otherAnnualCharges:2000,totalForYear:29500},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:40}],part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:30}],acceptsSecondYearMigration:true,migrationPolicy:"NOC + BISE migration certificate; seat availability applies.",bsReadiness:"Part-I marks usable for UET/FAST/CECOS/IMSciences provisional BS applications."}),
      g({id:"fsc_jcw_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"85.50% (1026/1200 Matric)",firstYearClosingMeritPercent:85.5,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics/Statistics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:3500,securityDeposit:2000,annualTuition:23000,biseRegistrationExamFee:6000,totalForYear:34500},secondYearFee:{label:"2nd Year (HSSC Part-II)",annualTuition:23000,biseRegistrationExamFee:4500,otherAnnualCharges:2000,totalForYear:29500},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:40}],part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:30}],acceptsSecondYearMigration:true,migrationPolicy:"NOC + BISE migration certificate; ICS/FCS subject match required.",bsReadiness:"Excellent feed into BS CS/AI/Data Science at UoP, IMSciences, CECOS, FAST."}),
      g({id:"fsc_jcw_fa",slug:"fa-humanities",name:"FA Humanities",track:"FA_HUMANITIES",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"74.00% (888/1200 Matric)",firstYearClosingMeritPercent:74,subjectsPart1:[...PART1_FA],subjectsPart2:[...PART2_FA],practicalSubjects:["As per elective subjects"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:3000,securityDeposit:1500,annualTuition:20000,biseRegistrationExamFee:5500,totalForYear:30000},secondYearFee:{label:"2nd Year (HSSC Part-II)",annualTuition:20000,biseRegistrationExamFee:4200,otherAnnualCharges:1800,totalForYear:26000},matricScholarships:[{label:"85%+ Matric",minPercent:85,waiverPercent:35}],part1Scholarships:[{label:"80%+ in Part-I",minPercent:80,waiverPercent:25}],acceptsSecondYearMigration:true,migrationPolicy:"NOC + BISE migration certificate subject to seat availability.",bsReadiness:"Leads to BS English, Psychology, Social Sciences, and humanities degrees."}),
    ],
  },
  {
    id:"fsc_edwardes_peshawar", slug:"edwardes-college-peshawar", name:"Edwardes College Peshawar (Autonomous — Boys & Girls Wings)", shortName:"Edwardes College",
    sector:"AUTONOMOUS", district:"Peshawar", city:"Peshawar", biseBoard:"BISE Peshawar", gender:"CO_ED",
    address:"The Mall, Peshawar Cantonment, Peshawar", applyUrl:"https://edwardes.edu.pk/OnlineAdmission", applyDomainLabel:"edwardes.edu.pk/OnlineAdmission",
    officialSourceNote:"Edwardes College online admissions (https://edwardes.edu.pk/OnlineAdmission). Rs. 1,000 application form fee (Bank of Khyber / KuickPay). Explicit 1st-Year & 2nd-Year migration portals. Confirm current year fee/merit notice.",
    tagline:"Historic autonomous college with interview-based selection, strong academics, and premium campus culture in Peshawar Cantt.",
    hasHostel:true, hostelNote:"Hostel charges: PKR 3,000 admission + PKR 5,000 refundable security + PKR 3,000 1st-year PT kit + PKR 3,600/month room & utilities (mess Rs. 350/day). Separate boys/girls arrangements; limited seats.",
    highlights:["Interview + merit selection","Boys & Girls wings","3-installment annual structure (exact 2026-27)","2nd-year migration & scholarship continuation"],
    groups:[
      g({id:"fsc_edwardes_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"84.00% (1008/1200 Matric) + Interview",firstYearClosingMeritPercent:84,secondYearMigrationMinPercent:80,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:7250,annualTuition:223200,biseRegistrationExamFee:0,totalForYear:230450,scholarshipNote:"Exact 2026-27: 1st installment at admission PKR 81,650 (PKR 74,400 college fee + PKR 7,250 non-refundable admin cost), then PKR 74,400 + PKR 74,400 = PKR 230,450 (3 installments)."},secondYearFee:{label:"2nd Year (HSSC Part-II)",admissionOneTime:0,annualTuition:223200,biseRegistrationExamFee:7250,otherAnnualCharges:0,totalForYear:230450,scholarshipNote:"2nd Year total PKR 230,450 (3 installments) + BISE Peshawar exam fee as per board notification. Part-I top performers merit continuation/waiver."},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:50},{label:"85%+ Matric",minPercent:85,waiverPercent:25}],part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:50,note:"Top Part-I performers scholarship continuation/upgrade"},{label:"85%+ in Part-I",minPercent:85,waiverPercent:25}],acceptsSecondYearMigration:true,migrationPolicy:"2nd-year migration considered case-by-case after Part-I result with NOC, BISE migration certificate, and interview/seat availability (Edwardes online migration portal).",bsReadiness:"Part-I marks used for early/provisional BS applications; strong counseling for medical & engineering universities.",prepSupport:"Academic mentoring; students often combine with external MDCAT/ETEA prep."}),
      g({id:"fsc_edwardes_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"80.00% (960/1200 Matric) + Interview",firstYearClosingMeritPercent:80,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:7250,annualTuition:223200,biseRegistrationExamFee:0,totalForYear:230450,scholarshipNote:"Exact 2026-27: PKR 81,650 (PKR 74,400 + PKR 7,250 admin) then PKR 74,400 + PKR 74,400 = PKR 230,450."},secondYearFee:{label:"2nd Year (HSSC Part-II)",admissionOneTime:0,annualTuition:223200,biseRegistrationExamFee:7250,otherAnnualCharges:0,totalForYear:230450,scholarshipNote:"2nd Year total PKR 230,450 (3 installments) + BISE Peshawar exam fee as per board notification."},matricScholarships:[{label:"88%+ Matric",minPercent:88,waiverPercent:40},{label:"82%+ Matric",minPercent:82,waiverPercent:20}],part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:40},{label:"82%+ in Part-I",minPercent:82,waiverPercent:20}],acceptsSecondYearMigration:true,migrationPolicy:"Migration after Part-I with NOC/BISE migration and seat availability (Edwardes online migration portal).",bsReadiness:"Part-I marks support provisional UET/FAST/GIKI/CECOS applications."}),
      g({id:"fsc_edwardes_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"78.50% (942/1200 Matric) + Interview",firstYearClosingMeritPercent:78.5,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:7250,annualTuition:223200,biseRegistrationExamFee:0,totalForYear:230450,scholarshipNote:"Exact 2026-27: PKR 81,650 (PKR 74,400 + PKR 7,250 admin) then PKR 74,400 + PKR 74,400 = PKR 230,450."},secondYearFee:{label:"2nd Year (HSSC Part-II)",admissionOneTime:0,annualTuition:223200,biseRegistrationExamFee:7250,otherAnnualCharges:0,totalForYear:230450,scholarshipNote:"2nd Year total PKR 230,450 (3 installments) + BISE Peshawar exam fee as per board notification."},matricScholarships:[{label:"85%+ Matric",minPercent:85,waiverPercent:30}],part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:30}],acceptsSecondYearMigration:true,migrationPolicy:"NOC + BISE migration certificate; subject match required (Edwardes online migration portal).",bsReadiness:"Part-I marks usable for FAST/IMSciences/CECOS/COMSATS CS admissions."}),
      g({id:"fsc_edwardes_fa",slug:"fa-humanities",name:"FA Humanities / Arts",track:"FA_HUMANITIES",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"68.00% (816/1200 Matric) + Interview",firstYearClosingMeritPercent:68,subjectsPart1:[...PART1_FA],subjectsPart2:[...PART2_FA],practicalSubjects:["As per elective subjects"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:7250,annualTuition:213000,biseRegistrationExamFee:0,totalForYear:220250,scholarshipNote:"Exact 2026-27 arts tier: 1st installment PKR 78,250 (PKR 71,000 college fee + PKR 7,250 admin) then PKR 71,000 + PKR 71,000 = PKR 220,250 (3 installments)."},secondYearFee:{label:"2nd Year (HSSC Part-II)",admissionOneTime:0,annualTuition:213000,biseRegistrationExamFee:7250,otherAnnualCharges:0,totalForYear:220250,scholarshipNote:"2nd Year total PKR 220,250 (3 installments) + BISE Peshawar exam fee as per board notification."},matricScholarships:[{label:"80%+ Matric",minPercent:80,waiverPercent:20}],part1Scholarships:[{label:"80%+ in Part-I",minPercent:80,waiverPercent:20}],acceptsSecondYearMigration:true,migrationPolicy:"Case-by-case with NOC and BISE migration (Edwardes online migration portal).",bsReadiness:"Supports social sciences/law/media pathways."}),
    ],
  },

  {
    id:"fsc_pmdc_peshawar", slug:"peshawar-model-degree-colleges-pmdc", name:"Peshawar Model Degree Colleges (PMDC — Boys & Girls, Peshawar/Mardan)", shortName:"PMDC",
    sector:"PRIVATE", district:"Peshawar", city:"Peshawar / Mardan", biseBoard:"BISE Peshawar", gender:"CO_ED",
    address:"Dalazak Road / Warsak Road campuses, Peshawar (network)", applyUrl:"https://pmdc.edu.pk/admission.php", applyDomainLabel:"pmdc.edu.pk/admission.php",
    officialSourceNote:"PMDC official website/prospectus (https://pmdc.edu.pk/admission.php, indicative fee/merit; verify campus-specific schedule).",
    tagline:"Large private network with 2nd-year lateral migration and strong Part-I scholarship ladder.",
    hasHostel:true, hostelNote:"Hostel available at selected campuses (separate charges).",
    highlights:["1st Year + 2nd Year migration","50%–100% Part-I scholarship for lateral entrants","Boys & Girls campuses","Zero re-admission fee for promoted students"],
    groups:[
      g({id:"fsc_pmdc_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"80.00% (960/1200 Matric, merit seat)",firstYearClosingMeritPercent:80,secondYearMigrationMerit:"2nd Year lateral migration accepted on Part-I marks",secondYearMigrationMinPercent:75,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:11000,annualTuition:114000,totalForYear:132000,scholarshipNote:"Exact: PKR 132,000/yr (PKR 11,000/month + PKR 18,000 admission). Eligibility: age 15–19 years, no 'E' grade/compartment."},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:11000,annualTuition:124000,biseRegistrationExamFee:8000,totalForYear:132000,scholarshipNote:"2nd Year: PKR 132,000/yr. No re-admission fee for promoted students; BISE Part-II exam fee applies. 2nd-year lateral migration accepted."},matricScholarships:[{label:"95%+ Matric",minPercent:95,waiverPercent:100},{label:"90%+ Matric",minPercent:90,waiverPercent:75},{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"90%+ in Part-I (2nd Year migration)",minPercent:90,waiverPercent:100},{label:"85%+ in Part-I",minPercent:85,waiverPercent:75},{label:"80%+ in Part-I",minPercent:80,waiverPercent:50,note:"50%–100% Part-I scholarship ladder for migration/continuation."}],acceptsSecondYearMigration:true,migrationPolicy:"2nd Year Lateral Migration accepted based on 1st Year BISE HSSC Part-I marks with 50%–100% Part-I scholarship; NOC/record required.",bsReadiness:"PMDC students commonly apply to KMU/medical colleges and BS programmes using Part-I provisional marks.",prepSupport:"Board prep with entry-test oriented guidance (campus-dependent)."}),
      g({id:"fsc_pmdc_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"75.00% (900/1200 Matric)",firstYearClosingMeritPercent:75,secondYearMigrationMinPercent:72,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:11000,annualTuition:114000,totalForYear:132000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:11000,annualTuition:124000,biseRegistrationExamFee:8000,totalForYear:132000,scholarshipNote:"Zero re-admission fee for promoted students."},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:75},{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:100},{label:"80%+ in Part-I",minPercent:80,waiverPercent:50}],acceptsSecondYearMigration:true,migrationPolicy:"Lateral migration accepted on Part-I marks (seat availability).",bsReadiness:"Part-I marks usable for UET/FAST/CECOS/IMSciences provisional admissions.",prepSupport:"ETEA-focused preparation support at selected campuses."}),
      g({id:"fsc_pmdc_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"72.00% (864/1200 Matric)",firstYearClosingMeritPercent:72,secondYearMigrationMinPercent:70,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:11000,annualTuition:114000,totalForYear:132000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:11000,annualTuition:124000,biseRegistrationExamFee:8000,totalForYear:132000},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:75},{label:"80%+ Matric",minPercent:80,waiverPercent:40}],part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:75},{label:"78%+ in Part-I",minPercent:78,waiverPercent:40}],acceptsSecondYearMigration:true,migrationPolicy:"Lateral migration accepted on Part-I marks with subject match.",bsReadiness:"Part-I marks for provisional BS CS/SE/AI admissions."}),
    ],
  },
  {
    id:"fsc_hadaf_peshawar", slug:"hadaf-group-of-colleges-pgc", name:"Hadaf Group of Colleges (PGC Network — Peshawar, Mardan, Swat, Abbottabad)", shortName:"Hadaf (PGC Network)",
    sector:"PRIVATE", district:"Peshawar", city:"Peshawar / Mardan / Swat / Abbottabad", biseBoard:"BISE Peshawar", gender:"CO_ED",
    address:"Multiple KPK campuses (Peshawar main network)", applyUrl:"https://hadaf.edu.pk/admissions", applyDomainLabel:"hadaf.edu.pk/admissions",
    officialSourceNote:"Hadaf/PGC network prospectus (indicative). Confirm campus-specific fee & scholarship policy.",
    tagline:"Private network with 2nd-year transfer, scholarship retention rules, and integrated MDCAT/ETEA Sunday Champion sessions.",
    hasHostel:true, hostelNote:"Hostel/transport available on selected campuses.",
    highlights:["2nd Year Transfer/Migration open","Scholarship retention tied to Part-I performance","Integrated 2nd-Year MDCAT/ETEA Sunday Champion Session","Peshawar, Mardan, Swat, Abbottabad campuses"],
    groups:[
      g({id:"fsc_hadaf_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"78.00% (936/1200 Matric, merit-based admission)",firstYearClosingMeritPercent:78,secondYearMigrationMerit:"2nd Year Transfer open on 1st Year 85%+ / 90%+ marks",secondYearMigrationMinPercent:85,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:20000,monthlyTuition:13000,annualTuition:136000,totalForYear:156000,scholarshipNote:"Exact: PKR 156,000/yr (PKR 13,000/month + PKR 20,000 admission)."},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:13000,annualTuition:156000,totalForYear:156000,scholarshipNote:"2nd Year: PKR 156,000/yr. Retention requires passing/75%+ in Part-I; 2nd-year transfer on 85%+/90%+ Part-I + MDCAT/ETEA Sunday Champion Session."},matricScholarships:[{label:"95%+ Matric",minPercent:95,waiverPercent:100},{label:"90%+ Matric",minPercent:90,waiverPercent:70},{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"90%+ in Part-I (2nd Year transfer)",minPercent:90,waiverPercent:100,note:"2nd-year transfer/continuation waiver on Part-I marks"},{label:"85%+ in Part-I",minPercent:85,waiverPercent:70},{label:"75%+ in Part-I",minPercent:75,waiverPercent:30,note:"Scholarship retention requires passing/75%+ in Part-I."}],acceptsSecondYearMigration:true,migrationPolicy:"2nd Year Transfer/Migration open on 1st Year 85%+ / 90%+ marks; NOC + BISE migration/record verification required.",bsReadiness:"Part-I marks used for provisional BS/medical-university applications before Part-II result.",prepSupport:"Integrated 2nd-Year MDCAT/ETEA Sunday Champion Session."}),
      g({id:"fsc_hadaf_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"75.00% (900/1200 Matric)",firstYearClosingMeritPercent:75,secondYearMigrationMinPercent:85,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:20000,monthlyTuition:13000,annualTuition:136000,totalForYear:156000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:13000,annualTuition:156000,totalForYear:156000,scholarshipNote:"Retention requires 75%+ in Part-I; transfer open on 85%+/90%+."},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:70},{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:100},{label:"85%+ in Part-I",minPercent:85,waiverPercent:70}],acceptsSecondYearMigration:true,migrationPolicy:"2nd-year transfer open on strong Part-I marks; NOC required.",bsReadiness:"Part-I marks usable for UET/FAST/GIKI/CECOS provisional admissions.",prepSupport:"Integrated 2nd-Year ETEA Sunday Champion Session."}),
      g({id:"fsc_hadaf_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"72.00% (864/1200 Matric)",firstYearClosingMeritPercent:72,secondYearMigrationMinPercent:80,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:20000,monthlyTuition:13000,annualTuition:136000,totalForYear:156000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:13000,annualTuition:156000,totalForYear:156000},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:60},{label:"80%+ Matric",minPercent:80,waiverPercent:35}],part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:90},{label:"85%+ in Part-I",minPercent:85,waiverPercent:60}],acceptsSecondYearMigration:true,migrationPolicy:"Transfer on Part-I marks with subject match and NOC.",bsReadiness:"Provisional BS CS admissions on Part-I marks."}),
      g({id:"fsc_hadaf_icom",slug:"icom",name:"I.Com",track:"ICOM",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"60.00% (720/1200 Matric)",firstYearClosingMeritPercent:60,secondYearMigrationMinPercent:70,subjectsPart1:[...PART1_ICOM],subjectsPart2:[...PART2_ICOM],practicalSubjects:["Computer applications (where applicable)"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:11000,annualTuition:114000,totalForYear:132000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:11000,annualTuition:124000,biseRegistrationExamFee:8000,totalForYear:132000},matricScholarships:[{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:50}],acceptsSecondYearMigration:true,migrationPolicy:"Migration on Part-I marks; commerce subject match required.",bsReadiness:"Leads to BBA/B.Com/BS Accounting pathways."}),
    ],
  },
  {
    id:"fsc_peace_group", slug:"the-peace-group-of-colleges", name:"The Peace Group of Colleges (KPK Network)", shortName:"Peace Colleges",
    sector:"PRIVATE", district:"Peshawar", city:"Peshawar / Mardan / Nowshera / Swabi / Charsadda / Abbottabad / Haripur / Mansehra / Swat", biseBoard:"BISE Peshawar", gender:"CO_ED",
    address:"KPK multi-city network (Peshawar main campus)", applyUrl:"https://thepeace.edu.pk", applyDomainLabel:"thepeace.edu.pk",
    officialSourceNote:"Peace Group official website (indicative). Fees vary slightly by city/campus.",
    tagline:"Wide KPK network with 1st & 2nd year scholarships, hostel availability, and migration-friendly admissions.",
    hasHostel:true, hostelNote:"Hostel available at selected campuses (separate charges).",
    highlights:["Network across 9 KPK cities","1st-Year Matric waivers + 2nd-Year Part-I merit upgrades","2nd year migration accepted","Hostel options"],
    groups:[
      g({id:"fsc_peace_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"75.00% (900/1200 Matric)",firstYearClosingMeritPercent:75,secondYearMigrationMinPercent:75,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:15000,monthlyTuition:10500,annualTuition:111000,totalForYear:126000,scholarshipNote:"Exact: PKR 126,000/yr (PKR 10,500/month)."},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10500,annualTuition:118000,biseRegistrationExamFee:8000,totalForYear:126000,scholarshipNote:"2nd Year: PKR 126,000/yr. Part-I merit-upgrade waivers available."},matricScholarships:[{label:"92%+ Matric",minPercent:92,waiverPercent:100},{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:100},{label:"80%+ in Part-I",minPercent:80,waiverPercent:50,note:"Part-I merit upgrade waiver for 2nd year."}],acceptsSecondYearMigration:true,migrationPolicy:"2nd-year migration accepted on Part-I marks with NOC/BISE migration and seat availability.",bsReadiness:"Part-I marks used for provisional medical/BS admissions.",prepSupport:"MDCAT prep support at major campuses."}),
      g({id:"fsc_peace_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"70.00% (840/1200 Matric)",firstYearClosingMeritPercent:70,secondYearMigrationMinPercent:72,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:15000,monthlyTuition:10500,annualTuition:111000,totalForYear:126000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10500,annualTuition:118000,biseRegistrationExamFee:8000,totalForYear:126000},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:75},{label:"80%+ Matric",minPercent:80,waiverPercent:40}],part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:75},{label:"78%+ in Part-I",minPercent:78,waiverPercent:40}],acceptsSecondYearMigration:true,migrationPolicy:"Migration on Part-I marks with NOC.",bsReadiness:"Provisional engineering/CS admissions on Part-I marks.",prepSupport:"ETEA-oriented support at selected campuses."}),
      g({id:"fsc_peace_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"68.00% (816/1200 Matric)",firstYearClosingMeritPercent:68,secondYearMigrationMinPercent:70,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:15000,monthlyTuition:10500,annualTuition:111000,totalForYear:126000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10500,annualTuition:118000,biseRegistrationExamFee:8000,totalForYear:126000},matricScholarships:[{label:"88%+ Matric",minPercent:88,waiverPercent:60},{label:"78%+ Matric",minPercent:78,waiverPercent:30}],part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:60}],acceptsSecondYearMigration:true,migrationPolicy:"Migration on Part-I marks with subject match.",bsReadiness:"Part-I marks usable for BS CS provisional admissions."}),
    ],
  },
  {
    id:"fsc_mec_peshawar", slug:"muslim-educational-complex-mec-peshawar", name:"Muslim Educational Complex (MEC Peshawar)", shortName:"MEC Peshawar",
    sector:"PRIVATE", district:"Peshawar", city:"Peshawar", biseBoard:"BISE Peshawar", gender:"CO_ED",
    address:"Peshawar, Khyber Pakhtunkhwa", applyUrl:"https://themuslim.edu.pk", applyDomainLabel:"themuslim.edu.pk",
    officialSourceNote:"MEC official channels (indicative). Verify current fee/merit policy.",
    tagline:"Private Peshawar college with intensive 2nd-year ETEA/MDCAT board-cum-entry-test prep and lateral transfer options.",
    hasHostel:false, highlights:["Intensive 2nd-Year ETEA/MDCAT prep track","2nd-year lateral transfer rules","Pre-Medical/Pre-Engineering/FCS"],
    groups:[
      g({id:"fsc_mec_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"72.00% (864/1200 Matric)",firstYearClosingMeritPercent:72,secondYearMigrationMinPercent:75,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:15000,monthlyTuition:10300,annualTuition:103000,totalForYear:118000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10300,annualTuition:110000,biseRegistrationExamFee:8000,totalForYear:118000,scholarshipNote:"Scholarship continuation subject to Part-I performance."},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:70},{label:"80%+ Matric",minPercent:80,waiverPercent:35}],part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:60},{label:"78%+ in Part-I",minPercent:78,waiverPercent:30}],acceptsSecondYearMigration:true,migrationPolicy:"2nd-year lateral transfer accepted on Part-I marks with NOC/BISE migration and seat availability.",bsReadiness:"Part-I marks usable for provisional medical/BS admissions.",prepSupport:"Intensive 2nd-Year MDCAT board-cum-entry-test prep track."}),
      g({id:"fsc_mec_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"68.00% (816/1200 Matric)",firstYearClosingMeritPercent:68,secondYearMigrationMinPercent:72,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:15000,monthlyTuition:10300,annualTuition:103000,totalForYear:118000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10300,annualTuition:110000,biseRegistrationExamFee:8000,totalForYear:118000},matricScholarships:[{label:"88%+ Matric",minPercent:88,waiverPercent:60},{label:"78%+ Matric",minPercent:78,waiverPercent:30}],part1Scholarships:[{label:"85%+ in Part-I",minPercent:85,waiverPercent:50}],acceptsSecondYearMigration:true,migrationPolicy:"Lateral transfer on Part-I marks with NOC.",bsReadiness:"Part-I provisional eligibility for engineering/CS BS admissions.",prepSupport:"Intensive 2nd-Year ETEA board-cum-entry-test prep track."}),
      g({id:"fsc_mec_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"65.00% (780/1200 Matric)",firstYearClosingMeritPercent:65,secondYearMigrationMinPercent:70,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:15000,monthlyTuition:10300,annualTuition:103000,totalForYear:118000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10300,annualTuition:110000,biseRegistrationExamFee:8000,totalForYear:118000},matricScholarships:[{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"82%+ in Part-I",minPercent:82,waiverPercent:40}],acceptsSecondYearMigration:true,migrationPolicy:"Lateral transfer on Part-I marks with subject match.",bsReadiness:"Part-I marks usable for BS CS provisional admissions."}),
    ],
  },
  {
    id:"fsc_concordia_kpk", slug:"concordia-colleges-kpk", name:"Concordia Colleges KPK", shortName:"Concordia Colleges",
    sector:"PRIVATE", district:"Peshawar", city:"Peshawar / KPK campuses", biseBoard:"BISE Peshawar", gender:"CO_ED",
    address:"KPK campus network (Peshawar)", applyUrl:"https://concordia.edu.pk", applyDomainLabel:"concordia.edu.pk",
    officialSourceNote:"Concordia Colleges official channels (indicative). Confirm campus-specific policy.",
    tagline:"Private KPK network with board-cum-entry-test prep, 1st-year and 2nd-year transfer options.",
    hasHostel:false, highlights:["Intensive 2nd-Year ETEA/MDCAT prep track","1st Year & 2nd Year admissions","Scholarship on Matric/Part-I"],
    groups:[
      g({id:"fsc_concordia_pre_med",slug:"fsc-pre-medical",name:"FSc Pre-Medical",track:"PRE_MEDICAL",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"73.00% (876/1200 Matric)",firstYearClosingMeritPercent:73,secondYearMigrationMinPercent:75,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:10000,annualTuition:120000,totalForYear:138000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10000,annualTuition:130000,biseRegistrationExamFee:8000,totalForYear:138000,scholarshipNote:"2nd-year continuation based on Part-I result."},matricScholarships:[{label:"92%+ Matric",minPercent:92,waiverPercent:80},{label:"85%+ Matric",minPercent:85,waiverPercent:45}],part1Scholarships:[{label:"90%+ in Part-I",minPercent:90,waiverPercent:75},{label:"80%+ in Part-I",minPercent:80,waiverPercent:40}],acceptsSecondYearMigration:true,migrationPolicy:"2nd-year lateral transfer on Part-I marks; NOC/BISE migration required.",bsReadiness:"Part-I marks usable for provisional BS/medical admissions.",prepSupport:"Intensive 2nd-Year MDCAT/ETEA board-cum-entry-test prep track."}),
      g({id:"fsc_concordia_pre_eng",slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track:"PRE_ENGINEERING",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"70.00% (840/1200 Matric)",firstYearClosingMeritPercent:70,secondYearMigrationMinPercent:72,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:10000,annualTuition:120000,totalForYear:138000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10000,annualTuition:130000,biseRegistrationExamFee:8000,totalForYear:138000},matricScholarships:[{label:"90%+ Matric",minPercent:90,waiverPercent:70},{label:"80%+ Matric",minPercent:80,waiverPercent:35}],part1Scholarships:[{label:"88%+ in Part-I",minPercent:88,waiverPercent:60}],acceptsSecondYearMigration:true,migrationPolicy:"Lateral transfer on Part-I marks with NOC.",bsReadiness:"Provisional UET/engineering/CS admissions with Part-I marks.",prepSupport:"Intensive 2nd-Year ETEA prep track."}),
      g({id:"fsc_concordia_fcs",slug:"fcs-computer-science",name:"FCS (Computer Science)",track:"FCS",shift:"Morning",totalMarks:1200,firstYearClosingMerit:"67.00% (804/1200 Matric)",firstYearClosingMeritPercent:67,secondYearMigrationMinPercent:70,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:{label:"1st Year (HSSC Part-I)",admissionOneTime:18000,monthlyTuition:10000,annualTuition:120000,totalForYear:138000},secondYearFee:{label:"2nd Year (HSSC Part-II)",monthlyTuition:10000,annualTuition:130000,biseRegistrationExamFee:8000,totalForYear:138000},matricScholarships:[{label:"85%+ Matric",minPercent:85,waiverPercent:50}],part1Scholarships:[{label:"82%+ in Part-I",minPercent:82,waiverPercent:40}],acceptsSecondYearMigration:true,migrationPolicy:"Lateral transfer on Part-I marks with subject match.",bsReadiness:"Part-I marks for provisional BS CS admissions."}),
    ],
  },

];

// ---------------------------------------------------------------------------
// Public HED KPK Government FSc Colleges (admission.hed.gkp.pk / OCAS)
// ---------------------------------------------------------------------------

interface HedSpec { id:string; slug:string; name:string; shortName:string; district:string; city:string; biseBoard:BiseBoard; gender:GenderPolicy; address:string; hasHostel:boolean; hostelNote?:string; groups:Array<"PRE_MEDICAL"|"PRE_ENGINEERING"|"FCS"|"FA_HUMANITIES"|"ICOM"|"DCOM_DBA">; }

const HED_SPECS: HedSpec[] = [
  {id:"fsc_hed_gc_peshawar",slug:"government-college-peshawar-fsc",name:"Government College Peshawar (HED KPK) — FSc Wing",shortName:"GC Peshawar (FSc)",district:"Peshawar",city:"Peshawar",biseBoard:"BISE Peshawar",gender:"BOYS",address:"Khyber Road, Peshawar Cantt, Peshawar",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_hayatabad",slug:"gpgc-hayatabad-fsc",name:"Government Postgraduate College Hayatabad (HED KPK) — FSc Wing",shortName:"GPGC Hayatabad (FSc)",district:"Peshawar",city:"Peshawar",biseBoard:"BISE Peshawar",gender:"BOYS",address:"Phase 3, Hayatabad, Peshawar",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_frontier_women",slug:"frontier-college-for-women-peshawar-fsc",name:"Frontier College for Women Peshawar (HED KPK) — FSc Wing",shortName:"Frontier College for Women",district:"Peshawar",city:"Peshawar",biseBoard:"BISE Peshawar",gender:"GIRLS",address:"Saddar, Peshawar",hasHostel:true,hostelNote:"Girls hostel available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gcms_peshawar",slug:"government-college-of-management-sciences-peshawar",name:"Government College of Management Sciences (GCMS) Peshawar (HED KPK)",shortName:"GCMS Peshawar",district:"Peshawar",city:"Peshawar",biseBoard:"BISE Peshawar",gender:"BOYS",address:"Peshawar, Khyber Pakhtunkhwa",hasHostel:false,groups:["FCS","ICOM","DCOM_DBA","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_mardan",slug:"gpgc-mardan-fsc",name:"Government Postgraduate College Mardan (HED KPK) — FSc Wing",shortName:"GPGC Mardan (FSc)",district:"Mardan",city:"Mardan",biseBoard:"BISE Mardan",gender:"BOYS",address:"College Chowk, Mardan",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_ggdc_mardan",slug:"govt-girls-degree-college-mardan-fsc",name:"Government Girls Degree College Mardan (HED KPK) — FSc Wing",shortName:"GGDC Mardan (FSc)",district:"Mardan",city:"Mardan",biseBoard:"BISE Mardan",gender:"GIRLS",address:"Mardan, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_jahanzeb_swats",slug:"jahanzeb-college-swat-fsc",name:"Government Postgraduate Jahanzeb College Swat (HED KPK) — FSc Wing",shortName:"Jahanzeb College Swat (FSc)",district:"Swat",city:"Saidu Sharif, Swat",biseBoard:"BISE Swat",gender:"BOYS",address:"Saidu Sharif, Swat, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_abbottabad",slug:"gpgc-no1-abbottabad-fsc",name:"Government Postgraduate College No.1 Abbottabad (HED KPK) — FSc Wing",shortName:"GPGC No.1 Abbottabad (FSc)",district:"Abbottabad",city:"Abbottabad",biseBoard:"BISE Abbottabad",gender:"BOYS",address:"College Road, Abbottabad",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_mansehra",slug:"gpgc-mansehra-fsc",name:"Government Postgraduate College Mansehra (HED KPK) — FSc Wing",shortName:"GPGC Mansehra (FSc)",district:"Mansehra",city:"Mansehra",biseBoard:"BISE Abbottabad",gender:"BOYS",address:"Mansehra, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_kohat",slug:"gpgc-kohat-fsc",name:"Government Postgraduate College Kohat (HED KPK) — FSc Wing",shortName:"GPGC Kohat (FSc)",district:"Kohat",city:"Kohat",biseBoard:"BISE Kohat",gender:"BOYS",address:"Kohat, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_bannu",slug:"gpgc-bannu-fsc",name:"Government Postgraduate College Bannu (HED KPK) — FSc Wing",shortName:"GPGC Bannu (FSc)",district:"Bannu",city:"Bannu",biseBoard:"BISE Bannu",gender:"BOYS",address:"Bannu, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_dikhan",slug:"gpgc-no1-dikhan-fsc",name:"Government Postgraduate College No.1 D.I. Khan (HED KPK) — FSc Wing",shortName:"GPGC No.1 D.I. Khan (FSc)",district:"D.I. Khan",city:"Dera Ismail Khan",biseBoard:"BISE D.I. Khan",gender:"BOYS",address:"D.I. Khan, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available.",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdpgc_chakdara",slug:"gdpgc-chakdara-malakand-fsc",name:"Government Degree Postgraduate College Chakdara (HED KPK) — FSc Wing",shortName:"GPGC Chakdara (FSc)",district:"Malakand",city:"Chakdara, Dir Lower",biseBoard:"BISE Malakand",gender:"BOYS",address:"Chakdara, District Dir Lower / Malakand, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},

  // ── Batch 4 Regional / Merged-District HED Colleges (FSc Wings) ───────────
  {id:"fsc_hed_gpgc_charsadda",slug:"gpgc-charsadda-fsc",name:"Government Postgraduate College Charsadda (HED KPK) — FSc Wing",shortName:"GPGC Charsadda (FSc)",district:"Charsadda",city:"Charsadda",biseBoard:"BISE Peshawar",gender:"BOYS",address:"Tangi/Mardan Road, Charsadda, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_ggdc_charsadda",slug:"ggdc-charsadda-fsc",name:"Government Girls Degree College Charsadda (HED KPK) — FSc Wing",shortName:"GGDC Charsadda (FSc)",district:"Charsadda",city:"Charsadda",biseBoard:"BISE Peshawar",gender:"GIRLS",address:"Charsadda, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_nowshera",slug:"gpgc-nowshera-fsc",name:"Government Postgraduate College Nowshera (HED KPK) — FSc Wing",shortName:"GPGC Nowshera (FSc)",district:"Nowshera",city:"Nowshera",biseBoard:"BISE Mardan",gender:"BOYS",address:"GT Road, Nowshera Cantt, Nowshera, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_ggdc_nowshera",slug:"ggdc-nowshera-fsc",name:"Government Girls Degree College Nowshera (HED KPK) — FSc Wing",shortName:"GGDC Nowshera (FSc)",district:"Nowshera",city:"Nowshera",biseBoard:"BISE Mardan",gender:"GIRLS",address:"Nowshera, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_swabi",slug:"gpgc-swabi-fsc",name:"Government Postgraduate College Swabi (HED KPK) — FSc Wing",shortName:"GPGC Swabi (FSc)",district:"Swabi",city:"Swabi",biseBoard:"BISE Mardan",gender:"BOYS",address:"Swabi-Mardan Road, Swabi, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_ggdc_swabi",slug:"ggdc-swabi-fsc",name:"Government Girls Degree College Swabi (HED KPK) — FSc Wing",shortName:"GGDC Swabi (FSc)",district:"Swabi",city:"Swabi",biseBoard:"BISE Mardan",gender:"GIRLS",address:"Swabi, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_haripur",slug:"gpgc-haripur-fsc",name:"Government Postgraduate College Haripur (HED KPK) — FSc Wing",shortName:"GPGC Haripur (FSc)",district:"Haripur",city:"Haripur",biseBoard:"BISE Abbottabad",gender:"BOYS",address:"GT Road, Haripur, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_ggpgc_haripur",slug:"ggpgc-haripur-fsc",name:"Government Girls Postgraduate College Haripur (HED KPK) — FSc Wing",shortName:"GGPGC Haripur (FSc)",district:"Haripur",city:"Haripur",biseBoard:"BISE Abbottabad",gender:"GIRLS",address:"Haripur, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_timergara",slug:"gpgc-timergara-fsc",name:"Government Postgraduate College Timergara (HED KPK) — FSc Wing",shortName:"GPGC Timergara (FSc)",district:"Lower Dir",city:"Timergara",biseBoard:"BISE Malakand",gender:"BOYS",address:"Timergara, Lower Dir, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_ggdc_saidu_swatt",slug:"ggdc-saidu-sharif-swat-fsc",name:"Government Girls Degree College Saidu Sharif Swat (HED KPK) — FSc Wing",shortName:"GGDC Saidu Sharif (FSc)",district:"Swat",city:"Saidu Sharif, Swat",biseBoard:"BISE Swat",gender:"GIRLS",address:"Saidu Sharif, Swat, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdc_dir_upper",slug:"gdc-dir-upper-fsc",name:"Government Degree College Dir Upper (HED KPK) — FSc Wing",shortName:"GDC Dir Upper (FSc)",district:"Upper Dir",city:"Dir Town",biseBoard:"BISE Malakand",gender:"BOYS",address:"Dir Town, Upper Dir, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdc_chitral",slug:"gdc-chitral-fsc",name:"Government Degree College Chitral (HED KPK) — FSc Wing",shortName:"GDC Chitral (FSc)",district:"Chitral",city:"Chitral Town",biseBoard:"BISE Peshawar",gender:"BOYS",address:"Chitral Town, Chitral, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdc_daggar_buner",slug:"gdc-daggar-buner-fsc",name:"Government Degree College Daggar Buner (HED KPK) — FSc Wing",shortName:"GDC Daggar Buner (FSc)",district:"Buner",city:"Daggar, Buner",biseBoard:"BISE Swat",gender:"BOYS",address:"Daggar, Buner, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_karak",slug:"gpgc-karak-fsc",name:"Government Postgraduate College Karak (HED KPK) — FSc Wing",shortName:"GPGC Karak (FSc)",district:"Karak",city:"Karak",biseBoard:"BISE Kohat",gender:"BOYS",address:"Karak, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_lakki",slug:"gpgc-lakki-marwat-fsc",name:"Government Postgraduate College Lakki Marwat (HED KPK) — FSc Wing",shortName:"GPGC Lakki Marwat (FSc)",district:"Lakki Marwat",city:"Lakki Marwat",biseBoard:"BISE Bannu",gender:"BOYS",address:"Lakki City, Lakki Marwat, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdc_tank",slug:"gdc-tank-fsc",name:"Government Degree College Tank (HED KPK) — FSc Wing",shortName:"GDC Tank (FSc)",district:"Tank",city:"Tank",biseBoard:"BISE D.I. Khan",gender:"BOYS",address:"Tank, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdc_jamrud",slug:"gdc-jamrud-khyber-fsc",name:"Government Degree College Jamrud Khyber (HED KPK) — FSc Wing",shortName:"GDC Jamrud Khyber (FSc)",district:"Khyber",city:"Jamrud, Khyber",biseBoard:"BISE Peshawar",gender:"BOYS",address:"Main Peshawar-Torkham Highway, Jamrud, Khyber District",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gpgc_bajaur",slug:"gpgc-khar-bajaur-fsc",name:"Government Postgraduate College Khar Bajaur (HED KPK) — FSc Wing",shortName:"GPGC Khar Bajaur (FSc)",district:"Bajaur",city:"Khar, Bajaur",biseBoard:"BISE Malakand",gender:"BOYS",address:"Khar, Bajaur District, Khyber Pakhtunkhwa",hasHostel:true,hostelNote:"Hostel facility available (limited seats).",groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
  {id:"fsc_hed_gdc_kurram",slug:"gdc-parachinar-kurram-fsc",name:"Government Degree College Parachinar Kurram (HED KPK) — FSc Wing",shortName:"GDC Parachinar Kurram (FSc)",district:"Kurram",city:"Parachinar, Kurram",biseBoard:"BISE Kohat",gender:"BOYS",address:"Parachinar, Kurram District, Khyber Pakhtunkhwa",hasHostel:false,groups:["PRE_MEDICAL","PRE_ENGINEERING","FCS","FA_HUMANITIES"]},
];

function hedGroup(college: HedSpec, track: HedSpec["groups"][number]): FscGroup {
  const baseId = `${college.id}_${track.toLowerCase()}`;
  const migrationPolicy = "2nd Year College-to-College Migration Policy (HED/BISE): inter-college transfer after 1st Year Part-I result based on vacant seats, Principal NOC, and BISE migration certificate fee (PKR 2,500–4,000). Subject/group match required.";
  const bsReadiness = "Part-I (1st Year) marks are accepted for provisional BS admissions at UET, FAST, GIKI, CECOS, COMSATS, IMSciences and public universities while awaiting Part-II result.";

  const y1Fcs: YearFeeBreakdown = { label:"1st Year (HSSC Part-I)", admissionOneTime:700, securityDeposit:2000, annualTuition:1100, biseRegistrationExamFee:1300, otherAnnualCharges:2400, totalForYear:7500, scholarshipNote:"Exact HED KPK 2026-27: PKR 7,500 (PKR 700 Admission + PKR 1,100 Tuition + PKR 1,300 General Fund + PKR 1,000 Computer Charges + PKR 1,000 refundable Computer Security + PKR 1,000 refundable College Security + PKR 100 ID Card + PKR 1,300 BISE Reg)." };
  const y2Fcs: YearFeeBreakdown = { label:"2nd Year (HSSC Part-II)", annualTuition:1100, biseRegistrationExamFee:1300, otherAnnualCharges:2400, totalForYear:4800, scholarshipNote:"2nd Year renewal: PKR 4,800 (securities & 1st-year admission not charged again) + BISE Part-II exam fee as per board notification." };

  const y1Science: YearFeeBreakdown = { label:"1st Year (HSSC Part-I)", admissionOneTime:700, securityDeposit:1000, annualTuition:1100, biseRegistrationExamFee:1300, otherAnnualCharges:1400, totalForYear:5500, scholarshipNote:"Exact HED KPK 2026-27: PKR 5,500 (PKR 700 Admission + PKR 1,100 Tuition + PKR 1,300 General Fund + PKR 1,000 refundable College Security + PKR 100 ID Card + PKR 1,300 BISE Reg)." };
  const y2Science: YearFeeBreakdown = { label:"2nd Year (HSSC Part-II)", annualTuition:1100, biseRegistrationExamFee:1300, otherAnnualCharges:1400, totalForYear:3800, scholarshipNote:"2nd Year renewal: PKR 3,800 (securities & 1st-year admission not charged again) + BISE Part-II exam fee as per board notification." };

  const y1Arts: YearFeeBreakdown = { label:"1st Year (HSSC Part-I)", admissionOneTime:500, securityDeposit:1000, annualTuition:1000, biseRegistrationExamFee:1300, otherAnnualCharges:1200, totalForYear:5000, scholarshipNote:"Exact HED KPK 2026-27: PKR 5,000 (PKR 500 Admission + PKR 1,000 Tuition + PKR 1,100 General Fund + PKR 1,000 refundable College Security + PKR 100 ID Card + PKR 1,300 BISE Reg)." };
  const y2Arts: YearFeeBreakdown = { label:"2nd Year (HSSC Part-II)", annualTuition:1000, biseRegistrationExamFee:1300, otherAnnualCharges:1100, totalForYear:3400, scholarshipNote:"2nd Year renewal: PKR 3,400 (securities & 1st-year admission not charged again) + BISE Part-II exam fee as per board notification." };

  const isPeshawarGovt = college.slug === "government-college-peshawar-fsc";
  const preMedMerit = isPeshawarGovt
    ? "87.42% (1049/1200 District Local Open Merit) · 89.25% (1071/1200 Non-Local)"
    : "82.00% (984/1200 District Local Open Merit) · 86.00% (1032/1200 Non-Local, varies by college)";
  const preEngMerit = isPeshawarGovt
    ? "83.50% (1002/1200 District Local Open Merit) · 86.00% (1032/1200 Non-Local)"
    : "78.00% (936/1200 District Local Open Merit) · 82.00% (984/1200 Non-Local, varies by college)";
  const fcsMerit = isPeshawarGovt
    ? "80.00% (960/1200 District Local Open Merit) · 84.00% (1008/1200 Non-Local)"
    : "74.00% (888/1200 District Local Open Merit) · 79.00% (948/1200 Non-Local, varies by college)";
  const artsMerit = isPeshawarGovt
    ? "83.08% (997/1200) – 93.92% (1127/1200) Arts/Humanities Open Merit (as per list)"
    : "60.00% (720/1200 District Local) – 75.00% (900/1200), varies by college/list";

  if (track === "PRE_MEDICAL") return g({id:baseId,slug:"fsc-pre-medical",name:"FSc Pre-Medical",track,shift:"Morning",totalMarks:1200,firstYearClosingMerit:preMedMerit,firstYearClosingMeritPercent:isPeshawarGovt?87.42:82,secondYearMigrationMinPercent:75,subjectsPart1:[...PART1_SCIENCE,"Biology-I"],subjectsPart2:[...PART2_SCIENCE,"Biology-II"],practicalSubjects:["Physics","Chemistry","Biology"],firstYearFee:y1Science,secondYearFee:y2Science,matricScholarships:[{label:"Hafiz-e-Quran (+20 marks)",minPercent:75,waiverPercent:0,note:"HED rule: +20 marks for Hafiz-e-Quran; -10 marks per missed session/gap year (as applicable)."}],part1Scholarships:[{label:"Strong Part-I result",minPercent:80,waiverPercent:20,note:"Merit recognition / continuation per college policy."}],acceptsSecondYearMigration:true,migrationPolicy,bsReadiness,prepSupport:"Students usually join external MDCAT prep in 2nd year."});
  if (track === "PRE_ENGINEERING") return g({id:baseId,slug:"fsc-pre-engineering",name:"FSc Pre-Engineering",track,shift:"Morning",totalMarks:1200,firstYearClosingMerit:preEngMerit,firstYearClosingMeritPercent:isPeshawarGovt?83.5:78,secondYearMigrationMinPercent:72,subjectsPart1:[...PART1_SCIENCE,"Mathematics-I"],subjectsPart2:[...PART2_SCIENCE,"Mathematics-II"],practicalSubjects:["Physics","Chemistry"],firstYearFee:y1Science,secondYearFee:y2Science,matricScholarships:[{label:"Hafiz-e-Quran (+20 marks)",minPercent:72,waiverPercent:0,note:"HED rule: +20 marks for Hafiz-e-Quran; -10 marks per missed session/gap year."}],part1Scholarships:[{label:"Strong Part-I result",minPercent:78,waiverPercent:15}],acceptsSecondYearMigration:true,migrationPolicy,bsReadiness,prepSupport:"Good base for ETEA Engineering in 2nd year."});
  if (track === "FCS") return g({id:baseId,slug:"fcs-computer-science",name:"FCS (Computer Science)",track,shift:"Morning",totalMarks:1200,firstYearClosingMerit:fcsMerit,firstYearClosingMeritPercent:isPeshawarGovt?80:74,secondYearMigrationMinPercent:70,subjectsPart1:[...PART1_SCIENCE.slice(0,3),"Mathematics-I","Computer Science-I"],subjectsPart2:[...PART2_SCIENCE.slice(0,4),"Mathematics-II","Computer Science-II"],practicalSubjects:["Computer Science","Physics"],firstYearFee:y1Fcs,secondYearFee:y2Fcs,matricScholarships:[{label:"Hafiz-e-Quran (+20 marks)",minPercent:70,waiverPercent:0,note:"HED rule: +20 marks for Hafiz-e-Quran; -10 marks per missed session/gap year."}],part1Scholarships:[{label:"Strong Part-I result",minPercent:75,waiverPercent:10}],acceptsSecondYearMigration:true,migrationPolicy,bsReadiness});
  if (track === "ICOM") return g({id:baseId,slug:"icom",name:"I.Com (Intermediate of Commerce)",track,shift:"Morning",totalMarks:1200,firstYearClosingMerit:"62.00% (744/1200) – 70.00% (840/1200), varies by college/list",firstYearClosingMeritPercent:62,secondYearMigrationMinPercent:60,subjectsPart1:[...PART1_ICOM],subjectsPart2:[...PART2_ICOM],practicalSubjects:["Computer applications (where applicable)"],firstYearFee:y1Arts,secondYearFee:y2Arts,matricScholarships:[{label:"Merit quota",minPercent:75,waiverPercent:10}],part1Scholarships:[{label:"Strong Part-I result",minPercent:70,waiverPercent:10}],acceptsSecondYearMigration:true,migrationPolicy,bsReadiness:"Leads to BBA/B.Com/DBA/BS Commerce pathways."});
  if (track === "DCOM_DBA") return g({id:baseId,slug:"dcom-dba",name:"D.Com / DBA (Diploma/Commerce Track)",track,shift:"Morning",totalMarks:1200,firstYearClosingMerit:"58.00% (696/1200) – 65.00% (780/1200), varies by college/list",firstYearClosingMeritPercent:58,secondYearMigrationMinPercent:55,subjectsPart1:["English-I","Urdu-I","Islamiyat","Principles of Accounting-I","Business Math / Economics-I","Computer / Commerce-I"],subjectsPart2:["English-II","Urdu-II","Pakistan Studies","Mutala-e-Quran","Principles of Accounting-II","Banking / Commercial Geography-II","Computer / Commerce-II"],practicalSubjects:["Computer/Practical commerce subjects"],firstYearFee:y1Arts,secondYearFee:y2Arts,matricScholarships:[{label:"Need/merit concession",minPercent:70,waiverPercent:10}],part1Scholarships:[{label:"Strong Part-I result",minPercent:68,waiverPercent:10}],acceptsSecondYearMigration:true,migrationPolicy,bsReadiness:"Supports progression to B.Com/BBA/commerce diplomas."});
  return g({id:baseId,slug:"fa-humanities",name:"FA (Humanities)",track:"FA_HUMANITIES",shift:"Morning",totalMarks:1200,firstYearClosingMerit:artsMerit,firstYearClosingMeritPercent:isPeshawarGovt?83.08:60,secondYearMigrationMinPercent:55,subjectsPart1:[...PART1_FA],subjectsPart2:[...PART2_FA],practicalSubjects:["As per elective subjects"],firstYearFee:y1Arts,secondYearFee:y2Arts,matricScholarships:[{label:"Hafiz-e-Quran (+20 marks)",minPercent:60,waiverPercent:0,note:"HED rule: +20 marks for Hafiz-e-Quran; -10 marks per missed session/gap year."}],part1Scholarships:[{label:"Strong Part-I result",minPercent:70,waiverPercent:10}],acceptsSecondYearMigration:true,migrationPolicy,bsReadiness:"Leads to BS Humanities/Social Sciences pathways."});
}

function makeHedCollege(spec: HedSpec): FscCollege {
  return {
    id: spec.id, slug: spec.slug, name: spec.name, shortName: spec.shortName, sector:"PUBLIC_HED", district: spec.district, city: spec.city, biseBoard: spec.biseBoard, gender: spec.gender,
    address: spec.address, applyUrl:"https://admission.hed.gkp.pk", applyDomainLabel:"admission.hed.gkp.pk", meritListUrl:"https://hed.gkp.pk",
    officialSourceNote:"HED KPK centralized OCAS admission portal (admission.hed.gkp.pk) / college notice board (indicative; verify current year schedule).",
    tagline:"Public HED KPK college — low-fee Sarkari FSc with OCAS centralized admission and BISE board pathway.",
    hasHostel: spec.hasHostel, hostelNote: spec.hostelNote,
    highlights:["HED OCAS centralized admission (admission.hed.gkp.pk)","Sarkari low-fee 2-year structure","2nd-year college migration via NOC + BISE migration certificate", `${spec.biseBoard} board`],
    groups: spec.groups.map((track) => hedGroup(spec, track)),
  };
}

function deriveApplyDomainLabel(applyUrl: string, fallback: string): string {
  try {
    const u = new URL(applyUrl);
    const path = u.pathname !== "/" ? u.pathname.replace(/\/+$/, "") : "";
    return `${u.hostname}${path}`;
  } catch {
    return fallback;
  }
}

export const kpkFscHedColleges: readonly FscCollege[] = HED_SPECS.map(makeHedCollege);
export const allKpkFscColleges: readonly FscCollege[] = [...kpkFscColleges, ...kpkFscHedColleges].map(
  (college) => ({
    ...college,
    applyDomainLabel: deriveApplyDomainLabel(college.applyUrl, college.applyDomainLabel),
  }),
);

// Back-compat aliases for scripts/tools
export const fscCollegeCount = allKpkFscColleges.length;
export const fscGroupCount = allKpkFscColleges.reduce((n, c) => n + c.groups.length, 0);
export function getAllFscGroups() {
  return allKpkFscColleges.flatMap((college) => college.groups.map((group) => ({ college, group })));
}

export function trackLabel(track: FscTrack): string {
  switch (track) {
    case "PRE_MEDICAL": return "Pre-Medical";
    case "PRE_ENGINEERING": return "Pre-Engineering";
    case "FCS": return "FCS / Computer Science";
    case "FA_HUMANITIES": return "FA / Humanities";
    case "ICOM": return "I.Com";
    case "DCOM_DBA": return "D.Com / DBA";
  }
}

export function sectorLabel(sector: CollegeSector): string {
  if (sector === "PUBLIC_HED") return "HED Govt (Public)";
  if (sector === "AUTONOMOUS") return "Autonomous / Constituent";
  return "Private Network";
}

export function genderLabel(g: GenderPolicy): string {
  if (g === "BOYS") return "Boys";
  if (g === "GIRLS") return "Girls";
  return "Co-ed (Boys & Girls)";
}

export function getAllFscColleges(): readonly FscCollege[] {
  return allKpkFscColleges;
}

export function getFscCollegeBySlug(slug: string): FscCollege | undefined {
  return allKpkFscColleges.find((c) => c.slug === slug);
}

export function getFscGroupBySlugs(collegeSlug: string, groupSlug: string): { college: FscCollege; group: FscGroup } | null {
  const college = getFscCollegeBySlug(collegeSlug);
  if (!college) return null;
  const group = college.groups.find((g) => g.slug === groupSlug);
  if (!group) return null;
  return { college, group };
}

export function getFscIndexItems(): FscProgramIndexItem[] {
  return allKpkFscColleges.flatMap((college) =>
    college.groups.map((group) => ({
      kind: "fsc" as const,
      id: group.id,
      collegeSlug: college.slug,
      groupSlug: group.slug,
      collegeName: college.name,
      collegeShortName: college.shortName,
      groupName: group.name,
      track: group.track,
      district: college.district,
      sector: college.sector,
      gender: college.gender,
      biseBoard: college.biseBoard,
      firstYearFee: group.firstYearFee.totalForYear,
      secondYearFee: group.secondYearFee.totalForYear,
      twoYearTotal: group.twoYearGrandTotal,
      closingMerit: group.firstYearClosingMerit,
      acceptsSecondYearMigration: group.acceptsSecondYearMigration,
    })),
  );
}

export function formatFscSector(sector: CollegeSector): string { return sectorLabel(sector); }
export function formatFscGender(gender: GenderPolicy): string { return genderLabel(gender); }
