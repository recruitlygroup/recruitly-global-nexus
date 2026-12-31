// South Korea admission and scholarship rules used by the WiseScore eligibility checker.
// To update a university, edit its entry below and change `guide`, `url` and CHECKED_ON. Only add figures read
// from an official guide or government page; leave a tier out rather than guess it.

export const CHECKED_ON = "31 December 2026";

export interface Source { label: string; url: string }

export const SOURCES = {
  gksUg: { label: "2027 GKS undergraduate guidelines (Study in Korea)", url: "https://www.studyinkorea.go.kr/attach/download.do?atchFileId=FILE_000000000673717&fileSn=1" },
  gks: { label: "GKS scholarship page (Study in Korea)", url: "https://www.studyinkorea.go.kr/ko/plan/scholarship.do" },
  visa: { label: "Student visa documents (Study in Korea)", url: "https://www.studyinkorea.go.kr/ko/plan/visaAndStay.do" },
  embassy: { label: "Embassy of Korea in Nepal: visa documents", url: "https://npl.mofa.go.kr/np-en/wpge/m_1714/contents.do" },
  sogangKl: { label: "Sogang Korean language centre", url: "https://klec.sogang.ac.kr/?url=%2Fdep_03%2F3100.php&lang=eng" },
  ewhaKl: { label: "Ewha Language Center brochure", url: "https://elc.ewha.ac.kr/_res/ewha/elc/etc/2027_Brochure_eng_261028.pdf" },
  sunmoonKl: { label: "Sun Moon Korean Language Institute 2026", url: "https://kli.sunmoon.ac.kr/file/%EC%84%A0%EB%AC%B8%EB%8C%80%ED%95%99%EA%B5%90%EB%AA%A8%EC%A7%91%EC%9A%94%EA%B0%95%2026%EB%85%84_%EC%96%B4%ED%95%99%EC%9B%90_%EC%98%81%EC%96%B4.pdf" },
} satisfies Record<string, Source>;

/** Minimum language scores seen in the undergraduate guides below (arts and some subjects differ). */
export const LANGUAGE_MIN = { topik: 3, ielts: 5.5 };

/** Bank balances (USD) asked for in the official university pages we checked. Universities set their own figure. */
export const FUNDS_USD = {
  language: 10000, // Sogang, Inje, Kyungpook, Paichai language centres
  degree: 16000, // Sejong and Woosong accept USD 16,000 (Sejong and Hansung also state KRW 20,000,000)
};

export interface Tier { min: number; award: string; pct: number }

export interface KoreaUniversity {
  name: string;
  city: string;
  guide: string;
  url: string;
  topik: Tier[];
  ielts: Tier[];
  funds: string;
  note?: string;
}

/** First-year undergraduate scholarships by language score. Highest tier first. */
export const UNIVERSITIES: KoreaUniversity[] = [
  {
    name: "Ajou University", city: "Suwon", guide: "Admissions scholarship page", url: "https://www.ajou.ac.kr/iadmissions_en/undergraduate/scholarship.do",
    topik: [{ min: 6, pct: 100, award: "100% tuition, first semester" }, { min: 5, pct: 70, award: "70% tuition, first semester" }, { min: 4, pct: 50, award: "50% tuition, first semester" }, { min: 3, pct: 30, award: "30% tuition, first semester" }],
    ielts: [{ min: 8, pct: 100, award: "100% tuition, first semester" }, { min: 7, pct: 70, award: "70% tuition, first semester" }, { min: 6.5, pct: 50, award: "50% tuition, first semester" }, { min: 5.5, pct: 30, award: "30% tuition, first semester" }],
    funds: "See the current guide",
    note: "Ajou also gives 100% awards (one semester to four years) by its own selection.",
  },
  {
    name: "Sejong University", city: "Seoul", guide: "Spring 2027 guide (applications closed 13 Nov 2026)",
    url: "https://sos.sejong.ac.kr/pdf/488157/2027%20%EC%A0%84%EA%B8%B0%20%ED%95%99%EB%B6%80%20%EC%A0%95%EC%9B%90%EC%99%B8%20%EC%99%B8%EA%B5%AD%EC%9D%B8%20%EB%AA%A8%EC%A7%91%EC%9A%94%EA%B0%95%20(%EC%98%81%EB%AC%B8).pdf",
    topik: [{ min: 6, pct: 100, award: "100% tuition, first semester" }, { min: 5, pct: 70, award: "70% tuition, first semester" }, { min: 4, pct: 50, award: "50% tuition, first semester" }, { min: 3, pct: 30, award: "30% tuition, first semester" }],
    ielts: [{ min: 8, pct: 80, award: "80% tuition, first semester" }, { min: 6.5, pct: 50, award: "50% tuition, first semester" }, { min: 5.5, pct: 30, award: "30% tuition, first semester" }],
    funds: "KRW 20,000,000 or USD 16,000",
  },
  {
    name: "Hansung University", city: "Seoul", guide: "Spring 2027 guide", url: "https://hansung.ac.kr/bbs/cis/1701/63861/download.do",
    topik: [{ min: 6, pct: 100, award: "100% tuition, first semester" }, { min: 5, pct: 80, award: "80% tuition, first semester" }, { min: 4, pct: 50, award: "50% tuition, first semester" }, { min: 3, pct: 30, award: "30% tuition, first semester" }],
    ielts: [{ min: 8, pct: 80, award: "80% tuition, first semester" }, { min: 7, pct: 50, award: "50% tuition, first semester" }, { min: 5.5, pct: 30, award: "30% tuition, first semester" }],
    funds: "KRW 20,000,000",
    note: "English track: Global K-Business and Global Public Policy only.",
  },
  {
    name: "Korea University Sejong Campus", city: "Sejong", guide: "Spring 2027 guide", url: "https://german.korea.ac.kr/bbs/siae/538/182366/download.do",
    topik: [{ min: 5, pct: 100, award: "Full tuition (keep GPA 3.8)" }, { min: 4, pct: 50, award: "50% tuition (keep GPA 3.3)" }, { min: 3, pct: 35, award: "35% tuition, first semester" }],
    ielts: [],
    funds: "See the current guide",
    note: "This is the Sejong campus, not Korea University in Seoul.",
  },
  {
    name: "Woosong University", city: "Daejeon", guide: "Fall 2026 guide", url: "https://english.wsu.ac.kr/site/main_eng/images/Application%20Guide%20Booklets_en_2026_v1.pdf",
    topik: [{ min: 6, pct: 100, award: "Four years tuition waived (keep GPA 3.75)" }, { min: 5, pct: 100, award: "100% tuition" }, { min: 4, pct: 40, award: "40% to 70% tuition" }, { min: 3, pct: 30, award: "30% to 60% tuition" }],
    ielts: [{ min: 7.5, pct: 60, award: "60% to 70% tuition" }, { min: 7, pct: 55, award: "55% to 65% tuition" }, { min: 6.5, pct: 50, award: "50% to 60% tuition" }, { min: 6, pct: 40, award: "40% to 50% tuition" }, { min: 5.5, pct: 30, award: "30% to 40% tuition" }],
    funds: "USD 16,000",
    note: "The range depends on programme and interview. Nursing needs TOPIK 5 or higher.",
  },
];

export const GKS = {
  minPercent: 80,
  minGpa4: 2.64,
  maxAge: { bachelor: 24, graduate: 39 },
  benefits: [
    "Tuition (NIIED pays up to KRW 5,000,000 a semester)",
    "Economy flight ticket",
    "Monthly living allowance (undergraduate degree years: KRW 14,400,000 a year)",
    "Korean language training",
  ],
  timing: {
    bachelor: "The 2027 undergraduate round took applications in September 2026 and has closed. Prepare for the 2028 round.",
    graduate: "The 2026 graduate embassy round ran in February 2026. Watch for the 2027 notice.",
  },
};
