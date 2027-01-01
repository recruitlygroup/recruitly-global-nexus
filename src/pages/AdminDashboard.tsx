import { lazy, Suspense, useEffect, useState, useCallback, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  Shield, LogOut, Loader2, Users, GraduationCap, FileCheck,
  MessageSquare, Briefcase, Building2, BookOpen, ClipboardList,
  UserCheck, Send, PhoneCall, AlertCircle, RefreshCw, Newspaper, SlidersHorizontal,
} from "lucide-react";
import NotificationBell        from "@/components/shared/NotificationBell";

const load = {
  candidatepdf:  () => import("@/components/admin/AdminCandidatePdfTab"),
  tokenpractice: () => import("@/components/admin/AdminTokenPracticeTab"),
  followups:     () => import("@/components/admin/AdminFollowUpsTab"),
  studentfiles:  () => import("@/components/admin/AdminStudentFilesTab"),
  ceeleads:      () => import("@/components/admin/AdminCeeLeadsTab"),
  emaillist:     () => import("@/components/admin/AdminEmailListTab"),
  b2b:           () => import("@/components/admin/AdminB2bLeadsTab"),
  consultations: () => import("@/components/admin/AdminConsultationsTab"),
  wisescore:     () => import("@/components/admin/AdminDataTab"),
  visa:          () => import("@/components/admin/AdminDataTab"),
  hiring:        () => import("@/components/admin/AdminHiringRequestsTab"),
  applications:  () => import("@/components/admin/AdminJobApplicationsTab"),
  candidates:    () => import("@/components/admin/AdminCandidatesTab"),
  jobs:          () => import("@/components/admin/AdminJobsTab"),
  universities:  () => import("@/components/admin/AdminUniversitiesTab"),
  blog:          () => import("@/components/admin/AdminBlogTab"),
  broadcast:     () => import("@/components/admin/AdminBroadcastTab"),
  partners:      () => import("@/components/admin/AdminPartnersTab"),
  wiseengine:    () => import("@/components/admin/AdminWiseScoreTab"),
  system:        () => import("@/components/admin/AdminSystemTab"),
  prospects:     () => import("@/components/admin/AdminProspectsTab"),
  nepalinterns:  () => import("@/components/admin/AdminNepalInternshipsTab"),
  "employer-requests": () => import("@/components/admin/AdminEmployerRequestsTab"),
};
// Each tab is its own chunk: the dashboard opens fast and a tab's code and data load only when it is opened.
const AdminCandidatePdfTab = lazy(load.candidatepdf);
const AdminTokenPracticeTab = lazy(load.tokenpractice);
const AdminFollowUpsTab = lazy(load.followups), AdminStudentFilesTab = lazy(load.studentfiles);
const AdminCeeLeadsTab = lazy(load.ceeleads), AdminEmailListTab = lazy(load.emaillist), AdminB2bLeadsTab = lazy(load.b2b), AdminConsultationsTab = lazy(load.consultations),
  AdminDataTab = lazy(load.wisescore), AdminHiringRequestsTab = lazy(load.hiring), AdminJobApplicationsTab = lazy(load.applications),
  AdminCandidatesTab = lazy(load.candidates), AdminJobsTab = lazy(load.jobs), AdminUniversitiesTab = lazy(load.universities),
  AdminBlogTab = lazy(load.blog), AdminBroadcastTab = lazy(load.broadcast), AdminPartnersTab = lazy(load.partners),
  AdminWiseScoreTab = lazy(load.wiseengine), AdminSystemTab = lazy(load.system), AdminNepalInternshipsTab = lazy(load.nepalinterns), AdminProspectsTab = lazy(load.prospects), AdminEmployerRequestsTab = lazy(load["employer-requests"]);

interface DashboardStats {
  partners: number; wisescoreLeads: number; visaPredictions: number;
  consultations: number; jobs: number; universities: number;
  hiringRequests: number; jobApplications: number; candidates: number; employerPending: number;
}
const ZERO: DashboardStats = {
  partners:0, wisescoreLeads:0, visaPredictions:0, consultations:0,
  jobs:0, universities:0, hiringRequests:0, jobApplications:0, candidates:0, employerPending:0,
};

export default function AdminDashboard() {
  const navigate   = useNavigate();
  const { toast }  = useToast();
  const mountedRef = useRef(true);
  const [params, setParams] = useSearchParams();

  const [isLoading,    setIsLoading]    = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [userId,       setUserId]       = useState<string | null>(null);
  const [stats,        setStats]        = useState<DashboardStats>(ZERO);
  const [statsError,   setStatsError]   = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  const [loadFailed,   setLoadFailed]   = useState(false);

  const fetchStats = useCallback(async () => {
    setStatsError(false);
    setStatsLoading(true);
    try {
      // The edge function (partners, WiseScore, consultations) and the direct table counts are independent:
      // if the function is down or erroring, the direct counts must still show. Only the edge-derived cards stay at 0.
      const [edge, ...results] = await Promise.allSettled([
        supabase.functions.invoke("admin-actions", { body: { action: "get_dashboard_stats" } }),
        supabase.from("job_listings").select("*", { count: "exact", head: true }),
        supabase.from("universities").select("*", { count: "exact", head: true }),
        supabase.from("employer_hiring_requests").select("*", { count: "exact", head: true }),
        supabase.from("job_applications").select("*", { count: "exact", head: true }),
        (supabase.from("candidates") as any).select("*", { count: "exact", head: true }),
        (supabase as any).from("employer_opportunities").select("*", { count: "exact", head: true }).eq("status", "in_review"),
      ]);

      const edgeOk = edge.status === "fulfilled" && !edge.value.error;
      const edgeData = edgeOk ? (edge as PromiseFulfilledResult<any>).value.data : null;
      const getCount = (r: PromiseSettledResult<any>) =>
        r.status === "fulfilled" ? (r.value.count ?? 0) : 0;
      const anyDirectFailed = results.slice(0, 5).some((r) => r.status === "rejected" || (r as PromiseFulfilledResult<any>).value?.error);

      if (mountedRef.current) {
        setStats({
          ...ZERO,
          ...(edgeData ?? {}),
          jobs:            getCount(results[0]),
          universities:    getCount(results[1]),
          hiringRequests:  getCount(results[2]),
          jobApplications: getCount(results[3]),
          candidates:      getCount(results[4]),
          employerPending: getCount(results[5]),
        });
        // Keep "Retry Stats" visible when any part failed, but never blank the parts that worked.
        if (!edgeOk || anyDirectFailed) setStatsError(true);
      }
    } catch (err: any) {
      console.error("fetchStats:", err);
      if (mountedRef.current) setStatsError(true);
    } finally {
      if (mountedRef.current) setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    // If verification hangs on a weak connection, stop the spinner and say so instead of leaving a blank screen.
    const stall = setTimeout(() => { if (mountedRef.current) { setIsLoading(false); setLoadFailed(true); } }, 20000);
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!mountedRef.current) return;
      if (!session) { navigate("/auth", { replace: true }); return; }

      const { data: isAdmin, error } = await supabase.rpc("is_admin", { _user_id: session.user.id });
      if (!mountedRef.current) return;
     if (error) {
  console.error("is_admin RPC error:", error);
  // Show error instead of white screen — don't navigate away on RPC failure
  setLoadFailed(true);
  setIsLoading(false);
  return;
}
if (!isAdmin) { navigate("/not-found", { replace: true }); return; }

      clearTimeout(stall);
      setLoadFailed(false);
      setIsAuthorized(true);
      setUserId(session.user.id);
      setIsLoading(false);
      fetchStats();
    };
    init().catch(err => {
  console.error("AdminDashboard init error:", err);
  if (mountedRef.current) { setLoadFailed(true); setIsLoading(false); }
});

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mountedRef.current) return;
      if (!session) navigate("/auth", { replace: true });
    });

    return () => { mountedRef.current = false; clearTimeout(stall); subscription.unsubscribe(); };
  }, [navigate, fetchStats]);

  const handleLogout = async () => { await supabase.auth.signOut(); navigate("/auth", { replace: true }); };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a192f] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{background:"rgba(251,191,36,0.2)"}}>
            <Shield className="w-6 h-6 text-[#fbbf24]" />
          </div>
          <Loader2 className="w-6 h-6 animate-spin text-[#fbbf24]" />
          <p className="text-white/40 text-sm">Verifying access…</p>
        </div>
      </div>
    );
  }
  if (!isAuthorized) {
    if (!loadFailed) return null;
    return (
      <div role="alert" className="min-h-screen bg-[#0a192f] flex items-center justify-center px-6 text-center text-white">
        <div className="max-w-sm">
          <h1 className="text-lg font-bold">We could not verify your access</h1>
          <p className="mt-2 text-sm text-white/70">This is usually a slow connection. Reload to try again, or sign in again.</p>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" onClick={() => window.location.reload()} className="rounded-md bg-[#fbbf24] px-4 py-2 font-semibold text-[#0a192f]">Reload</button>
            <button type="button" onClick={handleLogout} className="rounded-md border border-white/25 px-4 py-2">Sign in again</button>
          </div>
        </div>
      </div>
    );
  }

  type Tab = { value: string; label: string; icon: any; stat?: keyof DashboardStats };
  const groups: { title: string; tabs: Tab[] }[] = [
    { title: "Leads", tabs: [
      { value:"tokenpractice", label:"Korea token practice", icon:PhoneCall },
      { value:"followups", label:"Follow up today", icon:PhoneCall },
      { value:"ceeleads", label:"CEE Leads", icon:GraduationCap },
      { value:"emaillist", label:"Email list", icon:Send },
      { value:"b2b", label:"Employer Leads", icon:Building2 },
      { value:"consultations", label:"Consultations", icon:PhoneCall, stat:"consultations" },
      { value:"wisescore", label:"WiseScore Leads", icon:GraduationCap, stat:"wisescoreLeads" },
      { value:"visa", label:"Visa Predictions", icon:FileCheck, stat:"visaPredictions" },
    ]},
    { title: "Hiring", tabs: [
      { value:"jobs", label:"Jobs", icon:Briefcase, stat:"jobs" },
      { value:"applications", label:"Applications", icon:ClipboardList, stat:"jobApplications" },
      { value:"candidates", label:"Candidates", icon:UserCheck, stat:"candidates" },
      { value:"candidatepdf", label:"Candidate PDF", icon:FileCheck },
      { value:"employer-requests", label:"Employer Requests", icon:Building2, stat:"employerPending" },
      { value:"hiring", label:"Hiring Requests", icon:Building2, stat:"hiringRequests" },
      { value:"nepalinterns", label:"Nepal Internships", icon:Users },
      { value:"prospects", label:"Employer Outreach", icon:Send },
    ]},
    { title: "Education", tabs: [
      { value:"studentfiles", label:"Student Files", icon:FileCheck },
      { value:"universities", label:"Universities", icon:BookOpen, stat:"universities" },
      { value:"partners", label:"Partners", icon:Users, stat:"partners" },
      { value:"wiseengine", label:"WiseScore Engine", icon:SlidersHorizontal },
    ]},
    { title: "Content & comms", tabs: [
      { value:"blog", label:"Blog", icon:Newspaper },
      { value:"broadcast", label:"Broadcast", icon:Send },
    ]},
    { title: "Settings", tabs: [{ value:"system", label:"System status", icon:Shield }] },
  ];
  const all = groups.flatMap((g) => g.tabs);
  const active = all.find((t) => t.value === params.get("tab")) ?? all.find((t) => t.value === "candidates")!;
  const go = (v: string) => setParams({ tab: v }, { replace: true });
  const prefetch = (v: string) => { void (load as Record<string, () => Promise<unknown>>)[v]?.(); };

  const body = () => {
    switch (active.value) {
      case "candidatepdf": return <AdminCandidatePdfTab />;
      case "tokenpractice": return <AdminTokenPracticeTab />;
      case "followups": return <AdminFollowUpsTab />;
      case "studentfiles": return <AdminStudentFilesTab />;
      case "ceeleads": return <AdminCeeLeadsTab />;
      case "emaillist": return <AdminEmailListTab />;
      case "b2b": return <AdminB2bLeadsTab />;
      case "blog": return <AdminBlogTab />;
      case "system": return <AdminSystemTab />;
      case "employer-requests": return <AdminEmployerRequestsTab />;
      case "candidates": return <AdminCandidatesTab />;
      case "broadcast": return <AdminBroadcastTab />;
      case "consultations": return <AdminConsultationsTab />;
      case "jobs": return <AdminJobsTab />;
      case "universities": return <AdminUniversitiesTab />;
      case "hiring": return <AdminHiringRequestsTab />;
      case "applications": return <AdminJobApplicationsTab />;
      case "partners": return <AdminPartnersTab />;
      case "wiseengine": return <AdminWiseScoreTab />;
      case "nepalinterns": return <AdminNepalInternshipsTab />;
      case "prospects": return <AdminProspectsTab />;
      case "wisescore": return <AdminDataTab title="WiseScore Leads" action="get_wisescore_leads" dataKey="leads"
        columns={["full_name","email","phone","nationality","destination_country","wise_score","score_tier","created_at"]}
        columnLabels={{ full_name:"Name",email:"Email",phone:"Phone",nationality:"Nationality",destination_country:"Country",wise_score:"Score",score_tier:"Tier",created_at:"Date" }}
        fileName="wisescore_leads" />;
      default: return <AdminDataTab title="Visa Predictions" action="get_visa_predictions" dataKey="predictions"
        columns={["user_id","target_country","visa_success_probability","sponsor_type","total_funds","visa_refusals","created_at"]}
        columnLabels={{ user_id:"User ID",target_country:"Country",visa_success_probability:"Success %",sponsor_type:"Sponsor",total_funds:"Funds",visa_refusals:"Refusals",created_at:"Date" }}
        fileName="visa_predictions" />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0a192f] text-white">
      <header className="sticky top-0 z-50 bg-[#0a192f]/95 backdrop-blur-md border-b border-white/[0.07]">
        <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{background:"rgba(251,191,36,0.15)"}}><Shield className="w-4 h-4 text-[#fbbf24]" /></div>
            <h1 className="text-sm font-bold leading-tight text-white">Recruitly <span className="text-[#fbbf24]">Admin</span></h1>
          </div>
          <div className="flex items-center gap-2">
            {statsError && (
              <button type="button" onClick={fetchStats} className="flex items-center gap-1.5 text-[11px] text-amber-400 hover:text-amber-300 border border-amber-500/20 rounded-lg px-2.5 py-1.5 bg-amber-500/10">
                <AlertCircle className="w-3 h-3" /> Some figures unavailable · Retry
              </button>
            )}
            <button type="button" onClick={fetchStats} disabled={statsLoading} aria-label="Refresh figures" className="p-2 text-white/40 hover:text-white/80 disabled:opacity-50">
              <RefreshCw className={`w-4 h-4 ${statsLoading ? "animate-spin" : ""}`} />
            </button>
            {userId && <NotificationBell userId={userId} />}
            <button type="button" onClick={handleLogout} className="flex items-center gap-1.5 text-sm text-white/70 hover:text-white border border-white/10 hover:border-white/25 rounded-lg px-3 py-1.5">
              <LogOut className="w-3.5 h-3.5" /><span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar (desktop) */}
        <nav aria-label="Admin sections" className="hidden lg:block w-60 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-white/[0.07] p-3 space-y-4">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="px-2 mb-1 text-[10px] font-semibold uppercase tracking-widest text-white/35">{g.title}</p>
              {g.tabs.map((t) => {
                const on = t.value === active.value;
                return (
                  <button key={t.value} type="button" onClick={() => go(t.value)} onMouseEnter={() => prefetch(t.value)} onFocus={() => prefetch(t.value)}
                    aria-current={on ? "page" : undefined}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors ${on ? "bg-[#fbbf24] text-[#0a192f] font-semibold" : "text-white/65 hover:bg-white/[0.06] hover:text-white"}`}>
                    <t.icon className="w-4 h-4 shrink-0" />
                    <span className="truncate flex-1 text-left">{t.label}</span>
                    {t.stat && !statsLoading && <span className={`text-[11px] tabular-nums ${on ? "text-[#0a192f]/70" : "text-white/35"}`}>{stats[t.stat]}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <main className="flex-1 min-w-0 px-4 sm:px-6 py-5">
          {/* Section picker (mobile / tablet) */}
          <div className="lg:hidden mb-4">
            <label htmlFor="admin-section" className="sr-only">Section</label>
            <select id="admin-section" value={active.value} onChange={(e) => go(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-[#0f2540] text-white text-sm px-3 py-2.5">
              {groups.map((g) => <optgroup key={g.title} label={g.title}>{g.tabs.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</optgroup>)}
            </select>
          </div>
          <div className="mb-4 flex items-center gap-2">
            <active.icon className="w-5 h-5 text-[#fbbf24]" />
            <h2 className="text-lg font-semibold text-white">{active.label}</h2>
          </div>
          <div className="rounded-xl border border-white/[0.07] p-4 sm:p-5" style={{ backgroundColor: "rgba(255,255,255,0.02)" }}>
            <Suspense fallback={<div className="flex items-center gap-2 text-white/50 text-sm py-10 justify-center"><Loader2 className="w-4 h-4 animate-spin" />Loading…</div>}>
              {body()}
            </Suspense>
          </div>
        </main>
      </div>
    </div>
  );
}
