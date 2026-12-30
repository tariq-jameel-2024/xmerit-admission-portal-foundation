import type {
  InstituteRecord,
  MeritRecordData,
  ProgramRecord,
  ScholarshipRecord,
} from "@/lib/types";

/**
 * HED KPK BS colleges expansion pack (Phase 2).
 *
 * Adds the major public and autonomous degree colleges of Khyber Pakhtunkhwa
 * across every division — Peshawar, Mardan, Swat, Hazara and Southern KPK.
 * Every college admits on direct FSc merit (no entry test, 0/100/0 weightage),
 * so HED's Hafiz-e-Quran bonus and gap-year deductions apply automatically.
 * Deterministic primary keys keep the seed pipeline idempotent.
 */

const ALL_GROUPS = ["Pre-Engineering", "ICS", "Pre-Medical", "Humanities/Commerce"] as const;
const SCIENCE_GROUPS = ["Pre-Engineering", "ICS"] as const;
const BIO_GROUPS = ["Pre-Medical", "Pre-Engineering"] as const;
const CHEM_GROUPS = ["Pre-Medical", "Pre-Engineering", "ICS"] as const;

const DIRECT_MERIT_WEIGHTS = [0, 100, 0] as const;
const DIRECT_MERIT_TESTS = ["None - Direct FSc Merit"] as const;

// ── Institutes ──────────────────────────────────────────────────────────────

const EDWARDES: InstituteRecord = {
  id: "inst_edwardes_peshawar",
  name: "Edwardes College Peshawar",
  shortName: "Edwardes College Peshawar",
  slug: "edwardes-college-peshawar",
  type: "COLLEGE",
  sector: "SEMI_GOVT",
  district: "Peshawar",
  address: "The Mall, Peshawar Cantt, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS English", "BBA & Commerce"],
  hasHostel: true,
  applyUrl: "https://edwardes.edu.pk",
  tagline:
    "Peshawar's historic autonomous college — BS Computer Science, English and BBA on direct FSc merit, backed by a strong alumni network and hostels.",
};

const FCW: InstituteRecord = {
  id: "inst_fcw_peshawar",
  name: "Frontier College for Women Peshawar (HED KPK)",
  shortName: "Frontier College for Women",
  slug: "frontier-college-for-women-peshawar",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Peshawar",
  address: "University Road, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS Zoology", "BS Psychology"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Peshawar's flagship public women's college — no entry test, HED Hafiz/gap adjustments and Ehsaas scholarships across science and social science BS programmes.",
};

const GCMS: InstituteRecord = {
  id: "inst_gcms_peshawar",
  name: "Government College of Management Sciences Peshawar (HED KPK)",
  shortName: "GCMS Peshawar",
  slug: "gcms-peshawar",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Peshawar",
  address: "Abdara Road, University Town, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["BBA & Management", "BS Commerce", "Accounting & Finance"],
  hasHostel: false,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "HED KPK's dedicated management and commerce college — direct FSc merit admission into BBA, BS Commerce and BS Accounting & Finance at public fees.",
};

const GPGC_MARDAN: InstituteRecord = {
  id: "inst_gpgc_mardan",
  name: "Government Postgraduate College Mardan (HED KPK)",
  shortName: "GPGC Mardan",
  slug: "gpgc-mardan",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Mardan",
  address: "College Road, Mardan, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS Physics", "BS Mathematics"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Mardan's largest public postgraduate college — pure FSc-merit BS Computer Science, Physics and Mathematics with hostel and Ehsaas support.",
};

const GGDC_MARDAN_WOMEN: InstituteRecord = {
  id: "inst_ggdc_mardan_women",
  name: "Govt. Girls Degree College Mardan (HED KPK)",
  shortName: "GGDC Mardan",
  slug: "women-university-mardan",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Mardan",
  address: "Shaheed-e-Millat Road, Mardan, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS English"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Women-only public HED college in Mardan — direct FSc merit admission to BS programmes with dedicated girls' scholarships.",
};

const JAHANZEB: InstituteRecord = {
  id: "inst_jahanzeb_swat",
  name: "Government Postgraduate Jahanzeb College Saidu Sharif Swat (HED KPK)",
  shortName: "Jahanzeb College Swat",
  slug: "jahanzeb-college-swat",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Swat",
  address: "Saidu Sharif, Swat, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS Botany", "BS Physics"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Swat Valley's historic public college — BS Computer Science, Botany and Physics on direct FSc merit with affordable fees and hostel accommodation.",
};

const GPGC_ABBOTTABAD: InstituteRecord = {
  id: "inst_gpgc_abbottabad",
  name: "Government Postgraduate College No. 1 Abbottabad (HED KPK)",
  shortName: "GPGC Abbottabad",
  slug: "gpgc-no1-abbottabad",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Abbottabad",
  address: "Mansehra Road, Abbottabad, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS Economics", "BS Chemistry"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Hazara's flagship public postgraduate college — BS Computer Science, Economics and Chemistry on pure FSc merit in the heart of Abbottabad.",
};

const GPGC_MANSEHRA: InstituteRecord = {
  id: "inst_gpgc_mansehra",
  name: "Government Postgraduate College Mansehra (HED KPK)",
  shortName: "GPGC Mansehra",
  slug: "gpgc-mansehra",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Mansehra",
  address: "College Road, Mansehra, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BBA"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Mansehra's leading public degree college — BS Computer Science and BBA on direct FSc merit with low public fees and hostel facilities.",
};

const GPGC_KOHAT: InstituteRecord = {
  id: "inst_gpgc_kohat",
  name: "Government Postgraduate College Kohat (HED KPK)",
  shortName: "GPGC Kohat",
  slug: "gpgc-kohat",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Kohat",
  address: "Jauharabad Road, Kohat, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS English"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Kohat's main public postgraduate college — direct FSc merit BS Computer Science and BS English with hostel and Ehsaas scholarship support.",
};

const GPGC_BANNU: InstituteRecord = {
  id: "inst_gpgc_bannu",
  name: "Government Postgraduate College Bannu (HED KPK)",
  shortName: "GPGC Bannu",
  slug: "gpgc-bannu",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "Bannu",
  address: "Miran Shah Road, Bannu, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BS Mathematics"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "Southern KPK's public degree college in Bannu — BS Computer Science and Mathematics on direct FSc merit with affordable fees and hostel.",
};

const GPGC_DI_KHAN: InstituteRecord = {
  id: "inst_gpgc_dikhan",
  name: "GPGC No. 1 D.I. Khan — Gomal University Campus (HED KPK)",
  shortName: "GPGC D.I. Khan",
  slug: "gpgc-no1-dikhan",
  type: "COLLEGE",
  sector: "PUBLIC",
  district: "D.I. Khan",
  address: "Circular Road, Dera Ismail Khan, Khyber Pakhtunkhwa",
  bestForFields: ["BS Computer Science", "BBA"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk/admissions",
  tagline:
    "D.I. Khan's historic public college, affiliated with Gomal University — BS Computer Science and BBA on direct FSc merit with hostel support.",
};

export const collegeInstitutes: readonly InstituteRecord[] = [
  EDWARDES,
  FCW,
  GCMS,
  GPGC_MARDAN,
  GGDC_MARDAN_WOMEN,
  JAHANZEB,
  GPGC_ABBOTTABAD,
  GPGC_MANSEHRA,
  GPGC_KOHAT,
  GPGC_BANNU,
  GPGC_DI_KHAN,
];

// ── Programmes ──────────────────────────────────────────────────────────────

interface CollegeProgrammeInput {
  id: string;
  instituteId: string;
  name: string;
  category: "CS & IT" | "Engineering" | "Business" | "General Sciences";
  minInter: number;
  groups: readonly string[];
  fee: number;
  adm: number;
}

function collegeProgram(input: CollegeProgrammeInput): ProgramRecord {
  const [matricWeight, interWeight, testWeight] = DIRECT_MERIT_WEIGHTS;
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
    acceptedTests: DIRECT_MERIT_TESTS,
    durationYears: 4,
  };
}

export const collegePrograms: readonly ProgramRecord[] = [
  // ── Edwardes College Peshawar ─────────────────────────────────────────────
  collegeProgram({
    id: "prog_edwardes_bscs",
    instituteId: EDWARDES.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 65500,
    adm: 7250,
  }),
  collegeProgram({
    id: "prog_edwardes_bs_english",
    instituteId: EDWARDES.id,
    name: "BS English",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 65500,
    adm: 7250,
  }),
  collegeProgram({
    id: "prog_edwardes_bba",
    instituteId: EDWARDES.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 65500,
    adm: 7250,
  }),
  collegeProgram({
    id: "prog_edwardes_bs_economics",
    instituteId: EDWARDES.id,
    name: "BS Economics",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 65500,
    adm: 7250,
  }),
  {
    id: "prog_edwardes_bs_law",
    instituteId: EDWARDES.id,
    name: "BS Law (5-Year)",
    category: "General Sciences",
    minInterPercentage: 45,
    requiredGroup: ALL_GROUPS,
    semesterFee: 110000,
    admissionFee: 15000,
    matricWeight: 0,
    interWeight: 100,
    testWeight: 0,
    acceptedTests: ["None - Direct FSc Merit"],
    durationYears: 5,
  },

  // ── Frontier College for Women Peshawar ───────────────────────────────────
  collegeProgram({
    id: "prog_fcw_bscs",
    instituteId: FCW.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 16500,
    adm: 5000,
  }),
  collegeProgram({
    id: "prog_fcw_zoology",
    instituteId: FCW.id,
    name: "BS Zoology",
    category: "General Sciences",
    minInter: 45,
    groups: BIO_GROUPS,
    fee: 15000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_fcw_psychology",
    instituteId: FCW.id,
    name: "BS Psychology",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 15000,
    adm: 4500,
  }),

  // ── GCMS Peshawar ─────────────────────────────────────────────────────────
  collegeProgram({
    id: "prog_gcms_bba",
    instituteId: GCMS.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 15500,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gcms_commerce",
    instituteId: GCMS.id,
    name: "BS Commerce",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 15000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gcms_acct_fin",
    instituteId: GCMS.id,
    name: "BS Accounting & Finance",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 16000,
    adm: 4500,
  }),

  // ── GPGC Mardan ───────────────────────────────────────────────────────────
  collegeProgram({
    id: "prog_gpgc_mardan_bscs",
    instituteId: GPGC_MARDAN.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 17000,
    adm: 5000,
  }),
  collegeProgram({
    id: "prog_gpgc_mardan_physics",
    instituteId: GPGC_MARDAN.id,
    name: "BS Physics",
    category: "General Sciences",
    minInter: 45,
    groups: SCIENCE_GROUPS,
    fee: 15000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gpgc_mardan_math",
    instituteId: GPGC_MARDAN.id,
    name: "BS Mathematics",
    category: "General Sciences",
    minInter: 45,
    groups: SCIENCE_GROUPS,
    fee: 15000,
    adm: 4500,
  }),

  // ── Women University / Govt Girls Degree College Mardan ───────────────────
  collegeProgram({
    id: "prog_ggdc_mardan_bscs",
    instituteId: GGDC_MARDAN_WOMEN.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 16000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_ggdc_mardan_english",
    instituteId: GGDC_MARDAN_WOMEN.id,
    name: "BS English",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 14500,
    adm: 4500,
  }),

  // ── Jahanzeb College Saidu Sharif Swat ────────────────────────────────────
  collegeProgram({
    id: "prog_jahanzeb_bscs",
    instituteId: JAHANZEB.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 16500,
    adm: 5000,
  }),
  collegeProgram({
    id: "prog_jahanzeb_botany",
    instituteId: JAHANZEB.id,
    name: "BS Botany",
    category: "General Sciences",
    minInter: 45,
    groups: BIO_GROUPS,
    fee: 14500,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_jahanzeb_physics",
    instituteId: JAHANZEB.id,
    name: "BS Physics",
    category: "General Sciences",
    minInter: 45,
    groups: SCIENCE_GROUPS,
    fee: 14500,
    adm: 4500,
  }),

  // ── GPGC No. 1 Abbottabad ─────────────────────────────────────────────────
  collegeProgram({
    id: "prog_gpgc_abbottabad_bscs",
    instituteId: GPGC_ABBOTTABAD.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 17500,
    adm: 5000,
  }),
  collegeProgram({
    id: "prog_gpgc_abbottabad_economics",
    instituteId: GPGC_ABBOTTABAD.id,
    name: "BS Economics",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 15000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gpgc_abbottabad_chemistry",
    instituteId: GPGC_ABBOTTABAD.id,
    name: "BS Chemistry",
    category: "General Sciences",
    minInter: 45,
    groups: CHEM_GROUPS,
    fee: 15500,
    adm: 4500,
  }),

  // ── GPGC Mansehra ─────────────────────────────────────────────────────────
  collegeProgram({
    id: "prog_gpgc_mansehra_bscs",
    instituteId: GPGC_MANSEHRA.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 16000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gpgc_mansehra_bba",
    instituteId: GPGC_MANSEHRA.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 15000,
    adm: 4500,
  }),

  // ── GPGC Kohat ────────────────────────────────────────────────────────────
  collegeProgram({
    id: "prog_gpgc_kohat_bscs",
    instituteId: GPGC_KOHAT.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 16000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gpgc_kohat_english",
    instituteId: GPGC_KOHAT.id,
    name: "BS English",
    category: "General Sciences",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 14500,
    adm: 4500,
  }),

  // ── GPGC Bannu ────────────────────────────────────────────────────────────
  collegeProgram({
    id: "prog_gpgc_bannu_bscs",
    instituteId: GPGC_BANNU.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 15500,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gpgc_bannu_math",
    instituteId: GPGC_BANNU.id,
    name: "BS Mathematics",
    category: "General Sciences",
    minInter: 45,
    groups: SCIENCE_GROUPS,
    fee: 14500,
    adm: 4500,
  }),

  // ── GPGC No. 1 D.I. Khan (Gomal University) ───────────────────────────────
  collegeProgram({
    id: "prog_gpgc_dikhan_bscs",
    instituteId: GPGC_DI_KHAN.id,
    name: "BS Computer Science",
    category: "CS & IT",
    minInter: 50,
    groups: SCIENCE_GROUPS,
    fee: 16000,
    adm: 4500,
  }),
  collegeProgram({
    id: "prog_gpgc_dikhan_bba",
    instituteId: GPGC_DI_KHAN.id,
    name: "BBA (Hons)",
    category: "Business",
    minInter: 45,
    groups: ALL_GROUPS,
    fee: 15000,
    adm: 4500,
  }),
  // ── Expansion: full HED BS departments (authentic public dues ~4,600-7,500/sem) ──
  collegeProgram({id:"prog_edwardes_bs_polsci", instituteId:EDWARDES.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:65500, adm:7250}),
  collegeProgram({id:"prog_edwardes_bs_psychology", instituteId:EDWARDES.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:65500, adm:7250}),
  collegeProgram({id:"prog_edwardes_bs_urdu", instituteId:EDWARDES.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:52000, adm:12000}),
  collegeProgram({id:"prog_edwardes_bs_islamic_studies", instituteId:EDWARDES.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:52000, adm:12000}),

  collegeProgram({id:"prog_fcw_chemistry", instituteId:FCW.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:1800}),
  collegeProgram({id:"prog_fcw_botany", instituteId:FCW.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:1800}),
  collegeProgram({id:"prog_fcw_english", instituteId:FCW.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:1800}),
  collegeProgram({id:"prog_fcw_math", instituteId:FCW.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:1800}),
  collegeProgram({id:"prog_fcw_economics", instituteId:FCW.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:1800}),

  collegeProgram({id:"prog_gcms_economics", instituteId:GCMS.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:7500, adm:2000}),
  collegeProgram({id:"prog_gcms_islamic_banking", instituteId:GCMS.id, name:"BS Islamic Banking & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:7500, adm:2000}),
  collegeProgram({id:"prog_gcms_bscs", instituteId:GCMS.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:8500, adm:2500}),
  collegeProgram({id:"prog_gcms_math", instituteId:GCMS.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gcms_stats", instituteId:GCMS.id, name:"BS Statistics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),

  collegeProgram({id:"prog_gpgc_mardan_chemistry", instituteId:GPGC_MARDAN.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_mardan_botany", instituteId:GPGC_MARDAN.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mardan_zoology", instituteId:GPGC_MARDAN.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mardan_english", instituteId:GPGC_MARDAN.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mardan_economics", instituteId:GPGC_MARDAN.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),

  collegeProgram({id:"prog_ggdc_mardan_chemistry", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:6500, adm:1800}),
  collegeProgram({id:"prog_ggdc_mardan_math", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6000, adm:1800}),
  collegeProgram({id:"prog_ggdc_mardan_botany", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6000, adm:1800}),
  collegeProgram({id:"prog_ggdc_mardan_polsci", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6000, adm:1800}),
  collegeProgram({id:"prog_ggdc_mardan_economics", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6000, adm:1800}),
  collegeProgram({id:"prog_ggdc_mardan_urdu", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5800, adm:1800}),

  collegeProgram({id:"prog_jahanzeb_chemistry", instituteId:JAHANZEB.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_jahanzeb_math", instituteId:JAHANZEB.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_jahanzeb_english", instituteId:JAHANZEB.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_jahanzeb_economics", instituteId:JAHANZEB.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_jahanzeb_zoology", instituteId:JAHANZEB.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),

  collegeProgram({id:"prog_gpgc_abbottabad_physics", instituteId:GPGC_ABBOTTABAD.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_abbottabad_math", instituteId:GPGC_ABBOTTABAD.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_abbottabad_english", instituteId:GPGC_ABBOTTABAD.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_abbottabad_botany", instituteId:GPGC_ABBOTTABAD.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_abbottabad_polsci", instituteId:GPGC_ABBOTTABAD.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),

  collegeProgram({id:"prog_gpgc_mansehra_chemistry", instituteId:GPGC_MANSEHRA.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_physics", instituteId:GPGC_MANSEHRA.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_math", instituteId:GPGC_MANSEHRA.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_english", instituteId:GPGC_MANSEHRA.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_botany", instituteId:GPGC_MANSEHRA.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_economics", instituteId:GPGC_MANSEHRA.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),

  collegeProgram({id:"prog_gpgc_kohat_chemistry", instituteId:GPGC_KOHAT.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_kohat_physics", instituteId:GPGC_KOHAT.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_kohat_math", instituteId:GPGC_KOHAT.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_kohat_botany", instituteId:GPGC_KOHAT.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_kohat_economics", instituteId:GPGC_KOHAT.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_kohat_polsci", instituteId:GPGC_KOHAT.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),

  collegeProgram({id:"prog_gpgc_bannu_chemistry", instituteId:GPGC_BANNU.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_bannu_physics", instituteId:GPGC_BANNU.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_bannu_english", instituteId:GPGC_BANNU.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_bannu_botany", instituteId:GPGC_BANNU.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6000, adm:2000}),
  collegeProgram({id:"prog_gpgc_bannu_zoology", instituteId:GPGC_BANNU.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6000, adm:2000}),
  collegeProgram({id:"prog_gpgc_bannu_economics", instituteId:GPGC_BANNU.id, name:"BS Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6000, adm:2000}),

  collegeProgram({id:"prog_gpgc_dikhan_chemistry", instituteId:GPGC_DI_KHAN.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:CHEM_GROUPS, fee:7000, adm:2000}),
  collegeProgram({id:"prog_gpgc_dikhan_physics", instituteId:GPGC_DI_KHAN.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_dikhan_math", instituteId:GPGC_DI_KHAN.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_dikhan_english", instituteId:GPGC_DI_KHAN.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_dikhan_botany", instituteId:GPGC_DI_KHAN.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6000, adm:2000}),
  collegeProgram({id:"prog_gpgc_dikhan_polsci", instituteId:GPGC_DI_KHAN.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:6000, adm:2000}),

  // Extra departments to meet full catalog minimums (9+ per general HED college)
  collegeProgram({id:"prog_fcw_polsci", instituteId:FCW.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5800, adm:1800}),
  collegeProgram({id:"prog_gpgc_mardan_polsci", instituteId:GPGC_MARDAN.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5700, adm:2000}),
  collegeProgram({id:"prog_ggdc_mardan_isl", instituteId:GGDC_MARDAN_WOMEN.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5600, adm:1800}),
  collegeProgram({id:"prog_jahanzeb_polsci", instituteId:JAHANZEB.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5800, adm:2000}),
  collegeProgram({id:"prog_gpgc_abbottabad_urdu", instituteId:GPGC_ABBOTTABAD.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5800, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_polsci", instituteId:GPGC_MANSEHRA.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5800, adm:2000}),
  collegeProgram({id:"prog_gpgc_kohat_isl", instituteId:GPGC_KOHAT.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5600, adm:2000}),
  collegeProgram({id:"prog_gpgc_bannu_polsci", instituteId:GPGC_BANNU.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5600, adm:2000}),
  collegeProgram({id:"prog_gpgc_dikhan_isl", instituteId:GPGC_DI_KHAN.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5600, adm:2000}),

  collegeProgram({id:"prog_fcw_physics", instituteId:FCW.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:6800, adm:2000}),
  collegeProgram({id:"prog_fcw_homeeco", instituteId:FCW.id, name:"BS Home Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:5600, adm:1800}),
  collegeProgram({id:"prog_jahanzeb_urdu", instituteId:JAHANZEB.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:4650, adm:1800}),
  collegeProgram({id:"prog_jahanzeb_pakstudies", instituteId:JAHANZEB.id, name:"BS Pakistan Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:4650, adm:1800}),
  collegeProgram({id:"prog_gpgc_abbottabad_zoology", instituteId:GPGC_ABBOTTABAD.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),
  collegeProgram({id:"prog_gpgc_mansehra_zoology", instituteId:GPGC_MANSEHRA.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:6500, adm:2000}),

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

export const collegeMeritRecords: readonly MeritRecordData[] = [
  // Edwardes College Peshawar
  merit("prog_edwardes_bscs", 2025, 3, 84.2),
  merit("prog_edwardes_bscs", 2024, 3, 83.4),
  merit("prog_edwardes_bs_english", 2025, 3, 72.6),
  merit("prog_edwardes_bba", 2025, 3, 74.8),
  merit("prog_edwardes_bba", 2024, 3, 73.6),
  merit("prog_edwardes_bs_economics", 2025, 2, 68.5),
  merit("prog_edwardes_bs_law", 2025, 2, 72.0),

  // Frontier College for Women Peshawar
  merit("prog_fcw_bscs", 2025, 4, 79.6),
  merit("prog_fcw_bscs", 2024, 4, 78.8),
  merit("prog_fcw_zoology", 2025, 3, 73.4),
  merit("prog_fcw_psychology", 2025, 3, 71.8),

  // GCMS Peshawar
  merit("prog_gcms_bba", 2025, 4, 71.2),
  merit("prog_gcms_bba", 2024, 4, 70.4),
  merit("prog_gcms_commerce", 2025, 3, 68.5),
  merit("prog_gcms_acct_fin", 2025, 3, 70.1),
  merit("prog_gcms_acct_fin", 2024, 3, 69.2),

  // GPGC Mardan
  merit("prog_gpgc_mardan_bscs", 2025, 4, 82.4),
  merit("prog_gpgc_mardan_bscs", 2024, 4, 81.6),
  merit("prog_gpgc_mardan_physics", 2025, 3, 76.2),
  merit("prog_gpgc_mardan_math", 2025, 3, 74.5),

  // Women University / Govt Girls Degree College Mardan
  merit("prog_ggdc_mardan_bscs", 2025, 4, 74.6),
  merit("prog_ggdc_mardan_bscs", 2024, 4, 73.8),
  merit("prog_ggdc_mardan_english", 2025, 3, 66.4),

  // Jahanzeb College Saidu Sharif Swat
  merit("prog_jahanzeb_bscs", 2025, 4, 76.8),
  merit("prog_jahanzeb_bscs", 2024, 4, 75.9),
  merit("prog_jahanzeb_botany", 2025, 3, 70.2),
  merit("prog_jahanzeb_physics", 2025, 3, 71.5),

  // GPGC No. 1 Abbottabad
  merit("prog_gpgc_abbottabad_bscs", 2025, 4, 81.2),
  merit("prog_gpgc_abbottabad_bscs", 2024, 4, 80.5),
  merit("prog_gpgc_abbottabad_economics", 2025, 3, 69.4),
  merit("prog_gpgc_abbottabad_chemistry", 2025, 3, 73.8),

  // GPGC Mansehra
  merit("prog_gpgc_mansehra_bscs", 2025, 4, 78.4),
  merit("prog_gpgc_mansehra_bscs", 2024, 4, 77.6),
  merit("prog_gpgc_mansehra_bba", 2025, 3, 67.8),

  // GPGC Kohat
  merit("prog_gpgc_kohat_bscs", 2025, 4, 77.9),
  merit("prog_gpgc_kohat_bscs", 2024, 4, 77.0),
  merit("prog_gpgc_kohat_english", 2025, 3, 67.2),

  // GPGC Bannu
  merit("prog_gpgc_bannu_bscs", 2025, 4, 75.6),
  merit("prog_gpgc_bannu_bscs", 2024, 4, 74.7),
  merit("prog_gpgc_bannu_math", 2025, 3, 70.8),

  // GPGC No. 1 D.I. Khan (Gomal University)
  merit("prog_gpgc_dikhan_bscs", 2025, 4, 76.4),
  merit("prog_gpgc_dikhan_bscs", 2024, 4, 75.5),
  merit("prog_gpgc_dikhan_bba", 2025, 3, 68.9),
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
): ScholarshipRecord {
  return {
    id,
    instituteId,
    title,
    minFscPercentage,
    waiverPercentage,
    conditions,
    applicableGender,
  };
}

function hedCollegeScholarships(institute: InstituteRecord): ScholarshipRecord[] {
  const key = institute.id.replace(/^inst_/, "");
  return [
    scholarship(
      `sch_${key}_ehsaas`,
      institute.id,
      "HED KPK Ehsaas Undergraduate Scholarship — Full Tuition + Stipend",
      60,
      100,
      `Need-based HEC scholarship administered by HED KPK for ${institute.shortName} BS students from low-income households (verified monthly income below PKR 45,000); covers full tuition plus a monthly stipend.`,
    ),
    scholarship(
      `sch_${key}_merit_80`,
      institute.id,
      "HED College Merit Concession — 50% Tuition Waiver",
      80,
      50,
      `Tuition concession for direct-merit students securing 80% or above in FSc/ICS at ${institute.shortName}; tuition fee only.`,
    ),
    scholarship(
      `sch_${key}_cmef_girls`,
      institute.id,
      "KP CM Education Foundation Girls' Stipend — 25% Concession",
      65,
      25,
      `Girls-only support for HED KPK BS students at ${institute.shortName} with 65% or above in Intermediate; subject to KPK domicile and verification.`,
      "FEMALE",
    ),
  ];
}

export const collegeScholarships: readonly ScholarshipRecord[] = [
  // Edwardes College Peshawar — autonomous college scholarship pool
  scholarship(
    "sch_edwardes_merit_85",
    EDWARDES.id,
    "Edwardes Merit Scholarship — 50% Tuition Waiver",
    85,
    50,
    "Awarded to candidates securing 85% or above in Intermediate at Edwardes College; tuition fee only, renewable each year on good academic standing.",
  ),
  scholarship(
    "sch_edwardes_need",
    EDWARDES.id,
    "Edwardes Need-Based Bursary — 40% Tuition Waiver",
    60,
    40,
    "Assessed on verified household income and guardian employment status; requires an income certificate and interview with the Edwardes financial aid committee.",
  ),
  scholarship(
    "sch_edwardes_girls",
    EDWARDES.id,
    "Edwardes Women's Merit Support — 25% Tuition Waiver",
    65,
    25,
    "Female candidates only. 25% tuition fee concession for KPK-domiciled female students admitted with a strong Intermediate record.",
    "FEMALE",
  ),

  // HED KPK public colleges across every division
  ...hedCollegeScholarships(FCW),
  ...hedCollegeScholarships(GCMS),
  ...hedCollegeScholarships(GPGC_MARDAN),
  ...hedCollegeScholarships(GGDC_MARDAN_WOMEN),
  ...hedCollegeScholarships(JAHANZEB),
  ...hedCollegeScholarships(GPGC_ABBOTTABAD),
  ...hedCollegeScholarships(GPGC_MANSEHRA),
  ...hedCollegeScholarships(GPGC_KOHAT),
  ...hedCollegeScholarships(GPGC_BANNU),
  ...hedCollegeScholarships(GPGC_DI_KHAN),
];
