export interface CampusCoordinate {
  slug: string;
  lat: number;
  lng: number;
  address: string;
  transitNote: string;
  areaLabel: string;
}

/**
 * Canonical campus-level coordinates for KPK institutes.
 * Keys are institute/college slugs used across the app (BS universities, HED BS colleges, FSc colleges).
 * Coordinates are campus-level (not generic city centers).
 */
export const CAMPUS_COORDINATES: Record<string, CampusCoordinate> = {
  // ── Peshawar University Road / Cantt / City Hub ───────────────────────────
  "university-of-peshawar": { slug: "university-of-peshawar", lat: 34.0086, lng: 71.4878, address: "University Campus, University Road, Peshawar", transitNote: "Near University of Peshawar BRT Station (University Road corridor)", areaLabel: "Peshawar University Road" },
  "islamia-college-university-peshawar": { slug: "islamia-college-university-peshawar", lat: 34.0016, lng: 71.4774, address: "Grand Trunk / University Road, Peshawar", transitNote: "Near Islamia College BRT Station", areaLabel: "Peshawar University Road" },
  "islamia-college-peshawar-intermediate": { slug: "islamia-college-peshawar-intermediate", lat: 34.0016, lng: 71.4774, address: "Grand Trunk / University Road, Peshawar", transitNote: "Near Islamia College BRT Station", areaLabel: "Peshawar University Road" },
  "jinnah-college-for-women-peshawar": { slug: "jinnah-college-for-women-peshawar", lat: 34.0086, lng: 71.4878, address: "University of Peshawar Campus, University Road, Peshawar", transitNote: "Near University of Peshawar BRT Station", areaLabel: "Peshawar University Road" },
  "uet-peshawar": { slug: "uet-peshawar", lat: 34.0064, lng: 71.4852, address: "Main University Campus, University Road, Peshawar", transitNote: "University Road / UET campus access", areaLabel: "Peshawar University Road" },
  "agriculture-university-peshawar": { slug: "agriculture-university-peshawar", lat: 34.0205, lng: 71.4815, address: "Agricultural University Road, near Forest Bazaar, Peshawar", transitNote: "University Road / Forest Bazaar access", areaLabel: "Peshawar University Road" },
  "shaheed-benazir-bhutto-women-university-peshawar": { slug: "shaheed-benazir-bhutto-women-university-peshawar", lat: 34.0342, lng: 71.5645, address: "Landay Sarak, Larama / Charsadda Road, Peshawar", transitNote: "Charsadda Road / Larama campus access", areaLabel: "Peshawar City" },
  "edwardes-college-peshawar": { slug: "edwardes-college-peshawar", lat: 34.0102, lng: 71.5441, address: "The Mall Road, Peshawar Cantt, Peshawar", transitNote: "Near Saddar / Mall Road (BRT access via Saddar)", areaLabel: "Peshawar Cantt" },
  "government-college-peshawar": { slug: "government-college-peshawar", lat: 34.0094, lng: 71.5762, address: "Shahi Bagh / Faqirabad Road, Peshawar", transitNote: "Faqirabad / Shahi Bagh access", areaLabel: "Peshawar City" },
  "government-college-peshawar-fsc": { slug: "government-college-peshawar-fsc", lat: 34.0094, lng: 71.5762, address: "Shahi Bagh / Faqirabad Road, Peshawar", transitNote: "Faqirabad / Shahi Bagh access", areaLabel: "Peshawar City" },
  "frontier-college-for-women-peshawar": { slug: "frontier-college-for-women-peshawar", lat: 34.0138, lng: 71.5624, address: "Fort Road / Hashtnagri, Peshawar City", transitNote: "Hashtnagri / Fort Road access", areaLabel: "Peshawar City" },
  "frontier-college-for-women-peshawar-fsc": { slug: "frontier-college-for-women-peshawar-fsc", lat: 34.0138, lng: 71.5624, address: "Fort Road / Hashtnagri, Peshawar City", transitNote: "Hashtnagri / Fort Road access", areaLabel: "Peshawar City" },
  "gcms-peshawar": { slug: "gcms-peshawar", lat: 34.0055, lng: 71.5680, address: "Abdara Road / Faqirabad area, Peshawar", transitNote: "Near Faqirabad / GT Road corridor", areaLabel: "Peshawar City" },
  "government-college-of-management-sciences-peshawar": { slug: "government-college-of-management-sciences-peshawar", lat: 34.0055, lng: 71.5680, address: "Abdara Road / Faqirabad area, Peshawar", transitNote: "Near Faqirabad / GT Road corridor", areaLabel: "Peshawar City" },
  "city-university-peshawar": { slug: "city-university-peshawar", lat: 34.0156, lng: 71.6130, address: "Dalazak Road, Peshawar", transitNote: "Dalazak Road campus access", areaLabel: "Peshawar City" },
  "sarhad-university-peshawar": { slug: "sarhad-university-peshawar", lat: 33.9721, lng: 71.5310, address: "Landi Akhun Ahmad, Ring Road, Peshawar", transitNote: "Ring Road access (southern Peshawar)", areaLabel: "Peshawar Ring Road" },
  "abasyn-university-peshawar": { slug: "abasyn-university-peshawar", lat: 33.9754, lng: 71.5468, address: "Ring Road, Patang Chowk, Peshawar", transitNote: "Ring Road / Patang Chowk access", areaLabel: "Peshawar Ring Road" },
  "gandhara-university-peshawar": { slug: "gandhara-university-peshawar", lat: 33.9965, lng: 71.4935, address: "Canal Road, University Town, Peshawar", transitNote: "University Town / Canal Road access", areaLabel: "Peshawar University Town" },

  // ── Peshawar Hayatabad Township Hub ───────────────────────────────────────
  "cecos-university-peshawar": { slug: "cecos-university-peshawar", lat: 33.9723, lng: 71.4285, address: "Sector F-5, Phase 6, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 6 (BRT feeder access)", areaLabel: "Hayatabad" },
  "imsciences-peshawar": { slug: "imsciences-peshawar", lat: 33.9598, lng: 71.4182, address: "1-A, Sector E-5, Phase 7, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 7 campus", areaLabel: "Hayatabad" },
  "fast-nuces-peshawar": { slug: "fast-nuces-peshawar", lat: 33.9912, lng: 71.4398, address: "160 Industrial Estate, Jamrud Road / Phase 1, Hayatabad, Peshawar", transitNote: "Jamrud Road / Hayatabad Industrial Estate access", areaLabel: "Hayatabad" },
  "khyber-medical-university": { slug: "khyber-medical-university", lat: 33.9814, lng: 71.4310, address: "Phase 5, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 5 (KMU campus)", areaLabel: "Hayatabad" },
  "gpgc-hayatabad": { slug: "gpgc-hayatabad", lat: 33.9762, lng: 71.4295, address: "Sector E-2 / Phase 6-7 corridor, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 6/7 corridor", areaLabel: "Hayatabad" },
  "gpgc-hayatabad-fsc": { slug: "gpgc-hayatabad-fsc", lat: 33.9762, lng: 71.4295, address: "Sector E-2 / Phase 6-7 corridor, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 6/7 corridor", areaLabel: "Hayatabad" },
  "iqra-national-university-peshawar": { slug: "iqra-national-university-peshawar", lat: 33.9875, lng: 71.4512, address: "Phase 2, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 2 campus", areaLabel: "Hayatabad" },
  "qurtuba-university-peshawar": { slug: "qurtuba-university-peshawar", lat: 33.9840, lng: 71.4460, address: "K-1, Phase 3, Hayatabad, Peshawar", transitNote: "Hayatabad Phase 3 campus", areaLabel: "Hayatabad" },

  // Private FSc Peshawar flagships
  "peshawar-model-degree-colleges-pmdc": { slug: "peshawar-model-degree-colleges-pmdc", lat: 34.0108, lng: 71.6025, address: "Dalazak Road, Peshawar (PMDC Boys/Girls flagship campuses)", transitNote: "Dalazak Road campus cluster", areaLabel: "Peshawar Dalazak Road" },
  "hadaf-group-of-colleges-pgc": { slug: "hadaf-group-of-colleges-pgc", lat: 34.0028, lng: 71.5020, address: "University Road, Peshawar (Hadaf flagship campus)", transitNote: "University Road corridor", areaLabel: "Peshawar University Road" },
  "the-peace-group-of-colleges": { slug: "the-peace-group-of-colleges", lat: 33.9855, lng: 71.4555, address: "Hayatabad, Peshawar (Peace flagship campus)", transitNote: "Hayatabad access", areaLabel: "Hayatabad" },
  "muslim-educational-complex-mec-peshawar": { slug: "muslim-educational-complex-mec-peshawar", lat: 34.0060, lng: 71.5350, address: "University Road / Warsak Road corridor, Peshawar", transitNote: "University Road / Warsak Road access", areaLabel: "Peshawar University Road" },
  "concordia-colleges-kpk": { slug: "concordia-colleges-kpk", lat: 33.9890, lng: 71.4475, address: "Hayatabad / University Road corridor, Peshawar (flagship campus)", transitNote: "Hayatabad / University Road access", areaLabel: "Hayatabad" },

  // ── Mardan, Swabi, Charsadda & Nowshera Valley ────────────────────────────
  "awkum-mardan": { slug: "awkum-mardan", lat: 34.1979, lng: 72.0152, address: "Garden Campus, Toru Road, Mardan", transitNote: "Toru Road / Garden Campus access", areaLabel: "Mardan" },
  "uet-mardan": { slug: "uet-mardan", lat: 34.2285, lng: 72.0365, address: "Charsadda Road, Mardan", transitNote: "Charsadda Road campus", areaLabel: "Mardan" },
  "women-university-mardan-wum": { slug: "women-university-mardan-wum", lat: 34.1988, lng: 72.0465, address: "East Canal Road, Mardan", transitNote: "East Canal Road campus", areaLabel: "Mardan" },
  "gpgc-mardan": { slug: "gpgc-mardan", lat: 34.1945, lng: 72.0412, address: "College Chowk, Mardan", transitNote: "College Chowk / city center", areaLabel: "Mardan" },
  "gpgc-mardan-fsc": { slug: "gpgc-mardan-fsc", lat: 34.1945, lng: 72.0412, address: "College Chowk, Mardan", transitNote: "College Chowk / city center", areaLabel: "Mardan" },
  "women-university-mardan": { slug: "women-university-mardan", lat: 34.1995, lng: 72.0390, address: "Shaheed-e-Millat Road, Mardan (GGDC)", transitNote: "City center / Shaheed-e-Millat Road", areaLabel: "Mardan" },
  "govt-girls-degree-college-mardan-fsc": { slug: "govt-girls-degree-college-mardan-fsc", lat: 34.1995, lng: 72.0390, address: "Shaheed-e-Millat Road, Mardan (GGDC)", transitNote: "City center / Shaheed-e-Millat Road", areaLabel: "Mardan" },
  "giki-topi": { slug: "giki-topi", lat: 34.0694, lng: 72.6438, address: "Topi, District Swabi, Khyber Pakhtunkhwa", transitNote: "Tarbela Road / Topi campus", areaLabel: "Swabi (Topi)" },
  "university-of-swabi": { slug: "university-of-swabi", lat: 34.0752, lng: 72.3924, address: "Anbar, Swabi, Khyber Pakhtunkhwa", transitNote: "Anbar campus, Swabi", areaLabel: "Swabi" },
  "women-university-swabi": { slug: "women-university-swabi", lat: 34.1228, lng: 72.4715, address: "Kotha / Topi Road, Swabi, Khyber Pakhtunkhwa", transitNote: "Kotha / Topi Road campus", areaLabel: "Swabi" },
  "bacha-khan-university-charsadda": { slug: "bacha-khan-university-charsadda", lat: 34.1485, lng: 71.7582, address: "Palosa, Charsadda, Khyber Pakhtunkhwa", transitNote: "Palosa / Charsadda access", areaLabel: "Charsadda" },
  "university-of-technology-nowshera": { slug: "university-of-technology-nowshera", lat: 34.0012, lng: 71.9845, address: "Amangarh, Nowshera, Khyber Pakhtunkhwa", transitNote: "Amangarh / Nowshera campus", areaLabel: "Nowshera" },
  "northern-university-nowshera": { slug: "northern-university-nowshera", lat: 33.9678, lng: 71.9980, address: "Wattar Walai Ziarat, Kaka Sahib Road, Nowshera", transitNote: "Kaka Sahib Road access", areaLabel: "Nowshera" },

  // ── Hazara Division ───────────────────────────────────────────────────────
  "comsats-abbottabad": { slug: "comsats-abbottabad", lat: 34.1981, lng: 73.2386, address: "University Road, Tobe Camp, Abbottabad", transitNote: "University Road / Tobe Camp", areaLabel: "Abbottabad" },
  "aust-abbottabad": { slug: "aust-abbottabad", lat: 34.0585, lng: 73.1492, address: "Havelian, Abbottabad, Khyber Pakhtunkhwa", transitNote: "Havelian campus (Abbottabad district)", areaLabel: "Abbottabad (Havelian)" },
  "gpgc-no1-abbottabad": { slug: "gpgc-no1-abbottabad", lat: 34.1598, lng: 73.2195, address: "College Road, Abbottabad", transitNote: "College Road / city center", areaLabel: "Abbottabad" },
  "gpgc-no1-abbottabad-fsc": { slug: "gpgc-no1-abbottabad-fsc", lat: 34.1598, lng: 73.2195, address: "College Road, Abbottabad", transitNote: "College Road / city center", areaLabel: "Abbottabad" },
  "paf-iast-haripur": { slug: "paf-iast-haripur", lat: 33.9472, lng: 72.9056, address: "Khanpur Road, Mang, Haripur, Khyber Pakhtunkhwa", transitNote: "Mang / Khanpur Road campus", areaLabel: "Haripur" },
  "university-of-haripur": { slug: "university-of-haripur", lat: 33.9785, lng: 72.9312, address: "Hattar Road, Haripur, Khyber Pakhtunkhwa", transitNote: "Hattar Road campus", areaLabel: "Haripur" },
  "hazara-university-mansehra": { slug: "hazara-university-mansehra", lat: 34.4265, lng: 73.2518, address: "Dhodial, Mansehra (Karakoram Highway)", transitNote: "Dhodial campus on KKH", areaLabel: "Mansehra" },
  "gpgc-mansehra": { slug: "gpgc-mansehra", lat: 34.3362, lng: 73.1988, address: "College Road, Mansehra", transitNote: "College Road / city center", areaLabel: "Mansehra" },
  "gpgc-mansehra-fsc": { slug: "gpgc-mansehra-fsc", lat: 34.3362, lng: 73.1988, address: "College Road, Mansehra", transitNote: "College Road / city center", areaLabel: "Mansehra" },

  // ── Malakand & Northern KPK ───────────────────────────────────────────────
  "university-of-swat": { slug: "university-of-swat", lat: 34.8124, lng: 72.3456, address: "Charbagh, Swat, Khyber Pakhtunkhwa", transitNote: "Charbagh campus (Swat)", areaLabel: "Swat" },
  "ueas-swat": { slug: "ueas-swat", lat: 34.7915, lng: 72.3260, address: "Kanju Township, Swat, Khyber Pakhtunkhwa", transitNote: "Kanju Township campus", areaLabel: "Swat" },
  "jahanzeb-college-swat": { slug: "jahanzeb-college-swat", lat: 34.7492, lng: 72.3578, address: "Saidu Sharif, Swat, Khyber Pakhtunkhwa", transitNote: "Saidu Sharif city center", areaLabel: "Swat (Saidu Sharif)" },
  "jahanzeb-college-swat-fsc": { slug: "jahanzeb-college-swat-fsc", lat: 34.7492, lng: 72.3578, address: "Saidu Sharif, Swat, Khyber Pakhtunkhwa", transitNote: "Saidu Sharif city center", areaLabel: "Swat (Saidu Sharif)" },
  "university-of-malakand": { slug: "university-of-malakand", lat: 34.6648, lng: 72.0614, address: "Chakdara, Lower Dir, Khyber Pakhtunkhwa", transitNote: "Chakdara campus (Dir/Swat gateway)", areaLabel: "Malakand (Chakdara)" },
  "gdpgc-chakdara-malakand-fsc": { slug: "gdpgc-chakdara-malakand-fsc", lat: 34.6665, lng: 72.0600, address: "Chakdara, Lower Dir, Khyber Pakhtunkhwa", transitNote: "Chakdara college area", areaLabel: "Malakand (Chakdara)" },
  "sbbu-sheringal": { slug: "sbbu-sheringal", lat: 35.2804, lng: 72.0082, address: "Sheringal, Upper Dir, Khyber Pakhtunkhwa", transitNote: "Sheringal campus (Upper Dir)", areaLabel: "Upper Dir" },
  "university-of-chitral": { slug: "university-of-chitral", lat: 35.8396, lng: 71.7852, address: "Seenlasht, Lower Chitral, Khyber Pakhtunkhwa", transitNote: "Seenlasht campus", areaLabel: "Chitral" },
  "university-of-buner": { slug: "university-of-buner", lat: 34.4892, lng: 72.4685, address: "Sowari, Buner, Khyber Pakhtunkhwa", transitNote: "Sowari campus, Buner", areaLabel: "Buner" },
  "university-of-shangla": { slug: "university-of-shangla", lat: 34.9045, lng: 72.6480, address: "Alpuri, Shangla, Khyber Pakhtunkhwa", transitNote: "Alpuri campus, Shangla", areaLabel: "Shangla" },

  // ── Southern KPK & Merged Districts ───────────────────────────────────────
  "kust-kohat": { slug: "kust-kohat", lat: 33.5238, lng: 71.4452, address: "Bannu Road / Jarma, Kohat, Khyber Pakhtunkhwa", transitNote: "Bannu Road / Jarma campus", areaLabel: "Kohat" },
  "fata-university": { slug: "fata-university", lat: 33.6815, lng: 71.5240, address: "TSD Darra Adam Khel, FR Kohat, Khyber Pakhtunkhwa", transitNote: "Darra Adam Khel campus (FR Kohat)", areaLabel: "Kohat / FR Kohat" },
  "preston-university-kohat": { slug: "preston-university-kohat", lat: 33.5842, lng: 71.4410, address: "KDA Kohat, Khyber Pakhtunkhwa", transitNote: "KDA Kohat campus area", areaLabel: "Kohat" },
  "gpgc-kohat": { slug: "gpgc-kohat", lat: 33.5810, lng: 71.4385, address: "Jauharabad Road, Kohat", transitNote: "City center / Jauharabad Road", areaLabel: "Kohat" },
  "gpgc-kohat-fsc": { slug: "gpgc-kohat-fsc", lat: 33.5810, lng: 71.4385, address: "Jauharabad Road, Kohat", transitNote: "City center / Jauharabad Road", areaLabel: "Kohat" },
  "kkkuk-karak": { slug: "kkkuk-karak", lat: 33.1165, lng: 71.0950, address: "Karak, Khyber Pakhtunkhwa", transitNote: "Main Karak campus", areaLabel: "Karak" },
  "ust-bannu": { slug: "ust-bannu", lat: 32.9288, lng: 70.6385, address: "Bannu Township, Bannu, Khyber Pakhtunkhwa", transitNote: "Bannu Township campus", areaLabel: "Bannu" },
  "gpgc-bannu": { slug: "gpgc-bannu", lat: 32.9860, lng: 70.6042, address: "Miran Shah Road, Bannu", transitNote: "Miran Shah Road / city area", areaLabel: "Bannu" },
  "gpgc-bannu-fsc": { slug: "gpgc-bannu-fsc", lat: 32.9860, lng: 70.6042, address: "Miran Shah Road, Bannu", transitNote: "Miran Shah Road / city area", areaLabel: "Bannu" },
  "university-of-lakki-marwat": { slug: "university-of-lakki-marwat", lat: 32.6075, lng: 70.9125, address: "Lakki Marwat, Khyber Pakhtunkhwa", transitNote: "Main Lakki Marwat campus", areaLabel: "Lakki Marwat" },
  "university-of-agriculture-dikhan": { slug: "university-of-agriculture-dikhan", lat: 31.8295, lng: 70.8962, address: "Dera Ismail Khan, Khyber Pakhtunkhwa", transitNote: "D.I. Khan agriculture university campus", areaLabel: "D.I. Khan" },
  "gpgc-no1-dikhan": { slug: "gpgc-no1-dikhan", lat: 31.8320, lng: 70.9018, address: "Circular Road, Dera Ismail Khan", transitNote: "City center / Circular Road", areaLabel: "D.I. Khan" },
  "gpgc-no1-dikhan-fsc": { slug: "gpgc-no1-dikhan-fsc", lat: 31.8320, lng: 70.9018, address: "Circular Road, Dera Ismail Khan", transitNote: "City center / Circular Road", areaLabel: "D.I. Khan" },

  // ── Batch 4 Regional / Merged-District HED Colleges ───────────────────────
  "gpgc-charsadda": { slug: "gpgc-charsadda", lat: 34.1495, lng: 71.7428, address: "Tangi/Mardan Road, Charsadda, Khyber Pakhtunkhwa", transitNote: "Tangi/Mardan Road access (Charsadda)", areaLabel: "Charsadda" },
  "gpgc-charsadda-fsc": { slug: "gpgc-charsadda-fsc", lat: 34.1495, lng: 71.7428, address: "Tangi/Mardan Road, Charsadda, Khyber Pakhtunkhwa", transitNote: "Tangi/Mardan Road access (Charsadda)", areaLabel: "Charsadda" },
  "ggdc-charsadda": { slug: "ggdc-charsadda", lat: 34.1452, lng: 71.7365, address: "Charsadda, Khyber Pakhtunkhwa", transitNote: "Charsadda city campus access", areaLabel: "Charsadda" },
  "ggdc-charsadda-fsc": { slug: "ggdc-charsadda-fsc", lat: 34.1452, lng: 71.7365, address: "Charsadda, Khyber Pakhtunkhwa", transitNote: "Charsadda city campus access", areaLabel: "Charsadda" },
  "gpgc-nowshera": { slug: "gpgc-nowshera", lat: 34.0058, lng: 71.9815, address: "GT Road, Nowshera Cantt, Nowshera, Khyber Pakhtunkhwa", transitNote: "GT Road / Nowshera Cantt access", areaLabel: "Nowshera" },
  "gpgc-nowshera-fsc": { slug: "gpgc-nowshera-fsc", lat: 34.0058, lng: 71.9815, address: "GT Road, Nowshera Cantt, Nowshera, Khyber Pakhtunkhwa", transitNote: "GT Road / Nowshera Cantt access", areaLabel: "Nowshera" },
  "ggdc-nowshera": { slug: "ggdc-nowshera", lat: 33.9985, lng: 71.9942, address: "Nowshera, Khyber Pakhtunkhwa", transitNote: "Nowshera city campus access", areaLabel: "Nowshera" },
  "ggdc-nowshera-fsc": { slug: "ggdc-nowshera-fsc", lat: 33.9985, lng: 71.9942, address: "Nowshera, Khyber Pakhtunkhwa", transitNote: "Nowshera city campus access", areaLabel: "Nowshera" },
  "gpgc-swabi": { slug: "gpgc-swabi", lat: 34.1205, lng: 72.4698, address: "Swabi-Mardan Road, Swabi, Khyber Pakhtunkhwa", transitNote: "Swabi-Mardan Road campus access", areaLabel: "Swabi" },
  "gpgc-swabi-fsc": { slug: "gpgc-swabi-fsc", lat: 34.1205, lng: 72.4698, address: "Swabi-Mardan Road, Swabi, Khyber Pakhtunkhwa", transitNote: "Swabi-Mardan Road campus access", areaLabel: "Swabi" },
  "ggdc-swabi": { slug: "ggdc-swabi", lat: 34.1182, lng: 72.4610, address: "Swabi, Khyber Pakhtunkhwa", transitNote: "Swabi city campus access", areaLabel: "Swabi" },
  "ggdc-swabi-fsc": { slug: "ggdc-swabi-fsc", lat: 34.1182, lng: 72.4610, address: "Swabi, Khyber Pakhtunkhwa", transitNote: "Swabi city campus access", areaLabel: "Swabi" },
  "gpgc-haripur": { slug: "gpgc-haripur", lat: 33.9945, lng: 72.9340, address: "GT Road, Haripur, Khyber Pakhtunkhwa", transitNote: "GT Road Haripur campus access", areaLabel: "Haripur" },
  "gpgc-haripur-fsc": { slug: "gpgc-haripur-fsc", lat: 33.9945, lng: 72.9340, address: "GT Road, Haripur, Khyber Pakhtunkhwa", transitNote: "GT Road Haripur campus access", areaLabel: "Haripur" },
  "ggpgc-haripur": { slug: "ggpgc-haripur", lat: 33.9992, lng: 72.9385, address: "Haripur, Khyber Pakhtunkhwa", transitNote: "Haripur city campus access", areaLabel: "Haripur" },
  "ggpgc-haripur-fsc": { slug: "ggpgc-haripur-fsc", lat: 33.9992, lng: 72.9385, address: "Haripur, Khyber Pakhtunkhwa", transitNote: "Haripur city campus access", areaLabel: "Haripur" },
  "gpgc-timergara-lower-dir": { slug: "gpgc-timergara-lower-dir", lat: 34.8265, lng: 71.8412, address: "Timergara, Lower Dir, Khyber Pakhtunkhwa", transitNote: "Timergara main campus access", areaLabel: "Lower Dir (Timergara)" },
  "gpgc-timergara-fsc": { slug: "gpgc-timergara-fsc", lat: 34.8265, lng: 71.8412, address: "Timergara, Lower Dir, Khyber Pakhtunkhwa", transitNote: "Timergara main campus access", areaLabel: "Lower Dir (Timergara)" },
  "ggdc-saidu-sharif-swat": { slug: "ggdc-saidu-sharif-swat", lat: 34.7468, lng: 72.3540, address: "Saidu Sharif, Swat, Khyber Pakhtunkhwa", transitNote: "Saidu Sharif campus access", areaLabel: "Swat (Saidu Sharif)" },
  "ggdc-saidu-sharif-swat-fsc": { slug: "ggdc-saidu-sharif-swat-fsc", lat: 34.7468, lng: 72.3540, address: "Saidu Sharif, Swat, Khyber Pakhtunkhwa", transitNote: "Saidu Sharif campus access", areaLabel: "Swat (Saidu Sharif)" },
  "gdc-dir-upper": { slug: "gdc-dir-upper", lat: 35.2058, lng: 71.8762, address: "Dir Town, Upper Dir, Khyber Pakhtunkhwa", transitNote: "Dir Town campus access", areaLabel: "Upper Dir" },
  "gdc-dir-upper-fsc": { slug: "gdc-dir-upper-fsc", lat: 35.2058, lng: 71.8762, address: "Dir Town, Upper Dir, Khyber Pakhtunkhwa", transitNote: "Dir Town campus access", areaLabel: "Upper Dir" },
  "gdc-chitral": { slug: "gdc-chitral", lat: 35.8512, lng: 71.7865, address: "Chitral Town, Chitral, Khyber Pakhtunkhwa", transitNote: "Chitral Town campus access", areaLabel: "Chitral" },
  "gdc-chitral-fsc": { slug: "gdc-chitral-fsc", lat: 35.8512, lng: 71.7865, address: "Chitral Town, Chitral, Khyber Pakhtunkhwa", transitNote: "Chitral Town campus access", areaLabel: "Chitral" },
  "gdc-daggar-buner": { slug: "gdc-daggar-buner", lat: 34.5115, lng: 72.4842, address: "Daggar, Buner, Khyber Pakhtunkhwa", transitNote: "Daggar campus access", areaLabel: "Buner" },
  "gdc-daggar-buner-fsc": { slug: "gdc-daggar-buner-fsc", lat: 34.5115, lng: 72.4842, address: "Daggar, Buner, Khyber Pakhtunkhwa", transitNote: "Daggar campus access", areaLabel: "Buner" },
  "gpgc-karak": { slug: "gpgc-karak", lat: 33.1128, lng: 71.0915, address: "Karak, Khyber Pakhtunkhwa", transitNote: "Karak main campus access", areaLabel: "Karak" },
  "gpgc-karak-fsc": { slug: "gpgc-karak-fsc", lat: 33.1128, lng: 71.0915, address: "Karak, Khyber Pakhtunkhwa", transitNote: "Karak main campus access", areaLabel: "Karak" },
  "gpgc-lakki-marwat": { slug: "gpgc-lakki-marwat", lat: 32.6052, lng: 70.9145, address: "Lakki City, Lakki Marwat, Khyber Pakhtunkhwa", transitNote: "Lakki City campus access", areaLabel: "Lakki Marwat" },
  "gpgc-lakki-marwat-fsc": { slug: "gpgc-lakki-marwat-fsc", lat: 32.6052, lng: 70.9145, address: "Lakki City, Lakki Marwat, Khyber Pakhtunkhwa", transitNote: "Lakki City campus access", areaLabel: "Lakki Marwat" },
  "gdc-tank": { slug: "gdc-tank", lat: 32.2168, lng: 70.3845, address: "Tank, Khyber Pakhtunkhwa", transitNote: "Tank city campus access", areaLabel: "Tank" },
  "gdc-tank-fsc": { slug: "gdc-tank-fsc", lat: 32.2168, lng: 70.3845, address: "Tank, Khyber Pakhtunkhwa", transitNote: "Tank city campus access", areaLabel: "Tank" },
  "gdc-jamrud-khyber": { slug: "gdc-jamrud-khyber", lat: 34.0018, lng: 71.3785, address: "Main Peshawar-Torkham Highway, Jamrud, Khyber District, Khyber Pakhtunkhwa", transitNote: "Main Peshawar-Torkham Highway (Jamrud) access", areaLabel: "Khyber (Jamrud)" },
  "gdc-jamrud-khyber-fsc": { slug: "gdc-jamrud-khyber-fsc", lat: 34.0018, lng: 71.3785, address: "Main Peshawar-Torkham Highway, Jamrud, Khyber District, Khyber Pakhtunkhwa", transitNote: "Main Peshawar-Torkham Highway (Jamrud) access", areaLabel: "Khyber (Jamrud)" },
  "gpgc-khar-bajaur": { slug: "gpgc-khar-bajaur", lat: 34.7345, lng: 71.5162, address: "Khar, Bajaur District, Khyber Pakhtunkhwa", transitNote: "Khar town campus access", areaLabel: "Bajaur (Khar)" },
  "gpgc-khar-bajaur-fsc": { slug: "gpgc-khar-bajaur-fsc", lat: 34.7345, lng: 71.5162, address: "Khar, Bajaur District, Khyber Pakhtunkhwa", transitNote: "Khar town campus access", areaLabel: "Bajaur (Khar)" },
  "gdc-parachinar-kurram": { slug: "gdc-parachinar-kurram", lat: 33.8992, lng: 70.1005, address: "Parachinar, Kurram District, Khyber Pakhtunkhwa", transitNote: "Parachinar city campus access", areaLabel: "Kurram (Parachinar)" },
  "gdc-parachinar-kurram-fsc": { slug: "gdc-parachinar-kurram-fsc", lat: 33.8992, lng: 70.1005, address: "Parachinar, Kurram District, Khyber Pakhtunkhwa", transitNote: "Parachinar city campus access", areaLabel: "Kurram (Parachinar)" },
};

export function getCampusCoordinate(slug: string): CampusCoordinate | undefined {
  return CAMPUS_COORDINATES[slug];
}

export function googleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

export function googleMapsPlaceUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

export function formatCoordinates(lat: number, lng: number): string {
  const latDir = lat >= 0 ? "N" : "S";
  const lngDir = lng >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lng).toFixed(4)}° ${lngDir}`;
}

export function haversineKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const s1 = Math.sin(dLat / 2);
  const s2 = Math.sin(dLng / 2);
  const q = s1 * s1 + Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * s2 * s2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(q)));
}
