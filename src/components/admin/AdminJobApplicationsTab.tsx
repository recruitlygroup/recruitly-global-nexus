/**
 * src/components/admin/AdminJobApplicationsTab.tsx  ← NEW FILE
 *
 * Admin view for job_applications table.
 * Features: status dropdown, filter, export CSV, email template copy.
 */

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { RefreshCw, Loader2, Mail, Phone, Download, Copy, CheckCircle2, History, Bell } from "lucide-react";
import { ALL_STATUSES, STAGES, TERMINALS, normalizeStage, stageLabel } from "@/lib/pipeline";

interface Application {
  id: string;
  full_name: string;
  date_of_birth: string | null;
  current_location: string | null;
  nationality: string | null;
  whatsapp_number: string | null;
  telegram_number: string | null;
  passport_number: string | null;
  position_applied: string;
  country_applied: string | null;
  status: string;
  admin_notes: string | null;
  created_at: string;
  applied_listing_id?: string | null;
  tracking_code?: string | null;
  employer_decision?: string | null;
  employer_note?: string | null;
}

const STATUS_OPTIONS = ALL_STATUSES;

const STATUS_COLORS: Record<string, string> = {
  pending:              "bg-blue-500/20 text-blue-400 border-blue-500/30",
  interview_scheduled:  "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  rejected:             "bg-red-500/20 text-red-400 border-red-500/30",
  pcc_applied:          "bg-purple-500/20 text-purple-400 border-purple-500/30",
  placed:               "bg-green-500/20 text-green-400 border-green-500/30",
  withdrawn:            "bg-gray-500/20 text-gray-400 border-gray-500/30",
  screened:             "bg-cyan-500/20 text-cyan-400 border-cyan-500/30",
  shortlisted:          "bg-indigo-500/20 text-indigo-300 border-indigo-500/30",
  selected:             "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
  documents:            "bg-purple-500/20 text-purple-400 border-purple-500/30",
  visa:                 "bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/30",
};

const STATUS_LABEL: Record<string, string> = Object.fromEntries([...STAGES, ...TERMINALS, { key: "pcc_applied", label: "Documents" }].map((x) => [x.key, x.label]));

// Email templates for each status change
function buildEmailTemplate(applicant: Application, status: string): string {
  const name = applicant.full_name;
  const position = applicant.position_applied;
  const country = applicant.country_applied || "your target country";

  const templates: Record<string, string> = {
    interview_scheduled: `Subject: Interview Scheduled — ${position} (${country})

Dear ${name},

We are pleased to inform you that your application for the position of ${position} in ${country} has been shortlisted.

Your interview has been scheduled. Our team will contact you shortly with the exact date, time, and format (in-person / video call / phone).

Please ensure:
✅ Your passport and documents are ready
✅ You are available on short notice

Best regards,
Recruitly Group
info@recruitlygroup.com | +977 974 320 8282`,

    rejected: `Subject: Application Update — ${position} (${country})

Dear ${name},

Thank you for applying for the ${position} position in ${country} through Recruitly Group.

After careful consideration, we regret to inform you that your application has not progressed to the next stage for this particular vacancy.

We encourage you to:
👉 Keep your profile updated on our platform
👉 Apply for other open positions
👉 Improve your WiseScore at recruitlygroup.com/student-recruitment

We will keep your profile on file for future opportunities.

Best regards,
Recruitly Group`,

    pcc_applied: `Subject: Action Required — Police Clearance Certificate (PCC)

Dear ${name},

Your application for ${position} in ${country} is progressing well!

We need you to apply for your Police Clearance Certificate (PCC) immediately. This is a mandatory requirement for your work visa.

Steps to apply for PCC:
1. Visit your nearest District Administration Office
2. Bring: passport, citizenship certificate, 2 passport photos
3. Submit the application form

Please share the PCC receipt / reference number with us once applied.

Best regards,
Recruitly Group
info@recruitlygroup.com`,

    placed: `Subject: 🎉 Congratulations! You Have Been Placed — ${position}

Dear ${name},

We are delighted to inform you that you have been successfully placed for the position of ${position} in ${country}!

Next steps will be communicated to you by our team. Please ensure all your documents are ready and stay in close contact with us.

Welcome to your new journey! 🌍

Best regards,
Recruitly Group
info@recruitlygroup.com | +977 974 320 8282`,
  };

  return templates[status] || `Dear ${name},\n\nYour application status has been updated to: ${STATUS_LABEL[status] || status}.\n\nBest regards,\nRecruitly Group`;
}

export default function AdminJobApplicationsTab() {
  const { toast } = useToast();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("ALL");
  const [emailModal, setEmailModal] = useState<{ app: Application; status: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [pendingAlerts, setPendingAlerts] = useState(0);
  const [sendingAlerts, setSendingAlerts] = useState(false);
  const [vacancies, setVacancies] = useState<Record<string, string>>({});
  const [filterVacancy, setFilterVacancy] = useState("ALL");
  const [history, setHistory] = useState<{ app: Application; rows: { to_status: string; changed_at: string }[] } | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("job_applications")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
    else setApplications(data as Application[]);
    setLoading(false);
  };

  useEffect(() => { fetchApplications(); }, []);
  useEffect(() => {
    supabase.from("job_listings").select("id, job_title, country").then(({ data }) => {
      setVacancies(Object.fromEntries((data ?? []).map((j: any) => [j.id, `${j.job_title} (${j.country ?? ""})`])));
    });
  }, []);

  const loadAlerts = async () => {
    const { count } = await supabase.from("staff_alerts" as any).select("id", { count: "exact", head: true }).is("sent_at", null);
    setPendingAlerts(count ?? 0);
  };
  useEffect(() => { loadAlerts(); }, []);
  const sendAlertsNow = async () => {
    setSendingAlerts(true);
    const { data, error } = await supabase.functions.invoke("send-staff-alerts", { body: {} });
    setSendingAlerts(false);
    if (error) toast({ title: "Could not send alerts", description: "Check that send-staff-alerts is deployed and RESEND_API_KEY or LEAD_ALERT_WEBHOOK_URL is set.", variant: "destructive" });
    else toast({ title: (data as any)?.sent ? `Sent ${(data as any).sent} alert(s)` : "No pending alerts" });
    loadAlerts();
  };

  const openHistory = async (app: Application) => {
    setHistory({ app, rows: [] });
    const { data } = await supabase.from("application_stage_log" as any).select("to_status, changed_at").eq("application_id", app.id).order("changed_at");
    setHistory({ app, rows: (data as any) ?? [] });
  };

  const updateStatus = async (id: string, status: string, app: Application) => {
    const { error } = await supabase.from("job_applications").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } else {
      setApplications(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      toast({ title: "Status updated" });
      // Show email template modal for actionable statuses
      if (["interview_scheduled", "rejected", "pcc_applied", "placed"].includes(status)) {
        setEmailModal({ app: { ...app, status }, status });
      }
    }
  };

  const exportCSV = () => {
    const rows = [
      ["Full Name", "Position", "Country", "DOB", "Nationality", "WhatsApp", "Telegram", "Status", "Submitted"],
      ...applications.map(a => [
        a.full_name, a.position_applied, a.country_applied ?? "", a.date_of_birth ?? "",
        a.nationality ?? "", a.whatsapp_number ?? "", a.telegram_number ?? "",
        a.status, new Date(a.created_at).toLocaleDateString()
      ])
    ];
    const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `job_applications_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const inVacancy = filterVacancy === "ALL" ? applications : applications.filter(a => a.applied_listing_id === filterVacancy);
  const countBy = (st: string) => inVacancy.filter(a => normalizeStage(a.status) === st).length;
  const filtered = filterStatus === "ALL" ? inVacancy : inVacancy.filter(a => normalizeStage(a.status) === filterStatus);
  const pendingCount = applications.filter(a => a.status === "pending").length;
  const appliedVacancies = Array.from(new Set(applications.map(a => a.applied_listing_id).filter(Boolean))) as string[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-white font-semibold">Job Applications</h3>
          {pendingCount > 0 && (
            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse">
              {pendingCount} PENDING
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Select value={filterVacancy} onValueChange={setFilterVacancy}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white w-56"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All vacancies</SelectItem>
              {appliedVacancies.map(id => (
                <SelectItem key={id} value={id}>{vacancies[id] ?? id.slice(0, 8)} · {applications.filter(a => a.applied_listing_id === id).length}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="bg-white/5 border-white/10 text-white w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Status</SelectItem>
              {STATUS_OPTIONS.map(s => (
                <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" onClick={sendAlertsNow} disabled={sendingAlerts} title="Email / webhook any alerts that have not been delivered yet" className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white">
            {sendingAlerts ? <Loader2 className="w-4 h-4 mr-1 animate-spin" /> : <Bell className="w-4 h-4 mr-1" />}
            Alerts{pendingAlerts > 0 ? ` (${pendingAlerts} unsent)` : ""}
          </Button>
          <Button variant="outline" size="sm" onClick={fetchApplications} className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white">
            <RefreshCw className="w-4 h-4 mr-1" /> Refresh
          </Button>
          <Button variant="outline" size="sm" onClick={exportCSV} className="bg-transparent border-white/20 text-white hover:bg-white/10 hover:text-white">
            <Download className="w-4 h-4 mr-1" /> Export
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[...STAGES, ...TERMINALS].map(st => (
          <button key={st.key} onClick={() => setFilterStatus(filterStatus === st.key ? "ALL" : st.key)}
            className={`rounded-full border px-3 py-1 text-xs ${filterStatus === st.key ? "bg-[#fbbf24] text-[#0a192f] border-[#fbbf24]" : "border-white/15 text-white/70 hover:bg-white/10"}`}>
            {st.label} <span className="font-semibold">{countBy(st.key)}</span>
          </button>
        ))}
      </div>

      <p className="text-white/50 text-sm">{filtered.length} applications</p>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-[#fbbf24]" /></div>
      ) : (
        <div className="rounded-lg border border-white/10 overflow-hidden overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-white/10 hover:bg-white/0">
                {["Name", "Position", "Country", "WhatsApp", "Nationality", "Status", "Submitted", "Action"].map(h => (
                  <TableHead key={h} className="text-white/60 text-xs">{h}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map(app => (
                <TableRow key={app.id} className="border-white/10 hover:bg-white/5">
                  <TableCell className="text-white text-sm font-medium">{app.full_name}</TableCell>
                  <TableCell className="text-white/70 text-sm">{app.position_applied}{app.applied_listing_id && vacancies[app.applied_listing_id] ? <span className="block text-[10px] text-white/40">{vacancies[app.applied_listing_id]}</span> : null}</TableCell>
                  <TableCell className="text-white/60 text-sm">{app.country_applied ?? "—"}</TableCell>
                  <TableCell className="text-sm">
                    {app.whatsapp_number ? (
                      <a href={`https://wa.me/${app.whatsapp_number.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-green-400 hover:underline">
                        <Phone className="w-3 h-3" />{app.whatsapp_number}
                      </a>
                    ) : "—"}
                  </TableCell>
                  <TableCell className="text-white/60 text-sm">{app.nationality ?? "—"}</TableCell>
                  <TableCell>
                    <Badge className={STATUS_COLORS[app.status] ?? "bg-white/10 text-white/60"}>
                      {STATUS_LABEL[app.status] ?? app.status}
                    </Badge>
                    {app.employer_decision && (
                      <span title={app.employer_note ?? ""} className={`ml-2 text-[10px] rounded px-1.5 py-0.5 ${app.employer_decision === "pass" ? "bg-red-500/20 text-red-300" : "bg-emerald-500/20 text-emerald-300"}`}>
                        Employer: {app.employer_decision === "interview" ? "wants interview" : app.employer_decision === "interested" ? "interested" : "passed"}
                      </span>
                    )}
                    <button onClick={() => openHistory(app)} title="Stage history" className="ml-2 text-white/40 hover:text-white align-middle"><History className="w-3.5 h-3.5 inline" /></button>
                  </TableCell>
                  <TableCell className="text-white/50 text-xs">
                    {new Date(app.created_at).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Select value={app.status} onValueChange={(v) => updateStatus(app.id, v, app)}>
                      <SelectTrigger className="bg-white/5 border-white/10 text-white text-xs w-36 h-7">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {STATUS_OPTIONS.map(s => (
                          <SelectItem key={s} value={s}>{STATUS_LABEL[s]}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-white/40 py-8">No applications yet</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!history} onOpenChange={() => setHistory(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Stage history — {history?.app.full_name}</DialogTitle></DialogHeader>
          {history?.app.tracking_code && <p className="text-sm text-muted-foreground">Tracking code: <strong className="font-mono">{history.app.tracking_code}</strong> (candidate also needs the last 4 digits of their WhatsApp number)</p>}
          {history && (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Vacancy (needed for the employer shortlist)</p>
              <Select value={history.app.applied_listing_id ?? "none"} onValueChange={async (v) => {
                const id = v === "none" ? null : v;
                const { error } = await supabase.from("job_applications").update({ applied_listing_id: id } as any).eq("id", history.app.id);
                if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
                setApplications(prev => prev.map(a => a.id === history.app.id ? { ...a, applied_listing_id: id } : a));
                setHistory({ ...history, app: { ...history.app, applied_listing_id: id } });
              }}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not linked to a vacancy</SelectItem>
                  {Object.entries(vacancies).map(([id, name]) => <SelectItem key={id} value={id}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          )}
          <ul className="space-y-2 text-sm">
            {history?.rows.map((r, i) => (<li key={i} className="flex justify-between"><span>{stageLabel(r.to_status)}</span><span className="text-muted-foreground">{new Date(r.changed_at).toLocaleString()}</span></li>))}
            {history && history.rows.length === 0 && <li className="text-muted-foreground">No history yet</li>}
          </ul>
        </DialogContent>
      </Dialog>

      {/* Email Template Modal */}
      {emailModal && (
        <Dialog open={!!emailModal} onOpenChange={() => { setEmailModal(null); setCopied(false); }}>
          <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>📧 Email Template — {STATUS_LABEL[emailModal.status]}</DialogTitle>
            </DialogHeader>
            <p className="text-sm text-muted-foreground mb-2">
              Copy this template and send it to <strong>{emailModal.app.whatsapp_number || emailModal.app.full_name}</strong>:
            </p>
            <pre className="text-xs bg-muted p-3 rounded-lg whitespace-pre-wrap font-mono max-h-64 overflow-y-auto">
              {buildEmailTemplate(emailModal.app, emailModal.status)}
            </pre>
            <Button
              className="w-full mt-2"
              onClick={() => {
                navigator.clipboard.writeText(buildEmailTemplate(emailModal!.app, emailModal!.status));
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? <><CheckCircle2 className="w-4 h-4 mr-2" />Copied!</> : <><Copy className="w-4 h-4 mr-2" />Copy Email Template</>}
            </Button>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}

