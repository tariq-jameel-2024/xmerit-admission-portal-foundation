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
  applyUrl: "https://cms.uom.edu.pk",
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

const SBBWUP: InstituteRecord = {
  id: "inst_sbbwu_peshawar",
  name: "Shaheed Benazir Bhutto Women University Peshawar",
  shortName: "SBBWUP",
  slug: "shaheed-benazir-bhutto-women-university-peshawar",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Peshawar",
  address: "Larama, Charsadda Road, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & AI", "Natural & Life Sciences", "Law & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://sbbwu.edu.pk",
  tagline:
    "Peshawar's public women university — full BS faculties across computing, sciences, law and social sciences with affordable semester fees (female-only).",
};

const INU: InstituteRecord = {
  id: "inst_inu_peshawar",
  name: "Iqra National University Peshawar",
  shortName: "INU Peshawar",
  slug: "iqra-national-university-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "Phase 2, Hayatabad, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["Engineering & Technology", "Computer Science & AI", "Allied Health Sciences"],
  hasHostel: true,
  applyUrl: "https://inu.edu.pk",
  tagline:
    "Private Hayatabad university with broad engineering, computing, allied health and design programmes on an NTS/NAT-based aggregate.",
};

const ABASYN: InstituteRecord = {
  id: "inst_abasyn_peshawar",
  name: "Abasyn University Peshawar",
  shortName: "Abasyn Peshawar",
  slug: "abasyn-university-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "Ring Road, Charsadda Link, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D & DPT", "Engineering & Computing", "Allied Health Sciences"],
  hasHostel: true,
  applyUrl: "https://abasyn.edu.pk",
  tagline:
    "Private Peshawar university offering Pharm-D, DPT, engineering, computing and allied health programmes with merit-based entry.",
};

const QURTUBA: InstituteRecord = {
  id: "inst_qurtuba_peshawar",
  name: "Qurtuba University of Science & Information Technology (Peshawar & D.I. Khan)",
  shortName: "Qurtuba University",
  slug: "qurtuba-university-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "Street 4, Sector K-1, Phase 3, Hayatabad, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D & CS", "Management Sciences", "Natural & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://qurtuba.edu.pk",
  tagline:
    "Private science and IT university (Peshawar & D.I. Khan campuses) with Pharm-D, computing, management and humanities programmes.",
};

const BKUC: InstituteRecord = {
  id: "inst_bkuc_charsadda",
  name: "Bacha Khan University Charsadda",
  shortName: "BKUC Charsadda",
  slug: "bacha-khan-university-charsadda",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Charsadda",
  address: "Palosa, Charsadda, Khyber Pakhtunkhwa",
  bestForFields: ["Agriculture & Life Sciences", "Computer Science & AI", "Social Sciences & Humanities"],
  hasHostel: true,
  applyUrl: "https://bkuc.edu.pk",
  tagline:
    "Charsadda's public university — affordable agriculture, computing and social science programmes on a 10/40/50 aggregate.",
};

const UOT_Nowshera: InstituteRecord = {
  id: "inst_uot_nowshera",
  name: "University of Technology Nowshera",
  shortName: "UoT Nowshera",
  slug: "university-of-technology-nowshera",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Nowshera",
  address: "Amangarh, Nowshera, Khyber Pakhtunkhwa",
  bestForFields: ["Engineering Technology", "Computer Science & AI", "Cyber Security"],
  hasHostel: true,
  applyUrl: "https://uotnowshera.edu.pk",
  tagline:
    "KPK's public technology university — B.Sc Engineering Technology and computing programmes with ETEA/direct FSc & DAE eligibility.",
};

const GANDHARA: InstituteRecord = {
  id: "inst_gandhara_peshawar",
  name: "Gandhara University Peshawar",
  shortName: "Gandhara University",
  slug: "gandhara-university-peshawar",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Peshawar",
  address: "Canal Road, University Town, Peshawar, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D & DPT", "Nursing & Allied Health", "Public Health"],
  hasHostel: true,
  applyUrl: "https://gandhara.edu.pk",
  tagline:
    "Private medical, dental and allied health sciences university in Peshawar — Pharm-D, DPT, Nursing and allied health programmes.",
};

const PAF_IAST: InstituteRecord = {
  id: "inst_paf_iast_haripur",
  name: "Pak-Austria Fachhochschule: Institute of Applied Sciences & Technology",
  shortName: "PAF-IAST",
  slug: "paf-iast-haripur",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Haripur",
  address: "Mang, Haripur, Khyber Pakhtunkhwa",
  bestForFields: ["AI, CS & Data Science", "Engineering & Technology", "Biosciences & Agribusiness"],
  hasHostel: true,
  applyUrl: "https://paf-iast.edu.pk",
  tagline:
    "KPK's public applied-sciences flagship in Haripur — Austrian/Chinese dual-degree pathways with BS/BE computing, engineering and biosciences programmes.",
};

const UET_MARDAN: InstituteRecord = {
  id: "inst_uet_mardan",
  name: "University of Engineering & Technology Mardan",
  shortName: "UET Mardan",
  slug: "uet-mardan",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Mardan",
  address: "Charsadda Road, Mardan, Khyber Pakhtunkhwa",
  bestForFields: ["Civil, Electrical & Mechanical Engineering", "Software, AI & Cyber Security", "Telecom & Data Science"],
  hasHostel: true,
  applyUrl: "https://uetmardan.edu.pk",
  tagline:
    "Mardan's public PEC engineering university — ETEA-based B.Sc Engineering and BS computing programmes with subsidized and rationalized fee tracks.",
};

const WUM: InstituteRecord = {
  id: "inst_wum_mardan",
  name: "Women University Mardan",
  shortName: "WUM Mardan",
  slug: "women-university-mardan-wum",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Mardan",
  address: "East Canal Road, Mardan, Khyber Pakhtunkhwa",
  bestForFields: ["Computing & Sciences", "Nutrition, Psychology & Social Sciences", "Humanities & Languages"],
  hasHostel: true,
  applyUrl: "https://wumardan.edu.pk",
  tagline:
    "Mardan's public women university — affordable BS computing, sciences and humanities programmes (female-only).",
};

const UOSWABI: InstituteRecord = {
  id: "inst_uoswabi",
  name: "University of Swabi",
  shortName: "UoS Swabi",
  slug: "university-of-swabi",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Swabi",
  address: "Anbar, Swabi, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D, Agriculture & DVM", "Computer Science & AI", "Law, Business & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://uoswabi.edu.pk",
  tagline:
    "Swabi's public university — Pharm-D, agriculture, computing, law and social science programmes on a 10/40/50 aggregate.",
};

const WUS: InstituteRecord = {
  id: "inst_wus_swabi",
  name: "Women University Swabi",
  shortName: "WUS Swabi",
  slug: "women-university-swabi",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Swabi",
  address: "Kotha, Swabi, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & Sciences", "Psychology & Social Sciences", "Arts & Humanities"],
  hasHostel: true,
  applyUrl: "https://wus.edu.pk",
  tagline:
    "Swabi's public women university — BS computing, sciences and arts programmes with low public fees (female-only).",
};

const HAZARA_UNI: InstituteRecord = {
  id: "inst_hazara_mansehra",
  name: "Hazara University Mansehra",
  shortName: "Hazara University",
  slug: "hazara-university-mansehra",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Mansehra",
  address: "Dhodial, Mansehra, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D, CS & AI", "Biological & Physical Sciences", "Law, Business & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://hu.edu.pk",
  tagline:
    "Hazara region's public flagship university — Pharm-D, computing, LLB, sciences and social sciences with affordable semester fees.",
};

const UOH: InstituteRecord = {
  id: "inst_uoh_haripur",
  name: "The University of Haripur",
  shortName: "UoH Haripur",
  slug: "university-of-haripur",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Haripur",
  address: "Hattar Road, Haripur, Khyber Pakhtunkhwa",
  bestForFields: ["CS, AI & Cyber Security", "Allied Health & Biosciences", "Forestry, Agriculture & Management"],
  hasHostel: true,
  applyUrl: "https://uoh.edu.pk",
  tagline:
    "Haripur's public university — computing, allied health, forestry/agriculture and management programmes on a 10/40/50 aggregate.",
};

const AUST: InstituteRecord = {
  id: "inst_aust_abbottabad",
  name: "Abbottabad University of Science & Technology",
  shortName: "AUST Abbottabad",
  slug: "aust-abbottabad",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Abbottabad",
  address: "Havelian, Abbottabad, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D, MLT & Biosciences", "Computer Science & Software Engineering", "Sciences & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://aust.edu.pk",
  tagline:
    "Abbottabad's public science & technology university — Pharm-D, MLT, computing and sciences with affordable public fees.",
};

const UEAS_SWAT: InstituteRecord = {
  id: "inst_ueas_swat",
  name: "University of Engineering & Applied Sciences Swat",
  shortName: "UEAS Swat",
  slug: "ueas-swat",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Swat",
  address: "Kanju Township, Swat, Khyber Pakhtunkhwa",
  bestForFields: ["Electrical & Mechanical Engineering", "AI, CS & Cyber Security", "Data Science & Bioinformatics"],
  hasHostel: true,
  applyUrl: "https://hed.gkp.pk",
  tagline:
    "Swat's public applied engineering & technology university — PEC engineering and computing programmes with ETEA/NAT-based admission.",
};

const SBBU: InstituteRecord = {
  id: "inst_sbbu_sheringal",
  name: "Shaheed Benazir Bhutto University Sheringal",
  shortName: "SBBU Sheringal",
  slug: "sbbu-sheringal",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Upper Dir",
  address: "Sheringal, Upper Dir, Khyber Pakhtunkhwa",
  bestForFields: ["Pharm-D, LLB & Forestry", "Computer Science & Data Science", "Sciences & Humanities"],
  hasHostel: true,
  applyUrl: "https://sbbu.edu.pk",
  tagline:
    "Upper Dir's public regional flagship — Pharm-D, LLB, computing, forestry and sciences with affordable public fees.",
};

const UOCH: InstituteRecord = {
  id: "inst_uoch_chitral",
  name: "University of Chitral",
  shortName: "UoChitral",
  slug: "university-of-chitral",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Chitral",
  address: "Seenlasht, Lower Chitral, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & IT", "Tourism & Business", "Sciences & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://uoch.edu.pk",
  tagline:
    "Chitral's public university — computing, tourism, business and sciences serving the mountain communities of Chitral.",
};

const UOBUNER: InstituteRecord = {
  id: "inst_uob_buner",
  name: "University of Buner",
  shortName: "UoBuner",
  slug: "university-of-buner",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Buner",
  address: "Sowari, Buner, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & AI", "Geology & Sciences", "Business & Humanities"],
  hasHostel: true,
  applyUrl: "https://ubuner.edu.pk",
  tagline:
    "Buner's public university — CS/AI, geology, sciences and humanities with affordable semester fees.",
};

const UOSHANGLA: InstituteRecord = {
  id: "inst_uos_shangla",
  name: "University of Shangla",
  shortName: "UoShangla",
  slug: "university-of-shangla",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Shangla",
  address: "Alpuri, Shangla, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & IT", "Tourism & Business", "Sciences & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://ushangla.edu.pk",
  tagline:
    "Shangla's public university — computing, tourism, sciences and social sciences with low public fees.",
};

const FATA_UNI: InstituteRecord = {
  id: "inst_fata_university",
  name: "FATA University",
  shortName: "FATA University",
  slug: "fata-university",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Kohat / FR Kohat",
  address: "TSD Darra Adam Khel, FR Kohat, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & Data Science", "Sciences & Microbiology", "Business & Social Sciences"],
  hasHostel: true,
  applyUrl: "https://fu.edu.pk",
  tagline:
    "Merged districts public flagship — affordable BS programmes with Ex-FATA domicile priority and HEC FATA scholarship eligibility.",
};

const KKKUK: InstituteRecord = {
  id: "inst_kkkuk_karak",
  name: "Khushal Khan Khattak University Karak",
  shortName: "KKKUK Karak",
  slug: "kkkuk-karak",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Karak",
  address: "Karak, Khyber Pakhtunkhwa",
  bestForFields: ["CS, AI & Bioinformatics", "Geology, Physics & Materials", "BBA, Media & Education"],
  hasHostel: true,
  applyUrl: "https://kkkuk.edu.pk",
  tagline:
    "Karak's public university — computing, geology/geophysics, materials science and media programmes with affordable fees.",
};

const ULM: InstituteRecord = {
  id: "inst_ulm_lakki",
  name: "University of Lakki Marwat",
  shortName: "ULM Lakki Marwat",
  slug: "university-of-lakki-marwat",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "Lakki Marwat",
  address: "Lakki Marwat, Khyber Pakhtunkhwa",
  bestForFields: ["CS & Software Engineering", "MLT & Public Health", "Sciences & Humanities"],
  hasHostel: true,
  applyUrl: "https://ulm.edu.pk",
  tagline:
    "Lakki Marwat's public university — computing, MLT, public health and sciences with low public semester fees.",
};

const UAD: InstituteRecord = {
  id: "inst_uad_dikhan",
  name: "University of Agriculture Dera Ismail Khan",
  shortName: "UAD D.I. Khan",
  slug: "university-of-agriculture-dikhan",
  type: "UNIVERSITY",
  sector: "PUBLIC",
  district: "D.I. Khan",
  address: "Dera Ismail Khan, Khyber Pakhtunkhwa",
  bestForFields: ["Agriculture & DVM", "Food Science, Nutrition & Biotech", "CS, IT & Agribusiness"],
  hasHostel: true,
  applyUrl: "https://uad.edu.pk",
  tagline:
    "D.I. Khan's public agriculture & life sciences university — DVM, BSc Agriculture, food science, biotech and computing programmes.",
};

const NORTHERN: InstituteRecord = {
  id: "inst_northern_nowshera",
  name: "Northern University Nowshera",
  shortName: "Northern University",
  slug: "northern-university-nowshera",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Nowshera",
  address: "Wattar Walai Ziarat, Kaka Sahib Road, Nowshera, Khyber Pakhtunkhwa",
  bestForFields: ["Computer Science & Software Engineering", "Business & Commerce", "Sciences & Arts"],
  hasHostel: true,
  applyUrl: "https://northern.edu.pk",
  tagline:
    "Private HEC-recognized university in Nowshera — computing, business and sciences with affordable private fees.",
};

const PRESTON_KOHAT: InstituteRecord = {
  id: "inst_preston_kohat",
  name: "Preston University Kohat",
  shortName: "Preston Kohat",
  slug: "preston-university-kohat",
  type: "UNIVERSITY",
  sector: "PRIVATE",
  district: "Kohat",
  address: "Kohat, Khyber Pakhtunkhwa (KPK charter campus)",
  bestForFields: ["Computer Science & IT", "BBA & Accounting", "Social Sciences & Education"],
  hasHostel: false,
  applyUrl: "https://preston.edu.pk",
  tagline:
    "Private chartered campus in Kohat — BSCS/IT, BBA and social sciences programmes.",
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
  SBBWUP,
  INU,
  ABASYN,
  QURTUBA,
  BKUC,
  UOT_Nowshera,
  GANDHARA,
  PAF_IAST,
  UET_MARDAN,
  WUM,
  UOSWABI,
  WUS,
  HAZARA_UNI,
  UOH,
  AUST,
  UEAS_SWAT,
  SBBU,
  UOCH,
  UOBUNER,
  UOSHANGLA,
  FATA_UNI,
  KKKUK,
  ULM,
  UAD,
  NORTHERN,
  PRESTON_KOHAT,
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

  // ── Shaheed Benazir Bhutto Women University Peshawar (SBBWUP — Public, Female) ──
  program({id:"prog_sbbwu_bscs", instituteId:SBBWUP.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:48000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_bsse", instituteId:SBBWUP.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_bsai", instituteId:SBBWUP.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_bioinfo", instituteId:SBBWUP.id, name:"BS Bioinformatics", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:46000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_micro", instituteId:SBBWUP.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:46000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_biochem", instituteId:SBBWUP.id, name:"BS Biochemistry", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:46000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_biotech", instituteId:SBBWUP.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:48000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_chem", instituteId:SBBWUP.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:42000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_physics", instituteId:SBBWUP.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:42000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_math", instituteId:SBBWUP.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:42000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_stats", instituteId:SBBWUP.id, name:"BS Statistics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:42000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_zoo", instituteId:SBBWUP.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:42000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_botany", instituteId:SBBWUP.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:42000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_bba", instituteId:SBBWUP.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:38000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_econ", instituteId:SBBWUP.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:35000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_psych", instituteId:SBBWUP.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:38000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_english", instituteId:SBBWUP.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_llb", instituteId:SBBWUP.id, name:"BS Law (LLB 5 Years)", category:"General Sciences", minInter:50, groups:ALL_GROUPS, fee:45000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT","LAT"], years:5}),
  program({id:"prog_sbbwu_finearts", instituteId:SBBWUP.id, name:"BS Fine Arts / Textile Design", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:38000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_polsci", instituteId:SBBWUP.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_islamic", instituteId:SBBWUP.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),
  program({id:"prog_sbbwu_urdu", instituteId:SBBWUP.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:12500, tests:["SBBWUP Entry Test","NTS NAT"]}),

  // ── Iqra National University Peshawar (INU — Private) ──────────────────────
  program({id:"prog_inu_bscs", instituteId:INU.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:92000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_bsse", instituteId:INU.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:95000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_bsai", instituteId:INU.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:96000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_cyber", instituteId:INU.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:92000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_civil", instituteId:INU.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:125000, adm:20000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_inu_electrical", instituteId:INU.id, name:"B.Sc Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:125000, adm:20000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_inu_civil_tech", instituteId:INU.id, name:"B.Sc Civil Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE"], fee:98000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_electrical_tech", instituteId:INU.id, name:"B.Sc Electrical Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE"], fee:98000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_arch", instituteId:INU.id, name:"B.Architecture", category:"Engineering", minInter:50, groups:ARCH_GROUPS, fee:96000, adm:20000, tests:["INU Entry Test","NTS NAT"], years:5}),
  program({id:"prog_inu_fashion", instituteId:INU.id, name:"BS Fashion Design / Interior Design", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:68000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_bba", instituteId:INU.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:72000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_af", instituteId:INU.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:72000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_dpt", instituteId:INU.id, name:"Doctor of Physical Therapy (DPT)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:120000, adm:20000, tests:["INU Entry Test","KMU-CAT","NTS NAT"], years:5}),
  program({id:"prog_inu_mlt", instituteId:INU.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:86000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_radiology", instituteId:INU.id, name:"BS Radiology Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:84000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_anesthesia", instituteId:INU.id, name:"BS Anesthesia Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:82000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_dental", instituteId:INU.id, name:"BS Dental Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:80000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_nursing", instituteId:INU.id, name:"BS Nursing", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:110000, adm:20000, tests:["INU Entry Test","KMU-CAT","NTS NAT"]}),
  program({id:"prog_inu_micro", instituteId:INU.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:78000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),
  program({id:"prog_inu_english", instituteId:INU.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:62000, adm:20000, tests:["INU Entry Test","NTS NAT"]}),

  // ── Abasyn University Peshawar (Private) ───────────────────────────────────
  program({id:"prog_abasyn_pharmd", instituteId:ABASYN.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:145000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"], years:5}),
  program({id:"prog_abasyn_dpt", instituteId:ABASYN.id, name:"Doctor of Physical Therapy (DPT)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:120000, adm:22000, tests:["Abasyn Entry Test","KMU-CAT","NTS NAT"], years:5}),
  program({id:"prog_abasyn_civil", instituteId:ABASYN.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:115000, adm:22000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_abasyn_electrical", instituteId:ABASYN.id, name:"B.Sc Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:110000, adm:22000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_abasyn_bscs", instituteId:ABASYN.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:92000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_bsse", instituteId:ABASYN.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:95000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_bsai", instituteId:ABASYN.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:95000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_cyber", instituteId:ABASYN.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:90000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_mlt", instituteId:ABASYN.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:82000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_radiology", instituteId:ABASYN.id, name:"BS Radiology Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:80000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_micro", instituteId:ABASYN.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:78000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_biotech", instituteId:ABASYN.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:80000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_hnd", instituteId:ABASYN.id, name:"BS Human Nutrition & Dietetics", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:76000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_bba", instituteId:ABASYN.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:68000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_af", instituteId:ABASYN.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:70000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_psych", instituteId:ABASYN.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:62000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_english", instituteId:ABASYN.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:58000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),
  program({id:"prog_abasyn_bed", instituteId:ABASYN.id, name:"B.Ed (Hons) / BS Education", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:58000, adm:22000, tests:["Abasyn Entry Test","NTS NAT"]}),

  // ── Qurtuba University of Science & IT (Peshawar & D.I. Khan — Private) ────
  program({id:"prog_qurtuba_pharmd", instituteId:QURTUBA.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:135000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"], years:5}),
  program({id:"prog_qurtuba_bscs", instituteId:QURTUBA.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:72000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_bsse", instituteId:QURTUBA.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:74000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_bba", instituteId:QURTUBA.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:58000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_af", instituteId:QURTUBA.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:58000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_econ", instituteId:QURTUBA.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:52000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_english", instituteId:QURTUBA.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:44000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_ir", instituteId:QURTUBA.id, name:"BS International Relations", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:42000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_polsci", instituteId:QURTUBA.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:42000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_physics", instituteId:QURTUBA.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:54000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_chem", instituteId:QURTUBA.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:56000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_math", instituteId:QURTUBA.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:52000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_zoo", instituteId:QURTUBA.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:54000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_botany", instituteId:QURTUBA.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:54000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_islamic", instituteId:QURTUBA.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:38000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),
  program({id:"prog_qurtuba_llb", instituteId:QURTUBA.id, name:"LLB (5 Years)", category:"General Sciences", minInter:50, groups:ALL_GROUPS, fee:70000, adm:15000, tests:["Qurtuba Entry Test","LAT","NTS NAT"], years:5}),
  program({id:"prog_qurtuba_bed", instituteId:QURTUBA.id, name:"B.Ed (Hons)", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:40000, adm:15000, tests:["Qurtuba Entry Test","NTS NAT"]}),

  // ── Bacha Khan University Charsadda (BKUC — Public) ────────────────────────
  program({id:"prog_bkuc_agri", instituteId:BKUC.id, name:"B.Sc (Hons) Agriculture", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:42000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_bscs", instituteId:BKUC.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:44000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_bsse", instituteId:BKUC.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:46000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_bsai", instituteId:BKUC.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:48000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_bba", instituteId:BKUC.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:38000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_econ", instituteId:BKUC.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:34000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_biotech", instituteId:BKUC.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:42000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_chem", instituteId:BKUC.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:40000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_physics", instituteId:BKUC.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:40000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_math", instituteId:BKUC.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:38500, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_botany", instituteId:BKUC.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:38500, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_zoo", instituteId:BKUC.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:38500, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_geology", instituteId:BKUC.id, name:"BS Geology", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:42000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_english", instituteId:BKUC.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_sociology", instituteId:BKUC.id, name:"BS Sociology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_polsci", instituteId:BKUC.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_pashto", instituteId:BKUC.id, name:"BS Pashto", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28500, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),
  program({id:"prog_bkuc_islamic", instituteId:BKUC.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28500, adm:10500, tests:["BKUC Entry Test","NTS NAT"]}),

  // ── University of Technology Nowshera (UoT — Public Technical) ──────────────
  program({id:"prog_uot_civil_tech", instituteId:UOT_Nowshera.id, name:"B.Sc Civil Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:44000, adm:12000, tests:["ETEA","UoT Entry Test"]}),
  program({id:"prog_uot_electrical_tech", instituteId:UOT_Nowshera.id, name:"B.Sc Electrical Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:44000, adm:12000, tests:["ETEA","UoT Entry Test"]}),
  program({id:"prog_uot_mech_tech", instituteId:UOT_Nowshera.id, name:"B.Sc Mechanical Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:44000, adm:12000, tests:["ETEA","UoT Entry Test"]}),
  program({id:"prog_uot_electronics_tech", instituteId:UOT_Nowshera.id, name:"B.Sc Electronics Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:42000, adm:12000, tests:["ETEA","UoT Entry Test"]}),
  program({id:"prog_uot_info_tech", instituteId:UOT_Nowshera.id, name:"B.Sc Information Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:42000, adm:12000, tests:["ETEA","UoT Entry Test"]}),
  program({id:"prog_uot_bscs", instituteId:UOT_Nowshera.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:42000, adm:12000, tests:["ETEA","UoT Entry Test","NTS NAT"]}),
  program({id:"prog_uot_bsai", instituteId:UOT_Nowshera.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:44000, adm:12000, tests:["ETEA","UoT Entry Test","NTS NAT"]}),
  program({id:"prog_uot_cyber", instituteId:UOT_Nowshera.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:46500, adm:12000, tests:["ETEA","UoT Entry Test","NTS NAT"]}),

  // ── Gandhara University Peshawar (Private Medical & Allied Health) ──────────
  program({id:"prog_gandhara_pharmd", instituteId:GANDHARA.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:165000, adm:35000, tests:["KMU-CAT","MDCAT","NTS NAT"], years:5}),
  program({id:"prog_gandhara_dpt", instituteId:GANDHARA.id, name:"Doctor of Physical Therapy (DPT)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:145000, adm:35000, tests:["KMU-CAT","MDCAT","NTS NAT"], years:5}),
  program({id:"prog_gandhara_nursing", instituteId:GANDHARA.id, name:"BS Nursing", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:125000, adm:35000, tests:["KMU-CAT","NTS NAT"]}),
  program({id:"prog_gandhara_mlt", instituteId:GANDHARA.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:110000, adm:35000, tests:["KMU-CAT","NTS NAT"]}),
  program({id:"prog_gandhara_dental", instituteId:GANDHARA.id, name:"BS Dental Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:105000, adm:35000, tests:["KMU-CAT","NTS NAT"]}),
  program({id:"prog_gandhara_anesthesia", instituteId:GANDHARA.id, name:"BS Anesthesia Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:100000, adm:35000, tests:["KMU-CAT","NTS NAT"]}),
  program({id:"prog_gandhara_radiology", instituteId:GANDHARA.id, name:"BS Radiology Technology", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:105000, adm:35000, tests:["KMU-CAT","NTS NAT"]}),
  program({id:"prog_gandhara_publichealth", instituteId:GANDHARA.id, name:"BS Public Health", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:95000, adm:35000, tests:["KMU-CAT","NTS NAT"]}),
  // ── PAF-IAST Haripur (Public Applied Sciences) ─────────────────────────────
  program({id:"prog_pafiast_bsai", instituteId:PAF_IAST.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_bscs", instituteId:PAF_IAST.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_bsse", instituteId:PAF_IAST.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_cyber", instituteId:PAF_IAST.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_ds", instituteId:PAF_IAST.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_gamedev", instituteId:PAF_IAST.id, name:"BS Game Design & Development", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_anim", instituteId:PAF_IAST.id, name:"BS Animation & Visual Effects", category:"CS & IT", minInter:50, groups:ALL_GROUPS, fee:132000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_be_electrical", instituteId:PAF_IAST.id, name:"B.E. Electrical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:132000, adm:45000, tests:["ETEA","PAF-IAST Entry Test","NTS NAT"]}),
  program({id:"prog_pafiast_be_chemical", instituteId:PAF_IAST.id, name:"B.E. Chemical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:132000, adm:45000, tests:["ETEA","PAF-IAST Entry Test","NTS NAT"]}),
  program({id:"prog_pafiast_be_biomed", instituteId:PAF_IAST.id, name:"B.E. Biomedical Engineering", category:"Engineering", minInter:60, groups:["Pre-Engineering","Pre-Medical"], fee:132000, adm:45000, tests:["ETEA","PAF-IAST Entry Test","NTS NAT"]}),
  program({id:"prog_pafiast_mech_tech", instituteId:PAF_IAST.id, name:"B.Sc Mechanical Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:108000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_rail_tech", instituteId:PAF_IAST.id, name:"B.Sc Railway System Engineering Technology", category:"Engineering", minInter:50, groups:["Pre-Engineering","DAE","ICS"], fee:108000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT","ETEA"]}),
  program({id:"prog_pafiast_biomed_sci", instituteId:PAF_IAST.id, name:"BS Biomedical Sciences", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:108000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT"]}),
  program({id:"prog_pafiast_biotech", instituteId:PAF_IAST.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:108000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT"]}),
  program({id:"prog_pafiast_foodsci", instituteId:PAF_IAST.id, name:"BS Food Science & Technology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:108000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT"]}),
  program({id:"prog_pafiast_agribiz", instituteId:PAF_IAST.id, name:"BS Agribusiness", category:"Business", minInter:45, groups:ALL_GROUPS, fee:108000, adm:45000, tests:["PAF-IAST Entry Test","NTS NAT"]}),

  // ── UET Mardan (Public PEC University) ─────────────────────────────────────
  program({id:"prog_uetm_softeng", instituteId:UET_MARDAN.id, name:"B.Sc Computer Software Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:58000, adm:18000, tests:["ETEA"]}),
  program({id:"prog_uetm_electrical", instituteId:UET_MARDAN.id, name:"B.Sc Electrical Engineering (Power & Telecom)", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:46500, adm:18000, tests:["ETEA"]}),
  program({id:"prog_uetm_telecom", instituteId:UET_MARDAN.id, name:"B.Sc Telecommunication Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:46500, adm:18000, tests:["ETEA"]}),
  program({id:"prog_uetm_civil", instituteId:UET_MARDAN.id, name:"B.Sc Civil Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:46500, adm:18000, tests:["ETEA"]}),
  program({id:"prog_uetm_mechanical", instituteId:UET_MARDAN.id, name:"B.Sc Mechanical Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:46500, adm:18000, tests:["ETEA"]}),
  program({id:"prog_uetm_bscs", instituteId:UET_MARDAN.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:58000, adm:18000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_uetm_bsai", instituteId:UET_MARDAN.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:60000, adm:18000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_uetm_cyber", instituteId:UET_MARDAN.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:58000, adm:18000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_uetm_ds", instituteId:UET_MARDAN.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:60000, adm:18000, tests:["ETEA","NTS NAT"]}),
  program({id:"prog_uetm_english", instituteId:UET_MARDAN.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:18000, tests:["UET Mardan Entry Test","NTS NAT"]}),

  // ── Women University Mardan (WUM — Public, Female) ─────────────────────────
  program({id:"prog_wum_bscs", instituteId:WUM.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:36500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_bsse", instituteId:WUM.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:38500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_micro", instituteId:WUM.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:36500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_biotech", instituteId:WUM.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:36500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_zoo", instituteId:WUM.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:33500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_botany", instituteId:WUM.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:33500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_chem", instituteId:WUM.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:34500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_physics", instituteId:WUM.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:33500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_math", instituteId:WUM.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:31500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_hnd", instituteId:WUM.id, name:"BS Human Nutrition & Dietetics", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:35500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_psych", instituteId:WUM.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:29000, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_bba", instituteId:WUM.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:29000, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_econ", instituteId:WUM.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:26500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_english", instituteId:WUM.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:26000, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_polsci", instituteId:WUM.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:25500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_islamic", instituteId:WUM.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:24500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),
  program({id:"prog_wum_urdu", instituteId:WUM.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:24500, adm:9500, tests:["WUM Entry Test","NTS NAT"]}),

  // ── University of Swabi (UoS — Public) ─────────────────────────────────────
  program({id:"prog_uoswabi_pharmd", instituteId:UOSWABI.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:92000, adm:11000, tests:["UoS Entry Test","NTS NAT"], years:5}),
  program({id:"prog_uoswabi_agri", instituteId:UOSWABI.id, name:"B.Sc (Hons) Agriculture", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:38500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_dvm", instituteId:UOSWABI.id, name:"DVM (Animal Health / Veterinary Sciences)", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:41000, adm:11000, tests:["UoS Entry Test","NTS NAT"], years:5}),
  program({id:"prog_uoswabi_bscs", instituteId:UOSWABI.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:48000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_bsse", instituteId:UOSWABI.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_bsai", instituteId:UOSWABI.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_bba", instituteId:UOSWABI.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:38000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_commerce", instituteId:UOSWABI.id, name:"BS Commerce", category:"Business", minInter:45, groups:ALL_GROUPS, fee:34000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_econ", instituteId:UOSWABI.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:31000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_biotech", instituteId:UOSWABI.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:40000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_micro", instituteId:UOSWABI.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:40000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_chem", instituteId:UOSWABI.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:36500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_physics", instituteId:UOSWABI.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:35500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_math", instituteId:UOSWABI.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:34500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_botany", instituteId:UOSWABI.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:34500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_zoo", instituteId:UOSWABI.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:34500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_geology", instituteId:UOSWABI.id, name:"BS Geology", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:38000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_llb", instituteId:UOSWABI.id, name:"LLB (5 Years)", category:"General Sciences", minInter:50, groups:ALL_GROUPS, fee:48000, adm:11000, tests:["UoS Entry Test","LAT","NTS NAT"], years:5}),
  program({id:"prog_uoswabi_english", instituteId:UOSWABI.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_sociology", instituteId:UOSWABI.id, name:"BS Sociology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),
  program({id:"prog_uoswabi_pcs", instituteId:UOSWABI.id, name:"BS Peace & Conflict Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28500, adm:11000, tests:["UoS Entry Test","NTS NAT"]}),

  // ── Women University Swabi (WUS — Public, Female) ──────────────────────────
  program({id:"prog_wus_bscs", instituteId:WUS.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:33000, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_zoo", instituteId:WUS.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:30000, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_botany", instituteId:WUS.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:30000, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_chem", instituteId:WUS.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:32000, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_physics", instituteId:WUS.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:30000, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_math", instituteId:WUS.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:28500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_stats", instituteId:WUS.id, name:"BS Statistics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:28000, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_psych", instituteId:WUS.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:26500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_english", instituteId:WUS.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:24500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_econ", instituteId:WUS.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:24500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_polsci", instituteId:WUS.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_urdu", instituteId:WUS.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_islamic", instituteId:WUS.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),
  program({id:"prog_wus_finearts", instituteId:WUS.id, name:"BS Fine Arts / Home Economics", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:25500, adm:8500, tests:["WUS Entry Test","NTS NAT"]}),

  // ── Hazara University Mansehra (HU — Public) ───────────────────────────────
  program({id:"prog_hu_pharmd", instituteId:HAZARA_UNI.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:88500, adm:12000, tests:["HU Entry Test","NTS NAT"], years:5}),
  program({id:"prog_hu_bscs", instituteId:HAZARA_UNI.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_bsse", instituteId:HAZARA_UNI.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_bsai", instituteId:HAZARA_UNI.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_bsit", instituteId:HAZARA_UNI.id, name:"BS Information Technology", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:48000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_telecom", instituteId:HAZARA_UNI.id, name:"BS Telecommunication", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:46000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_llb", instituteId:HAZARA_UNI.id, name:"LLB (5 Years)", category:"General Sciences", minInter:50, groups:ALL_GROUPS, fee:50000, adm:12000, tests:["HU Entry Test","LAT","NTS NAT"], years:5}),
  program({id:"prog_hu_bba", instituteId:HAZARA_UNI.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:42000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_af", instituteId:HAZARA_UNI.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:42000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_tourism", instituteId:HAZARA_UNI.id, name:"BS Tourism & Hospitality", category:"Business", minInter:45, groups:ALL_GROUPS, fee:38000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_micro", instituteId:HAZARA_UNI.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:42000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_biotech", instituteId:HAZARA_UNI.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:42000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_biochem", instituteId:HAZARA_UNI.id, name:"BS Biochemistry", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:41000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_genetics", instituteId:HAZARA_UNI.id, name:"BS Genetics", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:40000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_chem", instituteId:HAZARA_UNI.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:38500, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_physics", instituteId:HAZARA_UNI.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:38000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_math", instituteId:HAZARA_UNI.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:36500, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_zoo", instituteId:HAZARA_UNI.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:38000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_botany", instituteId:HAZARA_UNI.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:38000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_agri", instituteId:HAZARA_UNI.id, name:"BS Agriculture", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:40000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_psych", instituteId:HAZARA_UNI.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_english", instituteId:HAZARA_UNI.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_archaeology", instituteId:HAZARA_UNI.id, name:"BS Archaeology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),
  program({id:"prog_hu_education", instituteId:HAZARA_UNI.id, name:"BS Education", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28000, adm:12000, tests:["HU Entry Test","NTS NAT"]}),

  // ── The University of Haripur (UoH — Public) ───────────────────────────────
  program({id:"prog_uoh_bscs", instituteId:UOH.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_bsse", instituteId:UOH.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_bsai", instituteId:UOH.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_cyber", instituteId:UOH.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_mlt", instituteId:UOH.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:48000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_publichealth", instituteId:UOH.id, name:"BS Public Health", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:45000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_hnd", instituteId:UOH.id, name:"BS Human Nutrition & Dietetics", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:44000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_micro", instituteId:UOH.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:42000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_env", instituteId:UOH.id, name:"BS Environmental Sciences", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:40000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_forestry", instituteId:UOH.id, name:"BS Forestry & Wildlife", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:40000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_agri", instituteId:UOH.id, name:"B.Sc (Hons) Agriculture", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:40000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_foodsci", instituteId:UOH.id, name:"BS Food Science & Technology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:42000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_bba", instituteId:UOH.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:36000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_af", instituteId:UOH.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:36000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_psych", instituteId:UOH.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:34000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_econ", instituteId:UOH.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:33000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),
  program({id:"prog_uoh_llb", instituteId:UOH.id, name:"LLB (5 Years)", category:"General Sciences", minInter:50, groups:ALL_GROUPS, fee:50000, adm:11500, tests:["UoH Entry Test","LAT","NTS NAT"], years:5}),
  program({id:"prog_uoh_english", instituteId:UOH.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:31000, adm:11500, tests:["UoH Entry Test","NTS NAT"]}),

  // ── Abbottabad University of Science & Technology (AUST — Public) ───────────
  program({id:"prog_aust_pharmd", instituteId:AUST.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:95000, adm:11000, tests:["AUST Entry Test","NTS NAT"], years:5}),
  program({id:"prog_aust_bscs", instituteId:AUST.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:48000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_bsse", instituteId:AUST.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:50000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_mlt", instituteId:AUST.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:46000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_micro", instituteId:AUST.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:40000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_foodsci", instituteId:AUST.id, name:"BS Food Science & Technology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:41000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_zoo", instituteId:AUST.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:37000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_botany", instituteId:AUST.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:36000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_chem", instituteId:AUST.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:38000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_physics", instituteId:AUST.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:37000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_math", instituteId:AUST.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:35000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_geology", instituteId:AUST.id, name:"BS Earth Sciences / Geology", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:39000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_bba", instituteId:AUST.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:33000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_econ", instituteId:AUST.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:30000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_psych", instituteId:AUST.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_english", instituteId:AUST.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:29000, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_pakstudies", instituteId:AUST.id, name:"BS Pakistan Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:27500, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  program({id:"prog_aust_ir", instituteId:AUST.id, name:"BS International Relations", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28500, adm:11000, tests:["AUST Entry Test","NTS NAT"]}),
  // ── UEAS Swat (Public Applied Engineering & Tech) ──────────────────────────
  program({id:"prog_ueas_electrical", instituteId:UEAS_SWAT.id, name:"B.Sc Electrical Engineering (Power & Energy)", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:54000, adm:22000, tests:["ETEA"]}),
  program({id:"prog_ueas_mech_mfg", instituteId:UEAS_SWAT.id, name:"B.Sc Mechanical & Manufacturing Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:56000, adm:22000, tests:["ETEA"]}),
  program({id:"prog_ueas_industrial", instituteId:UEAS_SWAT.id, name:"B.Sc Industrial & Manufacturing Engineering", category:"Engineering", minInter:60, groups:PRE_ENGINEERING, fee:54000, adm:22000, tests:["ETEA"]}),
  program({id:"prog_ueas_bscs", instituteId:UEAS_SWAT.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:22000, tests:["NTS NAT","UEAS Entry Test"]}),
  program({id:"prog_ueas_bsai", instituteId:UEAS_SWAT.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:54000, adm:22000, tests:["NTS NAT","UEAS Entry Test"]}),
  program({id:"prog_ueas_cyber", instituteId:UEAS_SWAT.id, name:"BS Cyber Security", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:22000, tests:["NTS NAT","UEAS Entry Test"]}),
  program({id:"prog_ueas_ds", instituteId:UEAS_SWAT.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:22000, tests:["NTS NAT","UEAS Entry Test"]}),
  program({id:"prog_ueas_bsse", instituteId:UEAS_SWAT.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:52000, adm:22000, tests:["NTS NAT","UEAS Entry Test"]}),
  program({id:"prog_ueas_bioinfo", instituteId:UEAS_SWAT.id, name:"BS Bioinformatics", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:48500, adm:22000, tests:["NTS NAT","UEAS Entry Test"]}),

  // ── SBBU Sheringal (Upper Dir — Public) ────────────────────────────────────
  program({id:"prog_sbbu_pharmd", instituteId:SBBU.id, name:"Doctor of Pharmacy (Pharm-D)", category:"General Sciences", minInter:60, groups:PRE_MEDICAL, fee:82000, adm:11500, tests:["SBBU Entry Test","NTS NAT"], years:5}),
  program({id:"prog_sbbu_llb", instituteId:SBBU.id, name:"LLB (5 Years)", category:"General Sciences", minInter:50, groups:ALL_GROUPS, fee:42000, adm:11500, tests:["SBBU Entry Test","LAT","NTS NAT"], years:5}),
  program({id:"prog_sbbu_bscs", instituteId:SBBU.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:40000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_bsse", instituteId:SBBU.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:42000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_ds", instituteId:SBBU.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:42000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_forestry", instituteId:SBBU.id, name:"BS Forestry", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:38000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_agri", instituteId:SBBU.id, name:"B.Sc (Hons) Agriculture / Horticulture", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:36500, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_biotech", instituteId:SBBU.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:34000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_zoo", instituteId:SBBU.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:32000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_botany", instituteId:SBBU.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:32000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_chem", instituteId:SBBU.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:32000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_geology", instituteId:SBBU.id, name:"BS Geology", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:34000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_math", instituteId:SBBU.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:28500, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_bba", instituteId:SBBU.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:28000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_commerce", instituteId:SBBU.id, name:"BS Commerce", category:"Business", minInter:45, groups:ALL_GROUPS, fee:26000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_econ", instituteId:SBBU.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:25000, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_english", instituteId:SBBU.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:24500, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_islamic", instituteId:SBBU.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23500, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),
  program({id:"prog_sbbu_education", instituteId:SBBU.id, name:"BS Education / B.Ed", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23500, adm:11500, tests:["SBBU Entry Test","NTS NAT"]}),

  // ── University of Chitral (Public) ─────────────────────────────────────────
  program({id:"prog_uoch_bscs", instituteId:UOCH.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:33000, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_bsse", instituteId:UOCH.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:34500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_bba", instituteId:UOCH.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:25500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_tourism", instituteId:UOCH.id, name:"BS Tourism & Hospitality Management", category:"Business", minInter:45, groups:ALL_GROUPS, fee:26000, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_econ", instituteId:UOCH.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:24000, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_botany", instituteId:UOCH.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:29500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_zoo", instituteId:UOCH.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:29500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_chem", instituteId:UOCH.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:30000, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_physics", instituteId:UOCH.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:29000, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_math", instituteId:UOCH.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:27500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_english", instituteId:UOCH.id, name:"BS English Language & Literature", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_polsci", instituteId:UOCH.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_sociology", instituteId:UOCH.id, name:"BS Sociology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22000, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_urdu", instituteId:UOCH.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:21500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),
  program({id:"prog_uoch_education", instituteId:UOCH.id, name:"BS Education", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:21500, adm:9500, tests:["UoCh Entry Test","NTS NAT"]}),

  // ── University of Buner (Public) ───────────────────────────────────────────
  program({id:"prog_uob_bscs", instituteId:UOBUNER.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:33000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_bsse", instituteId:UOBUNER.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:34000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_bsai", instituteId:UOBUNER.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:35000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_bba", instituteId:UOBUNER.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:26000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_geology", instituteId:UOBUNER.id, name:"BS Geology", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:32000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_zoo", instituteId:UOBUNER.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:30000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_botany", instituteId:UOBUNER.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:30000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_chem", instituteId:UOBUNER.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:30500, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_physics", instituteId:UOBUNER.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:29000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_math", instituteId:UOBUNER.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:28000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_english", instituteId:UOBUNER.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:24000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_polsci", instituteId:UOBUNER.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_econ", instituteId:UOBUNER.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:23500, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_islamic", instituteId:UOBUNER.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),
  program({id:"prog_uob_pashto", instituteId:UOBUNER.id, name:"BS Pashto", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22000, adm:9500, tests:["UoB Entry Test","NTS NAT"]}),

  // ── University of Shangla (Public) ─────────────────────────────────────────
  program({id:"prog_uos_bscs", instituteId:UOSHANGLA.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:30000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_bsit", instituteId:UOSHANGLA.id, name:"BS Information Technology", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:29000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_bba", instituteId:UOSHANGLA.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:24000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_tourism", instituteId:UOSHANGLA.id, name:"BS Tourism & Hospitality", category:"Business", minInter:45, groups:ALL_GROUPS, fee:24000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_zoo", instituteId:UOSHANGLA.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:28000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_botany", instituteId:UOSHANGLA.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:28000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_chem", instituteId:UOSHANGLA.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:29000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_english", instituteId:UOSHANGLA.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_polsci", instituteId:UOSHANGLA.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:21000, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),
  program({id:"prog_uos_islamic", instituteId:UOSHANGLA.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:19500, adm:8500, tests:["UoS Shangla Entry Test","NTS NAT"]}),

  // ── FATA University (Public Merged Districts Flagship) ─────────────────────
  program({id:"prog_fata_bscs", instituteId:FATA_UNI.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:30000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_ds", instituteId:FATA_UNI.id, name:"BS Data Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:31000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_bba", instituteId:FATA_UNI.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:23500, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_commerce", instituteId:FATA_UNI.id, name:"BS Commerce", category:"Business", minInter:45, groups:ALL_GROUPS, fee:22000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_micro", instituteId:FATA_UNI.id, name:"BS Microbiology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:29000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_biotech", instituteId:FATA_UNI.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:29000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_zoo", instituteId:FATA_UNI.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:27000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_botany", instituteId:FATA_UNI.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:27000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_chem", instituteId:FATA_UNI.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:28000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_physics", instituteId:FATA_UNI.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:27000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_math", instituteId:FATA_UNI.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:25500, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_geology", instituteId:FATA_UNI.id, name:"BS Geology", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:29000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_polsci", instituteId:FATA_UNI.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:21000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_sociology", instituteId:FATA_UNI.id, name:"BS Sociology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:21000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_english", instituteId:FATA_UNI.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:21500, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),
  program({id:"prog_fata_education", instituteId:FATA_UNI.id, name:"BS Education", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:20000, adm:8500, tests:["FATA University Entry Test","NTS NAT"]}),

  // ── KKKUK Karak (Public) ───────────────────────────────────────────────────
  program({id:"prog_kkkuk_bscs", instituteId:KKKUK.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:36000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_bioinfo", instituteId:KKKUK.id, name:"BS Bioinformatics", category:"CS & IT", minInter:45, groups:BIO_GROUPS, fee:36000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_bsai", instituteId:KKKUK.id, name:"BS Artificial Intelligence", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:38000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_geology", instituteId:KKKUK.id, name:"BS Geology & Geophysics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:36000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_physics", instituteId:KKKUK.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:33000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_chem", instituteId:KKKUK.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:34000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_nano", instituteId:KKKUK.id, name:"BS Nanotechnology / Materials Science", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:36000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_botany", instituteId:KKKUK.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:31000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_zoo", instituteId:KKKUK.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:31000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_math", instituteId:KKKUK.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:31000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_bba", instituteId:KKKUK.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:29000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_lis", instituteId:KKKUK.id, name:"BS Library & Information Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:26000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_media", instituteId:KKKUK.id, name:"BS Communication & Media Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_english", instituteId:KKKUK.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:26000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_education", instituteId:KKKUK.id, name:"BS Education", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:24500, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),
  program({id:"prog_kkkuk_psych", instituteId:KKKUK.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:27000, adm:10500, tests:["KKKUK Entry Test","NTS NAT"]}),

  // ── University of Lakki Marwat (Public) ────────────────────────────────────
  program({id:"prog_ulm_bscs", instituteId:ULM.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:34000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_bsse", instituteId:ULM.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:35000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_mlt", instituteId:ULM.id, name:"BS Medical Lab Technology (MLT)", category:"General Sciences", minInter:50, groups:PRE_MEDICAL, fee:36000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_publichealth", instituteId:ULM.id, name:"BS Public Health", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:32000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_zoo", instituteId:ULM.id, name:"BS Zoology", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:30000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_botany", instituteId:ULM.id, name:"BS Botany", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:30000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_chem", instituteId:ULM.id, name:"BS Chemistry", category:"General Sciences", minInter:45, groups:["Pre-Medical","Pre-Engineering"], fee:31000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_physics", instituteId:ULM.id, name:"BS Physics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:30000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_math", instituteId:ULM.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:28500, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_bba", instituteId:ULM.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:26000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_polsci", instituteId:ULM.id, name:"BS Political Science", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_english", instituteId:ULM.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:23500, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_islamic", instituteId:ULM.id, name:"BS Islamic Studies", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),
  program({id:"prog_ulm_education", instituteId:ULM.id, name:"BS Education", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:22000, adm:9500, tests:["ULM Entry Test","NTS NAT"]}),

  // ── University of Agriculture D.I. Khan (Public) ───────────────────────────
  program({id:"prog_uad_agri", instituteId:UAD.id, name:"B.Sc (Hons) Agriculture (Agronomy, Horticulture, Soil Science)", category:"General Sciences", minInter:45, groups:AGRI_GROUPS, fee:32000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_dvm", instituteId:UAD.id, name:"Doctor of Veterinary Medicine (DVM)", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:58500, adm:11500, tests:["UAD Entry Test","NTS NAT"], years:5}),
  program({id:"prog_uad_forestry", instituteId:UAD.id, name:"BS Forestry & Range Management", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:31000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_foodsci", instituteId:UAD.id, name:"BS Food Science & Technology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:38000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_hnd", instituteId:UAD.id, name:"BS Human Nutrition & Dietetics", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:40000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_biotech", instituteId:UAD.id, name:"BS Biotechnology", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:40000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_animal", instituteId:UAD.id, name:"BS Animal Sciences", category:"General Sciences", minInter:45, groups:PRE_MEDICAL, fee:34000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_fisheries", instituteId:UAD.id, name:"BS Fisheries & Aquaculture", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:32000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_bscs", instituteId:UAD.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:42000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_bsit", instituteId:UAD.id, name:"BS Information Technology", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:40000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_agribiz", instituteId:UAD.id, name:"BBA Agribusiness", category:"Business", minInter:45, groups:ALL_GROUPS, fee:36000, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),
  program({id:"prog_uad_english", instituteId:UAD.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:28500, adm:11500, tests:["UAD Entry Test","NTS NAT"]}),

  // ── Northern University Nowshera (Private) ─────────────────────────────────
  program({id:"prog_northern_bscs", instituteId:NORTHERN.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:54000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_bsse", instituteId:NORTHERN.id, name:"BS Software Engineering", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:56000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_bba", instituteId:NORTHERN.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:42000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_commerce", instituteId:NORTHERN.id, name:"BS Commerce", category:"Business", minInter:45, groups:ALL_GROUPS, fee:40000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_math", instituteId:NORTHERN.id, name:"BS Mathematics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:38000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_env", instituteId:NORTHERN.id, name:"BS Environmental Sciences", category:"General Sciences", minInter:45, groups:BIO_GROUPS, fee:40000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_electronics", instituteId:NORTHERN.id, name:"BS Electronics", category:"General Sciences", minInter:45, groups:SCIENCE_GROUPS, fee:44000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_english", instituteId:NORTHERN.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:32000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_econ", instituteId:NORTHERN.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:34000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_urdu", instituteId:NORTHERN.id, name:"BS Urdu", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:29500, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),
  program({id:"prog_northern_bed", instituteId:NORTHERN.id, name:"B.Ed (Hons)", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:30000, adm:14000, tests:["Northern Entry Test","NTS NAT"]}),

  // ── Preston University Kohat (Private Chartered Campus) ────────────────────
  program({id:"prog_preston_bscs", instituteId:PRESTON_KOHAT.id, name:"BS Computer Science", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:58000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_bsit", instituteId:PRESTON_KOHAT.id, name:"BS Information Technology", category:"CS & IT", minInter:50, groups:SCIENCE_GROUPS, fee:54000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_bba", instituteId:PRESTON_KOHAT.id, name:"BBA (Hons)", category:"Business", minInter:45, groups:ALL_GROUPS, fee:48000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_af", instituteId:PRESTON_KOHAT.id, name:"BS Accounting & Finance", category:"Business", minInter:45, groups:ALL_GROUPS, fee:50000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_psych", instituteId:PRESTON_KOHAT.id, name:"BS Psychology", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:46000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_econ", instituteId:PRESTON_KOHAT.id, name:"BS Economics", category:"Business", minInter:45, groups:ALL_GROUPS, fee:44000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_ir", instituteId:PRESTON_KOHAT.id, name:"BS International Relations", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:45000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_english", instituteId:PRESTON_KOHAT.id, name:"BS English", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:44000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
  program({id:"prog_preston_bed", instituteId:PRESTON_KOHAT.id, name:"B.Ed (Hons)", category:"General Sciences", minInter:45, groups:ALL_GROUPS, fee:44000, adm:15000, tests:["Preston Entry Test","NTS NAT"]}),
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
  // SBBWUP Peshawar (Public, female-only)
  merit("prog_sbbwu_bscs", 2025, 2, 67.8),
  merit("prog_sbbwu_bsse", 2025, 2, 66.4),
  merit("prog_sbbwu_bsai", 2025, 2, 65.9),
  merit("prog_sbbwu_bioinfo", 2025, 2, 62.5),
  merit("prog_sbbwu_micro", 2025, 2, 63.2),
  merit("prog_sbbwu_biochem", 2025, 2, 62.8),
  merit("prog_sbbwu_biotech", 2025, 2, 64.1),
  merit("prog_sbbwu_chem", 2025, 2, 60.5),
  merit("prog_sbbwu_physics", 2025, 2, 59.8),
  merit("prog_sbbwu_math", 2025, 2, 58.6),
  merit("prog_sbbwu_stats", 2025, 2, 58.2),
  merit("prog_sbbwu_zoo", 2025, 2, 60.1),
  merit("prog_sbbwu_botany", 2025, 2, 59.4),
  merit("prog_sbbwu_bba", 2025, 2, 58.8),
  merit("prog_sbbwu_econ", 2025, 2, 56.5),
  merit("prog_sbbwu_psych", 2025, 2, 60.8),
  merit("prog_sbbwu_english", 2025, 2, 57.4),
  merit("prog_sbbwu_llb", 2025, 2, 64.5),
  merit("prog_sbbwu_finearts", 2025, 2, 55.0),
  merit("prog_sbbwu_polsci", 2025, 2, 55.8),
  merit("prog_sbbwu_islamic", 2025, 2, 54.5),
  merit("prog_sbbwu_urdu", 2025, 2, 54.0),

  // INU Peshawar (Private)
  merit("prog_inu_bscs", 2025, 2, 63.5),
  merit("prog_inu_bsse", 2025, 2, 62.8),
  merit("prog_inu_bsai", 2025, 2, 62.0),
  merit("prog_inu_cyber", 2025, 2, 61.5),
  merit("prog_inu_civil", 2025, 2, 66.0),
  merit("prog_inu_electrical", 2025, 2, 65.2),
  merit("prog_inu_civil_tech", 2025, 2, 58.0),
  merit("prog_inu_electrical_tech", 2025, 2, 57.5),
  merit("prog_inu_arch", 2025, 2, 60.0),
  merit("prog_inu_fashion", 2025, 2, 52.0),
  merit("prog_inu_bba", 2025, 2, 55.5),
  merit("prog_inu_af", 2025, 2, 56.0),
  merit("prog_inu_dpt", 2025, 2, 68.5),
  merit("prog_inu_mlt", 2025, 2, 62.0),
  merit("prog_inu_radiology", 2025, 2, 61.5),
  merit("prog_inu_anesthesia", 2025, 2, 60.5),
  merit("prog_inu_dental", 2025, 2, 60.0),
  merit("prog_inu_nursing", 2025, 2, 64.0),
  merit("prog_inu_micro", 2025, 2, 58.5),
  merit("prog_inu_english", 2025, 2, 52.0),

  // Abasyn Peshawar (Private)
  merit("prog_abasyn_pharmd", 2025, 2, 72.5),
  merit("prog_abasyn_dpt", 2025, 2, 69.0),
  merit("prog_abasyn_civil", 2025, 2, 65.5),
  merit("prog_abasyn_electrical", 2025, 2, 64.8),
  merit("prog_abasyn_bscs", 2025, 2, 62.5),
  merit("prog_abasyn_bsse", 2025, 2, 61.8),
  merit("prog_abasyn_bsai", 2025, 2, 61.5),
  merit("prog_abasyn_cyber", 2025, 2, 60.8),
  merit("prog_abasyn_mlt", 2025, 2, 61.0),
  merit("prog_abasyn_radiology", 2025, 2, 60.5),
  merit("prog_abasyn_micro", 2025, 2, 58.0),
  merit("prog_abasyn_biotech", 2025, 2, 59.0),
  merit("prog_abasyn_hnd", 2025, 2, 58.5),
  merit("prog_abasyn_bba", 2025, 2, 55.0),
  merit("prog_abasyn_af", 2025, 2, 55.5),
  merit("prog_abasyn_psych", 2025, 2, 54.0),
  merit("prog_abasyn_english", 2025, 2, 52.0),
  merit("prog_abasyn_bed", 2025, 2, 50.0),

  // Qurtuba University (Private)
  merit("prog_qurtuba_pharmd", 2025, 2, 70.5),
  merit("prog_qurtuba_bscs", 2025, 2, 60.5),
  merit("prog_qurtuba_bsse", 2025, 2, 59.8),
  merit("prog_qurtuba_bba", 2025, 2, 54.0),
  merit("prog_qurtuba_af", 2025, 2, 54.5),
  merit("prog_qurtuba_econ", 2025, 2, 52.5),
  merit("prog_qurtuba_english", 2025, 2, 51.0),
  merit("prog_qurtuba_ir", 2025, 2, 51.5),
  merit("prog_qurtuba_polsci", 2025, 2, 51.0),
  merit("prog_qurtuba_physics", 2025, 2, 55.0),
  merit("prog_qurtuba_chem", 2025, 2, 56.0),
  merit("prog_qurtuba_math", 2025, 2, 54.5),
  merit("prog_qurtuba_zoo", 2025, 2, 55.5),
  merit("prog_qurtuba_botany", 2025, 2, 54.8),
  merit("prog_qurtuba_islamic", 2025, 2, 50.0),
  merit("prog_qurtuba_llb", 2025, 2, 60.0),
  merit("prog_qurtuba_bed", 2025, 2, 50.0),

  // BKUC Charsadda (Public)
  merit("prog_bkuc_agri", 2025, 2, 60.5),
  merit("prog_bkuc_bscs", 2025, 2, 63.8),
  merit("prog_bkuc_bsse", 2025, 2, 62.5),
  merit("prog_bkuc_bsai", 2025, 2, 62.0),
  merit("prog_bkuc_bba", 2025, 2, 57.0),
  merit("prog_bkuc_econ", 2025, 2, 54.5),
  merit("prog_bkuc_biotech", 2025, 2, 60.0),
  merit("prog_bkuc_chem", 2025, 2, 57.5),
  merit("prog_bkuc_physics", 2025, 2, 56.8),
  merit("prog_bkuc_math", 2025, 2, 55.5),
  merit("prog_bkuc_botany", 2025, 2, 56.0),
  merit("prog_bkuc_zoo", 2025, 2, 56.5),
  merit("prog_bkuc_geology", 2025, 2, 58.0),
  merit("prog_bkuc_english", 2025, 2, 54.0),
  merit("prog_bkuc_sociology", 2025, 2, 52.0),
  merit("prog_bkuc_polsci", 2025, 2, 52.5),
  merit("prog_bkuc_pashto", 2025, 2, 50.0),
  merit("prog_bkuc_islamic", 2025, 2, 50.0),

  // UoT Nowshera (Public Technical)
  merit("prog_uot_civil_tech", 2025, 2, 60.0),
  merit("prog_uot_electrical_tech", 2025, 2, 59.5),
  merit("prog_uot_mech_tech", 2025, 2, 58.5),
  merit("prog_uot_electronics_tech", 2025, 2, 58.0),
  merit("prog_uot_info_tech", 2025, 2, 59.0),
  merit("prog_uot_bscs", 2025, 2, 61.5),
  merit("prog_uot_bsai", 2025, 2, 61.0),
  merit("prog_uot_cyber", 2025, 2, 60.5),

  // Gandhara University Peshawar (Private Allied Health)
  merit("prog_gandhara_pharmd", 2025, 2, 71.0),
  merit("prog_gandhara_dpt", 2025, 2, 68.0),
  merit("prog_gandhara_nursing", 2025, 2, 64.0),
  merit("prog_gandhara_mlt", 2025, 2, 60.5),
  merit("prog_gandhara_dental", 2025, 2, 59.5),
  merit("prog_gandhara_anesthesia", 2025, 2, 59.0),
  merit("prog_gandhara_radiology", 2025, 2, 60.0),
  merit("prog_gandhara_publichealth", 2025, 2, 58.0),
  // PAF-IAST Haripur
  merit("prog_pafiast_bsai", 2025, 2, 72.5), merit("prog_pafiast_bscs", 2025, 2, 71.8), merit("prog_pafiast_bsse", 2025, 2, 71.0), merit("prog_pafiast_cyber", 2025, 2, 70.5), merit("prog_pafiast_ds", 2025, 2, 71.2), merit("prog_pafiast_gamedev", 2025, 2, 66.0), merit("prog_pafiast_anim", 2025, 2, 64.0), merit("prog_pafiast_be_electrical", 2025, 2, 74.0), merit("prog_pafiast_be_chemical", 2025, 2, 72.0), merit("prog_pafiast_be_biomed", 2025, 2, 73.0), merit("prog_pafiast_mech_tech", 2025, 2, 62.0), merit("prog_pafiast_rail_tech", 2025, 2, 60.0), merit("prog_pafiast_biomed_sci", 2025, 2, 65.0), merit("prog_pafiast_biotech", 2025, 2, 64.5), merit("prog_pafiast_foodsci", 2025, 2, 63.5), merit("prog_pafiast_agribiz", 2025, 2, 60.0),
  // UET Mardan
  merit("prog_uetm_softeng", 2025, 2, 72.8), merit("prog_uetm_electrical", 2025, 2, 70.5), merit("prog_uetm_telecom", 2025, 2, 68.5), merit("prog_uetm_civil", 2025, 2, 71.0), merit("prog_uetm_mechanical", 2025, 2, 69.0), merit("prog_uetm_bscs", 2025, 2, 68.0), merit("prog_uetm_bsai", 2025, 2, 67.5), merit("prog_uetm_cyber", 2025, 2, 66.5), merit("prog_uetm_ds", 2025, 2, 67.0), merit("prog_uetm_english", 2025, 2, 55.0),
  // WUM Mardan (Female)
  merit("prog_wum_bscs", 2025, 2, 64.5), merit("prog_wum_bsse", 2025, 2, 63.8), merit("prog_wum_micro", 2025, 2, 62.0), merit("prog_wum_biotech", 2025, 2, 62.5), merit("prog_wum_zoo", 2025, 2, 58.0), merit("prog_wum_botany", 2025, 2, 57.5), merit("prog_wum_chem", 2025, 2, 59.0), merit("prog_wum_physics", 2025, 2, 58.5), merit("prog_wum_math", 2025, 2, 57.0), merit("prog_wum_hnd", 2025, 2, 61.0), merit("prog_wum_psych", 2025, 2, 59.5), merit("prog_wum_bba", 2025, 2, 56.0), merit("prog_wum_econ", 2025, 2, 54.0), merit("prog_wum_english", 2025, 2, 55.0), merit("prog_wum_polsci", 2025, 2, 53.0), merit("prog_wum_islamic", 2025, 2, 52.0), merit("prog_wum_urdu", 2025, 2, 52.0),
  // UoS Swabi
  merit("prog_uoswabi_pharmd", 2025, 2, 74.0), merit("prog_uoswabi_agri", 2025, 2, 60.0), merit("prog_uoswabi_dvm", 2025, 2, 62.0), merit("prog_uoswabi_bscs", 2025, 2, 64.0), merit("prog_uoswabi_bsse", 2025, 2, 63.0), merit("prog_uoswabi_bsai", 2025, 2, 63.5), merit("prog_uoswabi_bba", 2025, 2, 56.0), merit("prog_uoswabi_commerce", 2025, 2, 54.0), merit("prog_uoswabi_econ", 2025, 2, 53.0), merit("prog_uoswabi_biotech", 2025, 2, 60.5), merit("prog_uoswabi_micro", 2025, 2, 60.0), merit("prog_uoswabi_chem", 2025, 2, 57.0), merit("prog_uoswabi_physics", 2025, 2, 56.0), merit("prog_uoswabi_math", 2025, 2, 55.0), merit("prog_uoswabi_botany", 2025, 2, 55.5), merit("prog_uoswabi_zoo", 2025, 2, 56.0), merit("prog_uoswabi_geology", 2025, 2, 58.0), merit("prog_uoswabi_llb", 2025, 2, 62.0), merit("prog_uoswabi_english", 2025, 2, 53.0), merit("prog_uoswabi_sociology", 2025, 2, 51.0), merit("prog_uoswabi_pcs", 2025, 2, 51.0),
  // WUS Swabi (Female)
  merit("prog_wus_bscs", 2025, 2, 62.0), merit("prog_wus_zoo", 2025, 2, 57.0), merit("prog_wus_botany", 2025, 2, 56.5), merit("prog_wus_chem", 2025, 2, 58.0), merit("prog_wus_physics", 2025, 2, 56.0), merit("prog_wus_math", 2025, 2, 55.0), merit("prog_wus_stats", 2025, 2, 54.5), merit("prog_wus_psych", 2025, 2, 58.5), merit("prog_wus_english", 2025, 2, 54.0), merit("prog_wus_econ", 2025, 2, 53.0), merit("prog_wus_polsci", 2025, 2, 52.0), merit("prog_wus_urdu", 2025, 2, 50.0), merit("prog_wus_islamic", 2025, 2, 50.0), merit("prog_wus_finearts", 2025, 2, 51.0),
  // Hazara University Mansehra
  merit("prog_hu_pharmd", 2025, 2, 75.0), merit("prog_hu_bscs", 2025, 2, 65.0), merit("prog_hu_bsse", 2025, 2, 64.0), merit("prog_hu_bsai", 2025, 2, 64.5), merit("prog_hu_bsit", 2025, 2, 62.0), merit("prog_hu_telecom", 2025, 2, 60.0), merit("prog_hu_llb", 2025, 2, 63.0), merit("prog_hu_bba", 2025, 2, 56.0), merit("prog_hu_af", 2025, 2, 56.5), merit("prog_hu_tourism", 2025, 2, 54.0), merit("prog_hu_micro", 2025, 2, 61.0), merit("prog_hu_biotech", 2025, 2, 61.5), merit("prog_hu_biochem", 2025, 2, 60.5), merit("prog_hu_genetics", 2025, 2, 60.0), merit("prog_hu_chem", 2025, 2, 58.0), merit("prog_hu_physics", 2025, 2, 57.0), merit("prog_hu_math", 2025, 2, 56.0), merit("prog_hu_zoo", 2025, 2, 57.5), merit("prog_hu_botany", 2025, 2, 57.0), merit("prog_hu_agri", 2025, 2, 58.5), merit("prog_hu_psych", 2025, 2, 57.0), merit("prog_hu_english", 2025, 2, 55.0), merit("prog_hu_archaeology", 2025, 2, 52.0), merit("prog_hu_education", 2025, 2, 51.0),
  // UoH Haripur
  merit("prog_uoh_bscs", 2025, 2, 64.5), merit("prog_uoh_bsse", 2025, 2, 63.5), merit("prog_uoh_bsai", 2025, 2, 64.0), merit("prog_uoh_cyber", 2025, 2, 63.0), merit("prog_uoh_mlt", 2025, 2, 62.0), merit("prog_uoh_publichealth", 2025, 2, 60.0), merit("prog_uoh_hnd", 2025, 2, 60.5), merit("prog_uoh_micro", 2025, 2, 59.5), merit("prog_uoh_env", 2025, 2, 57.0), merit("prog_uoh_forestry", 2025, 2, 56.5), merit("prog_uoh_agri", 2025, 2, 58.0), merit("prog_uoh_foodsci", 2025, 2, 59.0), merit("prog_uoh_bba", 2025, 2, 55.5), merit("prog_uoh_af", 2025, 2, 56.0), merit("prog_uoh_psych", 2025, 2, 56.5), merit("prog_uoh_econ", 2025, 2, 54.0), merit("prog_uoh_llb", 2025, 2, 62.5), merit("prog_uoh_english", 2025, 2, 53.0),
  // AUST Abbottabad
  merit("prog_aust_pharmd", 2025, 2, 73.5), merit("prog_aust_bscs", 2025, 2, 63.0), merit("prog_aust_bsse", 2025, 2, 62.5), merit("prog_aust_mlt", 2025, 2, 61.0), merit("prog_aust_micro", 2025, 2, 59.0), merit("prog_aust_foodsci", 2025, 2, 58.5), merit("prog_aust_zoo", 2025, 2, 56.0), merit("prog_aust_botany", 2025, 2, 55.5), merit("prog_aust_chem", 2025, 2, 57.0), merit("prog_aust_physics", 2025, 2, 56.0), merit("prog_aust_math", 2025, 2, 55.0), merit("prog_aust_geology", 2025, 2, 57.5), merit("prog_aust_bba", 2025, 2, 54.5), merit("prog_aust_econ", 2025, 2, 53.0), merit("prog_aust_psych", 2025, 2, 55.5), merit("prog_aust_english", 2025, 2, 52.5), merit("prog_aust_pakstudies", 2025, 2, 51.0), merit("prog_aust_ir", 2025, 2, 52.0),
  // UEAS Swat
  merit("prog_ueas_electrical", 2025, 2, 68.5), merit("prog_ueas_mech_mfg", 2025, 2, 66.0), merit("prog_ueas_industrial", 2025, 2, 65.0), merit("prog_ueas_bscs", 2025, 2, 64.0), merit("prog_ueas_bsai", 2025, 2, 64.5), merit("prog_ueas_cyber", 2025, 2, 63.5), merit("prog_ueas_ds", 2025, 2, 63.0), merit("prog_ueas_bsse", 2025, 2, 63.5), merit("prog_ueas_bioinfo", 2025, 2, 60.0),
  // SBBU Sheringal
  merit("prog_sbbu_pharmd", 2025, 2, 72.0), merit("prog_sbbu_llb", 2025, 2, 60.0), merit("prog_sbbu_bscs", 2025, 2, 61.0), merit("prog_sbbu_bsse", 2025, 2, 60.5), merit("prog_sbbu_ds", 2025, 2, 60.0), merit("prog_sbbu_forestry", 2025, 2, 58.0), merit("prog_sbbu_agri", 2025, 2, 57.0), merit("prog_sbbu_biotech", 2025, 2, 58.5), merit("prog_sbbu_zoo", 2025, 2, 56.0), merit("prog_sbbu_botany", 2025, 2, 55.5), merit("prog_sbbu_chem", 2025, 2, 56.5), merit("prog_sbbu_geology", 2025, 2, 57.5), merit("prog_sbbu_math", 2025, 2, 54.0), merit("prog_sbbu_bba", 2025, 2, 53.0), merit("prog_sbbu_commerce", 2025, 2, 52.0), merit("prog_sbbu_econ", 2025, 2, 52.0), merit("prog_sbbu_english", 2025, 2, 52.5), merit("prog_sbbu_islamic", 2025, 2, 50.0), merit("prog_sbbu_education", 2025, 2, 50.0),
  // UoChitral
  merit("prog_uoch_bscs", 2025, 2, 60.0), merit("prog_uoch_bsse", 2025, 2, 59.5), merit("prog_uoch_bba", 2025, 2, 54.0), merit("prog_uoch_tourism", 2025, 2, 53.0), merit("prog_uoch_econ", 2025, 2, 52.0), merit("prog_uoch_botany", 2025, 2, 55.0), merit("prog_uoch_zoo", 2025, 2, 55.5), merit("prog_uoch_chem", 2025, 2, 56.0), merit("prog_uoch_physics", 2025, 2, 54.5), merit("prog_uoch_math", 2025, 2, 53.5), merit("prog_uoch_english", 2025, 2, 52.0), merit("prog_uoch_polsci", 2025, 2, 51.0), merit("prog_uoch_sociology", 2025, 2, 50.5), merit("prog_uoch_urdu", 2025, 2, 50.0), merit("prog_uoch_education", 2025, 2, 50.0),
  // UoBuner
  merit("prog_uob_bscs", 2025, 2, 60.5), merit("prog_uob_bsse", 2025, 2, 60.0), merit("prog_uob_bsai", 2025, 2, 60.0), merit("prog_uob_bba", 2025, 2, 53.5), merit("prog_uob_geology", 2025, 2, 56.0), merit("prog_uob_zoo", 2025, 2, 55.0), merit("prog_uob_botany", 2025, 2, 54.5), merit("prog_uob_chem", 2025, 2, 55.5), merit("prog_uob_physics", 2025, 2, 54.0), merit("prog_uob_math", 2025, 2, 53.0), merit("prog_uob_english", 2025, 2, 52.0), merit("prog_uob_polsci", 2025, 2, 51.0), merit("prog_uob_econ", 2025, 2, 51.5), merit("prog_uob_islamic", 2025, 2, 50.0), merit("prog_uob_pashto", 2025, 2, 50.0),
  // UoShangla
  merit("prog_uos_bscs", 2025, 2, 58.0), merit("prog_uos_bsit", 2025, 2, 56.5), merit("prog_uos_bba", 2025, 2, 52.0), merit("prog_uos_tourism", 2025, 2, 52.0), merit("prog_uos_zoo", 2025, 2, 54.0), merit("prog_uos_botany", 2025, 2, 53.5), merit("prog_uos_chem", 2025, 2, 54.5), merit("prog_uos_english", 2025, 2, 51.0), merit("prog_uos_polsci", 2025, 2, 50.5), merit("prog_uos_islamic", 2025, 2, 50.0),
  // FATA University
  merit("prog_fata_bscs", 2025, 2, 59.0), merit("prog_fata_ds", 2025, 2, 59.5), merit("prog_fata_bba", 2025, 2, 52.0), merit("prog_fata_commerce", 2025, 2, 51.0), merit("prog_fata_micro", 2025, 2, 56.0), merit("prog_fata_biotech", 2025, 2, 56.5), merit("prog_fata_zoo", 2025, 2, 54.0), merit("prog_fata_botany", 2025, 2, 53.5), merit("prog_fata_chem", 2025, 2, 55.0), merit("prog_fata_physics", 2025, 2, 54.0), merit("prog_fata_math", 2025, 2, 53.0), merit("prog_fata_geology", 2025, 2, 55.5), merit("prog_fata_polsci", 2025, 2, 50.5), merit("prog_fata_sociology", 2025, 2, 50.0), merit("prog_fata_english", 2025, 2, 51.0), merit("prog_fata_education", 2025, 2, 50.0),
  // KKKUK Karak
  merit("prog_kkkuk_bscs", 2025, 2, 61.0), merit("prog_kkkuk_bioinfo", 2025, 2, 58.0), merit("prog_kkkuk_bsai", 2025, 2, 61.5), merit("prog_kkkuk_geology", 2025, 2, 59.0), merit("prog_kkkuk_physics", 2025, 2, 55.5), merit("prog_kkkuk_chem", 2025, 2, 56.5), merit("prog_kkkuk_nano", 2025, 2, 58.0), merit("prog_kkkuk_botany", 2025, 2, 54.0), merit("prog_kkkuk_zoo", 2025, 2, 54.5), merit("prog_kkkuk_math", 2025, 2, 54.0), merit("prog_kkkuk_bba", 2025, 2, 53.0), merit("prog_kkkuk_lis", 2025, 2, 50.5), merit("prog_kkkuk_media", 2025, 2, 52.0), merit("prog_kkkuk_english", 2025, 2, 52.0), merit("prog_kkkuk_education", 2025, 2, 50.0), merit("prog_kkkuk_psych", 2025, 2, 53.5),
  // ULM Lakki Marwat
  merit("prog_ulm_bscs", 2025, 2, 59.0), merit("prog_ulm_bsse", 2025, 2, 58.5), merit("prog_ulm_mlt", 2025, 2, 58.0), merit("prog_ulm_publichealth", 2025, 2, 56.0), merit("prog_ulm_zoo", 2025, 2, 54.0), merit("prog_ulm_botany", 2025, 2, 53.5), merit("prog_ulm_chem", 2025, 2, 55.0), merit("prog_ulm_physics", 2025, 2, 54.0), merit("prog_ulm_math", 2025, 2, 53.0), merit("prog_ulm_bba", 2025, 2, 52.0), merit("prog_ulm_polsci", 2025, 2, 50.5), merit("prog_ulm_english", 2025, 2, 51.0), merit("prog_ulm_islamic", 2025, 2, 50.0), merit("prog_ulm_education", 2025, 2, 50.0),
  // UAD D.I. Khan
  merit("prog_uad_agri", 2025, 2, 57.0), merit("prog_uad_dvm", 2025, 2, 64.0), merit("prog_uad_forestry", 2025, 2, 55.0), merit("prog_uad_foodsci", 2025, 2, 58.0), merit("prog_uad_hnd", 2025, 2, 59.0), merit("prog_uad_biotech", 2025, 2, 59.5), merit("prog_uad_animal", 2025, 2, 56.0), merit("prog_uad_fisheries", 2025, 2, 54.0), merit("prog_uad_bscs", 2025, 2, 60.0), merit("prog_uad_bsit", 2025, 2, 58.5), merit("prog_uad_agribiz", 2025, 2, 54.0), merit("prog_uad_english", 2025, 2, 51.0),
  // Northern University Nowshera
  merit("prog_northern_bscs", 2025, 2, 58.0), merit("prog_northern_bsse", 2025, 2, 57.5), merit("prog_northern_bba", 2025, 2, 52.0), merit("prog_northern_commerce", 2025, 2, 51.0), merit("prog_northern_math", 2025, 2, 52.5), merit("prog_northern_env", 2025, 2, 53.0), merit("prog_northern_electronics", 2025, 2, 54.0), merit("prog_northern_english", 2025, 2, 50.5), merit("prog_northern_econ", 2025, 2, 51.0), merit("prog_northern_urdu", 2025, 2, 50.0), merit("prog_northern_bed", 2025, 2, 50.0),
  // Preston University Kohat
  merit("prog_preston_bscs", 2025, 2, 57.0), merit("prog_preston_bsit", 2025, 2, 56.0), merit("prog_preston_bba", 2025, 2, 52.0), merit("prog_preston_af", 2025, 2, 52.5), merit("prog_preston_psych", 2025, 2, 53.0), merit("prog_preston_econ", 2025, 2, 51.0), merit("prog_preston_ir", 2025, 2, 51.5), merit("prog_preston_english", 2025, 2, 50.5), merit("prog_preston_bed", 2025, 2, 50.0),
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
  // SBBWUP Peshawar (Public, female-only)
  ehsaas(SBBWUP.id),
  publicQuotaAid(SBBWUP.id),
  topPositionAward(SBBWUP.id, "SBBWUP"),

  // Iqra National University Peshawar (Private)
  scholarship("sch_inu_merit_85", INU.id, "INU Merit Scholarship — 50% Tuition Waiver", 85, 50, "Automatic tuition waiver for 85%+ in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_inu_merit_75", INU.id, "INU Merit Award — 25% Tuition Waiver", 75, 25, "Automatic tuition waiver for 75.00%–84.99% in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_inu_need", INU.id, "INU Need-Based Financial Aid — Scrutiny Required", 60, 40, "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.", "ANY", false),

  // Abasyn University Peshawar (Private)
  scholarship("sch_abasyn_merit_85", ABASYN.id, "Abasyn Merit Scholarship — 50% Tuition Waiver", 85, 50, "Automatic tuition waiver for 85%+ in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_abasyn_merit_75", ABASYN.id, "Abasyn Merit Award — 25% Tuition Waiver", 75, 25, "Automatic tuition waiver for 75.00%–84.99% in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_abasyn_need", ABASYN.id, "Abasyn Need-Based Financial Aid — Scrutiny Required", 60, 40, "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.", "ANY", false),

  // Qurtuba University (Private)
  scholarship("sch_qurtuba_merit_85", QURTUBA.id, "Qurtuba Merit Scholarship — 50% Tuition Waiver", 85, 50, "Automatic tuition waiver for 85%+ in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_qurtuba_merit_75", QURTUBA.id, "Qurtuba Merit Award — 25% Tuition Waiver", 75, 25, "Automatic tuition waiver for 75.00%–84.99% in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_qurtuba_need", QURTUBA.id, "Qurtuba Need-Based Financial Aid — Scrutiny Required", 60, 40, "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.", "ANY", false),

  // BKUC Charsadda (Public)
  ehsaas(BKUC.id),
  publicQuotaAid(BKUC.id),
  topPositionAward(BKUC.id, "BKUC"),

  // UoT Nowshera (Public)
  ehsaas(UOT_Nowshera.id),
  publicQuotaAid(UOT_Nowshera.id),
  topPositionAward(UOT_Nowshera.id, "UoT Nowshera"),

  // Gandhara University Peshawar (Private)
  scholarship("sch_gandhara_merit_85", GANDHARA.id, "Gandhara Merit Scholarship — 25% Tuition Waiver", 85, 25, "Automatic tuition waiver for 85%+ in Intermediate; tuition fee only (allied health programs).", "ANY", true),
  scholarship("sch_gandhara_merit_75", GANDHARA.id, "Gandhara Merit Award — 15% Tuition Waiver", 75, 15, "Automatic tuition waiver for 75.00%–84.99% in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_gandhara_need", GANDHARA.id, "Gandhara Need-Based Financial Aid — Scrutiny Required", 60, 30, "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.", "ANY", false),
  // PAF-IAST Haripur (Public)
  ehsaas(PAF_IAST.id), publicQuotaAid(PAF_IAST.id), topPositionAward(PAF_IAST.id, "PAF-IAST"),
  // UET Mardan (Public)
  ehsaas(UET_MARDAN.id), publicQuotaAid(UET_MARDAN.id), topPositionAward(UET_MARDAN.id, "UET Mardan"),
  // Women University Mardan (Public, female-only)
  ehsaas(WUM.id), publicQuotaAid(WUM.id), topPositionAward(WUM.id, "WUM"),
  // University of Swabi (Public)
  ehsaas(UOSWABI.id), publicQuotaAid(UOSWABI.id), topPositionAward(UOSWABI.id, "UoS Swabi"),
  // Women University Swabi (Public, female-only)
  ehsaas(WUS.id), publicQuotaAid(WUS.id), topPositionAward(WUS.id, "WUS"),
  // Hazara University Mansehra (Public)
  ehsaas(HAZARA_UNI.id), publicQuotaAid(HAZARA_UNI.id), topPositionAward(HAZARA_UNI.id, "Hazara University"),
  // University of Haripur (Public)
  ehsaas(UOH.id), publicQuotaAid(UOH.id), topPositionAward(UOH.id, "UoH"),
  // AUST Abbottabad (Public)
  ehsaas(AUST.id), publicQuotaAid(AUST.id), topPositionAward(AUST.id, "AUST"),
  // UEAS Swat (Public)
  ehsaas(UEAS_SWAT.id), publicQuotaAid(UEAS_SWAT.id), topPositionAward(UEAS_SWAT.id, "UEAS Swat"),
  // SBBU Sheringal (Public)
  ehsaas(SBBU.id), publicQuotaAid(SBBU.id), topPositionAward(SBBU.id, "SBBU"),
  // University of Chitral (Public)
  ehsaas(UOCH.id), publicQuotaAid(UOCH.id), topPositionAward(UOCH.id, "UoChitral"),
  // University of Buner (Public)
  ehsaas(UOBUNER.id), publicQuotaAid(UOBUNER.id), topPositionAward(UOBUNER.id, "UoBuner"),
  // University of Shangla (Public)
  ehsaas(UOSHANGLA.id), publicQuotaAid(UOSHANGLA.id), topPositionAward(UOSHANGLA.id, "UoShangla"),
  // FATA University (Public Merged Districts)
  ehsaas(FATA_UNI.id), publicQuotaAid(FATA_UNI.id), topPositionAward(FATA_UNI.id, "FATA University"),
  scholarship("sch_fata_merged_district", FATA_UNI.id, "HEC / Merged Districts (Ex-FATA) Scholarship Support — Domicile Verified", 50, 50, "Need / Quota Verified (Not Automatic Fee Deduction). Priority support for Ex-FATA / merged districts domicile holders via HEC and university committees.", "ANY", false),
  // KKKUK Karak (Public)
  ehsaas(KKKUK.id), publicQuotaAid(KKKUK.id), topPositionAward(KKKUK.id, "KKKUK"),
  // ULM Lakki Marwat (Public)
  ehsaas(ULM.id), publicQuotaAid(ULM.id), topPositionAward(ULM.id, "ULM"),
  // UAD D.I. Khan (Public)
  ehsaas(UAD.id), publicQuotaAid(UAD.id), topPositionAward(UAD.id, "UAD D.I. Khan"),
  // Northern University Nowshera (Private)
  scholarship("sch_northern_merit_85", NORTHERN.id, "Northern Merit Scholarship — 25% Tuition Waiver", 85, 25, "Automatic tuition waiver for 85%+ in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_northern_merit_75", NORTHERN.id, "Northern Merit Award — 15% Tuition Waiver", 75, 15, "Automatic tuition waiver for 75.00%–84.99% in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_northern_need", NORTHERN.id, "Northern Need-Based Financial Aid — Scrutiny Required", 60, 30, "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.", "ANY", false),
  // Preston University Kohat (Private)
  scholarship("sch_preston_merit_85", PRESTON_KOHAT.id, "Preston Merit Scholarship — 25% Tuition Waiver", 85, 25, "Automatic tuition waiver for 85%+ in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_preston_merit_75", PRESTON_KOHAT.id, "Preston Merit Award — 15% Tuition Waiver", 75, 15, "Automatic tuition waiver for 75.00%–84.99% in Intermediate; tuition fee only.", "ANY", true),
  scholarship("sch_preston_need", PRESTON_KOHAT.id, "Preston Need-Based Financial Aid — Scrutiny Required", 60, 30, "Need / Quota Verified (Not Automatic Fee Deduction). Requires verified income documents and committee approval.", "ANY", false),
];
