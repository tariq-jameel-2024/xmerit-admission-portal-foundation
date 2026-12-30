import type {
  InstituteRecord,
  MeritRecordData,
  ProgramRecord,
  ScholarshipRecord,
} from "@/lib/types";

/**
 * KPK universities expansion pack.
 *
 * Adds the remaining major public and private universities of Khyber
 * Pakhtunkhwa to the xMerit knowledge base (seed pipeline + static fallback).
 * Every row uses a deterministic primary key so seeding stays idempotent.
 */

const ALL_GROUPS = ["Pre-Engineering", "ICS", "Pre-Medical", "Humanities/Commerce"] as const;
const SCIENCE_GROUPS = ["Pre-Engineering", "ICS"] as const;
const PRE_MEDICAL = ["Pre-Medical"] as const;
const PRE_ENGINEERING = ["Pre-Engineering"] as const;
const BIO_GROUPS = ["Pre-Medical", "Pre-Engineering"] as const;
const ARCH_GROUPS = ["Pre-Engineering", "ICS"] as const;
const AGRI_GROUPS = ["Pre-Medical", "Pre-Engineering", "ICS"] as const;

const W_STD = [10, 40, 50] as const;
const W_KMU = [10, 50, 40] as const;
const W_FAST_ENGG = [17, 50, 33] as const;
const W_GIKI = [5, 10, 85] as const;

// ── Institutes ──────────────────────────────────────────────────────────────

const UOP: InstituteRecord = {
  id: "inst_uop_peshawar",
  name: "University of Peshawar",
  shortName: "UoP",
  slug: "university-of-peshawar",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Peshawar",
  address: "University Road, Peshawar 25120, Khyber Pakhtunkhwa",
  bestForFields: [
    "Computer Science",
    "Pharmacy & Biotechnology",
    "Psychology & Social Sciences",
    "International Relations",
  ],
  hasHostel: true,
  applyUrl: "https://uop.edu.pk",
  tagline:
    "KPK's oldest public university — affordable BS, Pharm-D and social science programmes on a 10/40/50 aggregate with broad scholarship support.",
};

const FAST: InstituteRecord = {
  id: "inst_fast_peshawar",
  name: "FAST National University of Computer & Emerging Sciences — Peshawar Campus",
  shortName: "FAST NUCES Peshawar",
  slug: "fast-nuces-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "Industrial Estate, Hayatabad, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science", "Software Engineering", "Artificial Intelligence"],
  hasHostel: true,
  applyUrl: "https://nu.edu.pk",
  tagline:
    "Pakistan's top-ranked computing institute — NU Test based 10/40/50 aggregate, rigorous CS/SE/AI programmes and merit scholarships.",
};

const KMU: InstituteRecord = {
  id: "inst_kmu_peshawar",
  name: "Khyber Medical University",
  shortName: "KMU Peshawar",
  slug: "khyber-medical-university",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Peshawar",
  address: "Phase 5, Hayatabad, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: [
    "BS Nursing",
    "Doctor of Physical Therapy (DPT)",
    "Medical Lab Technology",
    "Allied Health Sciences",
  ],
  hasHostel: true,
  applyUrl: "https://kmu.edu.pk",
  tagline:
    "KPK's apex health-sciences university — KMU-CAT (40%) with FSc Pre-Medical (50%) and Matric (10%) decide nursing, DPT and allied health seats.",
};

const AUP: InstituteRecord = {
  id: "inst_aup_peshawar",
  name: "The University of Agriculture Peshawar",
  shortName: "AUP Peshawar",
  slug: "agriculture-university-peshawar",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Peshawar",
  address: "Agricultural University Road, Peshawar 25000, Khyber Pakhtunkhwa",
  bestForFields: [
    "B.Sc (Hons) Agriculture",
    "Computer Science & IT",
    "Business (BBA)",
  ],
  hasHostel: true,
  applyUrl: "https://aup.edu.pk",
  tagline:
    "KPK's flagship agriculture university — affordable B.Sc (Hons) Agriculture alongside BS Computer Science, IT and BBA on a 10/40/50 aggregate.",
};

const CUSIT: InstituteRecord = {
  id: "inst_cusit_peshawar",
  name: "City University of Science & Information Technology",
  shortName: "CUSIT Peshawar",
  slug: "city-university-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "PDA Building, University Road, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: [
    "Computer Science",
    "Software Engineering",
    "Civil Engineering",
    "Business (BBA)",
  ],
  hasHostel: true,
  applyUrl: "https://cityuniversity.edu.pk",
  tagline:
    "Established private university on University Road — CUSIT entry test or NTS NAT with up to 50% merit waivers across computing, civil and business.",
};

const SUIT: InstituteRecord = {
  id: "inst_suit_peshawar",
  name: "Sarhad University of Science & Information Technology",
  shortName: "Sarhad University",
  slug: "sarhad-university-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "Landi Arbab, Ring Road, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: [
    "Computer Science",
    "Software Engineering",
    "Civil Engineering",
    "Business (BBA)",
  ],
  hasHostel: true,
  applyUrl: "https://suit.edu.pk",
  tagline:
    "Private university on Peshawar's Ring Road — flexible SUIT/NTS entry with affordable computing, civil engineering and business programmes.",
};

const GIKI: InstituteRecord = {
  id: "inst_giki_topi",
  name: "Ghulam Ishaq Khan Institute of Engineering Sciences & Technology",
  shortName: "GIKI",
  slug: "giki-topi",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Swabi",
  address: "Topi, District Swabi, Khyber Pakhtunkhwa",
  bestForFields: [
    "Computer Science & AI",
    "Cyber Security",
    "Mechanical Engineering",
    "Engineering Sciences",
  ],
  hasHostel: true,
  applyUrl: "https://giki.edu.pk",
  tagline:
    "KPK's most selective private engineering institute — GIKI Admission Test (50%) with Matric/FSc and generous need-based financial aid.",
};

const AWKUM: InstituteRecord = {
  id: "inst_awkum_mardan",
  name: "Abdul Wali Khan University Mardan",
  shortName: "AWKUM",
  slug: "awkum-mardan",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Mardan",
  address: "Garden Campus, University Road, Mardan, Khyber Pakhtunkhwa",
  bestForFields: [
    "Computer Science",
    "Software Engineering",
    "Business (BBA)",
    "English Literature",
  ],
  hasHostel: true,
  applyUrl: "https://awkum.edu.pk",
  tagline:
    "Mardan's leading public university — AWKUM entry test or NTS NAT, affordable fees and broad need-based scholarship coverage.",
};

const COMSATS_ABBOTTABAD: InstituteRecord = {
  id: "inst_comsats_abbottabad",
  name: "COMSATS University Islamabad — Abbottabad Campus",
  shortName: "COMSATS Abbottabad",
  slug: "comsats-abbottabad",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Abbottabad",
  address: "University Road, Abbottabad 22060, Khyber Pakhtunkhwa",
  bestForFields: [
    "Computer Science",
    "Software Engineering",
    "Electrical Engineering",
    "Pharmacy (Pharm-D)",
  ],
  hasHostel: true,
  applyUrl: "https://comsats.edu.pk",
  tagline:
    "COMSATS Abbottabad — NTS NAT based 10/40/50 aggregate, strong CS/SE and Electrical Engineering, plus Pharm-D.",
};

const UOSWAT: InstituteRecord = {
  id: "inst_uoswat_swat",
  name: "University of Swat",
  shortName: "UoSwat",
  slug: "university-of-swat",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Swat",
  address: "Saidu Sharif, Swat, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science", "Information Technology", "Biotechnology"],
  hasHostel: true,
  applyUrl: "https://uswat.edu.pk",
  tagline:
    "Swat's public university — affordable BS Computer Science, IT and Biotechnology on a 10/40/50 entry-test aggregate.",
};

const UOMALAKAND: InstituteRecord = {
  id: "inst_uomalakand",
  name: "University of Malakand",
  shortName: "UoMalakand",
  slug: "university-of-malakand",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Malakand",
  address: "Chakdara, Lower Dir, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science", "Information Technology", "Biotechnology"],
  hasHostel: true,
  applyUrl: "https://uom.edu.pk",
  tagline:
    "Public university at Chakdara serving Malakand Division — low-cost BS Computer Science, IT and Biotechnology programmes.",
};

const UST_BANNU: InstituteRecord = {
  id: "inst_ust_bannu",
  name: "University of Science & Technology Bannu",
  shortName: "UST Bannu",
  slug: "ust-bannu",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Bannu",
  address: "Bannu Township, Bannu, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science", "Software Engineering", "Business (BBA)"],
  hasHostel: true,
  applyUrl: "https://ustb.edu.pk",
  tagline:
    "Southern KPK's public science & technology university — BS Computer Science, Software Engineering and BBA with low public fees.",
};

const KUST: InstituteRecord = {
  id: "inst_kust_kohat",
  name: "Kohat University of Science & Technology",
  shortName: "KUST Kohat",
  slug: "kust-kohat",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Kohat",
  address: "Kohat Cantt, Kohat, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science", "Software Engineering", "Business (BBA)"],
  hasHostel: true,
  applyUrl: "https://kust.edu.pk",
  tagline:
    "Kohat's public science & technology university — BS Computer Science, Software Engineering and BBA on a 10/40/50 aggregate with Ehsaas support.",
};

export const additionalInstitutes: readonly InstituteRecord[] = [
  UOP,
  FAST,
  KMU,
  AUP,
  CUSIT,
  SUIT,
  GIKI,
  AWKUM,
  COMSATS_ABBOTTABAD,
  UOSWAT,
  UOMALAKAND,
  UST_BANNU,
  KUST,
];

// ── Programmes ──────────────────────────────────────────────────────────────

interface ProgrammeInput {
  id: string;
  instituteId: string;
  name: string;
  category: "CS & IT" | "Engineering" | "Business" | "General Sciences";
  minInter: number;
  groups: readonly string[];
  fee: number;
  adm: number;
  tests: readonly string[];
  years?: number;
  weights?: readonly [number, number, number];
}

function program(input: ProgrammeInput): ProgramRecord {
  const [matricWeight, interWeight, testWeight] = input.weights ?? W_STD;
  return {
    id: input.id,
    instituteId: input.instituteId,
    name: input.name,
    category: input.category,
    minInterPercentage: input.minInter,
    requiredGroup: input.groups,
    semesterFee: input.fee,
    admissionFee: input.adm,
    matricWeight,
    interWeight,
    testWeight,
    acceptedTests: input.tests,
    durationYears: input.years ?? 4,
  };
}

export const additionalPrograms: readonly ProgramRecord[] = [
  // ── University of Peshawar ────────────────────────────────────────────────
  program({
    id: "prog_uop_bscs",
    instituteId: UOP.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 42000,
    adm: 8000,
    tests: ["UOP Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uop_bs_psychology",
    instituteId: UOP.id,
    name: "BS Psychology",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 36000,
    adm: 8000,
    tests: ["UOP Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uop_bs_ir",
    instituteId: UOP.id,
    name: "BS International Relations",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 36000,
    adm: 8000,
    tests: ["UOP Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uop_pharmd",
    instituteId: UOP.id,
    name: "Pharm-D",
    category: "General Sciences",
    minInter: 60,
    groups: PRE_MEDICAL,
    fee: 52000,
    adm: 10000,
    tests: ["UOP Entry Test", "NTS NAT"],
    years: 5,
  }),
  program({
    id: "prog_uop_bs_biotech",
    instituteId: UOP.id,
    name: "BS Biotechnology",
    category: "General Sciences",
    minInter: 50,
    groups: BIO_GROUPS,
    fee: 45000,
    adm: 8000,
    tests: ["UOP Entry Test", "NTS NAT"],
  }),

  // ── FAST NUCES Peshawar ───────────────────────────────────────────────────
  program({
    id: "prog_fast_bscs",
    instituteId: FAST.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 60,
    groups: SCIENCE_GROUPS,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
  }),
  program({
    id: "prog_fast_bsse",
    instituteId: FAST.id,
    name: "BS Software Engineering",
    category: "CS & IT",
    minInter: 60,
    groups: SCIENCE_GROUPS,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
  }),
  program({
    id: "prog_fast_bsai",
    instituteId: FAST.id,
    name: "BS Artificial Intelligence",
    category: "CS & IT",
    minInter: 60,
    groups: SCIENCE_GROUPS,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
  }),
  program({
    id: "prog_fast_bscyber",
    instituteId: FAST.id,
    name: "BS Cyber Security",
    category: "CS & IT",
    minInter: 60,
    groups: SCIENCE_GROUPS,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
  }),
  program({
    id: "prog_fast_bsds",
    instituteId: FAST.id,
    name: "BS Data Science",
    category: "CS & IT",
    minInter: 60,
    groups: SCIENCE_GROUPS,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
  }),
  program({
    id: "prog_fast_bsee",
    instituteId: FAST.id,
    name: "BS Electrical Engineering",
    category: "Engineering",
    minInter: 60,
    groups: PRE_ENGINEERING,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
    weights: W_FAST_ENGG,
  }),
  program({
    id: "prog_fast_bba",
    instituteId: FAST.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 50,
    groups: ALL_GROUPS,
    fee: 206500,
    adm: 30000,
    tests: ["NU Test", "NTS NAT"],
  }),

  // ── Khyber Medical University ─────────────────────────────────────────────
  program({
    id: "prog_kmu_bsn",
    instituteId: KMU.id,
    name: "BS Nursing",
    category: "General Sciences",
    minInter: 50,
    groups: PRE_MEDICAL,
    fee: 110000,
    adm: 4000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_dpt",
    instituteId: KMU.id,
    name: "Doctor of Physical Therapy (DPT)",
    category: "General Sciences",
    minInter: 60,
    groups: PRE_MEDICAL,
    fee: 59000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    years: 5,
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_bmlt",
    instituteId: KMU.id,
    name: "BS Medical Lab Technology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 55000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_anesthesia",
    instituteId: KMU.id,
    name: "BS Anesthesia Technology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 55000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_radiology",
    instituteId: KMU.id,
    name: "BS Radiology Technology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 55000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_cardiology",
    instituteId: KMU.id,
    name: "BS Cardiology Technology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 55000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_dental",
    instituteId: KMU.id,
    name: "BS Dental Technology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 50000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_surgical",
    instituteId: KMU.id,
    name: "BS Surgical Technology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 50000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_optometry",
    instituteId: KMU.id,
    name: "BS Optometry",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 50000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_slp",
    instituteId: KMU.id,
    name: "BS Speech & Language Pathology",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 50000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),
  program({
    id: "prog_kmu_public_health",
    instituteId: KMU.id,
    name: "BS Public Health",
    category: "General Sciences",
    minInter: 45,
    groups: PRE_MEDICAL,
    fee: 50000,
    adm: 15000,
    tests: ["KMU-CAT Entry Test"],
    weights: W_KMU,
  }),

  // ── The University of Agriculture Peshawar ────────────────────────────────
  program({id:"prog_aup_bsc_agri", instituteId:AUP.id, name:"B.Sc (Hons) Agriculture", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:37510, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_dvm", instituteId:AUP.id, name:"DVM (Doctor of Veterinary Medicine)", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:76920, adm:10000, tests:["AUP Entry Test","NTS NAT"], years:5}),
  program({id:"prog_aup_bscs", instituteId:AUP.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:51700, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bsit", instituteId:AUP.id, name:"BS Information Technology", category:"CS & IT", minInter:45, groups:SCIENCE_GROUPS, fee:51700, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bsai", instituteId:AUP.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:51700, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bscyber", instituteId:AUP.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:51700, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bsds", instituteId:AUP.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:51700, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bba", instituteId:AUP.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:46200, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bs_biotech", instituteId:AUP.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:45100, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bs_food", instituteId:AUP.id, name:"BS Food Science & Technology", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:50600, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bs_hnd", instituteId:AUP.id, name:"BS Human Nutrition & Dietetics", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:57200, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),
  program({id:"prog_aup_bs_animal", instituteId:AUP.id, name:"BS Animal Sciences", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:40700, adm:8000, tests:["AUP Entry Test","NTS NAT"]}),

  // ── City University (CUSIT) ───────────────────────────────────────────────
  program({id:"prog_cusit_bscs", instituteId:CUSIT.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:98000, adm:20000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bsse", instituteId:CUSIT.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:98000, adm:20000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bsai", instituteId:CUSIT.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:102000, adm:20000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bscyber", instituteId:CUSIT.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:98000, adm:20000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bsc_civil", instituteId:CUSIT.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:125000, adm:20000, tests:["ETEA Engineering Test / NTS NAT"]}),
  program({id:"prog_cusit_bsc_elec", instituteId:CUSIT.id, name:"B.Sc Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:120000, adm:20000, tests:["ETEA Engineering Test / NTS NAT"]}),
  program({id:"prog_cusit_bba", instituteId:CUSIT.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:85000, adm:18000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_dpt", instituteId:CUSIT.id, name:"Doctor of Physical Therapy (DPT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:110000, adm:20000, tests:["CUSIT Entry Test","NTS NAT"], years:5}),
  program({id:"prog_cusit_bs_mlt", instituteId:CUSIT.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:95000, adm:18000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bs_english", instituteId:CUSIT.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:70000, adm:15000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bs_math", instituteId:CUSIT.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:68000, adm:15000, tests:["CUSIT Entry Test","NTS NAT"]}),
  program({id:"prog_cusit_bs_psy", instituteId:CUSIT.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:72000, adm:15000, tests:["CUSIT Entry Test","NTS NAT"]}),

  // ── Sarhad University (SUIT) ──────────────────────────────────────────────
  program({id:"prog_suit_bscs", instituteId:SUIT.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:99000, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_bsse", instituteId:SUIT.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:99000, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_bsai", instituteId:SUIT.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:99000, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_bscyber", instituteId:SUIT.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:99000, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_bsc_civil", instituteId:SUIT.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:206555, adm:25000, tests:["ETEA Engineering Test / NTS NAT"]}),
  program({id:"prog_suit_bsc_elec", instituteId:SUIT.id, name:"B.Sc Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:177403, adm:25000, tests:["ETEA Engineering Test / NTS NAT"]}),
  program({id:"prog_suit_bsc_mech", instituteId:SUIT.id, name:"B.Sc Mechanical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:177403, adm:25000, tests:["ETEA Engineering Test / NTS NAT"]}),
  program({id:"prog_suit_pharmd", instituteId:SUIT.id, name:"Pharm-D", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:155000, adm:25000, tests:["SUIT Entry Test","NTS NAT"], years:5}),
  program({id:"prog_suit_bsn", instituteId:SUIT.id, name:"BS Nursing", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:185000, adm:25000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_dpt", instituteId:SUIT.id, name:"Doctor of Physical Therapy (DPT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:100469, adm:25000, tests:["SUIT Entry Test","NTS NAT"], years:5}),
  program({id:"prog_suit_bs_mlt", instituteId:SUIT.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:79400, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_bba", instituteId:SUIT.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:61660, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_bs_english", instituteId:SUIT.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:37250, adm:15000, tests:["SUIT Entry Test","NTS NAT"]}),
  program({id:"prog_suit_be_tech", instituteId:SUIT.id, name:"B.E. Technology (Civil)", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE"], fee:58860, adm:20000, tests:["SUIT Entry Test","NTS NAT"]}),

  // ── GIKI Topi (85% GIKI Test + 15% Academic Record) ──────────────────────
  program({id:"prog_giki_bscs", instituteId:GIKI.id, name:"BS Computer Science", category:"CS & IT", minInter:60, groups:SCIENCE_GROUPS, fee:470000, adm:75000, tests:["GIKI Admission Test","NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsai", instituteId:GIKI.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:60, groups:SCIENCE_GROUPS, fee:470000, adm:75000, tests:["GIKI Admission Test","NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bscyber", instituteId:GIKI.id, name:"BS Cyber Security", category:"CS & IT", minInter:60, groups:SCIENCE_GROUPS, fee:470000, adm:75000, tests:["GIKI Admission Test","NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsds", instituteId:GIKI.id, name:"BS Data Science", category:"CS & IT", minInter:60, groups:SCIENCE_GROUPS, fee:470000, adm:75000, tests:["GIKI Admission Test","NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsse", instituteId:GIKI.id, name:"BS Software Engineering", category:"CS & IT", minInter:60, groups:SCIENCE_GROUPS, fee:470000, adm:75000, tests:["GIKI Admission Test","NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsc_mech", instituteId:GIKI.id, name:"B.Sc Mechanical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:470000, adm:75000, tests:["ETEA Engineering Test / GIKI Admission Test / NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsc_elec", instituteId:GIKI.id, name:"B.Sc Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:470000, adm:75000, tests:["ETEA Engineering Test / GIKI Admission Test / NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsc_civil", instituteId:GIKI.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:470000, adm:75000, tests:["ETEA Engineering Test / GIKI Admission Test / NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsc_chem", instituteId:GIKI.id, name:"B.Sc Chemical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:470000, adm:75000, tests:["ETEA Engineering Test / GIKI Admission Test / NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_bsc_materials", instituteId:GIKI.id, name:"B.Sc Materials Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:470000, adm:75000, tests:["ETEA Engineering Test / GIKI Admission Test / NTS NAT"], weights:W_GIKI}),
  program({id:"prog_giki_mgmt", instituteId:GIKI.id, name:"BS Management Sciences", category:"Business", minInter:50, groups:ALL_GROUPS, fee:412500, adm:75000, tests:["GIKI Admission Test","NTS NAT"], weights:W_GIKI}),

  // ── Abdul Wali Khan University Mardan ─────────────────────────────────────
  program({id:"prog_awkum_bscs", instituteId:AWKUM.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:80650, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bsse", instituteId:AWKUM.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:80650, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bsai", instituteId:AWKUM.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:80650, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bscyber", instituteId:AWKUM.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:80650, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_pharmd", instituteId:AWKUM.id, name:"Pharm-D", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:167000, adm:15000, tests:["AWKUM Entry Test","NTS NAT"], years:5}),
  program({id:"prog_awkum_llb", instituteId:AWKUM.id, name:"LLB (5 Years)", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:84500, adm:10000, tests:["AWKUM Entry Test","NTS NAT"], years:5}),
  program({id:"prog_awkum_bba", instituteId:AWKUM.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:68550, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_acc", instituteId:AWKUM.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:68550, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_biotech", instituteId:AWKUM.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:68550, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_english", instituteId:AWKUM.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:68550, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_chemistry", instituteId:AWKUM.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:62500, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_zoology", instituteId:AWKUM.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:62500, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_physics", instituteId:AWKUM.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:51500, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_math", instituteId:AWKUM.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:22000, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),
  program({id:"prog_awkum_bs_botany", instituteId:AWKUM.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:27000, adm:10000, tests:["AWKUM Entry Test","NTS NAT"]}),

  // ── COMSATS University Abbottabad ─────────────────────────────────────────
  program({id:"prog_comsats_abb_bscs", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:160500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bsse", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:160500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bsai", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:160500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_cyber", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:160500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_ds", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:160500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bsc_elec", instituteId:COMSATS_ABBOTTABAD.id, name:"B.Sc Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:166500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bsc_civil", instituteId:COMSATS_ABBOTTABAD.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:166500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bsc_ce", instituteId:COMSATS_ABBOTTABAD.id, name:"B.Sc Computer Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:166500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_pharmd", instituteId:COMSATS_ABBOTTABAD.id, name:"Pharm-D", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:176500, adm:27000, tests:["NTS NAT"], years:5}),
  program({id:"prog_comsats_abb_barch", instituteId:COMSATS_ABBOTTABAD.id, name:"B.Architecture", category:"Engineering", minInter:50, groups:SCIENCE_GROUPS, fee:183500, adm:27000, tests:["NTS NAT"], years:5}),
  program({id:"prog_comsats_abb_bba", instituteId:COMSATS_ABBOTTABAD.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:148500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bs_acc", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:148500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bs_psy", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:148500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bs_eng", instituteId:COMSATS_ABBOTTABAD.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:148500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bs_math", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:148500, adm:27000, tests:["NTS NAT"]}),
  program({id:"prog_comsats_abb_bs_biotech", instituteId:COMSATS_ABBOTTABAD.id, name:"BS Biotechnology", category:"General Sciences", minInter:50, groups:BIO_GROUPS, fee:148500, adm:27000, tests:["NTS NAT"]}),

  // ── University of Swat ────────────────────────────────────────────────────
  program({
    id: "prog_uoswat_bscs",
    instituteId: UOSWAT.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 38000,
    adm: 7000,
    tests: ["UoSwat Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uoswat_bsit",
    instituteId: UOSWAT.id,
    name: "BS Information Technology",
    category: "CS & IT",
    minInter: 45,
    groups: SCIENCE_GROUPS,
    fee: 36000,
    adm: 7000,
    tests: ["UoSwat Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uoswat_biotech",
    instituteId: UOSWAT.id,
    name: "BS Biotechnology",
    category: "General Sciences",
    minInter: 50,
    groups: BIO_GROUPS,
    fee: 42000,
    adm: 8000,
    tests: ["UoSwat Entry Test", "NTS NAT"],
  }),

  // ── University of Malakand ────────────────────────────────────────────────
  program({
    id: "prog_uomalakand_bscs",
    instituteId: UOMALAKAND.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 36000,
    adm: 7000,
    tests: ["UoMalakand Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uomalakand_bsit",
    instituteId: UOMALAKAND.id,
    name: "BS Information Technology",
    category: "CS & IT",
    minInter: 45,
    groups: SCIENCE_GROUPS,
    fee: 34000,
    adm: 7000,
    tests: ["UoMalakand Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_uomalakand_biotech",
    instituteId: UOMALAKAND.id,
    name: "BS Biotechnology",
    category: "General Sciences",
    minInter: 50,
    groups: BIO_GROUPS,
    fee: 40000,
    adm: 8000,
    tests: ["UoMalakand Entry Test", "NTS NAT"],
  }),

  // ── UST Bannu ─────────────────────────────────────────────────────────────
  program({
    id: "prog_ustbannu_bscs",
    instituteId: UST_BANNU.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 36000,
    adm: 7000,
    tests: ["UST Bannu Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_ustbannu_bsse",
    instituteId: UST_BANNU.id,
    name: "BS Software Engineering",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 36000,
    adm: 7000,
    tests: ["UST Bannu Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_ustbannu_bba",
    instituteId: UST_BANNU.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 34000,
    adm: 7000,
    tests: ["UST Bannu Entry Test", "NTS NAT"],
  }),

  // ── KUST Kohat ────────────────────────────────────────────────────────────
  program({
    id: "prog_kust_bscs",
    instituteId: KUST.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 38000,
    adm: 7000,
    tests: ["KUST Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_kust_bsse",
    instituteId: KUST.id,
    name: "BS Software Engineering",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 38000,
    adm: 7000,
    tests: ["KUST Entry Test", "NTS NAT"],
  }),
  program({
    id: "prog_kust_bba",
    instituteId: KUST.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 36000,
    adm: 7000,
    tests: ["KUST Entry Test", "NTS NAT"],
  }),
  // ── Expansion pass (minimum catalog completeness) ──
  // UOP
  program({id:"prog_uop_bs_se", instituteId:UOP.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:45000, adm:8000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_bs_ai", instituteId:UOP.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:45000, adm:8000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_bs_english", instituteId:UOP.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:7000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_bs_economics", instituteId:UOP.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:7000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_bs_physics", instituteId:UOP.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:32000, adm:7000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_bs_chemistry", instituteId:UOP.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:32000, adm:7000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_bs_math", instituteId:UOP.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:32000, adm:7000, tests:["UOP Entry Test","NTS NAT"]}),
  program({id:"prog_uop_llb", instituteId:UOP.id, name:"LLB (5 Years)", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:54500, adm:10000, tests:["UOP Entry Test","NTS NAT"], years:5}),
  program({id:"prog_uop_bba", instituteId:UOP.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:42000, adm:8000, tests:["UOP Entry Test","NTS NAT"]}),

  // UoSwat
  program({id:"prog_uoswat_bsse", instituteId:UOSWAT.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:38000, adm:7000, tests:["UoSwat Entry Test","NTS NAT"]}),
  program({id:"prog_uoswat_bba", instituteId:UOSWAT.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:35000, adm:7000, tests:["UoSwat Entry Test","NTS NAT"]}),
  program({id:"prog_uoswat_bs_english", instituteId:UOSWAT.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:6000, tests:["UoSwat Entry Test","NTS NAT"]}),
  program({id:"prog_uoswat_bs_math", instituteId:UOSWAT.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:32000, adm:6000, tests:["UoSwat Entry Test","NTS NAT"]}),
  program({id:"prog_uoswat_bs_botany", instituteId:UOSWAT.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:32000, adm:6000, tests:["UoSwat Entry Test","NTS NAT"]}),
  program({id:"prog_uoswat_bs_economics", instituteId:UOSWAT.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:6000, tests:["UoSwat Entry Test","NTS NAT"]}),
  program({id:"prog_uoswat_bs_chemistry", instituteId:UOSWAT.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:34000, adm:6000, tests:["UoSwat Entry Test","NTS NAT"]}),

  // UoMalakand
  program({id:"prog_uomalakand_bsse", instituteId:UOMALAKAND.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:36000, adm:7000, tests:["UoM Entry Test","NTS NAT"]}),
  program({id:"prog_uomalakand_bba", instituteId:UOMALAKAND.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:34000, adm:7000, tests:["UoM Entry Test","NTS NAT"]}),
  program({id:"prog_uomalakand_bs_english", instituteId:UOMALAKAND.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:6000, tests:["UoM Entry Test","NTS NAT"]}),
  program({id:"prog_uomalakand_bs_math", instituteId:UOMALAKAND.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:30000, adm:6000, tests:["UoM Entry Test","NTS NAT"]}),
  program({id:"prog_uomalakand_bs_physics", instituteId:UOMALAKAND.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:30000, adm:6000, tests:["UoM Entry Test","NTS NAT"]}),
  program({id:"prog_uomalakand_bs_chemistry", instituteId:UOMALAKAND.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:32000, adm:6000, tests:["UoM Entry Test","NTS NAT"]}),
  program({id:"prog_uomalakand_bs_economics", instituteId:UOMALAKAND.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:6000, tests:["UoM Entry Test","NTS NAT"]}),

  // UST Bannu
  program({id:"prog_ustb_bsit", instituteId:UST_BANNU.id, name:"BS Information Technology", category:"CS & IT", minInter:45, groups:SCIENCE_GROUPS, fee:34000, adm:7000, tests:["UST Bannu Entry Test","NTS NAT"]}),
  program({id:"prog_ustb_bs_english", instituteId:UST_BANNU.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:6000, tests:["UST Bannu Entry Test","NTS NAT"]}),
  program({id:"prog_ustb_bs_math", instituteId:UST_BANNU.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:30000, adm:6000, tests:["UST Bannu Entry Test","NTS NAT"]}),
  program({id:"prog_ustb_bs_physics", instituteId:UST_BANNU.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:30000, adm:6000, tests:["UST Bannu Entry Test","NTS NAT"]}),
  program({id:"prog_ustb_bs_chemistry", instituteId:UST_BANNU.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:32000, adm:6000, tests:["UST Bannu Entry Test","NTS NAT"]}),
  program({id:"prog_ustb_bs_botany", instituteId:UST_BANNU.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:30000, adm:6000, tests:["UST Bannu Entry Test","NTS NAT"]}),
  program({id:"prog_ustb_bs_economics", instituteId:UST_BANNU.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:6000, tests:["UST Bannu Entry Test","NTS NAT"]}),

  // KUST Kohat
  program({id:"prog_kust_bsit", instituteId:KUST.id, name:"BS Information Technology", category:"CS & IT", minInter:45, groups:SCIENCE_GROUPS, fee:36000, adm:7000, tests:["KUST Entry Test","NTS NAT"]}),
  program({id:"prog_kust_bs_english", instituteId:KUST.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:6000, tests:["KUST Entry Test","NTS NAT"]}),
  program({id:"prog_kust_bs_math", instituteId:KUST.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:32000, adm:6000, tests:["KUST Entry Test","NTS NAT"]}),
  program({id:"prog_kust_bs_physics", instituteId:KUST.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:32000, adm:6000, tests:["KUST Entry Test","NTS NAT"]}),
  program({id:"prog_kust_bs_chemistry", instituteId:KUST.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:34000, adm:6000, tests:["KUST Entry Test","NTS NAT"]}),
  program({id:"prog_kust_bs_botany", instituteId:KUST.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:32000, adm:6000, tests:["KUST Entry Test","NTS NAT"]}),
  program({id:"prog_kust_bs_micro", instituteId:KUST.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:38000, adm:7000, tests:["KUST Entry Test","NTS NAT"]}),

];

// ── Merit records (Fall 2025 latest lists + 2024 history) ───────────────────

function merit(
  programId: string,
  year: number,
  listNumber: number,
  closingAggregate: number,
  quota = "Open Merit",
): MeritRecordData {
  return {
    id: `merit_${programId.replace(/^prog_/, "")}_${year}_l${listNumber}`,
    programId,
    year,
    session: `Fall ${year}`,
    listNumber,
    quota,
    closingAggregate,
  };
}

export const additionalMeritRecords: readonly MeritRecordData[] = [
  // University of Peshawar
  merit("prog_uop_bscs", 2025, 2, 74.6),
  merit("prog_uop_bscs", 2024, 2, 73.4),
  merit("prog_uop_bs_psychology", 2025, 2, 68.2),
  merit("prog_uop_bs_psychology", 2024, 2, 67.0),
  merit("prog_uop_bs_ir", 2025, 2, 66.8),
  merit("prog_uop_pharmd", 2025, 1, 78.4),
  merit("prog_uop_pharmd", 2024, 1, 77.2),
  merit("prog_uop_bs_biotech", 2025, 1, 72.3),

  // FAST NUCES Peshawar
  merit("prog_fast_bscs", 2025, 2, 81.2),
  merit("prog_fast_bscs", 2024, 2, 80.1),
  merit("prog_fast_bsse", 2025, 2, 79.6),
  merit("prog_fast_bsai", 2025, 2, 78.5),

  // Khyber Medical University
  merit("prog_kmu_bsn", 2025, 2, 76.4),
  merit("prog_kmu_bsn", 2024, 2, 75.3),
  merit("prog_kmu_dpt", 2025, 1, 78.8),
  merit("prog_kmu_dpt", 2024, 1, 77.5),
  merit("prog_kmu_bmlt", 2025, 2, 70.2),

  // University of Agriculture Peshawar
  merit("prog_aup_bscs", 2025, 2, 69.5),
  merit("prog_aup_bsit", 2025, 2, 66.8),
  merit("prog_aup_bba", 2025, 2, 64.2),
  merit("prog_aup_bsc_agri", 2025, 2, 62.5),
  merit("prog_aup_bsc_agri", 2024, 2, 61.2),

  // CUSIT Peshawar
  merit("prog_cusit_bscs", 2025, 2, 66.4),
  merit("prog_cusit_bscs", 2024, 2, 65.2),
  merit("prog_cusit_bsse", 2025, 2, 64.8),
  merit("prog_cusit_bsc_civil", 2025, 2, 68.6),
  merit("prog_cusit_bba", 2025, 2, 60.5),

  // Sarhad University Peshawar
  merit("prog_suit_bscs", 2025, 2, 64.2),
  merit("prog_suit_bscs", 2024, 2, 63.0),
  merit("prog_suit_bsse", 2025, 2, 62.8),
  merit("prog_suit_bsc_civil", 2025, 2, 66.7),
  merit("prog_suit_bba", 2025, 2, 58.4),

  // GIKI Topi
  merit("prog_giki_bscs", 2025, 1, 83.1),
  merit("prog_giki_bscs", 2024, 1, 82.0),
  merit("prog_giki_bsai", 2025, 1, 81.6),
  merit("prog_giki_bscyber", 2025, 1, 80.4),
  merit("prog_giki_bsc_mech", 2025, 1, 82.5),
  merit("prog_giki_bsc_mech", 2024, 1, 81.3),

  // Abdul Wali Khan University Mardan
  merit("prog_awkum_bscs", 2025, 2, 71.4),
  merit("prog_awkum_bscs", 2024, 2, 70.2),
  merit("prog_awkum_bsse", 2025, 2, 69.1),
  merit("prog_awkum_bba", 2025, 2, 64.5),
  merit("prog_awkum_bs_english", 2025, 2, 60.8),

  // COMSATS University Abbottabad
  merit("prog_comsats_abb_bscs", 2025, 2, 78.4),
  merit("prog_comsats_abb_bscs", 2024, 2, 77.1),
  merit("prog_comsats_abb_bsse", 2025, 2, 76.8),
  merit("prog_comsats_abb_pharmd", 2025, 1, 80.5),
  merit("prog_comsats_abb_bsc_elec", 2025, 2, 79.2),

  // University of Swat
  merit("prog_uoswat_bscs", 2025, 2, 63.8),
  merit("prog_uoswat_bsit", 2025, 2, 60.5),
  merit("prog_uoswat_biotech", 2025, 1, 65.2),

  // University of Malakand
  merit("prog_uomalakand_bscs", 2025, 2, 61.9),
  merit("prog_uomalakand_bsit", 2025, 2, 58.7),
  merit("prog_uomalakand_biotech", 2025, 1, 63.4),

  // UST Bannu
  merit("prog_ustbannu_bscs", 2025, 2, 60.4),
  merit("prog_ustbannu_bsse", 2025, 2, 58.2),
  merit("prog_ustbannu_bba", 2025, 2, 55.6),

  // KUST Kohat
  merit("prog_kust_bscs", 2025, 2, 64.6),
  merit("prog_kust_bsse", 2025, 2, 62.9),
  merit("prog_kust_bba", 2025, 2, 59.8),
];

// ── Scholarships ────────────────────────────────────────────────────────────

function scholarship(
  id: string,
  instituteId: string,
  title: string,
  minFscPercentage: number | null,
  waiverPercentage: number,
  conditions: string,
  applicableGender: "ANY" | "FEMALE" | "MALE" = "ANY",
  isAutomaticMeritWaiver = false,
): ScholarshipRecord {
  return {
    id,
    instituteId,
    title,
    minFscPercentage,
    waiverPercentage,
    conditions,
    applicableGender,
    isAutomaticMeritWaiver,
  };
}

function ehsaas(instituteId: string) {
  return scholarship(
    `sch_${instituteId.replace(/^inst_/, "")}_ehsaas`,
    instituteId,
    "HEC / Benazir (Ehsaas) Undergraduate Scholarship — Need-Verified",
    60,
    100,
    "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified low household income and institutional scrutiny committee approval.",
    "ANY",
    false,
  );
}

function publicQuotaAid(instituteId: string) {
  return scholarship(
    `sch_${instituteId.replace(/^inst_/, "")}_peef`,
    instituteId,
    "KPK Chief Minister / PEEF / Zakat & Ex-FATA Reserve Stipend — Quota Verified",
    60,
    100,
    "Need / Quota Verified (Not Automatic Fee Deduction). Subject to PEEF, Zakat/Bait-ul-Maal, Minority, or Merged Districts (Ex-FATA) verification.",
    "ANY",
    false,
  );
}

function topPositionAward(instituteId: string, shortLabel: string) {
  return scholarship(
    `sch_${instituteId.replace(/^inst_/, "")}_top_pos`,
    instituteId,
    `${shortLabel} Top 1–3 Position Holder Merit Award — Position Verified`,
    85,
    50,
    "Merit-Position Verified (Not Automatic Fee Deduction). Strictly for top 1–3 department or BISE board position holders — not a blanket FSc-% discount.",
    "ANY",
    false,
  );
}

export const additionalScholarships: readonly ScholarshipRecord[] = [
  // University of Peshawar (Public — verified need/quota/top-position only)
  ehsaas(UOP.id),
  publicQuotaAid(UOP.id),
  topPositionAward(UOP.id, "UOP"),

  // FAST NUCES Peshawar (Private — top board/NU position + OSFA need aid)
  scholarship(
    "sch_fast_peshawar_top_pos",
    FAST.id,
    "FAST Top-3 Board / NU Merit Position Scholarship — Position Verified",
    90,
    100,
    "Merit-Position Verified (Not Automatic Fee Deduction). Reserved for top-3 BISE board or top NU Test position holders; requires CGPA maintenance.",
    "ANY",
    false,
  ),
  scholarship(
    "sch_fast_peshawar_need",
    FAST.id,
    "FAST OSFA Need-Based Financial Aid / Interest-Free Loan — Scrutiny Required",
    60,
    50,
    "Need / Quota Verified (Not Automatic Fee Deduction). Assessed by FAST Financial Aid Committee on verified household income.",
    "ANY",
    false,
  ),

  // Khyber Medical University (Public — verified need/quota/top-position only)
  ehsaas(KMU.id),
  publicQuotaAid(KMU.id),
  topPositionAward(KMU.id, "KMU"),

  // University of Agriculture Peshawar (Public — verified need/quota/top-position only)
  ehsaas(AUP.id),
  publicQuotaAid(AUP.id),
  topPositionAward(AUP.id, "AUP"),

  // CUSIT (Private — published FSc merit waiver ladder + female quota)
  scholarship(
    "sch_cusit_peshawar_merit_85",
    CUSIT.id,
    "CUSIT Merit Scholarship — 50% Tuition Waiver",
    85,
    50,
    "Automatic tuition waiver for candidates admitted with 85% or above in Intermediate; tuition fee only.",
    "ANY",
    true,
  ),
  scholarship(
    "sch_cusit_peshawar_merit_75",
    CUSIT.id,
    "CUSIT Merit Award — 25% Tuition Waiver",
    75,
    25,
    "Automatic tuition waiver for Intermediate marks between 75.00% and 84.99% admitted on CUSIT/NTS merit.",
    "ANY",
    true,
  ),
  scholarship(
    "sch_cusit_peshawar_female",
    CUSIT.id,
    "CUSIT Female Quota Support — 20% Tuition Waiver",
    null,
    20,
    "Female candidates only. Automatic 20% tuition concession across BS programmes (valid KPK domicile).",
    "FEMALE",
    true,
  ),

  // Sarhad University (Private — published FSc merit waiver ladder + need aid)
  scholarship(
    "sch_suit_peshawar_merit_85",
    SUIT.id,
    "Sarhad Merit Scholarship — 50% Tuition Waiver",
    85,
    50,
    "Automatic tuition waiver for candidates admitted with 85% or above in Intermediate; tuition fee only.",
    "ANY",
    true,
  ),
  scholarship(
    "sch_suit_peshawar_merit_75",
    SUIT.id,
    "Sarhad Merit Award — 25% Tuition Waiver",
    75,
    25,
    "Automatic tuition waiver for Intermediate marks between 75.00% and 84.99% admitted on SUIT/NTS merit.",
    "ANY",
    true,
  ),
  scholarship(
    "sch_suit_peshawar_need",
    SUIT.id,
    "Sarhad Need-Based Financial Aid — Scrutiny Required",
    60,
    40,
    "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.",
    "ANY",
    false,
  ),

  // GIKI Topi (Private — competitive merit rank + need-based aid)
  scholarship(
    "sch_giki_topi_merit_90",
    GIKI.id,
    "GIKI Top-Rank Admission Test Merit Scholarship — Position Verified",
    90,
    75,
    "Merit-Position Verified (Not Automatic Fee Deduction). Strictly for top-ranking GIKI Admission Test performers.",
    "ANY",
    false,
  ),
  scholarship(
    "sch_giki_topi_finaid",
    GIKI.id,
    "GIKI Need-Based Financial Aid — Scrutiny Required",
    60,
    100,
    "Need / Quota Verified (Not Automatic Fee Deduction). Assessed on verified household income and financial scrutiny.",
    "ANY",
    false,
  ),

  // Abdul Wali Khan University Mardan (Public)
  ehsaas(AWKUM.id),
  publicQuotaAid(AWKUM.id),
  topPositionAward(AWKUM.id, "AWKUM"),

  // COMSATS Abbottabad (Public/Federal)
  ehsaas(COMSATS_ABBOTTABAD.id),
  publicQuotaAid(COMSATS_ABBOTTABAD.id),
  topPositionAward(COMSATS_ABBOTTABAD.id, "COMSATS Abbottabad"),

  // University of Swat (Public)
  ehsaas(UOSWAT.id),
  publicQuotaAid(UOSWAT.id),
  topPositionAward(UOSWAT.id, "UoSwat"),

  // University of Malakand (Public)
  ehsaas(UOMALAKAND.id),
  publicQuotaAid(UOMALAKAND.id),
  topPositionAward(UOMALAKAND.id, "UoMalakand"),

  // UST Bannu (Public)
  ehsaas(UST_BANNU.id),
  publicQuotaAid(UST_BANNU.id),
  topPositionAward(UST_BANNU.id, "UST Bannu"),

  // KUST Kohat (Public)
  ehsaas(KUST.id),
  publicQuotaAid(KUST.id),
  topPositionAward(KUST.id, "KUST"),
];
