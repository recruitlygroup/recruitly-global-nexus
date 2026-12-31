// src/config/nav.ts
// Single source of truth for the header mega-menu, mobile drawer AND footer.
// Paths follow the sitemap: lowercase-hyphenated, audience first, no trailing slash.
import {
  ClipboardList, Globe, Users, Building2, HelpCircle, Search, Handshake, Settings2, UserCheck, LayoutDashboard,
  UserSearch, MessageSquare, Video, Info, Briefcase, MapPin, Newspaper, Mail, ShieldAlert, Calculator, TrendingDown, BarChart3,
  type LucideIcon,
} from "lucide-react";

export const EMPLOYER_DASHBOARD_URL = "https://dashboard.recruitlygroup.com";
export const APOSTILLE_SEWA_URL = "https://apostillesewa.com";

export interface NavItem { labelKey: string; /** Literal text that replaces t(labelKey) (used by per-country menus). */ label?: string; descKey?: string; path: string; external?: boolean; icon?: LucideIcon }

// ── Items ────────────────────────────────────────────────────────────────────
const SEEKER_ITEMS: NavItem[] = [
  { labelKey: "nav.searchJobs",     descKey: "nav.searchJobs.d",     path: "/jobs",                        icon: Search },
  { labelKey: "nav.howToApply",     descKey: "nav.howToApply.d",     path: "/job-seekers/how-to-apply",    icon: ClipboardList },
  { labelKey: "nav.workingWithUs",  descKey: "nav.workingWithUs.d",  path: "/job-seekers/working-with-us", icon: Handshake },
  { labelKey: "nav.companies",      descKey: "nav.companies.d",      path: "/job-seekers/companies",       icon: Building2 },
  { labelKey: "nav.seekerFaq",      descKey: "nav.seekerFaq.d",      path: "/job-seekers/faq",             icon: HelpCircle },
];

const EMPLOYER_ITEMS: NavItem[] = [
  { labelKey: "nav.whyUs",           descKey: "nav.whyUs.d",           path: "/employers/why-us",           icon: UserCheck },
  { labelKey: "nav.howWeWork",       descKey: "nav.howWeWork.d",       path: "/employers/how-we-work",      icon: Settings2 },
  { labelKey: "nav.candidateSearch", descKey: "nav.candidateSearch.d", path: "/employers/candidate-search", icon: UserSearch },
  { labelKey: "nav.meetCandidates",  descKey: "nav.meetCandidates.d",  path: "/employers/meet-our-candidates", icon: Users },
  { labelKey: "nav.candidateVideos", descKey: "nav.candidateVideos.d", path: "/employers/candidate-videos", icon: Video },
  { labelKey: "nav.hireNepal",       descKey: "nav.hireNepal.d",       path: "/employers/hire-from-nepal",  icon: Globe },
  { labelKey: "nav.hireEu",          descKey: "nav.hireEu.d",          path: "/employers/hire-from-the-eu", icon: Building2 },
  { labelKey: "nav.hireGcc",          descKey: "nav.hireGcc.d",         path: "/employers/hire-from-the-gcc", icon: Handshake },
  { labelKey: "nav.requestTalent",   descKey: "nav.requestTalent.d",   path: "/employers/request-talent",   icon: MessageSquare },
];
const EMPLOYER_MORE: NavItem[] = [
  { labelKey: "nav.employerFaq", descKey: "nav.employerFaq.d", path: "/employers/faq", icon: HelpCircle },
  { labelKey: "nav.dashboard",   descKey: "nav.dashboard.d",   path: EMPLOYER_DASHBOARD_URL, external: true, icon: LayoutDashboard },
];

const COMPANY_ITEMS: NavItem[] = [
  { labelKey: "nav.aboutUs",  descKey: "nav.aboutUs.d",  path: "/about",             icon: Info },
  { labelKey: "nav.careers",  descKey: "nav.careers.d",  path: "/careers",           icon: Briefcase },
  { labelKey: "nav.offices",  descKey: "nav.offices.d",  path: "/offices",           icon: MapPin },
  { labelKey: "nav.blog",     descKey: "nav.blog.d",     path: "/blog",              icon: Newspaper },
  { labelKey: "nav.contact",  descKey: "nav.contact.d",  path: "/contact",           icon: Mail },
  { labelKey: "nav.security", descKey: "nav.security.d", path: "/security-and-scams", icon: ShieldAlert },
];
const RESOURCE_ITEMS: NavItem[] = [
  { labelKey: "nav.salaryCalc",   descKey: "nav.salaryCalc.d",   path: "/resources/salary-calculator", icon: Calculator },
  { labelKey: "nav.turnover",     descKey: "nav.turnover.d",     path: "/resources/cost-of-turnover",  icon: TrendingDown },
  { labelKey: "nav.marketReport", descKey: "nav.marketReport.d", path: "/resources/market-report",     icon: BarChart3 },
];

// ── Audience switcher + header menus ─────────────────────────────────────────
export type AudienceId = "student" | "manpower" | "intern";

export interface Audience {
  id: AudienceId;
  /** Full label (existing pillar.* keys) and short label for narrow screens. */
  labelKey: string;
  shortKey: string;
  path: string;
  /** Path prefixes that belong to this audience (drives the active tab). */
  basePaths: string[];
}

export const AUDIENCES: Audience[] = [
  { id: "student",  labelKey: "pillar.student",  shortKey: "aud.student.s",  path: "/student-recruitment",  basePaths: ["/student-recruitment", "/study-abroad", "/universities", "/programs", "/cee", "/study-in-italy", "/study-in-india", "/study-in-georgia", "/study-in-austria", "/study-in-lithuania", "/study-in-slovakia", "/study-in-slovenia"] },
  { id: "manpower", labelKey: "pillar.manpower", shortKey: "aud.manpower.s", path: "/manpower-recruitment", basePaths: ["/manpower-recruitment", "/employers", "/why-recruitly", "/solutions", "/industries", "/roles", "/specializations", "/resources", "/career-center"] },
  { id: "intern",   labelKey: "pillar.intern",   shortKey: "aud.intern.s",   path: "/intern-recruitment",   basePaths: ["/intern-recruitment"] },
];

const matches = (pathname: string, bases: string[]) => bases.some((b) => pathname === b || pathname.startsWith(b + "/"));

/**
 * `active` = which audience tab is highlighted (null on the group homepage and neutral pages).
 * `menu`   = which navigation bar is shown under the switcher (employer menu is the default).
 */
export const audienceFromPath = (pathname: string): { active: AudienceId | null; menu: AudienceId } => {
  const hit = AUDIENCES.find((a) => matches(pathname, a.basePaths));
  return { active: hit?.id ?? null, menu: hit?.id ?? "manpower" };
};

export interface NavSection {
  id: string;
  labelKey: string;
  /** Literal text that replaces t(labelKey) (used by per-country menus). */
  label?: string;
  /** First item is the section overview ("Why Recruitly" → /why-recruitly). */
  items: NavItem[];
  basePaths: string[];
}

export type MenuEntry =
  | { type: "dropdown"; section: NavSection }
  | { type: "link"; item: NavItem };

export interface MenuDef {
  entries: MenuEntry[];
  faq: NavItem;
}

/** "Why Recruitly" now also carries the former "How We Work" items (one dropdown instead of two). */
const WHY_SECTION: NavSection = {
  id: "why", labelKey: "menu.why",
  basePaths: ["/why-recruitly", "/employers/why-us", "/about", "/employers/jobs-for-refugees", "/employers/how-we-work", "/employers/small-business-support", "/employers/mvp", "/partners", "/solutions/onsite-management", "/career-center", "/offices"],
  items: [
    { labelKey: "menu.why",           path: "/why-recruitly" },
    { labelKey: "menu.advantage",     path: "/employers/why-us" },
    { labelKey: "menu.how",           path: "/employers/how-we-work" },
    { labelKey: "menu.whoWeAre",      path: "/about" },
    { labelKey: "menu.smallBiz",      path: "/employers/small-business-support" },
    { labelKey: "menu.mvp",           path: "/employers/mvp" },
    { labelKey: "menu.partners",      path: "/partners" },
    { labelKey: "menu.onsite",        path: "/solutions/onsite-management" },
    { labelKey: "menu.careerCenter",  path: "/career-center" },
    { labelKey: "menu.branches",      path: "/offices" },
    { labelKey: "menu.refugees",      path: "/employers/jobs-for-refugees" },
  ],
};

const SOLUTIONS_SECTION: NavSection = {
  id: "solutions", labelKey: "menu.solutions", basePaths: ["/solutions"],
  items: [
    { labelKey: "menu.ourSolutions", path: "/solutions" },
    { labelKey: "menu.flexible",     path: "/solutions/temporary-staffing" },
    { labelKey: "menu.permanent",    path: "/solutions/permanent-recruitment" },
    { labelKey: "menu.diversity",    path: "/solutions/diversity-inclusion" },
    { labelKey: "menu.outsourcing",  path: "/solutions/outsourcing" },
    { labelKey: "menu.training",     path: "/solutions/training" },
    { labelKey: "menu.attestation",  path: "/solutions/document-attestation" },
  ],
};

/** Australia B2B market (employers + licensed agencies). English-only labels; Bulgarian falls back to English. */
const AUSTRALIA_SECTION: NavSection = {
  id: "australia", labelKey: "menu.australia", basePaths: ["/australia", "/specializations/skilled-trades-australia"],
  items: [
    { labelKey: "menu.auOverview",  path: "/australia" },
    { labelKey: "menu.auTrades",    path: "/specializations/skilled-trades-australia" },
    { labelKey: "menu.auEmployers", path: "/australia/for-employers" },
    { labelKey: "menu.auAgencies",  path: "/australia/for-recruitment-agencies" },
    { labelKey: "menu.auSourcing",  path: "/australia/sourcing" },
    { labelKey: "menu.auVisa",      path: "/australia/visa-pathways-overview" },
    { labelKey: "menu.auStart",     path: "/australia/get-started" },
  ],
};

/** New Zealand B2B market (employers + recruitment agencies). English-only labels; Bulgarian falls back to English. */
export const NEW_ZEALAND_SECTION: NavSection = {
  id: "newzealand", labelKey: "menu.newzealand", basePaths: ["/new-zealand", "/specializations/skilled-trades-new-zealand"],
  items: [
    { labelKey: "menu.nzOverview",  path: "/new-zealand" },
    { labelKey: "menu.nzBeauty",    path: "/new-zealand/beauty-therapists" },
    { labelKey: "menu.nzTrades",    path: "/specializations/skilled-trades-new-zealand" },
    { labelKey: "menu.nzEmployers", path: "/new-zealand/for-employers" },
    { labelKey: "menu.nzAgencies",  path: "/new-zealand/for-recruitment-agencies" },
    { labelKey: "menu.nzSourcing",  path: "/new-zealand/sourcing" },
    { labelKey: "menu.nzVisa",      path: "/new-zealand/visa-pathways-overview" },
    { labelKey: "menu.nzStart",     path: "/new-zealand/get-started" },
  ],
};

const INDUSTRIES_SECTION: NavSection = {
  id: "industries", labelKey: "menu.industries", basePaths: ["/industries"],
  items: [
    { labelKey: "menu.ourIndustries", path: "/industries" },
    { labelKey: "menu.automotive",    path: "/industries/automotive" },
    { labelKey: "menu.aero",          path: "/industries/aeronautics-mobility" },
    { labelKey: "menu.catering",      path: "/industries/catering-hospitality" },
    { labelKey: "menu.construction",  path: "/industries/construction" },
    { labelKey: "menu.energy",        path: "/industries/energy" },
    { labelKey: "menu.finance",       path: "/industries/financial-institutions-consulting" },
    { labelKey: "menu.food",          path: "/industries/food-industry" },
  ],
};

export const RESOURCES_SECTION: NavSection = {
  id: "resources", labelKey: "menu.resources", basePaths: ["/resources"],
  items: [
    { labelKey: "menu.resources", path: "/resources" },
    ...RESOURCE_ITEMS,
  ],
};

/** One "Markets" dropdown: the Australia and New Zealand B2B hubs, then the employer hiring page for each destination country. */
const MARKETS_SECTION: NavSection = {
  id: "markets", labelKey: "menu.markets", basePaths: ["/australia", "/new-zealand", "/specializations/skilled-trades-australia", "/specializations/skilled-trades-new-zealand", "/employers/hire-in"],
  items: [
    { labelKey: "menu.auOverview",   path: "/australia" },
    { labelKey: "menu.mkAuEmployers", path: "/australia/for-employers" },
    { labelKey: "menu.mkAuVisa",     path: "/australia/visa-pathways-overview" },
    { labelKey: "menu.nzOverview",   path: "/new-zealand" },
    { labelKey: "menu.nzBeauty",     path: "/new-zealand/beauty-therapists" },
    { labelKey: "menu.mkNzEmployers", path: "/new-zealand/for-employers" },
    { labelKey: "menu.mkNzVisa",     path: "/new-zealand/visa-pathways-overview" },
    { labelKey: "menu.mkHireAll",    path: "/employers/hire-in" },
    { labelKey: "menu.mkHireGermany", path: "/employers/hire-in/germany" },
    { labelKey: "menu.mkHireIreland", path: "/employers/hire-in/ireland" },
    { labelKey: "menu.mkHireBulgaria", path: "/employers/hire-in/bulgaria" },
    { labelKey: "menu.mkHireRomania", path: "/employers/hire-in/romania" },
    { labelKey: "menu.mkHireSlovenia", path: "/employers/hire-in/slovenia" },
    { labelKey: "menu.mkHireCyprus", path: "/employers/hire-in/cyprus" },
    { labelKey: "menu.mkHireUae",     path: "/employers/hire-in/uae" },
    { labelKey: "menu.mkHireMaldives", path: "/employers/hire-in/maldives" },
    { labelKey: "menu.mkHireMauritius", path: "/employers/hire-in/mauritius" },
    { labelKey: "menu.mkSloveniaKit", path: "/employers/hire-in/slovenia/kit" },
    { labelKey: "menu.mkSloveniaDocs", path: "/employers/hire-in/slovenia/documents" },
  ],
};

const ITALY_SECTION: NavSection = {
  id: "italy", labelKey: "menu.italy", basePaths: ["/study-in-italy", "/student-recruitment/italy"],
  items: [
    { labelKey: "menu.italyHub",          path: "/study-in-italy" },
    { labelKey: "menu.italyRoadmap",      path: "/student-recruitment/italy" },
    { labelKey: "menu.italyDeadlines",    path: "/study-in-italy/deadlines" },
    { labelKey: "menu.italyScholarships", path: "/study-in-italy/scholarships" },
    { labelKey: "menu.italyUniversities", path: "/study-in-italy/universities" },
  ],
};

const CEE_SECTION: NavSection = {
  id: "cee", labelKey: "menu.cee", basePaths: ["/cee", "/ne/cee"],
  items: [
    { labelKey: "menu.ceeResult",   path: "/cee/result-2083" },
    { labelKey: "menu.ceeColleges", path: "/cee/mbbs-colleges-nepal" },
    { labelKey: "menu.ceeIndia",    path: "/student-recruitment/india" },
  ],
};

/** Section pages rendered by <SectionHub/> (overview page of each dropdown). */
export const HUB_SECTIONS: Record<string, NavSection> = {
  why: WHY_SECTION,
  solutions: SOLUTIONS_SECTION,
  industries: INDUSTRIES_SECTION,
  resources: RESOURCES_SECTION,
};

export const MENUS: Record<AudienceId, MenuDef> = {
  // Employer navigation — shown under Manpower Recruitment (and on the homepage).
  manpower: {
    entries: [
      { type: "dropdown", section: WHY_SECTION },
      { type: "dropdown", section: SOLUTIONS_SECTION },
      { type: "dropdown", section: INDUSTRIES_SECTION },
      { type: "dropdown", section: MARKETS_SECTION },
    ],
    faq: { labelKey: "menu.faq", path: "/employers/faq" },
  },
  student: {
    entries: [
      { type: "link", item: { labelKey: "menu.universities", path: "/universities" } },
      { type: "link", item: { labelKey: "menu.programs",     path: "/programs" } },
      { type: "link", item: { labelKey: "menu.wiseScore",    path: "/wisescore" } },
      { type: "link", item: { labelKey: "menu.requiredDocs",  path: "/required-documents" } },
      { type: "dropdown", section: CEE_SECTION },
      { type: "link", item: { labelKey: "nav.blog",          path: "/blog" } },
    ],
    faq: { labelKey: "menu.faq", path: "/job-seekers/faq" },
  },
  intern: {
    entries: [
      { type: "link", item: { labelKey: "menu.internOverview", path: "/intern-recruitment" } },
      { type: "link", item: { labelKey: "menu.openRoles",      path: "/jobs" } },
      { type: "link", item: { labelKey: "menu.howToApply",     path: "/job-seekers/how-to-apply" } },
      { type: "link", item: { labelKey: "menu.internInNepal",  path: "/intern-in-nepal" } },
      { type: "link", item: { labelKey: "menu.requiredDocs", path: "/required-documents" } },
      { type: "link", item: { labelKey: "menu.germanyAusbildung", path: "/germany-ausbildung" } },
      { type: "link", item: { labelKey: "menu.ausbildungKit", path: "/germany-ausbildung#candidates" } },
      { type: "link", item: { labelKey: "nav.blog",            path: "/blog" } },
    ],
    faq: { labelKey: "menu.faq", path: "/job-seekers/faq" },
  },
};

/** Right-hand header links (all audiences). Contact is rendered as the action button. */
export const HEADER_RESOURCES: NavItem = { labelKey: "menu.resources", path: "/resources" };
/** The single persistent action button in the header (and mobile menu). */
export const HEADER_CONTACT: NavItem = { labelKey: "menu.talk", path: "/contact" };

export const SOLUTION_ITEMS: NavItem[] = SOLUTIONS_SECTION.items.slice(1);
export const INDUSTRY_ITEMS: NavItem[] = INDUSTRIES_SECTION.items.slice(1);

// ── Footer ───────────────────────────────────────────────────────────────────
export interface FooterColumn { headingKey: string; items: NavItem[]; twoCol?: boolean }
export const FOOTER_COLUMNS: FooterColumn[] = [
  { headingKey: "footer.candidates", items: [
      SEEKER_ITEMS[0], SEEKER_ITEMS[1], SEEKER_ITEMS[2], SEEKER_ITEMS[3], SEEKER_ITEMS[4],
      { labelKey: "nav.security", path: "/security-and-scams" },
      { labelKey: "menu.italyDeadlines", path: "/study-in-italy/deadlines" },
      { labelKey: "menu.ceeResult",   path: "/cee/result-2083" },
      { labelKey: "menu.ceeColleges", path: "/cee/mbbs-colleges-nepal" },
  ] },
  { headingKey: "footer.employers", items: [
      ...EMPLOYER_ITEMS, EMPLOYER_MORE[0],
      // Australia B2B market (keeps the footer grid at its existing 12 columns)
      AUSTRALIA_SECTION.items[0], AUSTRALIA_SECTION.items[2], AUSTRALIA_SECTION.items[3],
      { labelKey: "nav.dashboard", path: EMPLOYER_DASHBOARD_URL, external: true },
  ] },
  { headingKey: "footer.industries", items: INDUSTRY_ITEMS, twoCol: true },
  { headingKey: "footer.company", items: [
      COMPANY_ITEMS[0], COMPANY_ITEMS[1], COMPANY_ITEMS[2], COMPANY_ITEMS[3], COMPANY_ITEMS[4],
      { labelKey: "nav.investors", path: "/investors" },
      ...RESOURCE_ITEMS,
  ] },
];
export const FOOTER_SOLUTIONS = SOLUTION_ITEMS;

export const LEGAL_LINKS: NavItem[] = [
  { labelKey: "legal.terms",            path: "/terms" },
  { labelKey: "legal.privacy",          path: "/privacy" },
  { labelKey: "legal.cookies",          path: "/cookies" },
  { labelKey: "legal.candidatePrivacy", path: "/candidate-privacy" },
  { labelKey: "legal.eoe",              path: "/equal-opportunity" },
];

// The three existing operational programmes (kept; shown in the footer)
export const PILLARS: NavItem[] = [
  { labelKey: "pillar.student",  path: "/student-recruitment" },
  { labelKey: "pillar.manpower", path: "/manpower-recruitment" },
  { labelKey: "pillar.intern",   path: "/intern-recruitment" },
];

// ── Helpers ──────────────────────────────────────────────────────────────────
const FLAT: NavItem[] = [
  ...Object.values(MENUS).flatMap((m) => [
    ...m.entries.flatMap((e) => (e.type === "dropdown" ? e.section.items : [e.item])),
    m.faq,
  ]),
  ...RESOURCES_SECTION.items,
  HEADER_CONTACT,
  ...COMPANY_ITEMS,
  ...LEGAL_LINKS,
  { labelKey: "nav.investors", path: "/investors" },
];
/** Translation key for a known path (used by placeholder pages for their title). */
export const findNavLabelKey = (path: string): string | undefined =>
  FLAT.find((i) => !i.external && i.path === path)?.labelKey;


// ── Per-country study menus ──────────────────────────────────────────────────
// A "Study in <Country>" dropdown appears in the student menu only while the visitor is on that country's pages
// (/student-recruitment/<slug> or /study-in-<slug>/...). Keep this list in step with STUDY_COUNTRIES.
export const STUDY_COUNTRY_NAV: { slug: string; name: string; dbCountry: string }[] = [
  { slug: "india", name: "India", dbCountry: "India" },
  { slug: "georgia", name: "Georgia", dbCountry: "Georgia" },
  { slug: "italy", name: "Italy", dbCountry: "Italy" },
  { slug: "austria", name: "Austria", dbCountry: "Austria" },
  { slug: "lithuania", name: "Lithuania", dbCountry: "Lithuania" },
  { slug: "slovakia", name: "Slovakia", dbCountry: "Slovakia" },
  { slug: "slovenia", name: "Slovenia", dbCountry: "Slovenia" },
  { slug: "south-korea", name: "South Korea", dbCountry: "South Korea" },
];

/** Countries that have verified deadline and university pages (src/data/countryIntel). */
export const INTEL_COUNTRIES = ["georgia", "slovakia", "austria", "lithuania", "slovenia", "india"];

export const countryFromPath = (pathname: string) => {
  const m = pathname.match(/^\/(?:student-recruitment\/|study-in-)([a-z-]+)(?:\/|$)/);
  return m ? STUDY_COUNTRY_NAV.find((c) => c.slug === m[1]) : undefined;
};

export const countrySection = (c: { slug: string; name: string; dbCountry: string }): NavSection => {
  if (c.slug === "italy") return ITALY_SECTION;
  const q = encodeURIComponent(c.dbCountry);
  return {
    id: `country-${c.slug}`, labelKey: "menu.italy", label: `Study in ${c.name}`,
    basePaths: [`/study-in-${c.slug}`, `/student-recruitment/${c.slug}`],
    items: [
      { labelKey: "menu.italyHub", label: `${c.name} overview`, path: `/study-in-${c.slug}` },
      ...(INTEL_COUNTRIES.includes(c.slug) ? [{ labelKey: "menu.italyDeadlines", label: "Deadlines and intakes", path: `/study-in-${c.slug}/deadlines` }] : []),
      { labelKey: "menu.italyRoadmap", label: "Step-by-step roadmap", path: `/student-recruitment/${c.slug}` },
      { labelKey: "menu.universities", label: `Universities in ${c.name}`, path: INTEL_COUNTRIES.includes(c.slug) ? `/study-in-${c.slug}/universities` : `/universities?country=${q}` },
      { labelKey: "menu.programs", label: `Programs in ${c.name}`, path: `/programs?country=${q}` },
      { labelKey: "nav.blog", label: `${c.name} guides`, path: `/blog?country=${c.slug}` },
      { labelKey: "menu.wiseScore", path: "/wisescore" },
    ],
  };
};

/** Menu entries for the current page: the student menu gains the country dropdown on country pages. */
export const entriesForPath = (menuId: AudienceId, pathname: string): MenuEntry[] => {
  const base = MENUS[menuId].entries;
  const c = menuId === "student" ? countryFromPath(pathname) : undefined;
  if (!c) return base;
  const at = base.findIndex((e) => e.type === "dropdown");
  const entry: MenuEntry = { type: "dropdown", section: countrySection(c) };
  return at < 0 ? [...base, entry] : [...base.slice(0, at), entry, ...base.slice(at)];
};
