// src/App.tsx
// ROOT CAUSE FIX: All dashboard routes were nested inside <Route element={<Layout />}>
// Layout renders the scam banner, sticky SiteHeader, SiteFooter, mobile CTA bar and cookie consent
// and sets bg-background (light grey). Dashboard pages have their own dark bg-[#0a192f]
// but the Layout header sits on top making them appear white/broken.
//
// FIX: Dashboard routes and /auth are moved OUTSIDE the Layout wrapper.
// Public marketing pages keep the Layout (header + footer).
// Dashboard pages render fullscreen with their own headers.

import { LocalizedRoutes, LangUrlSync } from "@/components/layout/LangRouting";
import ScrollToTop from "@/components/layout/ScrollToTop";
import { lazy, Suspense, useEffect } from "react";
import { Toaster }           from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider }   from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Loader2 }           from "lucide-react";
import Layout                from "./components/Layout";
import ProtectedRoute, { RECRUITER_DASHBOARD_URL } from "./components/ProtectedRoute";
import { I18nProvider } from "./i18n/I18nProvider";
import { EMPLOYER_DASHBOARD_URL, APOSTILLE_SEWA_URL } from "./config/nav";
import AnalyticsTracker from "./components/layout/AnalyticsTracker";

// ── Lazy imports ──────────────────────────────────────────────────────────────
const CountryDeadlines         = lazy(() => import("./pages/country/CountryIntelPages").then((m) => ({ default: m.CountryDeadlines })));
const CountryUniversities      = lazy(() => import("./pages/country/CountryIntelPages").then((m) => ({ default: m.CountryUniversities })));
const CountryUniversityPage    = lazy(() => import("./pages/country/CountryIntelPages").then((m) => ({ default: m.CountryUniversityPage })));
const CountryStudyHub        = lazy(() => import("./pages/CountryStudyHub"));
const Index                  = lazy(() => import("./pages/Index"));
const EducationalConsultancy = lazy(() => import("./pages/EducationalConsultancy"));
const ManpowerRecruitment    = lazy(() => import("./pages/ManpowerRecruitment"));
const InternRecruitment      = lazy(() => import("./pages/InternRecruitment"));
const GermanyAusbildung      = lazy(() => import("./pages/GermanyAusbildung"));
const StudentCountryHub      = lazy(() => import("./pages/StudentCountryHub"));
const CollegeGuide           = lazy(() => import("./pages/CollegeGuide"));
const InternCountry          = lazy(() => import("./pages/InternCountry"));
const ReviewOpportunity      = lazy(() => import("./pages/ReviewOpportunity"));
const NicheProgram           = lazy(() => import("./pages/niche/NicheProgram"));
const AustraliaPage          = lazy(() => import("./pages/australia/AustraliaPage"));
const AustraliaGetStarted    = lazy(() => import("./pages/australia/AustraliaGetStarted"));
const InfoPage               = lazy(() => import("./pages/InfoPage"));
const BlogAdminLogin         = lazy(() => import("./pages/BlogAdminLogin"));
const Universities           = lazy(() => import("./pages/Universities"));
const JobBoard               = lazy(() => import("./pages/JobBoard"));
const JobDetail              = lazy(() => import("./pages/JobDetail"));
const TrackApplication       = lazy(() => import("./pages/TrackApplication"));
const ConfirmEmail           = lazy(() => import("./pages/ConfirmEmail"));
const EmployerShortlist      = lazy(() => import("./pages/EmployerShortlist"));
const EmployerPortal         = lazy(() => import("./pages/EmployerPortal"));
const EmployerOpportunity    = lazy(() => import("./pages/EmployerOpportunity"));
const BlogArchive            = lazy(() => import("./pages/BlogArchive"));
const BlogPost               = lazy(() => import("./pages/BlogPost"));
const Auth                   = lazy(() => import("./pages/Auth"));
const StudentDashboard       = lazy(() => import("./pages/StudentDashboard"));
const CandidateDashboard     = lazy(() => import("./pages/CandidateDashboard"));
const CountryPage            = lazy(() => import("./pages/StudyAbroad").then(m => ({ default: m.CountryPage })));
const UniversityDetail       = lazy(() => import("./pages/UniversityDetail"));
const Programs               = lazy(() => import("./pages/Programs"));
const ProgramDetail          = lazy(() => import("./pages/ProgramDetail"));
const ProfileSettings        = lazy(() => import("./pages/ProfileSettings"));
const AdminDashboard         = lazy(() => import("./pages/AdminDashboard"));
const NotFound               = lazy(() => import("./pages/NotFound"));
const RolePage               = lazy(() => import("./pages/RolePage"));
const TradeRolePage          = lazy(() => import("./pages/TradeRolePage"));
const SectionHub             = lazy(() => import("./pages/SectionHub"));
const IndustryPage           = lazy(() => import("./pages/IndustryPage"));
const JobLanding             = lazy(() => import("./pages/JobLanding"));
const LegalPage              = lazy(() => import("./pages/LegalPage"));
const SalaryCalculator       = lazy(() => import("./pages/SalaryCalculator"));
const TurnoverCalculator     = lazy(() => import("./pages/TurnoverCalculator"));
const MarketReport           = lazy(() => import("./pages/MarketReport"));
const ScheduleCallPage       = lazy(() => import("./pages/ScheduleCallPage"));
const WiseScore              = lazy(() => import("./pages/WiseScore"));
const CeeHub                = lazy(() => import("./pages/CeeHub"));
const ItalyHub              = lazy(() => import("./pages/italy/ItalyHub"));
const ItalyDeadlines        = lazy(() => import("./pages/italy/ItalyDeadlines"));
const ItalyScholarships     = lazy(() => import("./pages/italy/ItalyScholarships"));
const ItalyUniversities     = lazy(() => import("./pages/italy/ItalyUniversities"));
const ItalyUniversity       = lazy(() => import("./pages/italy/ItalyUniversity"));
const NewZealandPage        = lazy(() => import("./pages/newzealand/NewZealandPage"));
const NewZealandHub         = lazy(() => import("./pages/newzealand/NewZealandHub"));
const MarketGetStarted      = lazy(() => import("./pages/markets/MarketGetStarted"));
const CollegePage           = lazy(() => import("./pages/CollegePage"));
const KoreaTokenPractice = lazy(() => import("./pages/KoreaTokenPractice"));
const FinancialDocuments     = lazy(() => import("./pages/FinancialDocuments"));
const SloveniaEmployerDocuments = lazy(() => import("./pages/SloveniaEmployerDocuments"));
const CandidateVideosHub = lazy(() => import("./pages/CandidateVideosHub"));
const CandidateVideosTrade = lazy(() => import("./pages/CandidateVideosTrade"));

const PageLoader = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#0a192f]">
    <Loader2 className="w-8 h-8 animate-spin text-[#fbbf24]" />
  </div>
);

// Recruiters/agents have their own dashboard site; old routes forward there instead of breaking.
const ExternalRedirect = ({ to }: { to: string }) => { useEffect(() => { window.location.replace(to); }, [to]); return <PageLoader />; };

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime:            5 * 60 * 1000,
      gcTime:               10 * 60 * 1000,
      refetchOnWindowFocus: false,
      retry:                1,
    },
  },
});

const App = () => (
  <I18nProvider>
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <ScrollToTop />
        <LangUrlSync />
        <AnalyticsTracker />
        <Suspense fallback={<PageLoader />}>
          <LocalizedRoutes>

            {/* ── PUBLIC MARKETING ROUTES — with Layout (header + footer) ── */}
            <Route element={<Layout />}>
              <Route path="/"                        element={<Index />} />
              <Route path="/education"               element={<Navigate to="/student-recruitment" replace />} />
              <Route path="/educational-consultancy" element={<Navigate to="/student-recruitment" replace />} />

              {/* Three pillars */}
              <Route path="/student-recruitment"     element={<EducationalConsultancy />} />
              <Route path="/college-guide"           element={<CollegeGuide />} />
              <Route path="/review-opportunity"      element={<ReviewOpportunity />} />
              <Route path="/student-recruitment/:country" element={<StudentCountryHub />} />
              <Route path="/manpower-recruitment"    element={<ManpowerRecruitment />} />
              <Route path="/intern-recruitment"      element={<InternRecruitment />} />
              <Route path="/intern-recruitment/:country" element={<InternCountry />} />
              <Route path="/germany-ausbildung"      element={<GermanyAusbildung />} />
              <Route path="/learn"                   element={<InfoPage slug="learn" />} />
              <Route path="/learn/german"            element={<InfoPage slug="learn-german" />} />
              <Route path="/learn/ausbildung-application-kit" element={<Navigate to="/germany-ausbildung#application-kit" replace />} />
              <Route path="/learn/ausbildung-mock-interview-kit" element={<Navigate to="/germany-ausbildung#mock-interview" replace />} />
              <Route path="/required-documents" element={<InfoPage slug="required-documents" />} />
              <Route path="/learn/imat"              element={<InfoPage slug="learn-imat" />} />
              <Route path="/application-support"     element={<InfoPage slug="application-support" />} />
              <Route path="/doctors/australia-pathway" element={<InfoPage slug="mbbs-australia-pathway" />} />
              <Route path="/intern-in-nepal"         element={<InfoPage slug="intern-in-nepal" />} />
              <Route path="/intern-in-nepal/host"    element={<InfoPage slug="intern-host-nepal" />} />

              {/* Niche programmes */}
              {/* ── Australia B2B market (employers + licensed agencies). Static routes outrank :slug below. ── */}
              <Route path="/australia"                                  element={<AustraliaPage page="hub" />} />
              <Route path="/australia/for-employers"                    element={<AustraliaPage page="employers" />} />
              <Route path="/australia/for-recruitment-agencies"         element={<AustraliaPage page="agencies" />} />
              <Route path="/australia/sourcing"                         element={<AustraliaPage page="sourcing" />} />
              <Route path="/australia/sourcing/nepal"                   element={<AustraliaPage page="nepal" />} />
              <Route path="/australia/sourcing/bulgaria"                element={<AustraliaPage page="bulgaria" />} />
              <Route path="/australia/sourcing/eu"                      element={<AustraliaPage page="eu" />} />
              <Route path="/australia/visa-pathways-overview"           element={<AustraliaPage page="visa" />} />
              <Route path="/australia/get-started"                      element={<AustraliaGetStarted />} />
              <Route path="/australia/skilled-trades"                   element={<Navigate to="/specializations/skilled-trades-australia" replace />} />
              {/* ── New Zealand B2B market (employers + recruitment agencies) ── */}
              <Route path="/new-zealand"                                 element={<NewZealandHub />} />
              <Route path="/new-zealand/beauty-therapists"                element={<InfoPage slug="new-zealand-beauty" />} />
              <Route path="/new-zealand/for-employers"                   element={<NewZealandPage page="employers" />} />
              <Route path="/new-zealand/for-recruitment-agencies"        element={<NewZealandPage page="agencies" />} />
              <Route path="/new-zealand/sourcing"                        element={<NewZealandPage page="sourcing" />} />
              <Route path="/new-zealand/sourcing/nepal"                  element={<NewZealandPage page="nepal" />} />
              <Route path="/new-zealand/sourcing/bulgaria"               element={<NewZealandPage page="bulgaria" />} />
              <Route path="/new-zealand/sourcing/eu"                     element={<NewZealandPage page="eu" />} />
              <Route path="/new-zealand/visa-pathways-overview"          element={<NewZealandPage page="visa" />} />
              <Route path="/new-zealand/get-started"                     element={<MarketGetStarted market="newzealand" path="/new-zealand/get-started" />} />
              <Route path="/new-zealand/skilled-trades"                  element={<Navigate to="/specializations/skilled-trades-new-zealand" replace />} />
              <Route path="/specializations/skilled-trades-new-zealand"  element={<NewZealandPage page="trades" />} />
              <Route path="/specializations/skilled-trades-australia"   element={<AustraliaPage page="trades" />} />
              <Route path="/specializations/:slug"   element={<NicheProgram />} />

              {/* Role pages — target of the "Roles we consistently fill" cards */}
              {/* Trade roles (data/tradeRoles.ts) — static paths outrank :slug below */}
              {["welders", "construction-workers", "masons-and-carpenters", "electricians-and-technicians", "warehouse-and-factory-workers"].map((r) => (
                <Route key={r} path={`/roles/${r}`} element={<TradeRolePage />} />
              ))}
              <Route path="/roles/:slug"            element={<RolePage />} />

              {/* ── Section overview pages (header dropdown "overview" links) ── */}
              <Route path="/why-recruitly"          element={<SectionHub id="why" />} />
              <Route path="/solutions"              element={<SectionHub id="solutions" />} />
              <Route path="/industries"             element={<SectionHub id="industries" />} />
              <Route path="/resources"              element={<SectionHub id="resources" />} />

              {/* ── Solutions ─────────────────────────────────────────────── */}
              <Route path="/solutions/temporary-staffing"    element={<InfoPage slug="temporary-placement" />} />
              <Route path="/solutions/permanent-recruitment" element={<InfoPage slug="permanent-placement" />} />
              <Route path="/solutions/managed-services"      element={<InfoPage slug="managed-services" />} />
              <Route path="/solutions/outsourcing"           element={<InfoPage slug="outsourcing" />} />
              <Route path="/solutions/onsite-management"     element={<InfoPage slug="onsite-management" />} />
              <Route path="/solutions/training"              element={<InfoPage slug="training" />} />
              <Route path="/schedule-a-call"                 element={<ScheduleCallPage />} />
              <Route path="/solutions/document-attestation"  element={<InfoPage slug="document-attestation" />} />
              <Route path="/solutions/diversity-inclusion"   element={<InfoPage slug="diversity-inclusion" />} />

              {/* ── Job seekers ───────────────────────────────────────────── */}
              <Route path="/job-seekers/how-to-apply"        element={<InfoPage slug="how-to-apply" />} />
              <Route path="/job-seekers/working-with-us"     element={<InfoPage slug="working-with-recruitly" />} />
              <Route path="/job-seekers/faq"                 element={<InfoPage slug="faq" />} />
              <Route path="/job-seekers/companies"           element={<InfoPage slug="companies" />} />
              <Route path="/job-seekers/companies/:company"  element={<Navigate to="/job-seekers/companies" replace />} />

              {/* ── Employers ─────────────────────────────────────────────── */}
              <Route path="/employers/why-us"                element={<InfoPage slug="advantage" />} />
              <Route path="/employers/how-we-work"           element={<InfoPage slug="how-we-work" />} />
              <Route path="/employers/faq"                   element={<InfoPage slug="faq-employers" />} />
              <Route path="/employers/jobs-for-refugees"     element={<InfoPage slug="jobs-for-refugees" />} />
              <Route path="/employers/small-business-support" element={<InfoPage slug="small-business-support" />} />
              <Route path="/employers/mvp"                   element={<InfoPage slug="mvp" />} />
              <Route path="/career-center"                   element={<InfoPage slug="career-center" />} />
              <Route path="/employers/meet-our-candidates"   element={<InfoPage slug="meet-our-candidates" />} />
              <Route path="/employers"                       element={<Navigate to="/manpower-recruitment" replace />} />
              <Route path="/employers/candidate-videos"      element={<CandidateVideosHub />} />
              <Route path="/employers/candidate-videos/:trade" element={<CandidateVideosTrade />} />
              <Route path="/employers/candidate-search"      element={<InfoPage slug="candidate-search" />} />
              <Route path="/employers/request-talent"        element={<InfoPage slug="request-talent" />} />
              <Route path="/employers/hire-in" element={<InfoPage slug="hire-in" />} />
              <Route path="/employers/hire-in/germany" element={<InfoPage slug="hire-in-germany" />} />
              <Route path="/employers/hire-in/ireland" element={<InfoPage slug="hire-in-ireland" />} />
              <Route path="/employers/hire-in/bulgaria" element={<InfoPage slug="hire-in-bulgaria" />} />
              <Route path="/employers/hire-in/romania" element={<InfoPage slug="hire-in-romania" />} />
              <Route path="/employers/hire-in/slovenia" element={<InfoPage slug="hire-in-slovenia" />} />
              <Route path="/employers/hire-in/slovenia/kit" element={<InfoPage slug="hire-in-slovenia-kit" />} />
              <Route path="/employers/hire-in/cyprus" element={<InfoPage slug="hire-in-cyprus" />} />
              <Route path="/employers/hire-in/maldives" element={<InfoPage slug="hire-in-maldives" />} />
              <Route path="/employers/hire-in/uae" element={<InfoPage slug="hire-in-uae" />} />
              <Route path="/employers/hire-in/mauritius" element={<InfoPage slug="hire-in-mauritius" />} />
              <Route path="/employers/hire-from-nepal"       element={<InfoPage slug="hire-from-nepal" />} />
              <Route path="/employers/hire-from-the-eu"      element={<InfoPage slug="hire-from-the-eu" />} />
              <Route path="/employers/hire-from-the-gcc"     element={<InfoPage slug="hire-from-the-gcc" />} />
              <Route path="/partners"                        element={<InfoPage slug="partners" />} />

              {/* ── Industries, resources, job landing pages (built in later phases) ── */}
              <Route path="/industries/:industry"            element={<IndustryPage />} />
              <Route path="/resources/salary-calculator"     element={<SalaryCalculator />} />
              <Route path="/resources/cost-of-turnover"      element={<TurnoverCalculator />} />
              <Route path="/resources/market-report"        element={<MarketReport />} />
              <Route path="/jobs/type/:type"                 element={<JobLanding />} />
              <Route path="/jobs/sector/:sector"             element={<JobLanding />} />
              <Route path="/jobs/location/:city"             element={<JobLanding />} />

              {/* ── Company ───────────────────────────────────────────────── */}
              <Route path="/about"                           element={<InfoPage slug="about" />} />
              <Route path="/careers"                         element={<InfoPage slug="careers" />} />
              <Route path="/investors"                       element={<InfoPage slug="investors" />} />
              <Route path="/contact"                         element={<InfoPage slug="contact" />} />
              <Route path="/offices"                         element={<InfoPage slug="offices" />} />
              <Route path="/security-and-scams"              element={<InfoPage slug="security-and-scams" />} />

              {/* ── Legal ─────────────────────────────────────────────────── */}
              <Route path="/terms"                           element={<LegalPage slug="terms" />} />
              <Route path="/privacy"                         element={<LegalPage slug="privacy" />} />
              <Route path="/cookies"                         element={<LegalPage slug="cookies" />} />
              <Route path="/candidate-privacy"               element={<LegalPage slug="candidate-privacy" />} />
              <Route path="/equal-opportunity"               element={<LegalPage slug="equal-opportunity" />} />

              {/* ── Old URLs → new sitemap URLs ───────────────────────────── */}
              <Route path="/solutions/permanent-placement"        element={<Navigate to="/solutions/permanent-recruitment" replace />} />
              <Route path="/solutions/temporary-placement"        element={<Navigate to="/solutions/temporary-staffing" replace />} />
              <Route path="/job-seekers/working-with-recruitly"   element={<Navigate to="/job-seekers/working-with-us" replace />} />
              <Route path="/employers/advantage"                  element={<Navigate to="/employers/why-us" replace />} />
              <Route path="/employers/recruitment-hr-solutions"   element={<Navigate to="/solutions/managed-services" replace />} />
              <Route path="/employers/industry-sectors"           element={<Navigate to="/industries" replace />} />

              {/* Retired pages → redirects */}
              <Route path="/for-employers"        element={<ExternalRedirect to={EMPLOYER_DASHBOARD_URL} />} />
              <Route path="/apostille-services"   element={<ExternalRedirect to={APOSTILLE_SEWA_URL} />} />
              <Route path="/services/verifydocs/*" element={<ExternalRedirect to={APOSTILLE_SEWA_URL} />} />
              <Route path="/tours-and-travels"    element={<Navigate to="/" replace />} />

              <Route path="/universities"            element={<Universities />} />
              <Route path="/universities/:slug"      element={<UniversityDetail />} />
              <Route path="/programs"                element={<Programs />} />
              <Route path="/programs/:slug"          element={<ProgramDetail />} />
              <Route path="/wisescore"               element={<WiseScore />} />
              <Route path="/study-in-india" element={<CountryStudyHub slug="india" />} />
              <Route path="/study-in-georgia" element={<CountryStudyHub slug="georgia" />} />
              <Route path="/study-in-georgia/deadlines" element={<CountryDeadlines slug="georgia" />} />
              <Route path="/study-in-georgia/universities" element={<CountryUniversities slug="georgia" />} />
              <Route path="/study-in-georgia/universities/:uni" element={<CountryUniversityPage slug="georgia" />} />
              <Route path="/study-in-austria/deadlines" element={<CountryDeadlines slug="austria" />} />
              <Route path="/study-in-austria/universities" element={<CountryUniversities slug="austria" />} />
              <Route path="/study-in-austria/universities/:uni" element={<CountryUniversityPage slug="austria" />} />
              <Route path="/study-in-lithuania/deadlines" element={<CountryDeadlines slug="lithuania" />} />
              <Route path="/study-in-lithuania/universities" element={<CountryUniversities slug="lithuania" />} />
              <Route path="/study-in-lithuania/universities/:uni" element={<CountryUniversityPage slug="lithuania" />} />
              <Route path="/study-in-slovenia/deadlines" element={<CountryDeadlines slug="slovenia" />} />
              <Route path="/study-in-slovenia/universities" element={<CountryUniversities slug="slovenia" />} />
              <Route path="/study-in-slovenia/universities/:uni" element={<CountryUniversityPage slug="slovenia" />} />
              <Route path="/study-in-india/deadlines" element={<CountryDeadlines slug="india" />} />
              <Route path="/study-in-india/universities" element={<CountryUniversities slug="india" />} />
              <Route path="/study-in-india/universities/:uni" element={<CountryUniversityPage slug="india" />} />
              <Route path="/study-in-slovakia/deadlines" element={<CountryDeadlines slug="slovakia" />} />
              <Route path="/study-in-slovakia/universities" element={<CountryUniversities slug="slovakia" />} />
              <Route path="/study-in-slovakia/universities/:uni" element={<CountryUniversityPage slug="slovakia" />} />
              <Route path="/study-in-austria" element={<CountryStudyHub slug="austria" />} />
              <Route path="/study-in-lithuania" element={<CountryStudyHub slug="lithuania" />} />
              <Route path="/study-in-slovakia" element={<CountryStudyHub slug="slovakia" />} />
              <Route path="/study-in-slovenia" element={<CountryStudyHub slug="slovenia" />} />
              <Route path="/study-in-south-korea" element={<CountryStudyHub slug="south-korea" />} />
              <Route path="/study-in-slovakia/:slug" element={<CeeHub />} />
              <Route path="/study-in-italy"                          element={<ItalyHub />} />
              <Route path="/study-in-italy/deadlines"                element={<ItalyDeadlines />} />
              <Route path="/study-in-italy/scholarships"             element={<ItalyScholarships />} />
              <Route path="/study-in-italy/universities"             element={<ItalyUniversities />} />
              <Route path="/study-in-italy/universities/:slug"       element={<ItalyUniversity />} />
              <Route path="/cee/colleges/:slug"      element={<CollegePage />} />
              <Route path="/cee/:slug"               element={<CeeHub />} />
              <Route path="/ne/cee/:slug"            element={<CeeHub lang="ne" />} />
              {/* /study-abroad index duplicated /student-recruitment; country pages below stay (DB-backed, indexed). */}
              <Route path="/study-abroad"            element={<Navigate to="/student-recruitment" replace />} />
              <Route path="/study-abroad/:country"   element={<CountryPage />} />
              <Route path="/jobs"                    element={<JobBoard />} />
              <Route path="/jobs/:slug"              element={<JobDetail />} />
              <Route path="/track"                   element={<TrackApplication />} />
              <Route path="/confirm-email"           element={<ConfirmEmail />} />
              <Route path="/employer/shortlist/:token" element={<EmployerShortlist />} />
              <Route path="/employer/portal"           element={<EmployerPortal />} />
              <Route path="/employer/portal/:id"       element={<EmployerOpportunity />} />
              <Route path="/blog"                    element={<BlogArchive />} />
              <Route path="/blog/:slug"              element={<BlogPost />} />
            </Route>

            <Route path="/blog/login/admin" element={<BlogAdminLogin />} />
            <Route path="/employers/hire-in/slovenia/documents" element={<SloveniaEmployerDocuments />} />
            <Route path="/financial-documents" element={<FinancialDocuments />} />
            <Route path="/austria-financial-documents" element={<FinancialDocuments country="AT" />} />
            <Route path="/korea-token-practice" element={<KoreaTokenPractice />} />
            <Route path="/lithuania-financial-documents" element={<FinancialDocuments country="LT" />} />
            <Route path="/slovakia-financial-documents" element={<FinancialDocuments country="SK" />} />
            <Route path="/slovenia-financial-documents" element={<FinancialDocuments country="SI" />} />
            <Route path="/italy-financial-documents" element={<Navigate to="/financial-documents?country=it" replace />} />
            <Route path="/dashboard/italy-financial" element={<Navigate to="/financial-documents?country=it" replace />} />

            {/* ── AUTH — no Layout (full-screen centered form) ── */}
            <Route path="/auth" element={<Auth />} />

            {/* ── DASHBOARD ROUTES — NO Layout wrapper ────────────────────────
                Each dashboard has its own sticky header. The public SiteHeader,
                SiteFooter and mobile CTA bar must NOT appear here.
            ──────────────────────────────────────────────────────────────────── */}

            <Route
              path="/admin-recruitly-secure"
              element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/recruiter-dashboard" element={<ExternalRedirect to={RECRUITER_DASHBOARD_URL} />} />
            <Route path="/partner-dashboard"   element={<ExternalRedirect to={RECRUITER_DASHBOARD_URL} />} />

            <Route
              path="/dashboard"
              element={
                <ProtectedRoute requireRole="student">
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/candidate-dashboard"
              element={
                <ProtectedRoute requireRole="candidate">
                  <CandidateDashboard />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile-settings"
              element={
                <ProtectedRoute>
                  <ProfileSettings />
                </ProtectedRoute>
              }
            />

            {/* ── 404 ── */}
            <Route path="*" element={<NotFound />} />
          </LocalizedRoutes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
  </I18nProvider>
);

export default App;
